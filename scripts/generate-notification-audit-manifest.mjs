import fs from "node:fs";
import path from "node:path";

const FLOORS = [1, 2, 3];
const RAW_FLOORS_DIR = path.resolve("data/raw/floors");
const OUTPUT_PATH = path.resolve("docs/research/prompts/notifications-audit-manifest.md");

const CANDIDATE_EVENT_TYPES = new Set([
  "QuestUpdated",
  "LevelChanged",
  "RaceClassSelected",
  "PartyFormed",
  "PetBonded",
  "SkillGranted",
  "SpellGranted",
]);

const CANDIDATE_NARRATIVE_KINDS = new Set([
  "rule-changed",
  "floor-collapsed",
  "floor-entered",
  "floor-exited",
]);

const SYSTEM_NOTICE_PATTERN = /\b(cascadia|system|ai\b|announcement|broadcast|warning|patch|collapse|tutorial|safe room|stairwell)\b/i;

function escapeCell(value) {
  return String(value ?? "—")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ")
    .trim();
}

function formatRecipient(event) {
  if (event.type === "AchievementUnlocked") {
    return event.achievement?.recipient ?? "unspecified";
  }
  if (event.type === "SkillGranted") {
    return event.skill?.owner ?? "unspecified";
  }
  if (event.type === "SpellGranted") {
    return event.spell?.owner ?? "unspecified";
  }
  return "carl / party";
}

function formatChapter(event) {
  const chapter = event.position?.chapter;
  return chapter !== undefined && chapter !== null ? `Ch. ${chapter}` : "—";
}

function formatSources(event, sourceMap) {
  const evidence = Array.isArray(event.evidence) ? event.evidence : [];
  if (evidence.length === 0) return "none";
  const seen = new Set();
  const parts = [];
  for (const item of evidence) {
    if (!item?.sourceId || seen.has(item.sourceId)) continue;
    seen.add(item.sourceId);
    const src = sourceMap.get(item.sourceId);
    const conf = item.confidence ? ` (${item.confidence})` : "";
    if (src?.url) {
      parts.push(`[${item.sourceId}](${src.url})${conf}`);
    } else {
      parts.push(`${item.sourceId}${conf}`);
    }
  }
  return parts.join("; ");
}

function isBucketBCandidate(event) {
  if (event.notificationDelivery?.delivered) return false;
  if (CANDIDATE_EVENT_TYPES.has(event.type)) return true;
  if (event.type === "NarrativeEvent") {
    if (CANDIDATE_NARRATIVE_KINDS.has(event.kind)) return true;
    if (SYSTEM_NOTICE_PATTERN.test(event.summary ?? "")) return true;
  }
  return false;
}

