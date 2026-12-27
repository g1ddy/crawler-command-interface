import test from "node:test";
import assert from "node:assert/strict";
import { resolveItemDisplayIcon } from "../../src/features/inventory/public.ts";
import {
  deriveNotificationsPresentation,
  deriveNotificationFilterTabs,
  filterNotifications,
} from "../../src/features/notifications/public.ts";

test("resolveItemDisplayIcon maps all authored equipment slots and categories without falling back to generic boxes", () => {
  assert.equal(resolveItemDisplayIcon({ category: "EQUIPMENT", slot: "UNDERSHIRT", icon: "📦" }), "◈");
  assert.equal(resolveItemDisplayIcon({ category: "EQUIPMENT", slot: "NECK", icon: "📦" }), "◎");
  assert.equal(resolveItemDisplayIcon({ category: "EQUIPMENT", slot: "KNEES", icon: "📦" }), "▥");
  assert.equal(resolveItemDisplayIcon({ category: "EQUIPMENT", slot: "LEGS", icon: "📦" }), "▥");
  assert.equal(resolveItemDisplayIcon({ category: "EQUIPMENT", slot: "WRISTS", icon: "📦" }), "◧");
  assert.equal(resolveItemDisplayIcon({ category: "EQUIPMENT", slot: "FEET", icon: "📦" }), "▰");
  assert.equal(resolveItemDisplayIcon({ category: "EQUIPMENT", slot: "RING", icon: "📦" }), "💍");
  assert.equal(resolveItemDisplayIcon({ category: "EQUIPMENT", slot: "WEAPON", icon: "📦" }), "⚔");
  assert.equal(resolveItemDisplayIcon({ category: "EQUIPMENT", icon: "📦" }), "🛡");
  assert.equal(resolveItemDisplayIcon({ category: "QUEST ITEMS", icon: "▣" }), "🎫");
});

test("notifications presentation assigns distinct kind icons and supports kind/alert filtering", () => {
  const pres = deriveNotificationsPresentation({
    sequence: 20,
    notifications: [
      { id: "n1", sequence: 20, kind: "achievement", severity: "success", title: "Ach", message: "m" },
      { id: "n2", sequence: 19, kind: "quest", severity: "critical", title: "Emergency", message: "m" },
      { id: "n3", sequence: 18, kind: "progression", severity: "info", title: "Level", message: "m" },
      { id: "n4", sequence: 17, kind: "system", severity: "warning", title: "Warning", message: "m" },
    ],
  });

  assert.equal(pres.notifications[0].icon, "🏆");
  assert.equal(pres.notifications[1].icon, "📜");
  assert.equal(pres.notifications[2].icon, "⬆");
  assert.equal(pres.notifications[3].icon, "◈");

  const tabs = deriveNotificationFilterTabs(pres.notifications);
  assert.deepEqual(
    tabs.map((t) => [t.id, t.count]),
    [
      ["all", 4],
      ["alerts", 2],
      ["achievement", 1],
      ["quest", 1],
      ["progression", 1],
      ["system", 1],
    ],
  );

  assert.equal(filterNotifications(pres.notifications, "alerts").length, 2);
  assert.equal(filterNotifications(pres.notifications, "quest").length, 1);
  assert.equal(filterNotifications(pres.notifications, "all").length, 4);
});
