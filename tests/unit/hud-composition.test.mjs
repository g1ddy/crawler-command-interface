import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { deriveHudComposition, formatFloorDisplay } from "../../src/shell/hud/public.ts";
import { createInitialState, projectObservations, projectState } from "../../app/domain/projection.ts";
import { derivePartyPresentation } from "../../src/features/party/public.ts";
import { derivePetPresentation, derivePetPresentationSummary } from "../../src/features/pet/public.ts";

test("formatFloorDisplay enforces exact floor title formatting rules", () => {
  // Ordinal 3 plus title Third Floor -> FLOOR 3
  assert.equal(formatFloorDisplay("Third Floor", 3), "FLOOR 3");

  // Ordinal 3 plus title Floor 3 -> FLOOR 3
  assert.equal(formatFloorDisplay("Floor 3", 3), "FLOOR 3");

  // Ordinal 3 plus a distinct title Over City -> FLOOR 3 · OVER CITY
  assert.equal(formatFloorDisplay("Over City", 3), "FLOOR 3 · OVER CITY");

  // Title-only input -> uppercased title
  assert.equal(formatFloorDisplay("Descent"), "DESCENT");

  // Empty title -> empty output
  assert.equal(formatFloorDisplay(""), "");

  // The existing all-floors case
  assert.equal(formatFloorDisplay("All Floors (Whole Story)", "all"), "ALL FLOORS (WHOLE STORY)");
});

test("deriveHudComposition compiles renderer-neutral model for initial live state", () => {
  const state = createInitialState();
  const observations = projectObservations({ observations: [], events: [] }, 0);
  const composition = deriveHudComposition({
    projectedState: state,
    projectedObservations: observations,
    activeCountdown: null,
    sequence: 0,
    floorHudTitle: "FLOOR 1",
  });
  assert.equal(composition.system.floorTitle, "FLOOR 1");
  assert.equal(composition.urgency.activeCountdown, null);
  assert.equal(composition.urgency.formattedLabel, "");
  assert.doesNotMatch(composition.urgency.formattedLabel, /Collapse time unavailable|NO SOURCED COUNTDOWN|EXACT TIME/);
  assert.equal(composition.attention.totalNotificationsCount, 0);
  assert.equal(composition.attention.hasActiveAlerts, false);
  assert.equal(composition.progression.level, null);
  assert.equal(composition.progression.valueDisplay, "LVL —");
});


test("persistent level follows selected-sequence source observations without leaking future levels", () => {
  const rawTimeline = JSON.parse(fs.readFileSync("data/compiled-timeline.json", "utf8"));
  const level13Event = rawTimeline.events.find((event) => event.id === "evt-f2-level-13");
  assert.ok(level13Event, "evt-f2-level-13 exists in compiled timeline");

  const beforeLevel13 = level13Event.sequence - 1;
  const atLevel13 = level13Event.sequence;
  const stateBefore = projectState(rawTimeline, beforeLevel13);
  const observationsBefore = projectObservations(rawTimeline, beforeLevel13);
  const before = deriveHudComposition({
    projectedState: stateBefore,
    projectedObservations: observationsBefore,
    activeCountdown: null,
    sequence: beforeLevel13,
    floorHudTitle: "Third Floor",
  });
  assert.equal(before.progression.valueDisplay, "LVL 12");

  const stateAt = projectState(rawTimeline, atLevel13);
  const observationsAt = projectObservations(rawTimeline, atLevel13);
  const at = deriveHudComposition({
    projectedState: stateAt,
    projectedObservations: observationsAt,
    activeCountdown: null,
    sequence: atLevel13,
    floorHudTitle: "Third Floor",
  });
  assert.equal(at.progression.valueDisplay, "LVL 13");

  const initialState = projectState(rawTimeline, 1);
  const initialObservations = projectObservations(rawTimeline, 1);
  const initial = deriveHudComposition({
    projectedState: initialState,
    projectedObservations: initialObservations,
    activeCountdown: null,
    sequence: 1,
    floorHudTitle: "First Floor",
  });
  assert.equal(initial.progression.valueDisplay, "LVL —");

  const level27Event = rawTimeline.events.find((event) => event.id === "evt-f3-carl-level-27");
  assert.ok(level27Event, "evt-f3-carl-level-27 exists in compiled timeline");

  const beforeLevel27 = deriveHudComposition({
    projectedState: projectState(rawTimeline, level27Event.sequence - 1),
    projectedObservations: projectObservations(rawTimeline, level27Event.sequence - 1),
    activeCountdown: null,
    sequence: level27Event.sequence - 1,
    floorHudTitle: "Over City",
  });
  assert.equal(beforeLevel27.progression.valueDisplay, "LVL 13");

  const atLevel27 = deriveHudComposition({
    projectedState: projectState(rawTimeline, level27Event.sequence),
    projectedObservations: projectObservations(rawTimeline, level27Event.sequence),
    activeCountdown: null,
    sequence: level27Event.sequence,
    floorHudTitle: "Over City",
  });
  assert.equal(atLevel27.progression.level, 27);
  assert.equal(atLevel27.progression.valueDisplay, "LVL 27");
});

