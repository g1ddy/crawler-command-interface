import assert from "node:assert/strict";
import test from "node:test";

import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { projectNotifications } from "../../app/domain/notifications.ts";
import { loadResearchClaimDocument } from "../../app/domain/research-loader.ts";

const latestSequence = compiledTimeline.events.at(-1).sequence;
const allDelivered = projectNotifications(compiledTimeline.events, latestSequence);
const deliveredIds = new Set(allDelivered.map((n) => n.id));
const eventById = new Map(compiledTimeline.events.map((e) => [e.id, e]));

test("#323 positive: source-backed entry achievement, System, Admin, Floor, and Quest notices delivered to Carl appear in Notifications", () => {
  const expectedSystemAndQuestNotices = [
    ["evt-f1-achievement-crazy-cat-lady", "achievement", "success"],
    ["evt-f1-achievement-trailblazing-crazy-cat-lady", "achievement", "success"],
    ["evt-f1-cascadia-announcement", "system", "info"],
    ["evt-f1-system-patch-late", "system", "warning"],
    ["evt-f1-floor-collapse", "floor", "critical"],
    ["evt-f2-cascadia-intro", "system", "warning"],
    ["evt-f2-system-patch", "system", "warning"],
    ["evt-f2-collapse", "floor", "critical"],
    ["evt-f3-fools-who-broke-the-glass", "quest", "critical"],
    ["evt-f3-fools-who-broke-the-glass-completed", "quest", "success"],
  ];

  for (const [id, kind, severity] of expectedSystemAndQuestNotices) {
    const notice = allDelivered.find((n) => n.id === id);
    assert.ok(notice, `Expected delivered notification for ${id}`);
    assert.equal(notice.kind, kind, `${id} should have kind=${kind}`);
    assert.equal(notice.severity, severity, `${id} should have severity=${severity}`);
    assert.notEqual(notice.title, "Dungeon notification", `${id} should have an authored title`);
  }
});

test("#323 negative: unestablished events, non-Carl achievements, Messages (#127), and viewer broadcasts are excluded from Notifications while remaining in Timeline", () => {
  const excludedButPresentInTimeline = [
    // Pre-entry global countdown & floor registration (entry notifications begin with Crazy Cat Lady)
    "evt-f1-countdown-start",
    "evt-f1-entered",
    // Non-Carl achievements (Donut or other crawler)
    "evt-f1-achievement-bitchmeat",
    "evt-f2-achievement-menagerie",
    // Separate box-award and entitlement events without standalone popup evidence
    "evt-f1-award-early-adopter-box",
    "evt-f1-goblin-pass",
    "evt-f2-dungeonpreneur-royalty",
    "evt-f3-fan-box-carl-awarded",
    "evt-f3-fan-box-donut-awarded",
    // Blanket level-up milestones without established HUD popup delivery
    "evt-f1-level-2",
    "evt-f2-level-13",
    // Unestablished Floor 3 achievement popup (per F3-NOTIF-001)
    "evt-f3-achievement-one-quadrillion-views",
    // Viewer broadcasts & #127 personal/chat messages
    "evt-f1-odette-interview",
    "evt-f3-vengeance-of-the-daughter",
    "evt-f2-msg-zev-rage-elemental-warning",
    "evt-f2-msg-mukta-transport-notice",
  ];

  for (const id of excludedButPresentInTimeline) {
    assert.ok(eventById.has(id), `${id} must remain preserved in compiledTimeline.events`);
    assert.equal(deliveredIds.has(id), false, `${id} must NOT appear in Carl's Notifications inbox`);
  }
});

test("#323 replay: Notifications projection never exposes future System/Admin or Quest notices", () => {
  for (const id of ["evt-f1-achievement-crazy-cat-lady", "evt-f2-cascadia-intro", "evt-f3-fools-who-broke-the-glass"]) {
    const event = eventById.get(id);
    assert.ok(event, `${id} exists in compiledTimeline`);

    const before = projectNotifications(compiledTimeline.events, event.sequence - 1);
    assert.equal(
      before.some((n) => n.id === id),
      false,
      `${id} must not be visible before sequence #${event.sequence}`,
    );

    const at = projectNotifications(compiledTimeline.events, event.sequence);
    assert.equal(
      at.some((n) => n.id === id),
      true,
      `${id} must be visible at sequence #${event.sequence}`,
    );
  }
});

test("#323 research ledgers validate against crawler-research/v1 schema across Floors 1-3", () => {
  for (const floor of [1, 2, 3]) {
    const doc = loadResearchClaimDocument(
      `data/raw/research/floor-${floor}/notifications-audit-research.yaml`,
    );
    assert.equal(doc.floor, floor);
    assert.ok(doc.claims.length > 0, `Floor ${floor} audit ledger must contain claims`);
  }
});
