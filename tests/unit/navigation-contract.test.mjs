import assert from "node:assert/strict";
import test from "node:test";
import {
  NAVIGATION_SURFACE_INVENTORY,
  deriveNavigationContract,
} from "../../src/shell/navigation/public.ts";

const mockCapabilitiesAllActive = {
  crawler: true,
  inventory: true,
  workshop: true,
  cookbook: true,
  skills: true,
  magic: true,
  quests: true,
  map: true,
  ratings: true,
  party: true,
  pet: true,
  messages: true,
  notifications: true,
};

const mockCapabilitiesMinimal = {
  crawler: true,
  inventory: true,
  workshop: false,
  cookbook: false,
  skills: true,
  magic: false,
  quests: false,
  map: false,
  ratings: false,
  party: false,
  pet: false,
  messages: false,
  notifications: false,
};

test("Navigation Research Inventory: surface inventory completeness and taxonomy categorization", () => {
  assert.ok(Array.isArray(NAVIGATION_SURFACE_INVENTORY));
  assert.strictEqual(NAVIGATION_SURFACE_INVENTORY.length, 15);

  const categories = new Set(NAVIGATION_SURFACE_INVENTORY.map((item) => item.category));
  assert.ok(categories.has("system_identity"));
  assert.ok(categories.has("primary_navigation"));
  assert.ok(categories.has("contextual_navigation"));
  assert.ok(categories.has("temporal_controls"));
  assert.ok(categories.has("contextual_status"));
  assert.ok(categories.has("feature_local"));
  assert.ok(categories.has("overlay_on_demand"));

  const establishedItems = NAVIGATION_SURFACE_INVENTORY.filter(
    (item) => item.disposition === "established",
  );
  const provisionalItems = NAVIGATION_SURFACE_INVENTORY.filter(
    (item) => item.disposition === "provisional",
  );
  const removedItems = NAVIGATION_SURFACE_INVENTORY.filter(
    (item) => item.disposition === "remove",
  );

  assert.ok(establishedItems.length > 0);
  assert.ok(provisionalItems.length > 0);
  assert.strictEqual(removedItems.length, 3);
  const removedIds = removedItems.map(item => item.surfaceId);
  assert.ok(removedIds.includes("masthead_identity"));
  assert.ok(removedIds.includes("telemetry_vitals_readings"));
  assert.ok(removedIds.includes("duplicate_concept_hud_return_to_live"));
});

test("Navigation Contract: derives runtime SystemChromeContract containing strictly consumed primary navigation data", () => {
  const contract = deriveNavigationContract({
    capabilities: mockCapabilitiesAllActive,
    activeView: "inventory",
  });

  assert.strictEqual("inventory" in contract, false);
  assert.strictEqual("overlays" in contract, false);
  assert.strictEqual("temporalControls" in contract, false);
  assert.ok(contract.primaryNavigation);
  assert.strictEqual(Object.keys(contract).length, 1);
});

test("Navigation Contract: derives primary navigation given full capability snapshot", () => {
  const contract = deriveNavigationContract({
    capabilities: mockCapabilitiesAllActive,
    activeView: "inventory",
  });

  assert.strictEqual(contract.primaryNavigation.activeView, "inventory");
  assert.strictEqual(contract.primaryNavigation.availableViews.length, 13);
  assert.strictEqual(contract.primaryNavigation.items.length, 13);

  const activeItem = contract.primaryNavigation.items.find((item) => item.id === "inventory");
  assert.ok(activeItem);
  assert.strictEqual(activeItem.isActive, true);
  assert.strictEqual(activeItem.isAvailable, true);
  assert.strictEqual("shortcutKey" in activeItem, false);
});

test("Navigation Contract: preserves active locked root view while marking it unavailable", () => {
  const contract = deriveNavigationContract({
    capabilities: mockCapabilitiesMinimal,
    activeView: "quests", // unavailable in minimal capabilities
  });

  // Active locked tab stays selected so the shell can show an in-tab locked placeholder
  assert.strictEqual(contract.primaryNavigation.activeView, "quests");
  assert.strictEqual(contract.primaryNavigation.availableViews.length, 3);

  const questsItem = contract.primaryNavigation.items.find((item) => item.id === "quests");
  assert.ok(questsItem);
  assert.strictEqual(questsItem.isAvailable, false);
  assert.strictEqual(questsItem.isActive, true);

  const magicItem = contract.primaryNavigation.items.find((item) => item.id === "magic");
  assert.ok(magicItem);
  assert.strictEqual(magicItem.isAvailable, false);
  assert.strictEqual(magicItem.isActive, false);
});

