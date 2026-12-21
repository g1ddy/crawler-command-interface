#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { load as parseYaml } from "js-yaml";

const repoRoot = resolve(process.cwd());
const workflowsDir = join(repoRoot, ".github", "workflows");

function runCommand(command, args, allowedExitCodes = [0]) {
  const result = spawnSync(command, args, {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: "pipe",
  });

  if (result.error) {
    throw result.error;
  }

  if (!allowedExitCodes.includes(result.status)) {
    const details = [result.stdout, result.stderr].filter(Boolean).join("\n").trim();
    throw new Error(
      `Command "${command} ${args.join(" ")}" failed with exit code ${result.status}.\n${details}`,
    );
  }

  return result;
}

// 1. Parse every workflow YAML cleanly using js-yaml.
const workflowFiles = readdirSync(workflowsDir)
  .filter((name) => name.endsWith(".yml") || name.endsWith(".yaml"))
  .sort();

if (workflowFiles.length === 0) {
  throw new Error("No workflow files found under .github/workflows/");
}

for (const file of workflowFiles) {
  const fullPath = join(workflowsDir, file);
  const parsed = parseYaml(readFileSync(fullPath, "utf8"));
  if (!parsed || typeof parsed !== "object" || !parsed.jobs || !parsed.on) {
    throw new Error(`Workflow ${file} did not parse into a valid GitHub Actions object.`);
  }
}
console.log(`✅ Parsed ${workflowFiles.length} workflow YAML files cleanly.`);

// 2. Verify canonical screenshot inventory contract (same check as verify-screenshots job).
runCommand("node", [
  "--experimental-strip-types",
  "tests/screenshots/canonical-screenshots.ts",
  "--verify-canonical",
]);
console.log("✅ Canonical screenshot set verification passed.");

// 3. Verify Maritime artifact integrity contract (same check as verify-maritime job).
runCommand("node", ["scripts/validate-maritime-artifacts.mjs"]);
console.log("✅ Maritime artifact integrity check passed.");

// 4. Smoke-check Maritime drift comparator exit-code contract (0 = unchanged, 1 = substantive change).
const driftCheck = runCommand("node", ["scripts/has-substantive-maritime-changes.mjs"], [0, 1]);
console.log(
  `✅ Maritime drift comparator exited with expected status ${driftCheck.status} (${driftCheck.status === 0 ? "no substantive changes" : "substantive changes detected"}).`,
);

console.log("✅ Local workflow artifact smoke test passed.");