test("deriveHudComposition exposes active countdown state without inventing urgency policies", () => {
  const state = createInitialState();
  const observations = projectObservations({ observations: [], events: [] }, 10);
  const activeCountdown = {
    countdownId: "collapse-01",
    label: "LEVEL COLLAPSE",
    formattedLabel: "LEVEL COLLAPSE IN 10:00",
    formattedTime: "10:00",
    remainingSeconds: 600,
    status: "observed",
    lifecycleStatus: "active",
    isStale: false,
    targetSequence: 200,
  };
  const composition = deriveHudComposition({
    projectedState: state,
    projectedObservations: observations,
    activeCountdown,
    sequence: 10,
    floorHudTitle: "FLOOR 1",
  });
  assert.deepEqual(composition.urgency.activeCountdown, activeCountdown);
  assert.equal(composition.urgency.formattedLabel, "10:00");
  assert.equal(composition.urgency.lifecycleStatus, "active");
});

test("deriveHudComposition exposes explicit command-driven attention motionIntents", () => {
  const state = createInitialState();
  const observations = projectObservations({ observations: [], events: [] }, 0);

  // Initial call without motion intents -> undefined
  const c1 = deriveHudComposition({
    projectedState: state,
    projectedObservations: observations,
    activeCountdown: null,
    sequence: 0,
    floorHudTitle: "FLOOR 1",
  });
  assert.equal(c1.attention.motionIntent, undefined);

  // Explicit attention motion intent passed
  const c4 = deriveHudComposition({
    projectedState: state,
    projectedObservations: observations,
    activeCountdown: null,
    sequence: 1,
    floorHudTitle: "FLOOR 1",
    attentionMotionIntent: "attention",
  });
  assert.equal(c4.attention.motionIntent, "attention");
});

test("feature presentation preserves not-established party state and not-established pet state", () => {
  const partyPresentation = derivePartyPresentation({ party: undefined });
  assert.equal(partyPresentation.status, "not-established");
  assert.equal(partyPresentation.hasParty, false);
  assert.equal(partyPresentation.memberBadgeLabel, "NOT ESTABLISHED");

  const petPresentation = derivePetPresentation({ pets: [] });
  assert.equal(petPresentation.status, "not-established");
  assert.equal(petPresentation.hasPets, false);
  assert.equal(petPresentation.petCount, 0);
  assert.equal(petPresentation.badgeLabel, "NOT ESTABLISHED");
});

