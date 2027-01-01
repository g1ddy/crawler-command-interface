import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadAllRawFloorDocuments } from '../app/domain/raw-loader.ts';
import { adaptRawFloorDocument } from '../app/domain/raw-adapter.ts';
import { compileRawFloorFiles } from '../app/domain/raw-compiler.ts';
import { loadResearchClaimDocument } from '../app/domain/research-loader.ts';

const COOKBOOK_AUTHOR_ALIASES = {
  justice: 'Justice Light',
  'justice light': 'Justice Light',
  rosetta: 'Rosetta Thagra',
  'rosetta thagra': 'Rosetta Thagra',
};

function normalizeCookbookAuthor(rawName) {
  if (!rawName) return undefined;
  const trimmed = rawName.trim();
  if (!trimmed || /^none$/i.test(trimmed) || /^unstated$/i.test(trimmed)) return undefined;
  return COOKBOOK_AUTHOR_ALIASES[trimmed.toLowerCase()] ?? trimmed;
}

function parseOptionalInt(value) {
  if (!value) return undefined;
  const n = Number.parseInt(String(value).trim(), 10);
  return Number.isFinite(n) ? n : undefined;
}

function parseCookbookDetailFields(detail) {
  const segments = detail.split('|').map((s) => s.trim()).filter(Boolean);
  const fields = {};
  const proseParts = [];
  const knownKeys = new Set([
    'concept',
    'subject',
    'owner',
    'triggeredBy',
    'book',
    'chapter',
    'delivery',
    'scratchpadState',
    'edition',
    'author',
    'category',
    'revealOrder',
    'linkedOutcome',
    'inReplyToAuthor',
    'inReplyToEdition',
    'replyRelation',
    'surface',
    'knownStatusAtReveal',
    'kind',
    'severity',
  ]);

  for (const seg of segments) {
    const colonIdx = seg.indexOf(':');
    if (colonIdx > 0) {
      const key = seg.slice(0, colonIdx).trim();
      const val = seg.slice(colonIdx + 1).trim();
      if (knownKeys.has(key)) {
        fields[key] = val;
        continue;
      }
    }
    proseParts.push(seg);
  }
  return { fields, prose: proseParts.join(' | ') };
}

function compileCookbookCatalog() {
  const researchRoot = fileURLToPath(new URL('../data/raw/research', import.meta.url));
  const floorDirs = existsSync(researchRoot)
    ? readdirSync(researchRoot, { withFileTypes: true })
        .filter((d) => d.isDirectory() && /^floor-\d+$/.test(d.name))
        .map((d) => ({
          floor: Number.parseInt(d.name.replace('floor-', ''), 10),
          filePath: join(researchRoot, d.name, 'anarchists-cookbook-research.yaml'),
        }))
        .filter((entry) => existsSync(entry.filePath))
        .sort((a, b) => a.floor - b.floor)
    : [];

  const records = [];
  for (const { floor, filePath } of floorDirs) {
    const doc = loadResearchClaimDocument(filePath);
    const sourceMap = new Map(doc.sources.map((s) => [s.id, s]));

    for (const claim of doc.claims) {
      const { fields, prose } = parseCookbookDetailFields(claim.claim.detail ?? '');
      const firstLocator = claim.evidence[0]?.locator;
      const book = parseOptionalInt(fields.book) ?? firstLocator?.book;
      const chapter = parseOptionalInt(fields.chapter) ?? firstLocator?.chapter;
      const sources = claim.evidence
        .map((ev) => {
          const src = sourceMap.get(ev.sourceId);
          return src
            ? {
                id: src.id,
                title: src.title,
                url: src.url,
                confidence: ev.confidence,
              }
            : null;
        })
        .filter(Boolean);

      records.push({
        id: claim.id,
        floor,
        book,
        chapter,
        concept: fields.concept ?? 'cookbook-entry',
        subject: fields.subject ?? claim.claim.summary,
        summary: claim.claim.summary,
        prose: prose || claim.claim.summary,
        delivery: fields.delivery ?? 'timeline-event-only-unestablished',
        edition: parseOptionalInt(fields.edition),
        author: normalizeCookbookAuthor(fields.author),
        category: fields.category,
        revealOrder: parseOptionalInt(fields.revealOrder),
        linkedOutcome:
          fields.linkedOutcome && !/^unstated$/i.test(fields.linkedOutcome)
            ? fields.linkedOutcome
            : undefined,
        inReplyToAuthor: normalizeCookbookAuthor(fields.inReplyToAuthor),
        inReplyToEdition: parseOptionalInt(fields.inReplyToEdition),
        replyRelation: fields.replyRelation,
        surface: fields.surface,
        scratchpadState: fields.scratchpadState,
        knownStatusAtReveal: fields.knownStatusAtReveal,
        dependencies: claim.dependencies ?? [],
        sources,
      });
    }
  }

  return {
    schemaVersion: 'crawler-cookbook-catalog/v1',
    floorsIncluded: floorDirs.map((d) => d.floor),
    records,
  };
}

