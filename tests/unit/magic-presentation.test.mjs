import assert from "node:assert/strict";
import test from "node:test";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { projectState } from "../../app/domain/projection.ts";
import { deriveMagicPresentation } from "../../src/features/magic/public.ts";

function findEvent(id) {
  const event = compiledTimeline.events.find((entry) => entry.id === id);
  assert.ok(event, `Expected compiled timeline to contain ${id}`);
  return event;
}

test("deriveMagicPresentation returns a clear empty state when no spells are acquired", () => {
  const presentation = deriveMagicPresentation({ spells: [] });
  assert.equal(presentation.totalCount, 0);
  assert.equal(presentation.carlCount, 0);
  assert.equal(presentation.donutCount, 0);
  assert.deepEqual(presentation.displayedSpells, []);
  assert.equal(presentation.effectiveFilter, "ALL");
  assert.equal(
    presentation.emptyMessage,
    "No acquired spells recorded at this timeline sequence.",
  );
});

test("deriveMagicPresentation exposes all 6 authored spells at their replay boundaries with owners and sources", () => {
  const expected = [
    ["evt-f1-basic-healing-spell", "Basic healing spell", "CARL", "Crawler Menu", "Magic menu tutorial"],
    ["evt-f1-puddle-jumper-granted", "Puddle Jumper", "DONUT", "Loot Box", "Post-Juicer loot boxes"],
    ["evt-f2-protective-shell-granted", "Protective Shell", "CARL", "Equipment", "Enchanted BigBoi Boxers"],
    ["evt-f2-dungeon-book-club", "Second Chance", "DONUT", "Dungeon Book", "Dungeon Book of the Floor Club"],
    ["evt-f3-clockwork-triplicate-spell-granted", "Clockwork Triplicate", "DONUT", "Loot Box", "AI Hobby Reward"],
    ["evt-f3-wisp-armor-spell-granted", "Wisp Armor", "CARL", "Dungeon Book", "Tome of Wisp Armor"],
  ];

  for (let i = 0; i < expected.length; i++) {
    const [eventId, name, ownerLabel, sourceKindLabel, sourceName] = expected[i];
    const event = findEvent(eventId);

    const beforeState = projectState(compiledTimeline, event.sequence - 1);
    const beforePresentation = deriveMagicPresentation({ spells: beforeState.spells });
    assert.equal(beforePresentation.totalCount, i, `Before ${eventId}, expected ${i} spells`);
    assert.equal(
      beforePresentation.displayedSpells.some((s) => s.name === name),
      false,
      `${name} must not appear before seq ${event.sequence}`,
    );

    const atState = projectState(compiledTimeline, event.sequence);
    const atPresentation = deriveMagicPresentation({ spells: atState.spells });
    assert.equal(atPresentation.totalCount, i + 1, `At ${eventId}, expected ${i + 1} spells`);

    const added = atPresentation.displayedSpells.at(-1);
    assert.equal(added?.name, name);
    assert.equal(added?.ownerLabel, ownerLabel);
    assert.equal(added?.sourceKindLabel, sourceKindLabel);
    assert.equal(added?.sourceName, sourceName);
  }
});

test("deriveMagicPresentation shows both owners by default and falls back safely on replay", () => {
  const firstSpell = findEvent("evt-f1-basic-healing-spell");
  const lastSpell = findEvent("evt-f3-wisp-armor-spell-granted");

  const finalState = projectState(compiledTimeline, lastSpell.sequence);
  const allView = deriveMagicPresentation({ spells: finalState.spells });
  assert.equal(allView.effectiveFilter, "ALL");
  assert.equal(allView.totalCount, 6);
  assert.equal(allView.carlCount, 3);
  assert.equal(allView.donutCount, 3);
  assert.equal(allView.displayedSpells.length, 6);

  const carlOnly = deriveMagicPresentation({ spells: finalState.spells, filter: "carl" });
  assert.equal(carlOnly.effectiveFilter, "carl");
  assert.deepEqual(
    carlOnly.displayedSpells.map((s) => s.name),
    ["Basic healing spell", "Protective Shell", "Wisp Armor"],
  );

  const donutOnly = deriveMagicPresentation({ spells: finalState.spells, filter: "donut" });
  assert.equal(donutOnly.effectiveFilter, "donut");
  assert.deepEqual(
    donutOnly.displayedSpells.map((s) => s.name),
    ["Puddle Jumper", "Second Chance", "Clockwork Triplicate"],
  );

  // Scrubbed to seq 35 (only Carl has a spell): requesting "donut" falls back to "ALL"
  const earlyState = projectState(compiledTimeline, firstSpell.sequence);
  const earlyFallback = deriveMagicPresentation({ spells: earlyState.spells, filter: "donut" });
  assert.equal(earlyFallback.effectiveFilter, "ALL");
  assert.equal(earlyFallback.displayedSpells.length, 1);
  assert.equal(earlyFallback.displayedSpells[0].ownerLabel, "CARL");
});

test("deriveMagicPresentation preserves distinct keys when the same spell is owned by both Carl and Donut", () => {
  const presentation = deriveMagicPresentation({
    spells: [
      {
        spellId: "spell-second-chance",
        name: "Second Chance",
        owner: "donut",
        abilityKind: "spell",
        acquisitionSource: { kind: "dungeon-book", name: "Dungeon Book of the Floor Club" },
      },
      {
        spellId: "spell-second-chance",
        name: "Second Chance",
        owner: "carl",
        abilityKind: "spell",
        acquisitionSource: { kind: "dungeon-book", name: "Dungeon Book of the Floor Club" },
      },
    ],
  });

  assert.deepEqual(
    presentation.displayedSpells.map((s) => s.key),
    ["spell-second-chance:donut", "spell-second-chance:carl"],
  );
});
