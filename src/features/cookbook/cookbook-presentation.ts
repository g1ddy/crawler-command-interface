import compiledCookbookDocument from "../../../data/compiled-cookbook.json" with { type: "json" };
import type { CrawlerEvent } from "../../../app/domain/types.ts";

export type CookbookSubTab = "archive" | "edition25" | "authors";
export type CookbookBrowseMode = "discovery" | "edition";
export type CookbookCategoryFilter =
  | "all"
  | "lore"
  | "tactical-warning"
  | "recipe"
  | "exploit"
  | "personal-note"
  | "farewell";

export interface RawCookbookSource {
  id: string;
  title: string;
  url: string;
  confidence: string;
}

export interface RawCookbookRecord {
  id: string;
  floor: number;
  book?: number;
  chapter?: number;
  concept:
    | "cookbook-unlock"
    | "cookbook-entry"
    | "cookbook-reply"
    | "cookbook-carl-entry"
    | "cookbook-author-dossier";
  subject: string;
  summary: string;
  prose: string;
  delivery: string;
  edition?: number;
  author?: string;
  category?: string;
  revealOrder?: number;
  linkedOutcome?: string;
  inReplyToAuthor?: string;
  inReplyToEdition?: number;
  replyRelation?: string;
  surface?: string;
  scratchpadState?: string;
  knownStatusAtReveal?: string;
  dependencies: string[];
  sources: RawCookbookSource[];
}

export interface CompiledCookbookCatalog {
  schemaVersion: string;
  floorsIncluded: number[];
  records: RawCookbookRecord[];
}

export interface DerivedCookbookReply {
  id: string;
  author: string;
  edition?: number;
  editionLabel: string;
  replyRelation: string;
  replyRelationLabel: string;
  inReplyToAuthor?: string;
  summary: string;
  prose: string;
  positionLabel: string;
  revealSequence: number;
  isCurrentSequence: boolean;
}

export interface DerivedCookbookArchiveEntry {
  id: string;
  subject: string;
  author: string;
  edition?: number;
  editionLabel: string;
  category: string;
  categoryLabel: string;
  summary: string;
  prose: string;
  linkedOutcome?: string;
  inReplyToAuthor?: string;
  replyRelationLabel?: string;
  positionLabel: string;
  floor: number;
  revealOrder: number;
  revealSequence: number;
  isCurrentSequence: boolean;
  replies: DerivedCookbookReply[];
}

export interface DerivedCarlEntry {
  id: string;
  subject: string;
  summary: string;
  prose: string;
  surface: string;
  surfaceLabel: string;
  inReplyToAuthor?: string;
  positionLabel: string;
  revealSequence: number;
  isCurrentSequence: boolean;
}

export interface DerivedAuthorDossier {
  author: string;
  edition?: number;
  editionLabel: string;
  entryCount: number;
  replyCount: number;
  firstEncounteredSequence: number;
  firstEncounteredLabel: string;
  knownStatus: string;
  knownStatusLabel: string;
  dossierNotes: Array<{
    id: string;
    summary: string;
    prose: string;
    positionLabel: string;
    revealSequence: number;
  }>;
}

export interface DerivedScratchpadStatus {
  state: string;
  label: string;
  detail: string;
  updatedAtSequence: number;
}

export interface DerivedCookbookPresentation {
  sequence: number;
  activeSubTab: CookbookSubTab;
  browseMode: CookbookBrowseMode;
  categoryFilter: CookbookCategoryFilter;
  stealthBannerLabel: string;
  badgeLabel: string;
  categoryCounts: Array<{ id: CookbookCategoryFilter; label: string; count: number }>;
  archiveEntries: DerivedCookbookArchiveEntry[];
  totalArchiveCount: number;
  totalReplyCount: number;
  carlEntries: DerivedCarlEntry[];
  scratchpadStatus: DerivedScratchpadStatus;
  authorDossiers: DerivedAuthorDossier[];
  unlockMilestones: Array<{
    id: string;
    subject: string;
    summary: string;
    positionLabel: string;
    revealSequence: number;
  }>;
}

export const compiledCookbookCatalog =
  compiledCookbookDocument as unknown as CompiledCookbookCatalog;

const CATEGORY_LABELS: Record<string, string> = {
  all: "ALL",
  lore: "LORE",
  "tactical-warning": "TACTICAL",
  recipe: "RECIPE",
  exploit: "EXPLOIT",
  "personal-note": "PERSONAL",
  farewell: "FAREWELL",
};

