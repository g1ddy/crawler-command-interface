import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { load as parseYaml } from "js-yaml";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const workflowsDir = join(repositoryRoot, ".github", "workflows");

async function loadAllWorkflows() {
  const entries = (await readdir(workflowsDir))
    .filter((name) => name.endsWith(".yml") || name.endsWith(".yaml"))
    .sort();
  assert.ok(entries.length > 0, "Expected at least one workflow file under .github/workflows/");

  const loaded = [];
  for (const file of entries) {
    const raw = await readFile(join(workflowsDir, file), "utf8");
    const doc = parseYaml(raw);
    assert.ok(doc && typeof doc === "object", `${file} must parse as a YAML mapping`);
    assert.ok(doc.on && typeof doc.on === "object", `${file} must define an 'on' trigger block`);
    assert.ok(doc.jobs && typeof doc.jobs === "object", `${file} must define a 'jobs' block`);
    loaded.push({ file, raw, doc });
  }
  return loaded;
}

test("all workflows are read-only on repository contents, avoid bot writeback, and pin external actions to SHAs", async () => {
  const workflows = await loadAllWorkflows();
  const shaPinPattern = /^[^@]+@[0-9a-f]{40}$/;

  for (const { file, raw, doc } of workflows) {
    assert.equal(
      doc.permissions?.contents,
      "read",
      `${file} must declare top-level permissions.contents: read`,
    );
    assert.equal(
      Object.prototype.hasOwnProperty.call(doc.on, "pull_request_target"),
      false,
      `${file} must not use pull_request_target`,
    );
    assert.doesNotMatch(
      raw,
      /\[(?:skip ci|ci skip|no ci|skip actions|actions skip)\]/i,
      `${file} must not contain workflow-skip directives`,
    );

    for (const [jobId, job] of Object.entries(doc.jobs)) {
      assert.notEqual(
        job.permissions?.contents,
        "write",
        `${file} job "${jobId}" must not request contents: write`,
      );

      if (typeof job.uses === "string" && !job.uses.startsWith("./")) {
        assert.match(
          job.uses,
          shaPinPattern,
          `${file} job "${jobId}" reusable workflow "${job.uses}" must be SHA-pinned`,
        );
      }

      for (const step of job.steps ?? []) {
        if (typeof step.uses === "string" && !step.uses.startsWith("./")) {
          assert.match(
            step.uses,
            shaPinPattern,
            `${file} job "${jobId}" action "${step.uses}" must be pinned to a 40-char commit SHA`,
          );
        }
        if (typeof step.run === "string") {
          assert.doesNotMatch(
            step.run,
            /\bgit\s+commit\b/i,
            `${file} job "${jobId}" must not run git commit`,
          );
          assert.doesNotMatch(
            step.run,
            /\bgit\s+push\b/i,
            `${file} job "${jobId}" must not run git push`,
          );
        }
      }
    }
  }
});

