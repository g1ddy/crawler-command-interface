import fs from "node:fs";
import path from "node:path";

const FLOORS = [1, 2, 3];
const RAW_FLOORS_DIR = path.resolve("data/raw/floors");
const OUTPUT_PATH = path.resolve("docs/research/prompts/boxes-stats-vitals-manifest.md");

const STAT_VITAL_OBS_KINDS = new Set(["crawler-attributes", "crawler-condition", "xp-progress"]);
const STAT_VITAL_EVENT_TYPES = new Set([
  "LevelChanged",
  "AttributeModified",
  "ConditionChanged",
  "XPChanged",
]);
const BOX_MENTION_PATTERN = /\b(box|boxes|chest|loot box|quest box|fan box|pet box|celestial)\b/i;

function escapeCell(value) {
  return String(value ?? "—")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ")
    .trim();
}

function formatChapter(event) {
  const chapter = event?.position?.chapter;
  return chapter !== undefined && chapter !== null ? `Ch. ${chapter}` : "—";
}

const SHARED_ITEMS_PATH = path.resolve("data/raw/catalogs/items.json");
const SHARED_ITEMS = JSON.parse(fs.readFileSync(SHARED_ITEMS_PATH, "utf8"));
const SHARED_ITEM_BY_ID = new Map(SHARED_ITEMS.map((item) => [item.id, item]));

function loadFloorData(floor) {
  const floorDir = path.join(RAW_FLOORS_DIR, `floor-${floor}`);
  const events = JSON.parse(fs.readFileSync(path.join(floorDir, "events.json"), "utf8"));
  const observations = JSON.parse(fs.readFileSync(path.join(floorDir, "observations.json"), "utf8"));
  const eventById = new Map(events.map((ev) => [ev.id, ev]));
  return { events, observations, itemById: SHARED_ITEM_BY_ID, eventById };
}