const CATEGORY_ORDER: readonly CookbookCategoryFilter[] = [
  "all",
  "lore",
  "tactical-warning",
  "recipe",
  "exploit",
  "personal-note",
  "farewell",
];

const REPLY_RELATION_LABELS: Record<string, string> = {
  "expands-on": "EXPANDS ON",
  "warns-about": "WARNS ABOUT",
  "replies-to": "REPLIES TO",
  corrects: "CORRECTS",
  "dedicates-to": "DEDICATES TO",
};

const AUTHOR_STATUS_LABELS: Record<string, string> = {
  unknown: "STATUS UNKNOWN",
  deceased: "DECEASED",
  "alive-former-crawler": "EXIT DEAL / SURVIVED",
  reunited: "REUNITED",
  unstated: "STATUS UNSTATED",
};

function formatOrdinalEdition(edition?: number): string {
  if (typeof edition !== "number") return "Ed. unstated";
  const mod100 = edition % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${edition}th Ed.`;
  switch (edition % 10) {
    case 1:
      return `${edition}st Ed.`;
    case 2:
      return `${edition}nd Ed.`;
    case 3:
      return `${edition}rd Ed.`;
    default:
      return `${edition}th Ed.`;
  }
}

function formatPositionLabel(floor: number, book?: number, chapter?: number): string {
  const parts = [`F${floor}`];
  if (typeof book === "number") parts.push(`B${book}`);
  if (typeof chapter === "number") {
    parts.push(`Ch. ${chapter}`);
  } else {
    parts.push("Ch. unstated");
  }
  return parts.join(" · ");
}

function resolveRecordSequence(
  record: RawCookbookRecord,
  eventsByFloor: Map<number, CrawlerEvent[]>,
  eventSeqById: Map<string, number>,
): number | null {
  const floorEvents = eventsByFloor.get(record.floor);
  if (!floorEvents || floorEvents.length === 0) return null;

  if (record.id === "F4-CBK-UNL-001") {
    const acquiredSeq = eventSeqById.get("evt-f4-cookbook-acquired");
    if (typeof acquiredSeq === "number") return acquiredSeq;
  }
  if (record.id === "F4-CBK-UNL-002" || record.id === "F4-CBK-ENT-001") {
    const secrecySeq = eventSeqById.get("evt-f4-cookbook-secrecy-protocol");
    if (typeof secrecySeq === "number") return secrecySeq;
  }

  // Conservative anchoring: if chapter is unstated, anchor to the last event on that floor
  // so it never leaks spoilers into earlier chapters of the floor.
  if (typeof record.chapter !== "number") {
    return floorEvents[floorEvents.length - 1].sequence;
  }

  const chapterMatch = floorEvents.find(
    (ev) => typeof ev.position?.chapter === "number" && ev.position.chapter >= record.chapter!,
  );
  if (chapterMatch) {
    return chapterMatch.sequence;
  }
  return floorEvents[floorEvents.length - 1].sequence;
}

function describeScratchpadState(state: string, updatedAtSequence: number): DerivedScratchpadStatus {
  switch (state) {
    case "split-drafts":
      return {
        state,
        label: "MESSAGING MENU · MULTI-PAGE SPLIT DRAFTS",
        detail:
          "Carl split the hidden Cookbook scratchpad into separate working drafts and committed 25th Edition pages (Book 5, Ch. 64).",
        updatedAtSequence,
      };
    case "shifted-tab-3":
      return {
        state,
        label: "MESSAGING MENU · SHIFTED TO TAB #3",
        detail:
          "The Coffee Shop Author Kit synced-paper tab occupies slot #2, shifting the hidden Cookbook draft tab to position #3 (Book 4, Ch. 13).",
        updatedAtSequence,
      };
    default:
      return {
        state: "hidden-tab-2",
        label: "MESSAGING MENU · HIDDEN TAB #2",
        detail:
          "Escape Plan appends a hidden 25th Edition draft tab to Carl's Messaging Menu Scratchpad, allowing mental notes without opening the book.",
        updatedAtSequence,
      };
  }
}

export function deriveCookbookPresentation({
  events,
  sequence,
  catalog = compiledCookbookCatalog,
  activeSubTab = "archive",
  browseMode = "discovery",
  categoryFilter = "all",
}: {
  events: readonly CrawlerEvent[];
  sequence: number;
  catalog?: CompiledCookbookCatalog;
  activeSubTab?: CookbookSubTab;
  browseMode?: CookbookBrowseMode;
  categoryFilter?: CookbookCategoryFilter;
}): DerivedCookbookPresentation {
  const sortedEvents = [...events].sort((a, b) => a.sequence - b.sequence);
  const eventsByFloor = new Map<number, CrawlerEvent[]>();
  const eventSeqById = new Map<string, number>();

  for (const ev of sortedEvents) {
    if (ev.id) eventSeqById.set(ev.id, ev.sequence);
    const floor = ev.position?.floor;
    if (typeof floor === "number") {
      const list = eventsByFloor.get(floor);
      if (list) list.push(ev);
      else eventsByFloor.set(floor, [ev]);
    }
  }

  // Precompute raw base sequences and enforce dependencies so no record reveals
  // before its prerequisite unlock or parent entry (e.g., Floor 4 Ch. 8 entries
  // depending on F4-CBK-UNL-002 / evt-f4-cookbook-secrecy-protocol).
  const recordById = new Map<string, RawCookbookRecord>(
    catalog.records.map((record) => [record.id, record]),
  );
  const baseSequenceById = new Map<string, number | null>();
  for (const record of catalog.records) {
    baseSequenceById.set(record.id, resolveRecordSequence(record, eventsByFloor, eventSeqById));
  }

  const effectiveSequenceCache = new Map<string, number | null>();
  const resolving = new Set<string>();
  const resolveEffectiveSequence = (id: string): number | null => {
    if (effectiveSequenceCache.has(id)) {
      return effectiveSequenceCache.get(id) ?? null;
    }
    if (resolving.has(id)) {
      return baseSequenceById.get(id) ?? null;
    }
    const baseSeq = baseSequenceById.get(id) ?? null;
    if (baseSeq === null) {
      effectiveSequenceCache.set(id, null);
      return null;
    }
    resolving.add(id);
    let effectiveSeq = baseSeq;
    const rec = recordById.get(id);
    for (const depId of rec?.dependencies ?? []) {
      if (!recordById.has(depId)) continue;
      const depSeq = resolveEffectiveSequence(depId);
      if (depSeq === null) {
        resolving.delete(id);
        effectiveSequenceCache.set(id, null);
        return null;
      }
      if (depSeq > effectiveSeq) {
        effectiveSeq = depSeq;
      }
    }
    resolving.delete(id);
    effectiveSequenceCache.set(id, effectiveSeq);
    return effectiveSeq;
  };

  // Strict Carl-POV firewall: exclude reader-only (non-carl-recipient) Epilogue spoilers
  // and filter to records whose dependency-gated revealSequence <= current replay sequence.
  const visibleRecords: Array<{ record: RawCookbookRecord; revealSequence: number }> = [];
  for (const record of catalog.records) {
    if (record.delivery === "non-carl-recipient") continue;
    const revealSequence = resolveEffectiveSequence(record.id);
    if (revealSequence === null || revealSequence > sequence) continue;
    visibleRecords.push({ record, revealSequence });
  }

  visibleRecords.sort((a, b) => {
    if (a.revealSequence !== b.revealSequence) return a.revealSequence - b.revealSequence;
    if (a.record.floor !== b.record.floor) return a.record.floor - b.record.floor;
    return (a.record.revealOrder ?? 999) - (b.record.revealOrder ?? 999);
  });

  // 1. Unlock milestones & live Messaging Menu scratchpad state
  const unlockMilestones: DerivedCookbookPresentation["unlockMilestones"] = [];
  let latestScratchpad: { state: string; seq: number } = {
    state: "hidden-tab-2",
    seq: eventSeqById.get("evt-f4-cookbook-acquired") ?? sequence,
  };
  for (const { record, revealSequence } of visibleRecords) {
    if (record.concept !== "cookbook-unlock") continue;
    unlockMilestones.push({
      id: record.id,
      subject: record.subject,
      summary: record.summary,
      positionLabel: formatPositionLabel(record.floor, record.book, record.chapter),
      revealSequence,
    });
    if (
      record.scratchpadState &&
      record.scratchpadState !== "none" &&
      record.scratchpadState !== "unchanged"
    ) {
      latestScratchpad = { state: record.scratchpadState, seq: revealSequence };
    }
  }
  const scratchpadStatus = describeScratchpadState(latestScratchpad.state, latestScratchpad.seq);

  // 2. Prior-author entries + attached marginalia replies
  const archiveById = new Map<string, DerivedCookbookArchiveEntry>();
  const allArchiveEntries: DerivedCookbookArchiveEntry[] = [];

  for (const { record, revealSequence } of visibleRecords) {
    if (record.concept !== "cookbook-entry") continue;
    const category = record.category ?? "lore";
    const entry: DerivedCookbookArchiveEntry = {
      id: record.id,
      subject: record.subject,
      author: record.author ?? "Unknown Author",
      edition: record.edition,
      editionLabel: formatOrdinalEdition(record.edition),
      category,
      categoryLabel: CATEGORY_LABELS[category] ?? category.toUpperCase(),
      summary: record.summary,
      prose: record.prose,
      linkedOutcome: record.linkedOutcome,
      positionLabel: formatPositionLabel(record.floor, record.book, record.chapter),
      floor: record.floor,
      revealOrder: record.revealOrder ?? 999,
      revealSequence,
      isCurrentSequence: revealSequence === sequence,
      replies: [],
    };
    archiveById.set(entry.id, entry);
    allArchiveEntries.push(entry);
  }

  let totalReplyCount = 0;
  for (const { record, revealSequence } of visibleRecords) {
    if (record.concept !== "cookbook-reply") continue;
    totalReplyCount += 1;

    const replyObj: DerivedCookbookReply = {
      id: record.id,
      author: record.author ?? "Unknown Author",
      edition: record.edition,
      editionLabel: formatOrdinalEdition(record.edition),
      replyRelation: record.replyRelation ?? "replies-to",
      replyRelationLabel:
        REPLY_RELATION_LABELS[record.replyRelation ?? "replies-to"] ?? "REPLIES TO",
      inReplyToAuthor: record.inReplyToAuthor,
      summary: record.summary,
      prose: record.prose,
      positionLabel: formatPositionLabel(record.floor, record.book, record.chapter),
      revealSequence,
      isCurrentSequence: revealSequence === sequence,
    };

    // Match parent entry via explicit dependency first, then by author (+ edition if available)
    let parent: DerivedCookbookArchiveEntry | undefined;
    for (const depId of record.dependencies) {
      const candidate = archiveById.get(depId);
      if (candidate) {
        parent = candidate;
        break;
      }
    }
    if (!parent && record.inReplyToAuthor) {
      parent = allArchiveEntries.find(
        (entry) =>
          entry.author === record.inReplyToAuthor &&
          (record.inReplyToEdition === undefined || entry.edition === record.inReplyToEdition),
      );
    }

    if (parent) {
      parent.replies.push(replyObj);
    } else {
      // Promote standalone marginalia note so no sourced reply is silently dropped
      allArchiveEntries.push({
        id: record.id,
        subject: record.subject,
        author: replyObj.author,
        edition: replyObj.edition,
        editionLabel: replyObj.editionLabel,
        category: "lore",
        categoryLabel: "MARGINALIA",
        summary: record.summary,
        prose: record.prose,
        inReplyToAuthor: record.inReplyToAuthor,
        replyRelationLabel: replyObj.replyRelationLabel,
        positionLabel: replyObj.positionLabel,
        floor: record.floor,
        revealOrder: record.revealOrder ?? 999,
        revealSequence,
        isCurrentSequence: revealSequence === sequence,
        replies: [],
      });
    }
  }

  // Category counts (before category filter)
  const categoryCounts = CATEGORY_ORDER.map((id) => ({
    id,
    label: CATEGORY_LABELS[id],
    count:
      id === "all"
        ? allArchiveEntries.length
        : allArchiveEntries.filter((e) => e.category === id).length,
  })).filter((opt) => opt.id === "all" || opt.count > 0);

  const filteredArchive =
    categoryFilter === "all"
      ? [...allArchiveEntries]
      : allArchiveEntries.filter((entry) => entry.category === categoryFilter);

  if (browseMode === "edition") {
    filteredArchive.sort((a, b) => {
      const edA = a.edition ?? 999;
      const edB = b.edition ?? 999;
      if (edA !== edB) return edA - edB;
      return a.revealSequence - b.revealSequence;
    });
  } else {
    filteredArchive.sort((a, b) => {
      if (a.revealSequence !== b.revealSequence) return a.revealSequence - b.revealSequence;
      if (a.floor !== b.floor) return a.floor - b.floor;
      return a.revealOrder - b.revealOrder;
    });
  }

  // 3. Carl's 25th Edition authored entries & drafts
  const carlEntries: DerivedCarlEntry[] = visibleRecords
    .filter(({ record }) => record.concept === "cookbook-carl-entry")
    .map(({ record, revealSequence }) => ({
      id: record.id,
      subject: record.subject,
      summary: record.summary,
      prose: record.prose,
      surface: record.surface ?? "cookbook-25th-edition",
      surfaceLabel:
        record.surface === "hud-scratchpad-draft" ? "SCRATCHPAD DRAFT" : "25TH EDITION ENTRY",
      inReplyToAuthor: record.inReplyToAuthor,
      positionLabel: formatPositionLabel(record.floor, record.book, record.chapter),
      revealSequence,
      isCurrentSequence: revealSequence === sequence,
    }));

  // 4. Replay-gated Author Dossiers
  const authorMap = new Map<string, DerivedAuthorDossier>();
  const ensureAuthor = (
    name: string,
    edition: number | undefined,
    revealSequence: number,
    positionLabel: string,
  ): DerivedAuthorDossier => {
    let dossier = authorMap.get(name);
    if (!dossier) {
      dossier = {
        author: name,
        edition,
        editionLabel: formatOrdinalEdition(edition),
        entryCount: 0,
        replyCount: 0,
        firstEncounteredSequence: revealSequence,
        firstEncounteredLabel: positionLabel,
        knownStatus: "unknown",
        knownStatusLabel: AUTHOR_STATUS_LABELS.unknown,
        dossierNotes: [],
      };
      authorMap.set(name, dossier);
    } else {
      if (dossier.edition === undefined && edition !== undefined) {
        dossier.edition = edition;
        dossier.editionLabel = formatOrdinalEdition(edition);
      }
      if (revealSequence < dossier.firstEncounteredSequence) {
        dossier.firstEncounteredSequence = revealSequence;
        dossier.firstEncounteredLabel = positionLabel;
      }
    }
    return dossier;
  };

  for (const { record, revealSequence } of visibleRecords) {
    const authorName = record.author;
    if (!authorName || authorName === "Carl" || authorName === "Original (System)") continue;
    const posLabel = formatPositionLabel(record.floor, record.book, record.chapter);
    const dossier = ensureAuthor(authorName, record.edition, revealSequence, posLabel);

    if (record.concept === "cookbook-entry") {
      dossier.entryCount += 1;
    } else if (record.concept === "cookbook-reply") {
      dossier.replyCount += 1;
    } else if (record.concept === "cookbook-author-dossier") {
      if (record.knownStatusAtReveal) {
        dossier.knownStatus = record.knownStatusAtReveal;
        dossier.knownStatusLabel =
          AUTHOR_STATUS_LABELS[record.knownStatusAtReveal] ??
          record.knownStatusAtReveal.toUpperCase();
      }
      dossier.dossierNotes.push({
        id: record.id,
        summary: record.summary,
        prose: record.prose,
        positionLabel: posLabel,
        revealSequence,
      });
    }
  }

  const authorDossiers = [...authorMap.values()].sort((a, b) => {
    const edA = a.edition ?? 999;
    const edB = b.edition ?? 999;
    if (edA !== edB) return edA - edB;
    return a.author.localeCompare(b.author);
  });

  const entryWord = allArchiveEntries.length === 1 ? "ENTRY" : "ENTRIES";
  const authorWord = authorDossiers.length === 1 ? "AUTHOR" : "AUTHORS";

  return {
    sequence,
    activeSubTab,
    browseMode,
    categoryFilter,
    stealthBannerLabel: "COVER: BLANK VOLUME · ESCAPE PLAN ACTIVE · 25TH EDITION",
    badgeLabel: `${allArchiveEntries.length} ${entryWord} · ${authorDossiers.length} ${authorWord}`,
    categoryCounts,
    archiveEntries: filteredArchive,
    totalArchiveCount: allArchiveEntries.length,
    totalReplyCount,
    carlEntries,
    scratchpadStatus,
    authorDossiers,
    unlockMilestones,
  };
}
