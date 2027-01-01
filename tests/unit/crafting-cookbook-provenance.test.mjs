import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { loadResearchClaimDocument } from "../../app/domain/research-loader.ts";
import { deriveItemProvenancePresentation } from "../../src/features/inventory/provenance/provenance-presentation.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");

test("all nine Floors 1–9 crafting-cookbook-research.yaml ledgers validate cleanly", () => {
  let totalClaims = 0;
  for (let floor = 1; floor <= 9; floor++) {
    const ledgerPath = path.join(
      REPO_ROOT,
      `data/raw/research/floor-${floor}/crafting-cookbook-research.yaml`,
    );
    const doc = loadResearchClaimDocument(ledgerPath);
    assert.equal(doc.floor, floor);
    assert.ok(doc.sources.length > 0, `Floor ${floor} should have sources`);
    assert.ok(doc.claims.length > 0, `Floor ${floor} should have claims`);
    totalClaims += doc.claims.length;
  }
  assert.equal(totalClaims, 85);
});

test("compiled timeline preserves crafting provenance across Floors 2–6 ItemCrafted events", () => {
  const timeline = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, "data/compiled-timeline.json"), "utf8"),
  );

  const craftedEvents = timeline.events.filter((e) => e.type === "ItemCrafted");
  assert.equal(craftedEvents.length, 11);

  for (const evt of craftedEvents) {
    assert.ok(evt.crafting, `${evt.id} should carry crafting provenance`);
    assert.ok(
      typeof evt.crafting.workstation === "string" && evt.crafting.workstation.length > 0,
      `${evt.id} should specify workstation`,
    );
    if (evt.crafting.inputs !== undefined) {
      assert.ok(
        Array.isArray(evt.crafting.inputs) && evt.crafting.inputs.length > 0,
        `${evt.id} should specify non-empty inputs when present`,
      );
    }
    assert.ok(
      typeof evt.crafting.recipeSource === "string" && evt.crafting.recipeSource.length > 0,
      `${evt.id} should specify recipeSource`,
    );
  }

  // F5-CRF-005 marks Banger Sphere inputs as unstated; keep crafting.inputs omitted
  const bangerSpheres = timeline.events.find((e) => e.id === "evt-f5-banger-spheres-crafted");
  assert.equal(bangerSpheres?.crafting?.inputs, undefined);

  // Verify Floor 6 Charm Animal Potion craft -> consume lifecycle
  const charmCrafted = timeline.events.find((e) => e.id === "evt-f6-charm-animal-potion-acquired");
  const charmConsumed = timeline.events.find((e) => e.id === "evt-f6-charm-animal-potion-consumed");
  assert.equal(charmCrafted?.type, "ItemCrafted");
  assert.equal(charmConsumed?.type, "ItemConsumed");
  assert.ok(charmCrafted.sequence < charmConsumed.sequence);

  // Verify ItemProvenanceDrawer presentation extracts crafting metadata
  const jugEvt = timeline.events.find((e) => e.id === "evt-f2-jug-o-boom-crafted");
  const presentation = deriveItemProvenancePresentation(
    {
      instanceId: jugEvt.item.instanceId,
      itemId: jugEvt.item.itemId,
      name: jugEvt.item.name,
      icon: "◆",
      rarity: "common",
      category: "crafting",
      quantity: 1,
      maxStack: "NOT SOURCED",
      value: 0,
      description: "",
      acquiredAtSequence: jugEvt.sequence,
      source: "Floor 2",
      isLocked: false,
      isEquipped: false,
    },
    timeline.events,
    { selectedSequence: jugEvt.sequence },
  );
  assert.equal(presentation.crafting?.workstation, "Field-crafted");
  assert.match(presentation.crafting?.inputsLabel ?? "", /Rev-Up Toilet-Grade Moonshine/);
  assert.match(presentation.crafting?.recipeSource ?? "", /Dungeonpreneur/);

  // Before crafting sequence, crafting metadata is not leaked
  const before = deriveItemProvenancePresentation(
    {
      instanceId: jugEvt.item.instanceId,
      itemId: jugEvt.item.itemId,
      name: jugEvt.item.name,
      icon: "◆",
      rarity: "common",
      category: "crafting",
      quantity: 1,
      maxStack: "NOT SOURCED",
      value: 0,
      description: "",
      acquiredAtSequence: jugEvt.sequence,
      source: "Floor 2",
      isLocked: false,
      isEquipped: false,
    },
    timeline.events,
    { selectedSequence: jugEvt.sequence - 1 },
  );
  assert.equal(before.crafting, undefined);
});