test("integration: deriveHudComposition with derivePetPresentationSummary across promoted timeline sequences", () => {
  const rawTimeline = JSON.parse(fs.readFileSync("data/compiled-timeline.json", "utf8"));
  const seqAcquired = rawTimeline.events.find((e) => e.id === "evt-f2-mongo-acquired")?.sequence;
  const seqHostility = rawTimeline.events.find((e) => e.id === "evt-f2-mongo-hostility-changed")?.sequence;
  const seqBonded = rawTimeline.events.find((e) => e.id === "evt-f2-mongo-bonded")?.sequence;
  assert.ok(seqAcquired && seqHostility && seqBonded, "Mongo lifecycle events exist in compiled timeline");
  const seqAfterBonded = seqBonded + 1;

  // 1. Seq 1: Pre-acquisition state (replay mode)
  const state1 = projectState(rawTimeline, 1);
  const obs1 = projectObservations(rawTimeline, 1);
  const petSummary1 = derivePetPresentationSummary({
    pets: state1.pets,
    events: rawTimeline.events,
    currentSeq: 1,
    isLivePetTransition: false,
  });
  const comp1 = deriveHudComposition({
    projectedState: state1,
    projectedObservations: obs1,
    activeCountdown: null,
    sequence: 1,
    floorHudTitle: "FLOOR 1",
    petSummary: petSummary1,
  });

  assert.equal(comp1.pet?.hasPets, false);
  assert.equal(comp1.pet?.semantics.status, "not-established");
  assert.equal(comp1.pet?.primaryPet, undefined);

  // 2. PetAcquired (historical replay vs live transition)
  const state116 = projectState(rawTimeline, seqAcquired);
  const obs116 = projectObservations(rawTimeline, seqAcquired);

  // 2a. Replay scrubbing at PetAcquired
  const petSummary116Replay = derivePetPresentationSummary({
    pets: state116.pets,
    events: rawTimeline.events,
    currentSeq: seqAcquired,
    isLivePetTransition: false,
  });
  const comp116Replay = deriveHudComposition({
    projectedState: state116,
    projectedObservations: obs116,
    activeCountdown: null,
    sequence: seqAcquired,
    floorHudTitle: "FLOOR 2",
    petSummary: petSummary116Replay,
  });

  assert.equal(comp116Replay.pet?.hasPets, true);
  assert.equal(comp116Replay.pet?.semantics.status, "present");
  assert.equal(comp116Replay.pet?.semantics.change, "newly-established");
  assert.equal(comp116Replay.pet?.motionIntent, undefined); // Replay mode -> no motion intent!
  assert.equal(comp116Replay.pet?.primaryPet?.species, "mongoliensis");

  // 2b. Live transition at PetAcquired
  const petSummary116Live = derivePetPresentationSummary({
    pets: state116.pets,
    events: rawTimeline.events,
    currentSeq: seqAcquired,
    isLivePetTransition: true,
  });
  assert.equal(petSummary116Live.semantics.status, "present");
  assert.equal(petSummary116Live.semantics.change, "newly-established");
  assert.equal(petSummary116Live.motionIntent, "established"); // Live transition -> motion intent emitted!

  // 3. PetHostilityChanged
  const state117 = projectState(rawTimeline, seqHostility);
  const obs117 = projectObservations(rawTimeline, seqHostility);
  const petSummary117 = derivePetPresentationSummary({
    pets: state117.pets,
    events: rawTimeline.events,
    currentSeq: seqHostility,
    isLivePetTransition: false,
  });
  const comp117 = deriveHudComposition({
    projectedState: state117,
    projectedObservations: obs117,
    activeCountdown: null,
    sequence: seqHostility,
    floorHudTitle: "FLOOR 2",
    petSummary: petSummary117,
  });

  assert.equal(comp117.pet?.semantics.status, "present");
  assert.equal(comp117.pet?.semantics.change, "changed");
  assert.equal(comp117.pet?.motionIntent, undefined);
  assert.equal(comp117.pet?.primaryPet?.hostilityState, "non-hostile");

  // 4. PetBonded (Mongo, Royal Steed)
  const state118 = projectState(rawTimeline, seqBonded);
  const obs118 = projectObservations(rawTimeline, seqBonded);
  const petSummary118 = derivePetPresentationSummary({
    pets: state118.pets,
    events: rawTimeline.events,
    currentSeq: seqBonded,
    isLivePetTransition: false,
  });
  const comp118 = deriveHudComposition({
    projectedState: state118,
    projectedObservations: obs118,
    activeCountdown: null,
    sequence: seqBonded,
    floorHudTitle: "FLOOR 2",
    petSummary: petSummary118,
  });

  assert.equal(comp118.pet?.semantics.status, "present");
  assert.equal(comp118.pet?.semantics.change, "changed");
  assert.equal(comp118.pet?.motionIntent, undefined);
  assert.equal(comp118.pet?.primaryPet?.displayName, "Mongo");
  assert.equal(comp118.pet?.primaryPet?.formattedTitle, "«Royal Steed»");

  // 5. After PetBonded (next event e.g. AchievementUnlocked)
  const state119 = projectState(rawTimeline, seqAfterBonded);
  const obs119 = projectObservations(rawTimeline, seqAfterBonded);
  const petSummary119 = derivePetPresentationSummary({
    pets: state119.pets,
    events: rawTimeline.events,
    currentSeq: seqAfterBonded,
    isLivePetTransition: false,
  });
  const comp119 = deriveHudComposition({
    projectedState: state119,
    projectedObservations: obs119,
    activeCountdown: null,
    sequence: seqAfterBonded,
    floorHudTitle: "FLOOR 2",
    petSummary: petSummary119,
  });

  assert.equal(comp119.pet?.semantics.status, "present");
  assert.equal(comp119.pet?.semantics.change, undefined); // No longer marked newly-established or changed!
  assert.equal(comp119.pet?.motionIntent, undefined);

  // 6. Floor 3 Entry (evt-f3-entered)
  // Mongo persists as bonded from Floor 2 across the floor descent boundary
  const seqFloor3Entry = rawTimeline.events.find((e) => e.id === "evt-f3-entered")?.sequence;
  assert.ok(seqFloor3Entry, "evt-f3-entered exists in compiled timeline");
  const state124 = projectState(rawTimeline, seqFloor3Entry);
  const obs124 = projectObservations(rawTimeline, seqFloor3Entry);
  const petSummary124 = derivePetPresentationSummary({
    pets: state124.pets,
    events: rawTimeline.events,
    currentSeq: seqFloor3Entry,
    isLivePetTransition: false,
  });
  const comp124 = deriveHudComposition({
    projectedState: state124,
    projectedObservations: obs124,
    activeCountdown: null,
    sequence: seqFloor3Entry,
    floorHudTitle: "FLOOR 3",
    petSummary: petSummary124,
  });

  assert.equal(comp124.pet?.hasPets, true);
  assert.equal(comp124.pet?.semantics.status, "present");
  assert.equal(comp124.pet?.semantics.change, undefined); // NarrativeEvent on Floor 3 entry -> no Pet change
  assert.equal(comp124.pet?.motionIntent, undefined);
  assert.equal(comp124.pet?.primaryPet?.displayName, "Mongo");
  assert.equal(comp124.pet?.primaryPet?.formattedTitle, "«Royal Steed»");
  assert.equal(comp124.pet?.primaryPet?.bondState, "bonded");
});