test("Navigation Contract: omits badge when missing notification summary", () => {
  const contractOmitted = deriveNavigationContract({
    capabilities: mockCapabilitiesAllActive,
    activeView: "crawler",
  });

  const itemOmitted = contractOmitted.primaryNavigation.items.find(
    (i) => i.id === "notifications",
  );
  assert.ok(itemOmitted);
  assert.strictEqual(itemOmitted.badge, undefined);
});

test("Navigation Contract: omits badge when zero current-sequence notifications, no active alert, despite total history", () => {
  const contractHistoryOnly = deriveNavigationContract({
    capabilities: mockCapabilitiesAllActive,
    activeView: "crawler",
    notificationsSummary: {
      totalNotificationsCount: 5,
      currentSequenceNotificationCount: 0,
      hasActiveAlerts: false,
    },
  });

  const itemHistoryOnly = contractHistoryOnly.primaryNavigation.items.find((i) => i.id === "notifications");
  assert.ok(itemHistoryOnly);
  assert.strictEqual(itemHistoryOnly.badge, undefined);
});

test("Navigation Contract: creates badge with only current-sequence notification count", () => {
  const contractWithCurrentSequence = deriveNavigationContract({
    capabilities: mockCapabilitiesAllActive,
    activeView: "crawler",
    notificationsSummary: {
      totalNotificationsCount: 5,
      currentSequenceNotificationCount: 2,
      hasActiveAlerts: false,
    },
  });

  const noticeItem = contractWithCurrentSequence.primaryNavigation.items.find(
    (item) => item.id === "notifications",
  );
  assert.ok(noticeItem);
  assert.deepStrictEqual(noticeItem.badge, {
    count: 2,
    hasActiveAlerts: false,
    label: "2 notifications at selected sequence",
  });

  const contractSingle = deriveNavigationContract({
    capabilities: mockCapabilitiesAllActive,
    activeView: "crawler",
    notificationsSummary: {
      totalNotificationsCount: 1,
      currentSequenceNotificationCount: 1,
      hasActiveAlerts: false,
    },
  });

  assert.deepStrictEqual(
    contractSingle.primaryNavigation.items.find(i => i.id === "notifications").badge.label,
    "1 notification at selected sequence"
  );
});

test("Navigation Contract: creates badge for active alert without current-sequence notifications", () => {
  const contractWithAlertOnly = deriveNavigationContract({
    capabilities: mockCapabilitiesAllActive,
    activeView: "crawler",
    notificationsSummary: {
      totalNotificationsCount: 5,
      currentSequenceNotificationCount: 0,
      hasActiveAlerts: true,
    },
  });

  const alertItem = contractWithAlertOnly.primaryNavigation.items.find(
    (item) => item.id === "notifications",
  );
  assert.ok(alertItem);
  assert.deepStrictEqual(alertItem.badge, {
    count: undefined,
    hasActiveAlerts: true,
    label: "Active alert",
  });
});

test("Navigation Contract: creates badge for both current-sequence notifications and active alerts", () => {
  const contractBoth = deriveNavigationContract({
    capabilities: mockCapabilitiesAllActive,
    activeView: "crawler",
    notificationsSummary: {
      totalNotificationsCount: 10,
      currentSequenceNotificationCount: 1,
      hasActiveAlerts: true,
    },
  });

  const bothItem = contractBoth.primaryNavigation.items.find(
    (item) => item.id === "notifications",
  );
  assert.ok(bothItem);
  assert.deepStrictEqual(bothItem.badge, {
    count: 1,
    hasActiveAlerts: true,
    label: "1 notification at selected sequence; active alert",
  });

  const contractBothPlural = deriveNavigationContract({
    capabilities: mockCapabilitiesAllActive,
    activeView: "crawler",
    notificationsSummary: {
      totalNotificationsCount: 10,
      currentSequenceNotificationCount: 2,
      hasActiveAlerts: true,
    },
  });

  assert.deepStrictEqual(
    contractBothPlural.primaryNavigation.items.find(i => i.id === "notifications").badge.label,
    "2 notifications at selected sequence; active alert"
  );
});
