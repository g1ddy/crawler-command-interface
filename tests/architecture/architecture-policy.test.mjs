import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { analyzeArchitecture } from "../../scripts/check-architecture.mjs";

const policy = JSON.parse(fs.readFileSync(new URL("../../architecture-policy.json", import.meta.url), "utf8"));

function analyze(files, overrides = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "crawler-architecture-"));
  fs.writeFileSync(path.join(root, "tsconfig.json"), JSON.stringify({
    compilerOptions: { moduleResolution: "bundler", paths: { "@/*": ["./*"] } },
  }));
  for (const [file, contents] of Object.entries(files)) {
    fs.mkdirSync(path.join(root, path.dirname(file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), contents);
  }
  return analyzeArchitecture(root, { ...policy, ...overrides });
}

const forbidden = [
  ["domain-must-not-depend-on-ui", "app/domain/model.ts", "../../src/features/crawler/View", "src/features/crawler/View.tsx"],
  ["domain-must-not-depend-on-ui", "app/domain/model.ts", "../../src/shell/Nav", "src/shell/Nav.ts"],
  ["domain-must-not-depend-on-ui", "app/domain/model.ts", "../../src/application/actions", "src/application/actions.ts"],
  ["domain-must-not-depend-on-ui", "app/domain/model.ts", "../chatgpt-auth", "app/chatgpt-auth.ts"],
  ["shared-must-remain-generic", "src/shared/ui/Panel.ts", "../../features/crawler/View", "src/features/crawler/View.tsx"],
  ["shared-must-remain-generic", "src/shared/ui/Panel.ts", "../../shell/Nav", "src/shell/Nav.ts"],
  ["shared-must-remain-generic", "src/shared/ui/Panel.ts", "../../application/actions", "src/application/actions.ts"],
  ["shared-must-remain-generic", "src/shared/ui/Panel.ts", "../../../app/domain/types", "app/domain/types.ts"],
  ["shared-must-remain-generic", "src/shared/ui/Panel.ts", "../../CrawlerApp", "src/CrawlerApp.tsx"],
  ["shared-must-remain-generic", "src/shared/ui/Panel.ts", "../../main.pages", "src/main.pages.tsx"],
  ["features-must-not-depend-on-shell", "src/features/crawler/View.ts", "../../shell/Nav", "src/shell/Nav.ts"],
  ["application-must-not-depend-on-ui", "src/application/actions.ts", "../features/crawler/View", "src/features/crawler/View.tsx"],
  ["application-must-not-depend-on-ui", "src/application/actions.ts", "../shell/Nav", "src/shell/Nav.ts"],
  ["application-must-not-depend-on-ui", "src/application/actions.ts", "../../app/chatgpt-auth", "app/chatgpt-auth.ts"],
  ["application-must-not-depend-on-ui", "src/application/actions.ts", "../CrawlerApp", "src/CrawlerApp.tsx"],
  ["application-must-not-depend-on-ui", "src/application/actions.ts", "../main.pages", "src/main.pages.tsx"],
  ["application-must-not-depend-on-react", "src/application/actions.ts", "react", null],
  ["shared-browser-must-not-depend-on-host", "src/CrawlerApp.tsx", "../app/chatgpt-auth", "app/chatgpt-auth.ts"],
  ["features-must-use-public-contracts", "src/features/inventory/View.ts", "../timeline/private", "src/features/timeline/private.ts"],
  ["semantic-must-not-depend-on-react", "src/presentation/semantic/public.ts", "react", null],
  ["semantic-must-not-depend-on-features", "src/presentation/semantic/public.ts", "../../features/timeline/public", "src/features/timeline/public.ts"],
  ["shell-must-not-depend-on-feature-internals", "src/shell/ActiveFeatureView.tsx", "../features/quests/QuestsView", "src/features/quests/QuestsView.tsx"],
  ["shell-must-not-depend-on-feature-internals", "src/shell/overlays/WorkspaceOverlays.tsx", "../../features/timeline/history/TimelineHistory", "src/features/timeline/history/TimelineHistory.tsx"],
  ["shell-must-not-depend-on-feature-internals", "src/shell/replay/TimelineControls.tsx", "../../features/timeline/evidence/evidencePresentation", "src/features/timeline/evidence/evidencePresentation.ts"],
  ["application-must-not-depend-on-ui", "src/application/crawler-session-controller.ts", "../features/timeline/replay-presentation", "src/features/timeline/replay-presentation.ts"],
];