test("CI runs workflow governance and invokes Playwright E2E with artifact provenance checks", async () => {
  const workflows = await loadAllWorkflows();
  const ci = workflows.find((w) => w.file === "ci.yml");
  const playwright = workflows.find((w) => w.file === "playwright.yml");

  assert.ok(ci, "ci.yml must exist");
  assert.ok(playwright, "playwright.yml must exist");

  const govJob = ci.doc.jobs["workflow-governance"];
  assert.ok(govJob, "ci.yml must define a workflow-governance job");
  const govRuns = (govJob.steps ?? []).map((s) => s.run ?? "").join("\n");
  assert.match(govRuns, /npm run lint:workflows/, "workflow-governance must run lint:workflows");
  assert.match(govRuns, /npm run audit:workflows/, "workflow-governance must run audit:workflows");
  assert.match(govRuns, /npm run test:workflow-policy/, "workflow-governance must run test:workflow-policy");

  const e2eJob = ci.doc.jobs.e2e;
  assert.ok(e2eJob, "ci.yml must define an e2e job");
  assert.equal(e2eJob.needs, "verify", "ci.yml e2e job must depend on verify");
  assert.equal(
    e2eJob.uses,
    "./.github/workflows/playwright.yml",
    "ci.yml e2e job must call reusable playwright.yml",
  );
  assert.equal(
    e2eJob.with?.["expected-source-sha"],
    "${{ github.event.pull_request.head.sha || github.sha }}",
    "ci.yml must pass the PR head SHA (with push SHA fallback) to Playwright",
  );

  assert.ok(playwright.doc.on.workflow_call, "playwright.yml must trigger via workflow_call");
  assert.equal(
    Object.prototype.hasOwnProperty.call(playwright.doc.on, "workflow_run"),
    false,
    "playwright.yml must not run as a detached workflow_run",
  );

  const pwSteps = playwright.doc.jobs.e2e?.steps ?? [];
  const downloadStep = pwSteps.find((s) => s.with?.name === "github-pages-artifact");
  assert.ok(downloadStep, "playwright.yml must download github-pages-artifact");
  assert.equal(downloadStep.with?.path, "dist-pages");
  assert.equal(downloadStep.with?.["run-id"], undefined, "playwright.yml must not download from a detached run-id");

  const provenanceIdx = pwSteps.findIndex((s) => s.name === "Verify artifact provenance");
  const installIdx = pwSteps.findIndex((s) => typeof s.run === "string" && s.run.includes("playwright install"));
  assert.ok(provenanceIdx >= 0, "playwright.yml must include a Verify artifact provenance step");
  assert.ok(installIdx > provenanceIdx, "artifact provenance must be checked before browsers are installed");
});

test("artifact verification workflow is 100% read-only and never mutates PR branches", async () => {
  const workflows = await loadAllWorkflows();
  const artifactWf = workflows.find((w) => w.file === "publish-artifacts.yml");
  assert.ok(artifactWf, "publish-artifacts.yml must exist");

  assert.equal(
    artifactWf.doc.concurrency?.["cancel-in-progress"],
    true,
    "publish-artifacts.yml must enable cancel-in-progress concurrency",
  );
  assert.equal(
    artifactWf.doc.jobs.publish,
    undefined,
    "publish-artifacts.yml must not contain a branch-mutating publish job",
  );
  assert.doesNotMatch(
    artifactWf.raw,
    /artifact-finalization/,
    "publish-artifacts.yml must not reference the retired artifact-finalization writer environment",
  );

  const screenshotJob = artifactWf.doc.jobs["verify-screenshots"];
  const maritimeJob = artifactWf.doc.jobs["verify-maritime"];
  assert.ok(screenshotJob, "verify-screenshots job must exist");
  assert.ok(maritimeJob, "verify-maritime job must exist");
  assert.equal(screenshotJob.needs, "resolve-pr");
  assert.equal(maritimeJob.needs, "resolve-pr");

  const screenshotUploads = (screenshotJob.steps ?? []).filter((s) =>
    typeof s.uses === "string" && s.uses.startsWith("actions/upload-artifact@"),
  );
  const maritimeUploads = (maritimeJob.steps ?? []).filter((s) =>
    typeof s.uses === "string" && s.uses.startsWith("actions/upload-artifact@"),
  );
  assert.equal(screenshotUploads.length, 1, "verify-screenshots must upload a reviewable screenshot artifact");
  assert.equal(maritimeUploads.length, 1, "verify-maritime must upload a reviewable Maritime artifact");
});

test("deploy-pages workflow guards workflow_run to canonical main pushes and verifies provenance", async () => {
  const workflows = await loadAllWorkflows();
  const pages = workflows.find((w) => w.file === "deploy-pages.yml");
  assert.ok(pages, "deploy-pages.yml must exist");

  const promote = pages.doc.jobs.promote;
  assert.ok(promote, "deploy-pages.yml must define a promote job");
  assert.match(String(promote.if), /event == 'push'/);
  assert.match(String(promote.if), /head_branch == 'main'/);
  assert.match(String(promote.if), /head_repository\.full_name == github\.repository/);
  assert.ok(
    (promote.steps ?? []).some((s) => s.name === "Verify artifact provenance"),
    "deploy-pages.yml must verify artifact provenance before publishing",
  );
});
