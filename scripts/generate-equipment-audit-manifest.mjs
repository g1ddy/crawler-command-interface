import fs from "node:fs";
import path from "node:path";

const FLOORS = [1, 2, 3];
const RAW_FLOORS_DIR = path.resolve("data/raw/floors");
const OUTPUT_PATH = path.resolve("docs/research/prompts/equipment-gear-lifecycle-manifest.md");

const EQUIP_CATEGORIES = new Set(["equipment", "weapon"]);
const CONSUMABLE_TICKET_CATEGORIES = new Set(["consumable", "quest-item"]);
const TICKET_OR_PET_GEAR_PATTERN = /\b(ticket|fang caps|pet carrier|collar|armor|gauntlet|ring|anklet|xistera|boxers|kneepads|cloak|shirt|potion)\b/i;

function escapeCell(value) {
  return String(value ?? "—")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ")
    .trim();
}

function formatChapter(event) {
  const chapter = event.position?.chapter;
  return chapter !== undefined && chapter !== null ? `Ch. ${chapter}` : "—";
}

function formatQuantity(qty) {
  if (!qty) return "—";
  if (qty.known && qty.value !== undefined) return String(qty.value);
  if (qty.minimum !== undefined) return `≥${qty.minimum} (unknown)`;
  return "unknown";
}

const SHARED_ITEMS_PATH = path.resolve("data/raw/catalogs/items.json");
const SHARED_ITEMS = JSON.parse(fs.readFileSync(SHARED_ITEMS_PATH, "utf8"));
const SHARED_ITEM_BY_ID = new Map(SHARED_ITEMS.map((item) => [item.id, item]));

function loadFloorData(floor) {
  const floorDir = path.join(RAW_FLOORS_DIR, `floor-${floor}`);
  const events = JSON.parse(fs.readFileSync(path.join(floorDir, "events.json"), "utf8"));
  return { events, itemById: SHARED_ITEM_BY_ID };
}