for (const [rule, from, specifier, target] of forbidden) {
  test(`rejects ${rule}`, () => {
    const files = { [from]: `import ${target ? "{} from " : ""}${JSON.stringify(specifier)};` };
    if (target) files[target] = "export {};";
    assert.ok(analyze(files).some((violation) => violation.rule === rule));
  });
}

test("rejects Node-only authoring code reachable from a browser runtime root", () => {
  const violations = analyze({
    "src/CrawlerApp.tsx": 'import "../app/domain/raw-loader";',
    "app/domain/raw-loader.ts": 'import fs from "node:fs";',
  });
  assert.ok(violations.some(({ rule }) => rule === "runtime-must-not-reach-node-authoring"));
  assert.ok(violations.some(({ rule }) => rule === "runtime-must-not-import-node-builtins"));
});

test("rejects runtime imports of build scripts and follows their dependencies", () => {
  const violations = analyze({
    "src/CrawlerApp.tsx": 'import "../scripts/build-helper.mjs";',
    "scripts/build-helper.mjs": 'import "./nested.mjs";',
    "scripts/nested.mjs": 'import fs from "fs";',
  });
  assert.ok(violations.some(({ rule, to }) => rule === "runtime-must-not-reach-node-authoring" && to === "scripts/build-helper.mjs"));
  assert.ok(violations.some(({ rule, from }) => rule === "runtime-must-not-import-node-builtins" && from === "scripts/nested.mjs"));
});

test("resolves relative non-TypeScript assets as local policy edges", () => {
  const violations = analyze({
    "src/CrawlerApp.tsx": 'import "../app/host.css";',
    "app/host.css": ":root { color: red; }",
  });
  assert.ok(violations.some(({ rule, to }) => rule === "shared-browser-must-not-depend-on-host" && to === "app/host.css"));
});

test("rejects feature dependencies on application composition roots", () => {
  for (const [target, specifier] of [
    ["src/CrawlerApp.tsx", "../../CrawlerApp"],
    ["src/main.pages.tsx", "../../main.pages"],
  ]) {
    const violations = analyze({
      "src/features/inventory/View.ts": `import ${JSON.stringify(specifier)};`,
      [target]: "export {};",
    });
    assert.ok(violations.some(({ rule }) => rule === "features-must-not-depend-on-composition"), target);
  }
});

test("resolves configured path aliases before enforcing local boundaries", () => {
  const violations = analyze({
    "src/features/crawler/View.ts": 'import "@/src/shell/Nav";',
    "src/shell/Nav.ts": "export {};",
  });
  assert.ok(violations.some(({ rule }) => rule === "features-must-not-depend-on-shell"));
});

test("keeps installed packages external after TypeScript resolves them", () => {
  const violations = analyze({
    "src/application/actions.ts": 'import React from "react";',
    "node_modules/react/package.json": JSON.stringify({ name: "react", version: "1.0.0", types: "index.d.ts" }),
    "node_modules/react/index.d.ts": "declare const React: unknown; export default React;",
  });
  const violation = violations.find(({ rule }) => rule === "application-must-not-depend-on-react");
  assert.equal(violation?.to, null);
  assert.equal(violation?.external, true);
});

test("treats Vinext route modules as Worker runtime roots", () => {
  for (const route of ["app/page.tsx", "app/layout.tsx"]) {
    const violations = analyze({
      [route]: 'import "./route-helper";',
      "app/route-helper.ts": 'import "./domain/raw-loader";',
      "app/domain/raw-loader.ts": "export {};",
    });
    assert.ok(violations.some(({ rule }) => rule === "runtime-must-not-reach-node-authoring"), route);
  }
});