function buildManifest() {
  const floorSummaries = [];
  const bucketASections = [];
  const bucketBSections = [];
  let totalEvents = 0;
  let totalBucketA = 0;
  let totalBucketB = 0;

  for (const floor of FLOORS) {
    const floorDir = path.join(RAW_FLOORS_DIR, `floor-${floor}`);
    const events = JSON.parse(fs.readFileSync(path.join(floorDir, "events.json"), "utf8"));
    const sources = JSON.parse(fs.readFileSync(path.join(floorDir, "sources.json"), "utf8"));
    const sourceMap = new Map(sources.map((s) => [s.id, s]));

    const bucketA = events.filter((e) => e.notificationDelivery?.delivered === true);
    const bucketB = events.filter((e) => isBucketBCandidate(e));

    totalEvents += events.length;
    totalBucketA += bucketA.length;
    totalBucketB += bucketB.length;
    floorSummaries.push(
      `| Floor ${floor} | ${events.length} | ${bucketA.length} | ${bucketB.length} |`,
    );

    const aLines = [
      `### Floor ${floor} — Existing \`notificationDelivery\` (${bucketA.length} events)`,
      "",
      "| `eventId` | Ch. | Event Type | Recipient | Current Delivery | Summary | Cited Sources |",
      "| :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
    ];
    for (const event of bucketA) {
      const delivery = `${event.notificationDelivery.kind} / ${event.notificationDelivery.severity}`;
      aLines.push(
        `| \`${escapeCell(event.id)}\` | ${escapeCell(formatChapter(event))} | \`${escapeCell(event.type)}\` | ${escapeCell(formatRecipient(event))} | \`${escapeCell(delivery)}\` | ${escapeCell(event.summary)} | ${formatSources(event, sourceMap)} |`,
      );
    }
    bucketASections.push(aLines.join("\n"));

    const bLines = [
      `### Floor ${floor} — Unflagged Candidates (${bucketB.length} events)`,
      "",
      "| `eventId` | Ch. | Event Type / Kind | Recipient | Summary | Cited Sources |",
      "| :--- | :--- | :--- | :--- | :--- | :--- |",
    ];
    for (const event of bucketB) {
      const typeLabel =
        event.type === "NarrativeEvent" && event.kind
          ? `${event.type}:${event.kind}`
          : event.type;
      bLines.push(
        `| \`${escapeCell(event.id)}\` | ${escapeCell(formatChapter(event))} | \`${escapeCell(typeLabel)}\` | ${escapeCell(formatRecipient(event))} | ${escapeCell(event.summary)} | ${formatSources(event, sourceMap)} |`,
      );
    }
    bucketBSections.push(bLines.join("\n"));
  }

  const lines = [
    "# Issue #323 Notifications Audit Manifest (Floors 1–3)",
    "",
    "Generated deterministically from `data/raw/floors/floor-{1,2,3}/{events,sources}.json` via `node scripts/generate-notification-audit-manifest.mjs`.",
    "Attach or paste this manifest alongside `docs/research/prompts/notifications-audit-stage-1.md` so the external research agent can audit every `eventId` 1:1 without rediscovering chronology.",
    "",
    "## Coverage Summary",
    "",
    "| Floor | Total Authored Events | Bucket A (Existing `delivered: true`) | Bucket B (Unflagged Candidates) |",
    "| :--- | ---: | ---: | ---: |",
    ...floorSummaries,
    `| **Total** | **${totalEvents}** | **${totalBucketA}** | **${totalBucketB}** |`,
    "",
    "---",
    "",
    "## Bucket A — Mandatory Audit of Existing `notificationDelivery` Annotations",
    "",
    "Every row below currently renders in Carl's Notifications inbox. Verify against available online evidence whether a System/HUD notice was actually delivered to Carl (and whether the `kind`, `severity`, and recipient are accurate), or whether delivery is unestablished / belongs to another domain.",
    "",
    ...bucketASections.flatMap((section) => [section, ""]),
    "---",
    "",
    "## Bucket B — Targeted Audit of Unflagged Candidate Events",
    "",
    "Every row below is currently **not** marked as a delivered notification. Verify whether online evidence explicitly establishes that Carl received a System/AI/Admin/Floor/Quest/Progression HUD notice for it.",
    "",
    ...bucketBSections.flatMap((section) => [section, ""]),
    "---",
    "",
    "## Bucket C — Open Discovery (Missing Carl-Visible System / Admin Notices)",
    "",
    "List any major explicit System, Dungeon AI, Cascadia, or Admin HUD notices delivered to Carl on Floors 1–3 (Books 1–2) that do **not** appear in Bucket A or Bucket B above. Exclude personal/chat messages (already covered by Issue #127) and viewer-only broadcasts.",
    "",
    "| Proposed ID | Floor / Ch. | Proposed `NotificationKind` | Severity | Summary of Notice Delivered to Carl | Sourced Verbatim Title/Message (if any) | Evidence URLs |",
    "| :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
    "| *(fill in if any)* | | | | | | |",
    "",
  ];

  fs.writeFileSync(OUTPUT_PATH, lines.join("\n"), "utf8");
  console.log(
    `Generated ${path.relative(process.cwd(), OUTPUT_PATH)}: ${totalEvents} total events, ${totalBucketA} Bucket A, ${totalBucketB} Bucket B.`,
  );
}

buildManifest();