/**
 * Performs a deep equality comparison of two JavaScript values.
 */
function isDeepEqual(a, b) {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false;
  }
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!isDeepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!isDeepEqual(a[key], b[key])) return false;
  }
  return true;
}

/**
 * Writes a JSON object to disk if it differs from the existing file.
 * Suppresses timestamp-only churn for timeline documents when non-timestamp content is unchanged.
 */
export function writeJsonFixtureIfChanged(destination, newObj) {
  const destinationPath = destination instanceof URL ? fileURLToPath(destination) : destination;
  const newFormattedText = `${JSON.stringify(newObj, null, 2)}\n`;

  if (!existsSync(destinationPath)) {
    writeFileSync(destinationPath, newFormattedText, 'utf8');
    return { written: true, reason: 'created' };
  }

  // Read existing file; let filesystem read errors propagate directly.
  const existingText = readFileSync(destinationPath, 'utf8');

  // Parse existing JSON; let SyntaxError or JSON parse errors propagate directly.
  const existingObj = JSON.parse(existingText);

  // Handle timeline objects with createdAt / updatedAt timestamps
  if (
    newObj &&
    typeof newObj === 'object' &&
    newObj.timeline &&
    typeof newObj.timeline === 'object' &&
    existingObj &&
    typeof existingObj === 'object' &&
    existingObj.timeline &&
    typeof existingObj.timeline === 'object'
  ) {
    // Normalize newObj's timestamps to match existingObj for comparison
    const normalizedGenerated = {
      ...newObj,
      timeline: {
        ...newObj.timeline,
        ...(existingObj.timeline.createdAt !== undefined ? { createdAt: existingObj.timeline.createdAt } : {}),
        ...(existingObj.timeline.updatedAt !== undefined ? { updatedAt: existingObj.timeline.updatedAt } : {}),
      },
    };

    // Parsed object comparison
    if (isDeepEqual(normalizedGenerated, existingObj)) {
      // Non-timestamp content is identical to what is on disk.
      // Do not write to disk, preserving exact existing content, formatting, and timestamps.
      return { written: false, reason: 'timestamp_only_churn' };
    }

    // Meaningful changes exist. Preserve existing timeline.createdAt when present, use generated timeline.updatedAt.
    const finalObj = {
      ...newObj,
      timeline: {
        ...newObj.timeline,
        ...(existingObj.timeline.createdAt !== undefined ? { createdAt: existingObj.timeline.createdAt } : {}),
      },
    };
    const finalText = `${JSON.stringify(finalObj, null, 2)}\n`;
    writeFileSync(destinationPath, finalText, 'utf8');
    return { written: true, reason: 'data_changed' };
  }

  // Ordinary JSON objects (e.g. derived floor files) - compare parsed structures or formatted text
  if (isDeepEqual(newObj, existingObj) || newFormattedText === existingText) {
    return { written: false, reason: 'identical' };
  }

  writeFileSync(destinationPath, newFormattedText, 'utf8');
  return { written: true, reason: 'data_changed' };
}

export function syncDerivedFixtures() {
  const rawFloors = loadAllRawFloorDocuments();

  for (const rawFloor of rawFloors) {
    const derivedFloor = adaptRawFloorDocument(rawFloor);
    const destination = new URL(`../data/floors/floor-${rawFloor.floor.ordinal}.json`, import.meta.url);
    writeJsonFixtureIfChanged(destination, derivedFloor);
  }

  const compiledTimeline = compileRawFloorFiles(rawFloors);
  const compiledDestination = new URL('../data/compiled-timeline.json', import.meta.url);
  writeJsonFixtureIfChanged(compiledDestination, compiledTimeline);

  const compiledCookbook = compileCookbookCatalog();
  const cookbookDestination = new URL('../data/compiled-cookbook.json', import.meta.url);
  writeJsonFixtureIfChanged(cookbookDestination, compiledCookbook);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  syncDerivedFixtures();
}
