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
  assert.equal(presentation.selectedSpellView, undefined);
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
    const beforePresentation = deriveMagicPresentation({
      spells: beforeState.spells,
      filter: "ALL",
    });
    assert.equal(beforePresentation.totalCount, i, `Before ${eventId}, expected ${i} spells`);
    assert.equal(
      beforePresentation.displayedSpells.some((s) => s.name === name),
      false,
      `${name} must not appear before seq ${event.sequence}`,
    );

    const atState = projectState(compiledTimeline, event.sequence);
    const atPresentation = deriveMagicPresentation({
      spells: atState.spells,
      filter: "ALL",
      selectedSpellKey: atState.spells.at(-1)
        ? `${atState.spells.at(-1).spellId}:${atState.spells.at(-1).owner}`
        : undefined,
      events: compiledTimeline.events,
      selectedSequence: event.sequence,
    });
    assert.equal(atPresentation.totalCount, i + 1, `At ${eventId}, expected ${i + 1} spells`);

    const added = atPresentation.displayedSpells.at(-1);
    assert.equal(added?.name, name);
    assert.equal(added?.ownerLabel, ownerLabel);
    assert.equal(added?.sourceKindLabel, sourceKindLabel);
    assert.equal(added?.sourceName, sourceName);
    assert.ok(atPresentation.selectedSpellView?.provenanceNote?.includes(event.summary));
  }
});

test("deriveMagicPresentation defaults to CARL with CARL | DONUT | ALL tab order and replay-safe fallback", () => {
  const firstSpell = findEvent("evt-f1-basic-healing-spell");
  const lastSpell = findEvent("evt-f3-wisp-armor-spell-granted");

  const finalState = projectState(compiledTimeline, lastSpell.sequence);
  const defaultView = deriveMagicPresentation({ spells: finalState.spells });
  assert.equal(defaultView.effectiveFilter, "carl");
  assert.equal(defaultView.totalCount, 6);
  assert.equal(defaultView.carlCount, 3);
  assert.equal(defaultView.donutCount, 3);
  assert.deepEqual(
    defaultView.tabs.map((t) => t.id),
    ["carl", "donut", "ALL"],
  );
  assert.deepEqual(
    defaultView.displayedSpells.map((s) => s.name),
    ["Basic healing spell", "Protective Shell", "Wisp Armor"],
  );

  const donutView = deriveMagicPresentation({ spells: finalState.spells, filter: "donut" });
  assert.equal(donutView.effectiveFilter, "donut");
  assert.deepEqual(
    donutView.displayedSpells.map((s) => s.name),
    ["Puddle Jumper", "Second Chance", "Clockwork Triplicate"],
  );

  const allView = deriveMagicPresentation({ spells: finalState.spells, filter: "ALL" });
  assert.equal(allView.effectiveFilter, "ALL");
  assert.equal(allView.displayedSpells.length, 6);

  // Scrubbed to seq 35 (only Carl has a spell): requesting "donut" falls back to "ALL"
  const earlyState = projectState(compiledTimeline, firstSpell.sequence);
  const earlyFallback = deriveMagicPresentation({ spells: earlyState.spells, filter: "donut" });
  assert.equal(earlyFallback.effectiveFilter, "ALL");
  assert.equal(earlyFallback.displayedSpells.length, 1);
  assert.equal(earlyFallback.displayedSpells[0].ownerLabel, "CARL");
});

test("Spell Inspector renders sourced canon fields and marks unestablished fields as Unstated", () => {
  const presentation = deriveMagicPresentation({
    filter: "ALL",
    spells: [
      {
        spellId: "spell-puddle-jumper",
        name: "Puddle Jumper",
        owner: "donut",
        abilityKind: "spell",
        acquisitionSource: { kind: "loot-box", name: "Post-Juicer loot boxes" },
        level: 5,
        manaCost: "20 MP",
        castDelay: "2s",
        cooldown: "5 hours",
      },
      {
        spellId: "spell-basic-healing",
        name: "Basic healing spell",
        owner: "carl",
        abilityKind: "spell",
        acquisitionSource: { kind: "crawler-menu", name: "Magic menu tutorial" },
      },
    ],
    selectedSpellKey: "spell-puddle-jumper:donut",
  });

  const rows = Object.fromEntries(
    presentation.selectedSpellView.metadataRows.map((row) => [row.label, row]),
  );
  assert.equal(rows["LEVEL"].value, "Level 5");
  assert.equal(rows["LEVEL"].unstated, false);
  assert.equal(rows["MANA COST"].value, "20 MP");
  assert.equal(rows["CAST DELAY"].value, "2s");
  assert.equal(rows["COOLDOWN"].value, "5 hours");
  assert.equal(rows["DURATION"].value, "Unstated");
  assert.equal(rows["DURATION"].unstated, true);
  assert.equal(rows["EFFECT"].value, "Unstated");
  assert.equal(rows["EFFECT"].unstated, true);
});

test("deriveMagicPresentation preserves distinct keys when the same spell is owned by both Carl and Donut", () => {
  const presentation = deriveMagicPresentation({
    filter: "ALL",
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