test("rejects bare and node-prefixed built-in module specifiers in runtime code", () => {
  for (const specifier of ["fs", "fs/promises", "node:fs", "node:fs/promises", "path", "crypto"]) {
    const violations = analyze({ "src/CrawlerApp.tsx": `import ${JSON.stringify(specifier)};` });
    assert.ok(violations.some(({ rule }) => rule === "runtime-must-not-import-node-builtins"), specifier);
  }
});

test("allows domain dependencies and an explicit feature public contract", () => {
  assert.deepEqual(analyze({
    "src/features/inventory/View.ts": 'import { Badge } from "../timeline/public"; import type {} from "../../../app/domain/types";',
    "src/features/timeline/public.ts": 'export { Badge } from "./Badge";',
    "src/features/timeline/Badge.ts": "export const Badge = 1;",
    "app/domain/types.ts": "export {};",
  }), []);
});

test("features may consume only focused application contracts", () => {
  const violations = analyze({
    "src/features/inventory/View.ts": 'import {} from "../../application/crawler-actions";',
    "src/application/crawler-actions.ts": "export {};",
  });
  assert.ok(violations.some(({ rule }) => rule === "features-must-use-action-contracts"));
});

test("allows shell imports through feature public.ts and public.tsx barrels", () => {
  assert.deepEqual(analyze({
    "src/shell/ActiveFeatureView.tsx": [
      'import { deriveQuestsPresentation } from "../features/quests/public.ts";',
      'import { QuestsView } from "../features/quests/public.tsx";',
      'void deriveQuestsPresentation; void QuestsView;',
    ].join("\n"),
    "src/features/quests/public.ts": "export const deriveQuestsPresentation = () => ({});",
    "src/features/quests/public.tsx": "export const QuestsView = () => null;",
  }), []);
});

test("enforces tsx-must-not-import-domain-runtime strictly on runtime edges while permitting type-only imports", () => {
  const domainStub = "export interface Foo { id: string; } export const bar = () => 1;";

  // Runtime value import -> rejected
  const runtimeViolations = analyze({
    "src/features/example/View.tsx": 'import { bar } from "../../../app/domain/mod"; void bar;',
    "app/domain/mod.ts": domainStub,
  });
  assert.ok(runtimeViolations.some(({ rule }) => rule === "tsx-must-not-import-domain-runtime"));

  // Mixed type + runtime named import -> rejected
  const mixedViolations = analyze({
    "src/features/example/View.tsx": 'import { type Foo, bar } from "../../../app/domain/mod"; void bar; export type { Foo };',
    "app/domain/mod.ts": domainStub,
  });
  assert.ok(mixedViolations.some(({ rule }) => rule === "tsx-must-not-import-domain-runtime"));

  // Dynamic import -> rejected
  const dynamicViolations = analyze({
    "src/features/example/View.tsx": 'export const load = () => import("../../../app/domain/mod");',
    "app/domain/mod.ts": domainStub,
  });
  assert.ok(dynamicViolations.some(({ rule }) => rule === "tsx-must-not-import-domain-runtime"));

  // import type -> allowed
  assert.deepEqual(analyze({
    "src/features/example/View.tsx": 'import type { Foo } from "../../../app/domain/mod"; export type Bar = Foo;',
    "app/domain/mod.ts": domainStub,
  }), []);

  // All-inline-type named import -> allowed
  assert.deepEqual(analyze({
    "src/features/example/View.tsx": 'import { type Foo } from "../../../app/domain/mod"; export type Bar = Foo;',
    "app/domain/mod.ts": domainStub,
  }), []);

  // export type re-export -> allowed
  assert.deepEqual(analyze({
    "src/features/example/View.tsx": 'export type { Foo } from "../../../app/domain/mod";',
    "app/domain/mod.ts": domainStub,
  }), []);
});