function buildManifest() {
  const floorSummaries = [];
  const bucketABoxSections = [];
  const bucketAStatSections = [];
  const bucketBGapSections = [];

  let totalBoxes = 0;
  let totalStatEvents = 0;
  let totalStatObs = 0;
  let totalBoxGapCandidates = 0;

  for (const floor of FLOORS) {
    const { events, observations, itemById, eventById } = loadFloorData(floor);

    const openedInstances = new Set(
      events
        .filter((e) => e.type === "ItemDiscarded" && e.reason === "opened" && e.itemInstanceId)
        .map((e) => e.itemInstanceId),
    );

    const existingBoxes = events.filter((e) => {
      if (e.type !== "ItemAcquired") return false;
      const itemDef = itemById.get(e.item?.itemId);
      return itemDef?.category === "box";
    });

    const boxLinkedAchievementIds = new Set(
      existingBoxes.map((e) => e.causationId).filter(Boolean),
    );

    const boxGapCandidates = events.filter((e) => {
      if (e.type === "AchievementUnlocked" && !boxLinkedAchievementIds.has(e.id)) {
        return true;
      }
      if (
        (e.type === "QuestUpdated" || e.type === "NarrativeEvent") &&
        BOX_MENTION_PATTERN.test(e.summary ?? "")
      ) {
        return true;
      }
      return false;
    });

    const statEvents = events.filter((e) => STAT_VITAL_EVENT_TYPES.has(e.type));
    const statObs = observations.filter((o) => STAT_VITAL_OBS_KINDS.has(o.kind));

    totalBoxes += existingBoxes.length;
    totalStatEvents += statEvents.length;
    totalStatObs += statObs.length;
    totalBoxGapCandidates += boxGapCandidates.length;

    floorSummaries.push(
      `| Floor ${floor} | ${existingBoxes.length} | ${boxGapCandidates.length} | ${statEvents.length} | ${statObs.length} |`,
    );

    const boxLines = [
      `### Floor ${floor} — Existing Authored Reward Boxes (${existingBoxes.length})`,
      "",
      "| `eventId` | Ch. | `instanceId` | Box Name | `owner` | `causationId` | Opened? |",
      "| :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
    ];
    if (existingBoxes.length === 0) {
      boxLines.push("| *(none)* | — | — | — | — | — | — |");
    } else {
      for (const ev of existingBoxes) {
        const itemDef = itemById.get(ev.item.itemId);
        const opened = openedInstances.has(ev.item.instanceId) ? "yes" : "**NO**";
        boxLines.push(
          `| \`${escapeCell(ev.id)}\` | ${escapeCell(formatChapter(ev))} | \`${escapeCell(ev.item.instanceId)}\` | ${escapeCell(itemDef?.name ?? ev.item.itemId)} | \`${escapeCell(ev.item.owner ?? "carl")}\` | ${ev.causationId ? `\`${escapeCell(ev.causationId)}\`` : "**missing**"} | ${opened} |`,
        );
      }
    }
    bucketABoxSections.push(boxLines.join("\n"));

    const statLines = [
      `### Floor ${floor} — Existing Stat / Level / Vital Events (${statEvents.length}) & Observations (${statObs.length})`,
      "",
      "| Record ID | Ch. | Kind / Type | Summary / Values |",
      "| :--- | :--- | :--- | :--- |",
    ];
    if (statEvents.length === 0 && statObs.length === 0) {
      statLines.push("| *(none)* | — | — | — |");
    } else {
      for (const ev of statEvents) {
        statLines.push(
          `| \`${escapeCell(ev.id)}\` | ${escapeCell(formatChapter(ev))} | \`${escapeCell(ev.type)}\` | ${escapeCell(ev.summary)} |`,
        );
      }
      for (const obs of statObs) {
        const anchor = eventById.get(obs.eventId);
        const valueSummary = Object.entries(obs)
          .filter(([k]) => !["id", "kind", "eventId", "evidence", "note"].includes(k))
          .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
          .join(", ");
        statLines.push(
          `| \`${escapeCell(obs.id)}\` | ${escapeCell(formatChapter(anchor))} | \`obs:${escapeCell(obs.kind)}\` | ${escapeCell(valueSummary || obs.note || "—")} |`,
        );
      }
    }
    bucketAStatSections.push(statLines.join("\n"));

    const gapLines = [
      `### Floor ${floor} — Unlinked Achievements & Box-Mentioning Events (${boxGapCandidates.length})`,
      "",
      "| `eventId` | Ch. | Event Type | Summary |",
      "| :--- | :--- | :--- | :--- |",
    ];
    if (boxGapCandidates.length === 0) {
      gapLines.push("| *(none)* | — | — | — |");
    } else {
      for (const ev of boxGapCandidates) {
        gapLines.push(
          `| \`${escapeCell(ev.id)}\` | ${escapeCell(formatChapter(ev))} | \`${escapeCell(ev.type)}\` | ${escapeCell(ev.summary)} |`,
        );
      }
    }
    bucketBGapSections.push(gapLines.join("\n"));
  }

  return [
    "# Reward Boxes, Opening Causation & Crawler Stats/Vitals Audit Manifest (Floors 1–3 Authored Baseline)",
    "",
    "Deterministic manifest generated by `scripts/generate-boxes-stats-manifest.mjs` from `data/raw/floors/floor-{1,2,3}/` for **Issue #350**.",
    "Attach this manifest alongside `docs/research/prompts/boxes-stats-vitals-stage-1.md` so the external research agent closes Floors 1–3 gaps without duplicating already-captured records, then expands through Floor 7 (Book 5).",
    "",
    "## Summary Counts (Floors 1–3)",
    "",
    "| Floor | Existing Boxes | Unlinked Achievements / Box Candidates | Existing Stat/Level Events | Existing Stat/Vital Observations |",
    "| :--- | ---: | ---: | ---: | ---: |",
    ...floorSummaries,
    `| **Total** | **${totalBoxes}** | **${totalBoxGapCandidates}** | **${totalStatEvents}** | **${totalStatObs}** |`,
    "",
    "> **Critical Floor 3 Gap:** Floor 3 currently has **0** stat/vital observations and only **1** level event (`evt-f3-carl-level-27`), leaving Carl's attributes stale at Floor 2 and Health/Stamina unestablished. Floor 2 currently has **0** authored reward boxes.",
    "",
    "---",
    "",
    "## Bucket A1 — Existing Authored Reward Boxes (Do Not Duplicate)",
    "",
    ...bucketABoxSections.flatMap((section) => [section, ""]),
    "---",
    "",
    "## Bucket A2 — Existing Stat, Level & Vital Records (Do Not Duplicate)",
    "",
    ...bucketAStatSections.flatMap((section) => [section, ""]),
    "---",
    "",
    "## Bucket B — Unlinked Floors 1–3 Achievements & Box-Mentioning Events (Audit for Missing Boxes / Openings / Contents)",
    "",
    ...bucketBGapSections.flatMap((section) => [section, ""]),
    "---",
    "",
    "## Bucket C — Open Discovery (Floors 1–7 / Books 1–5)",
    "",
    "1. Catalog every sourced **Achievement Box, Quest Box, Loot Box, Fan Box, and Sponsor Box** for Carl, Princess Donut, and Katia across **Floors 1–7** with distinct **award**, **temporal lock/unlock**, **opening**, and **contents** anchors plus `triggeredBy` provenance.",
    "2. Capture every explicitly stated **Level, Attribute (STR/DEX/CON/INT/CHA), HP/Mana/Stamina, XP, and Available Stat Point** reading for Carl (and where explicitly stated, Donut and Mongo) from **Floor 3 through Floor 7** (plus any missing Floor 1–2 HP/Stamina/Mana readings).",
    "",
  ].join("\n");
}

const markdown = buildManifest();
fs.writeFileSync(OUTPUT_PATH, markdown, "utf8");
console.log(`Wrote ${path.relative(process.cwd(), OUTPUT_PATH)} (${markdown.split("\n").length} lines)`);