function buildManifest() {
  const floorSummaries = [];
  const bucketASections = [];
  const bucketBEquipSections = [];
  const bucketBConsSections = [];

  // Track all equipped and consumed instanceIds across Floors 1-3
  const equippedInstances = new Set();
  const consumedInstances = new Set();
  const floorDataList = FLOORS.map((floor) => ({ floor, ...loadFloorData(floor) }));

  for (const { events } of floorDataList) {
    for (const ev of events) {
      if (ev.type === "ItemEquipped" && ev.itemInstanceId) equippedInstances.add(ev.itemInstanceId);
      if (ev.type === "ItemConsumed" && ev.itemInstanceId) consumedInstances.add(ev.itemInstanceId);
    }
  }

  let totalBucketA = 0;
  let totalBucketBEquip = 0;
  let totalBucketBCons = 0;

  for (const { floor, events, itemById } of floorDataList) {
    const bucketA = events.filter(
      (e) =>
        e.type === "ItemEquipped" ||
        e.type === "ItemUnequipped" ||
        e.type === "ItemConsumed" ||
        (e.type === "NarrativeEvent" && TICKET_OR_PET_GEAR_PATTERN.test(e.summary ?? "")),
    );

    const bucketBEquip = events.filter((e) => {
      if (e.type !== "ItemAcquired" && e.type !== "ItemCrafted") return false;
      const itemDef = itemById.get(e.item?.itemId);
      if (!itemDef) return false;
      const isEquip = EQUIP_CATEGORIES.has(itemDef.category) || Boolean(itemDef.slot);
      if (!isEquip) return false;
      const missingEquip = !equippedInstances.has(e.item.instanceId);
      const missingSlot = !itemDef.slot;
      return missingEquip || missingSlot;
    });

    const bucketBCons = events.filter((e) => {
      if (e.type !== "ItemAcquired" && e.type !== "ItemCrafted") return false;
      const itemDef = itemById.get(e.item?.itemId);
      if (!itemDef) return false;
      if (!CONSUMABLE_TICKET_CATEGORIES.has(itemDef.category)) return false;
      return !consumedInstances.has(e.item.instanceId);
    });

    totalBucketA += bucketA.length;
    totalBucketBEquip += bucketBEquip.length;
    totalBucketBCons += bucketBCons.length;

    floorSummaries.push(
      `| Floor ${floor} | ${bucketA.length} | ${bucketBEquip.length} | ${bucketBCons.length} |`,
    );

    const aLines = [
      `### Floor ${floor} — Existing Equip / Consume / Pet-Gear Narrative Events (${bucketA.length})`,
      "",
      "| `eventId` | Ch. | Event Type | `itemInstanceId` / Slot | Summary |",
      "| :--- | :--- | :--- | :--- | :--- |",
    ];
    if (bucketA.length === 0) {
      aLines.push("| *(none)* | — | — | — | — |");
    } else {
      for (const ev of bucketA) {
        const ref = [ev.itemInstanceId, ev.slot].filter(Boolean).join(" · ") || "—";
        aLines.push(
          `| \`${escapeCell(ev.id)}\` | ${escapeCell(formatChapter(ev))} | \`${escapeCell(ev.type)}\` | ${escapeCell(ref)} | ${escapeCell(ev.summary)} |`,
        );
      }
    }
    bucketASections.push(aLines.join("\n"));

    const bEquipLines = [
      `### Floor ${floor} — Acquired Equipment / Weapons Missing Equip Event or Slot (${bucketBEquip.length})`,
      "",
      "| `eventId` | Ch. | `instanceId` | Item Name | Category | Current `slot` | Current `owner` | Equip Event? |",
      "| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
    ];
    if (bucketBEquip.length === 0) {
      bEquipLines.push("| *(none)* | — | — | — | — | — | — | — |");
    } else {
      for (const ev of bucketBEquip) {
        const itemDef = itemById.get(ev.item.itemId);
        const hasEquip = equippedInstances.has(ev.item.instanceId) ? "yes" : "**NO**";
        bEquipLines.push(
          `| \`${escapeCell(ev.id)}\` | ${escapeCell(formatChapter(ev))} | \`${escapeCell(ev.item.instanceId)}\` | ${escapeCell(itemDef.name)} | \`${escapeCell(itemDef.category)}\` | ${itemDef.slot ? `\`${escapeCell(itemDef.slot)}\`` : "**missing**"} | \`${escapeCell(ev.item.owner ?? "carl (legacy default)")}\` | ${hasEquip} |`,
        );
      }
    }
    bucketBEquipSections.push(bEquipLines.join("\n"));

    const bConsLines = [
      `### Floor ${floor} — Acquired Consumables & Quest Tickets Without Consumption Event (${bucketBCons.length})`,
      "",
      "| `eventId` | Ch. | `instanceId` | Item Name | Category | Qty | Current `owner` | Summary |",
      "| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
    ];
    if (bucketBCons.length === 0) {
      bConsLines.push("| *(none)* | — | — | — | — | — | — | — |");
    } else {
      for (const ev of bucketBCons) {
        const itemDef = itemById.get(ev.item.itemId);
        bConsLines.push(
          `| \`${escapeCell(ev.id)}\` | ${escapeCell(formatChapter(ev))} | \`${escapeCell(ev.item.instanceId)}\` | ${escapeCell(itemDef.name)} | \`${escapeCell(itemDef.category)}\` | ${escapeCell(formatQuantity(ev.item.quantity))} | \`${escapeCell(ev.item.owner ?? "carl (legacy default)")}\` | ${escapeCell(ev.summary)} |`,
        );
      }
    }
    bucketBConsSections.push(bConsLines.join("\n"));
  }

  return [
    "# Equipment, Pet Gear & Consumable/Ticket Audit Manifest (Floors 1–3 Authored Baseline)",
    "",
    "Deterministic manifest generated by `scripts/generate-equipment-audit-manifest.mjs` from `data/raw/floors/floor-{1,2,3}/` for **Issue #350**.",
    "Attach this manifest alongside `docs/research/prompts/equipment-gear-lifecycle-stage-1.md` so the external research agent resolves every authored Floors 1–3 gap before expanding through Floor 7 (Book 5).",
    "",
    "## Summary Counts (Floors 1–3)",
    "",
    "| Floor | Bucket A (Existing Equip/Consume/Pet-Gear Events) | Bucket B1 (Equipment Missing Equip/Slot) | Bucket B2 (Unconsumed Tickets/Consumables) |",
    "| :--- | ---: | ---: | ---: |",
    ...floorSummaries,
    `| **Total** | **${totalBucketA}** | **${totalBucketBEquip}** | **${totalBucketBCons}** |`,
    "",
    "---",
    "",
    "## Bucket A — Existing Equip / Consume / Pet-Gear Events (Verify & Preserve)",
    "",
    ...bucketASections.flatMap((section) => [section, ""]),
    "---",
    "",
    "## Bucket B1 — Acquired Equipment & Weapons Missing `ItemEquipped` or `slot` (Audit Required)",
    "",
    ...bucketBEquipSections.flatMap((section) => [section, ""]),
    "---",
    "",
    "## Bucket B2 — Acquired Consumables & Quest Tickets Without `ItemConsumed` (Audit Required)",
    "",
    ...bucketBConsSections.flatMap((section) => [section, ""]),
    "---",
    "",
    "## Bucket C — Open Discovery (Floors 1–7 / Books 1–5)",
    "",
    "Beyond the authored Floors 1–3 items listed above, discover and document:",
    "1. Any missing Carl, Donut, or Katia equipment acquisitions, equip/unequip transitions, upgrades, or losses/destructions across **Floors 1–7**.",
    "2. Multi-ring, toe-ring, weapon, and armor slot mechanics stated in Books 1–5.",
    "3. All pet-equipped gear for **Mongo** (starting with `Enchanted Fang Caps` on Floor 3) and any other party pets/familiars through **Floor 7**.",
    "4. Floor-scoped admission tickets, passes, and notable quest consumables (especially resolving Floor 3 **Big Top Tickets** — Ch. 4 + Ch. 6 acquisitions, Ch. 9 circus entry consumption, and whether extras carry over to Floor 4).",
    "",
  ].join("\n");
}

const markdown = buildManifest();
fs.writeFileSync(OUTPUT_PATH, markdown, "utf8");
console.log(`Wrote ${path.relative(process.cwd(), OUTPUT_PATH)} (${markdown.split("\n").length} lines)`);
