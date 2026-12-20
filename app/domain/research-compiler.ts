import { validateResearchClaimDocument, validateModelingDecisionDocument, validateSemanticModelingDecisions, validateTraceCompleteness } from './research-validator.ts';
import type { ResearchClaimDocument, ModelingDecisionDocument, ModelingDecision, ResearchClaimEvidence, ResearchClaimKind } from './types/research.ts';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import crawlerFloorRawSchema from './schema/crawler-floor-raw.schema.json' with { type: 'json' };
import importReportSchema from './schema/import-report.schema.json' with { type: 'json' };

const RESERVED_OBSERVATION_PAYLOAD_KEYS = ['id', 'kind', 'eventId', 'evidence', 'unknowns'] as const;

export interface ExistingRawFloorData {
  sources?: Array<Record<string, unknown>>;
  catalog?: {
    items?: Array<Record<string, unknown> | string>;
    achievements?: Array<Record<string, unknown> | string>;
  };
  events?: Array<Record<string, unknown>>;
  observations?: Array<Record<string, unknown>>;
}

export interface RawFloorCompilation {
  sources: Array<Record<string, unknown>>;
  catalog: {
    items: Array<Record<string, unknown> | string>;
    achievements: Array<Record<string, unknown> | string>;
  };
  events: Array<Record<string, unknown>>;
  observations: Array<Record<string, unknown>>;
  report?: ImportCoverageReport;
}

export interface ImportCoverageReport {
  schemaVersion: 'crawler-import-report/v1';
  storyId: string;
  floor: number;
  summary: {
    inputClaims: { total: number; event: number; observation: number; state: number };
    unknowns: { total: number; event: number; observation: number; state: number; unresolved: number };
    generatedStubs: {
      events: number;
      observations: number;
      eventsByType: Record<string, number>;
      observationsByKind: Record<string, number>;
    };
    reusedRecords: { events: number; observations: number };
    manualMappings: {
      events: number;
      observations: number;
      eventsByType: Record<string, number>;
      observationsByKind: Record<string, number>;
      observationOutcomes: { success: number; unresolved: number };
    };
    dispositions: { promote: number; review: number; ledger_only: number; missing: number; invalid: number };
    outcomes: { compiled: number; reused: number; unresolved: number; rejected: number; not_applicable: number };
    diagnostics: { total: number; byCode: Record<string, number> };
  };
  unknowns: Array<{
    claimId: string;
    claimKind: ResearchClaimKind;
    index: number;
    text: string;
    status: 'unresolved';
  }>;
  eventStubs: Array<{
    claimId: string;
    recordId: string;
    typePopulated: boolean;
    eventType?: string;
  }>;
  observationStubs: Array<{
    claimId: string;
    recordId: string;
    kind: string;
    eventId: string;
    outcome: 'compiled';
  }>;
  manualMappings: {
    events: Array<{ claimId: string; recordId: string; mappedType: string }>;
    observations: Array<{ claimId: string; recordId?: string; mappedKind: string; outcome: 'success' | 'unresolved' }>;
  };
  dispositions: {
    promote: string[];
    review: string[];
    ledger_only: string[];
    missing: string[];
    invalid: string[];
  };
  outcomes: {
    compiled: string[];
    reused: string[];
    unresolved: string[];
    rejected: string[];
    not_applicable: string[];
  };
  diagnostics: Array<{
    code: string;
    message: string;
    claimId: string;
    recordId?: string;
  }>;
  claims: Array<{
    id: string;
    kind: ResearchClaimKind;
    disposition: 'promote' | 'review' | 'ledger_only' | 'missing' | 'invalid';
    outcome: 'compiled' | 'reused' | 'unresolved' | 'rejected' | 'not_applicable';
    recordId?: string;
    outputKind?: string;
    evidence: ResearchClaimEvidence[];
  }>;
}

export interface ResearchClaimTraceMapping {
  claimId: string;
  domain: string;
  kind: string;
  summary: string;
  modeling: {
    disposition: string;
    target?: {
      domain: string;
      concept: string;
    };
    rationale: string;
  };
  originatingClaimIds: string[];
  evidence: Array<{
    sourceId: string;
    locator?: Record<string, unknown>;
    confidence: string;
    note?: string;
  }>;
  unknowns?: string[];
}

export interface CompiledResearchOutput {
  storyId: string;
  floor: number;
  promotedClaimCount: number;
  reviewClaimCount: number;
  ledgerOnlyClaimCount: number;
  claimMappings: ResearchClaimTraceMapping[];
}

function generateResearchEventId(floor: number, claimId: string): string {
  const normalized = claimId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `evt-f${floor}-research-${normalized}`;
}

function generateResearchObservationId(floor: number, claimId: string): string {
  const normalized = claimId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `obs-f${floor}-research-${normalized}`;
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(',')}}`;
}

function evidenceItemKey(evidence: unknown): string {
  return canonicalJson(evidence);
}

/**
 * Projects research claim evidence into the exact field subset allowed by
 * `crawler-floor-raw.schema.json#/$defs/evidence` (`additionalProperties: false`).
 * Non-raw research fields such as `relationship` are preserved in the import report/trace.
 */
function toRawEvidence(evidenceList: ResearchClaimEvidence[]): Array<Record<string, unknown>> {
  return evidenceList.map((ev) => ({
    sourceId: ev.sourceId,
    ...(ev.locator ? { locator: deepClone(ev.locator) } : {}),
    confidence: ev.confidence,
    ...(ev.note !== undefined ? { note: ev.note } : {}),
  }));
}

/**
 * Deterministic, non-destructive evidence merge rule (R3.1):
 * Preserves all existing evidence entries in their original order and appends any
 * incoming entries whose canonical JSON representation is not already present.
 */
function mergeEvidenceDeterministically(
  existingEvidence: Array<Record<string, unknown>>,
  incomingEvidence: Array<Record<string, unknown>>
): Array<Record<string, unknown>> {
  const seen = new Set<string>();
  const merged: Array<Record<string, unknown>> = [];
  for (const item of [...existingEvidence, ...incomingEvidence]) {
    const key = evidenceItemKey(item);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(deepClone(item));
    }
  }
  return merged;
}

/**
 * Checks whether an existing event sharing a deterministic research ID is semantically
 * compatible with the incoming claim (matching summary and compatible evidence provenance
 * where either set contains the other, preventing unrelated authored events from colliding).
 */
function hasCompatibleResearchEvidence(
  event: Record<string, unknown>,
  claim: ResearchClaimDocument['claims'][number]
): boolean {
  if (event.summary !== claim.claim.summary) {
    return false;
  }
  const existing = Array.isArray(event.evidence) ? event.evidence : [];
  if (existing.length === 0 || claim.evidence.length === 0) {
    return existing.length === claim.evidence.length;
  }
  const existingKeys = new Set(existing.map((item) => evidenceItemKey(item)));
  const claimKeys = new Set(claim.evidence.map((item) => evidenceItemKey(item)));
  const rawClaimKeys = new Set(toRawEvidence(claim.evidence).map((item) => evidenceItemKey(item)));

  const existingContainsAllClaim =
    [...claimKeys].every((k) => existingKeys.has(k)) ||
    [...rawClaimKeys].every((k) => existingKeys.has(k));
  const claimContainsAllExisting =
    [...existingKeys].every((k) => claimKeys.has(k) || rawClaimKeys.has(k));

  return existingContainsAllClaim || claimContainsAllExisting;
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a == null || b == null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  const objA = a as Record<string, unknown>;
  const objB = b as Record<string, unknown>;
  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.hasOwn(objB, key) || !deepEqual(objA[key], objB[key])) return false;
  }
  return true;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateExistingRawFloorData(existingRaw?: ExistingRawFloorData): void {
  if (existingRaw === undefined) return;
  if (!isPlainRecord(existingRaw)) {
    throw new Error('Compiler error: Malformed existing raw floor data: expected an object.');
  }

  if (existingRaw.events !== undefined) {
    if (!Array.isArray(existingRaw.events)) {
      throw new Error('Compiler error: Malformed existing raw events: expected an array.');
    }
    for (let i = 0; i < existingRaw.events.length; i++) {
      const ev = existingRaw.events[i];
      if (!isPlainRecord(ev) || typeof ev.id !== 'string' || ev.id.trim().length === 0) {
        throw new Error(`Compiler error: Malformed existing raw event at index ${i}: expected an object with a non-empty string "id".`);
      }
    }
  }

  if (existingRaw.observations !== undefined) {
    if (!Array.isArray(existingRaw.observations)) {
      throw new Error('Compiler error: Malformed existing raw observations: expected an array.');
    }
    for (let i = 0; i < existingRaw.observations.length; i++) {
      const obs = existingRaw.observations[i];
      if (
        !isPlainRecord(obs) ||
        typeof obs.id !== 'string' || obs.id.trim().length === 0 ||
        typeof obs.kind !== 'string' || obs.kind.trim().length === 0 ||
        typeof obs.eventId !== 'string' || obs.eventId.trim().length === 0
      ) {
        throw new Error(
          `Compiler error: Malformed existing raw observation at index ${i}: expected an object with non-empty string "id", "kind", and "eventId".`
        );
      }
    }
  }

  if (existingRaw.sources !== undefined) {
    if (!Array.isArray(existingRaw.sources)) {
      throw new Error('Compiler error: Malformed existing raw sources: expected an array.');
    }
    for (let i = 0; i < existingRaw.sources.length; i++) {
      const src = existingRaw.sources[i];
      if (!isPlainRecord(src) || typeof src.id !== 'string' || src.id.trim().length === 0) {
        throw new Error(`Compiler error: Malformed existing raw source at index ${i}: expected an object with a non-empty string "id".`);
      }
    }
  }

  if (existingRaw.catalog !== undefined) {
    if (!isPlainRecord(existingRaw.catalog)) {
      throw new Error('Compiler error: Malformed existing raw catalog: expected an object.');
    }
    if (existingRaw.catalog.items !== undefined && !Array.isArray(existingRaw.catalog.items)) {
      throw new Error('Compiler error: Malformed existing raw catalog.items: expected an array.');
    }
    if (existingRaw.catalog.achievements !== undefined && !Array.isArray(existingRaw.catalog.achievements)) {
      throw new Error('Compiler error: Malformed existing raw catalog.achievements: expected an array.');
    }
  }
}

let rawObservationValidator: import('ajv').ValidateFunction;
function getRawObservationValidator(): import('ajv').ValidateFunction {
  if (!rawObservationValidator) {
    const ajv = new Ajv2020({ allErrors: true, verbose: true });
    addFormats(ajv);
    ajv.addSchema(crawlerFloorRawSchema);
    rawObservationValidator = ajv.compile({
      ...(crawlerFloorRawSchema as unknown as { $defs: Record<string, Record<string, unknown>> }).$defs.observation,
      $defs: (crawlerFloorRawSchema as unknown as { $defs: Record<string, Record<string, unknown>> }).$defs,
    });
  }
  return rawObservationValidator;
}

let importReportValidator: import('ajv').ValidateFunction;
export function validateImportReport(report: unknown): { valid: boolean; errors: string[] } {
  if (!importReportValidator) {
    const ajv = new Ajv2020({ allErrors: true, verbose: true });
    addFormats(ajv);
    importReportValidator = ajv.compile(importReportSchema);
  }
  const valid = Boolean(importReportValidator(report));
  if (valid) {
    return { valid: true, errors: [] };
  }
  const errors = (importReportValidator.errors ?? []).map(
    (e) => `${e.instancePath || '/'} ${e.message || 'invalid'}`
  );
  return { valid: false, errors };
}

function incrementCount(map: Record<string, number>, key: string): void {
  map[key] = (map[key] ?? 0) + 1;
}

function sortCountMap(map: Record<string, number>): Record<string, number> {
  const sorted: Record<string, number> = {};
  for (const key of Object.keys(map).sort()) {
    sorted[key] = map[key];
  }
  return sorted;
}

export function compileRawFloor(
  researchDoc: ResearchClaimDocument,
  existingRaw?: ExistingRawFloorData,
  modelingDoc?: ModelingDecisionDocument
): RawFloorCompilation {
  const researchVal = validateResearchClaimDocument(researchDoc);
  if (!researchVal.valid) {
    throw new Error(
      `Compiler error: Research document schema/semantic validation failed:\n  - ${researchVal.errors.join('\n  - ')}`
    );
  }

  validateExistingRawFloorData(existingRaw);

  const decisionMap = new Map<string, ModelingDecision>();
  if (modelingDoc !== undefined) {
    const modelingVal = validateModelingDecisionDocument(modelingDoc);
    if (!modelingVal.valid) {
      throw new Error(`Compiler error: Modeling decision document schema validation failed:\n  - ${modelingVal.errors.join('\n  - ')}`);
    }

    const semanticVal = validateSemanticModelingDecisions(researchDoc, modelingDoc);
    if (!semanticVal.valid) {
      throw new Error(`Compiler error: Semantic modeling decision validation failed:\n  - ${semanticVal.errors.join('\n  - ')}`);
    }

    for (const decision of modelingDoc.decisions) {
      decisionMap.set(decision.claimId, decision);
    }
  }

  const events: Array<Record<string, unknown>> = existingRaw?.events ? deepClone(existingRaw.events) : [];
  const observations: Array<Record<string, unknown>> = existingRaw?.observations ? deepClone(existingRaw.observations) : [];
  const existingSources: Array<Record<string, unknown>> = existingRaw?.sources ? deepClone(existingRaw.sources) : [];
  const existingCatalogItems: Array<Record<string, unknown> | string> = existingRaw?.catalog?.items ? deepClone(existingRaw.catalog.items) : [];
  const existingCatalogAchievements: Array<Record<string, unknown> | string> = existingRaw?.catalog?.achievements ? deepClone(existingRaw.catalog.achievements) : [];

  const eventsById = new Map<string, Record<string, unknown>>();
  for (const ev of events) {
    eventsById.set(String(ev.id), ev);
  }

  const generatedEventIdToClaimId = new Map<string, string>();
  const usedObservationIds = new Set<string>(observations.map((o) => String(o.id)));
  const generatedObsIdToClaimId = new Map<string, string>();

  // Item-level report collections; all aggregate summary counts are derived from these at the end.
  const unknowns: ImportCoverageReport['unknowns'] = [];
  const eventStubs: ImportCoverageReport['eventStubs'] = [];
  const observationStubs: ImportCoverageReport['observationStubs'] = [];
  const manualEventMappings: ImportCoverageReport['manualMappings']['events'] = [];
  const manualObservationMappings: ImportCoverageReport['manualMappings']['observations'] = [];
  const diagnostics: ImportCoverageReport['diagnostics'] = [];
  const claimsById = new Map<string, ImportCoverageReport['claims'][number]>();

  const addDiagnostic = (code: string, message: string, claimId: string, recordId?: string) => {
    diagnostics.push({
      code,
      message,
      claimId,
      ...(recordId !== undefined ? { recordId } : {}),
    });
  };

  const claimMap = new Map<string, ResearchClaimDocument['claims'][number]>();
  const outputEventIdForClaim = new Map<string, string>();

  for (const claim of researchDoc.claims) {
    claimMap.set(claim.id, claim);
    if (claim.unknowns) {
      for (let idx = 0; idx < claim.unknowns.length; idx++) {
        unknowns.push({
          claimId: claim.id,
          claimKind: claim.kind,
          index: idx,
          text: claim.unknowns[idx],
          status: 'unresolved',
        });
      }
    }
  }

  // 1. Process Event and State claims first so event anchors are available for observations.
  for (const claim of researchDoc.claims) {
    if (claim.kind === 'observation') continue;

    const decision = decisionMap.get(claim.id);
    const disposition: 'promote' | 'review' | 'ledger_only' | 'missing' = decision
      ? decision.disposition
      : 'missing';
    const claimEvidence = deepClone(claim.evidence);

    if (claim.kind === 'state') {
      if (!decision) {
        addDiagnostic(
          'MODELING_DECISION_MISSING',
          `State claim "${claim.id}" has no modeling decision and was not promoted.`,
          claim.id
        );
        claimsById.set(claim.id, {
          id: claim.id,
          kind: claim.kind,
          disposition,
          outcome: 'unresolved',
          evidence: claimEvidence,
        });
      } else {
        claimsById.set(claim.id, {
          id: claim.id,
          kind: claim.kind,
          disposition,
          outcome: 'not_applicable',
          evidence: claimEvidence,
        });
      }
      continue;
    }

    // Event claim
    if (!decision) {
      addDiagnostic(
        'MODELING_DECISION_MISSING',
        `Event claim "${claim.id}" has no modeling decision and was not promoted.`,
        claim.id
      );
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'unresolved',
        evidence: claimEvidence,
      });
      continue;
    }

    if (disposition === 'review' || disposition === 'ledger_only') {
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'not_applicable',
        evidence: claimEvidence,
      });
      continue;
    }

    const eventId = generateResearchEventId(researchDoc.floor, claim.id);

    if (generatedEventIdToClaimId.has(eventId)) {
      const existingClaimId = generatedEventIdToClaimId.get(eventId);
      if (existingClaimId !== claim.id) {
        throw new Error(
          `Compiler error: Normalization collision detected. Claims "${existingClaimId}" and "${claim.id}" both normalize to "${eventId}".`
        );
      }
    }
    generatedEventIdToClaimId.set(eventId, claim.id);

    const existingIndex = events.findIndex((event) => String(event.id) === eventId);

    if (existingIndex >= 0) {
      const existingEvent = events[existingIndex];

      if (!hasCompatibleResearchEvidence(existingEvent, claim)) {
        throw new Error(
          `Compiler error: deterministic research event ID "${eventId}" collides with an unrelated authored event.`
        );
      }

      const existingEvidence = Array.isArray(existingEvent.evidence)
        ? (existingEvent.evidence as Array<Record<string, unknown>>)
        : [];
      existingEvent.evidence = mergeEvidenceDeterministically(
        existingEvidence,
        deepClone(claim.evidence) as unknown as Array<Record<string, unknown>>
      );

      if (claim.unknowns?.length) {
        const existingUnknowns = Array.isArray(existingEvent.unknowns)
          ? existingEvent.unknowns.map(String)
          : [];
        existingEvent.unknowns = Array.from(new Set([...existingUnknowns, ...claim.unknowns]));
      }

      outputEventIdForClaim.set(claim.id, String(existingEvent.id));

      const existingEventType =
        typeof existingEvent.type === 'string' && existingEvent.type.length > 0
          ? existingEvent.type
          : undefined;
      if (existingEventType) {
        manualEventMappings.push({
          claimId: claim.id,
          recordId: String(existingEvent.id),
          mappedType: existingEventType,
        });
      }

      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'reused',
        recordId: String(existingEvent.id),
        ...(existingEventType ? { outputKind: existingEventType } : {}),
        evidence: claimEvidence,
      });
      continue;
    }

    if (eventsById.has(eventId)) {
      throw new Error(
        `Compiler error: deterministic research event ID "${eventId}" is already used by an unrelated event.`
      );
    }

    const newEvent: Record<string, unknown> = {
      id: eventId,
      summary: claim.claim.summary,
      position: { floor: researchDoc.floor },
      evidence: deepClone(claim.evidence),
      ...(claim.unknowns?.length ? { unknowns: [...claim.unknowns] } : {}),
    };
    events.push(newEvent);
    eventsById.set(eventId, newEvent);
    outputEventIdForClaim.set(claim.id, eventId);

    eventStubs.push({
      claimId: claim.id,
      recordId: eventId,
      typePopulated: false,
    });

    if (!decision.target) {
      addDiagnostic(
        'EVENT_MAPPING_UNRESOLVED',
        `Event mapping unresolved for claim ${claim.id}. Compiler generated a stub instead of a curated type.`,
        claim.id,
        eventId
      );
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'unresolved',
        recordId: eventId,
        evidence: claimEvidence,
      });
    } else {
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'compiled',
        recordId: eventId,
        evidence: claimEvidence,
      });
    }
  }

  // 2. Process Observation claims.
  for (const claim of researchDoc.claims) {
    if (claim.kind !== 'observation') continue;

    const decision = decisionMap.get(claim.id);
    const disposition: 'promote' | 'review' | 'ledger_only' | 'missing' = decision
      ? decision.disposition
      : 'missing';
    const claimEvidence = deepClone(claim.evidence);

    if (!decision) {
      addDiagnostic(
        'MODELING_DECISION_MISSING',
        `Observation claim "${claim.id}" has no modeling decision and was not promoted.`,
        claim.id
      );
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'unresolved',
        evidence: claimEvidence,
      });
      continue;
    }

    if (disposition === 'review' || disposition === 'ledger_only') {
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'not_applicable',
        evidence: claimEvidence,
      });
      continue;
    }

    if (disposition !== 'promote') {
      addDiagnostic(
        'OBSERVATION_NOT_PROMOTED',
        `Observation claim ${claim.id} is missing a promote disposition.`,
        claim.id
      );
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'rejected',
        evidence: claimEvidence,
      });
      continue;
    }

    if (!decision.observationMapping) {
      addDiagnostic(
        'OBSERVATION_MISSING_MAPPING',
        `Promoted observation claim ${claim.id} missing observationMapping.`,
        claim.id
      );
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'unresolved',
        evidence: claimEvidence,
      });
      continue;
    }

    const mapping = decision.observationMapping;
    const obsId = generateResearchObservationId(researchDoc.floor, claim.id);

    if (generatedObsIdToClaimId.has(obsId)) {
      const existingClaimId = generatedObsIdToClaimId.get(obsId);
      if (existingClaimId !== claim.id) {
        throw new Error(
          `Compiler error: Normalization collision detected. Claims "${existingClaimId}" and "${claim.id}" both normalize to "${obsId}".`
        );
      }
    }
    generatedObsIdToClaimId.set(obsId, claim.id);

    // R0.4: Protect compiler-owned payload fields by property presence (including falsy values).
    const payload = mapping.payload ? deepClone(mapping.payload) : {};
    const forbiddenKey = RESERVED_OBSERVATION_PAYLOAD_KEYS.find((key) => Object.hasOwn(payload, key));
    if (forbiddenKey !== undefined) {
      addDiagnostic(
        'INVALID_PAYLOAD',
        `Mapping payload cannot override compiler-controlled fields like id, kind, eventId, evidence, or unknowns (found "${forbiddenKey}").`,
        claim.id
      );
      manualObservationMappings.push({
        claimId: claim.id,
        mappedKind: mapping.kind,
        outcome: 'unresolved',
      });
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'rejected',
        outputKind: mapping.kind,
        evidence: claimEvidence,
      });
      continue;
    }

    // R1.4 / R2.4: Resolve explicit same-floor anchor.
    let anchorEventId: string | undefined;

    if (mapping.anchor.kind === 'event-id') {
      const targetEvent = eventsById.get(mapping.anchor.eventId);
      if (!targetEvent) {
        addDiagnostic(
          'INVALID_ANCHOR',
          `Anchor event ID "${mapping.anchor.eventId}" does not exist in target floor ${researchDoc.floor}.`,
          claim.id
        );
        manualObservationMappings.push({
          claimId: claim.id,
          mappedKind: mapping.kind,
          outcome: 'unresolved',
        });
        claimsById.set(claim.id, {
          id: claim.id,
          kind: claim.kind,
          disposition,
          outcome: 'rejected',
          outputKind: mapping.kind,
          evidence: claimEvidence,
        });
        continue;
      }

      const targetPosition = isPlainRecord(targetEvent.position) ? targetEvent.position : undefined;
      if (
        targetPosition &&
        targetPosition.floor !== undefined &&
        Number(targetPosition.floor) !== researchDoc.floor
      ) {
        addDiagnostic(
          'INVALID_ANCHOR',
          `Anchor event ID "${mapping.anchor.eventId}" belongs to floor ${String(targetPosition.floor)}, not target floor ${researchDoc.floor}.`,
          claim.id
        );
        manualObservationMappings.push({
          claimId: claim.id,
          mappedKind: mapping.kind,
          outcome: 'unresolved',
        });
        claimsById.set(claim.id, {
          id: claim.id,
          kind: claim.kind,
          disposition,
          outcome: 'rejected',
          outputKind: mapping.kind,
          evidence: claimEvidence,
        });
        continue;
      }

      anchorEventId = mapping.anchor.eventId;
    } else if (mapping.anchor.kind === 'claim-id') {
      const anchorClaim = claimMap.get(mapping.anchor.claimId);
      if (!anchorClaim) {
        addDiagnostic(
          'INVALID_ANCHOR',
          `Anchor claim ID "${mapping.anchor.claimId}" does not exist.`,
          claim.id
        );
        manualObservationMappings.push({
          claimId: claim.id,
          mappedKind: mapping.kind,
          outcome: 'unresolved',
        });
        claimsById.set(claim.id, {
          id: claim.id,
          kind: claim.kind,
          disposition,
          outcome: 'rejected',
          outputKind: mapping.kind,
          evidence: claimEvidence,
        });
        continue;
      }
      if (anchorClaim.kind !== 'event') {
        addDiagnostic(
          'INVALID_ANCHOR',
          `Anchor claim ID "${mapping.anchor.claimId}" is not an event claim.`,
          claim.id
        );
        manualObservationMappings.push({
          claimId: claim.id,
          mappedKind: mapping.kind,
          outcome: 'unresolved',
        });
        claimsById.set(claim.id, {
          id: claim.id,
          kind: claim.kind,
          disposition,
          outcome: 'rejected',
          outputKind: mapping.kind,
          evidence: claimEvidence,
        });
        continue;
      }
      anchorEventId = outputEventIdForClaim.get(mapping.anchor.claimId);
      if (!anchorEventId) {
        addDiagnostic(
          'INVALID_ANCHOR',
          `Anchor claim ID "${mapping.anchor.claimId}" did not produce an event.`,
          claim.id
        );
        manualObservationMappings.push({
          claimId: claim.id,
          mappedKind: mapping.kind,
          outcome: 'unresolved',
        });
        claimsById.set(claim.id, {
          id: claim.id,
          kind: claim.kind,
          disposition,
          outcome: 'rejected',
          outputKind: mapping.kind,
          evidence: claimEvidence,
        });
        continue;
      }
    }

    if (!anchorEventId) {
      addDiagnostic('INVALID_ANCHOR', `Could not resolve anchor for claim ${claim.id}.`, claim.id);
      manualObservationMappings.push({
        claimId: claim.id,
        mappedKind: mapping.kind,
        outcome: 'unresolved',
      });
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'rejected',
        outputKind: mapping.kind,
        evidence: claimEvidence,
      });
      continue;
    }

    // R2.5: Project evidence to raw-supported fields only (retaining full evidence & unknowns in report/trace).
    const rawEvidence = toRawEvidence(claim.evidence);
    const newObs: Record<string, unknown> = {
      id: obsId,
      kind: mapping.kind,
      eventId: anchorEventId,
      ...payload,
      evidence: rawEvidence,
    };

    const validator = getRawObservationValidator();
    if (!validator(newObs)) {
      const errStr =
        validator.errors?.map((e) => `${e.instancePath || '/'} ${e.message || 'invalid'}`).join(', ') ||
        'Unknown error';
      addDiagnostic('INVALID_PAYLOAD', `Payload for ${obsId} failed schema validation: ${errStr}`, claim.id);
      manualObservationMappings.push({
        claimId: claim.id,
        mappedKind: mapping.kind,
        outcome: 'unresolved',
      });
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'rejected',
        outputKind: mapping.kind,
        evidence: claimEvidence,
      });
      continue;
    }

    const matchingIdIndex = observations.findIndex((o) => String(o.id) === obsId);
    if (matchingIdIndex >= 0) {
      const existingObs = observations[matchingIdIndex];
      if (existingObs.kind !== mapping.kind) {
        throw new Error(
          `Compiler error: generated observation ID "${obsId}" collides with a curated record having a conflicting kind ("${String(existingObs.kind)}" vs "${mapping.kind}").`
        );
      }
      if (existingObs.eventId !== anchorEventId) {
        throw new Error(
          `Compiler error: generated observation ID "${obsId}" collides with a curated record having a conflicting anchor ("${String(existingObs.eventId)}" vs "${anchorEventId}").`
        );
      }

      const {
        id: _id,
        kind: _kind,
        eventId: _eventId,
        evidence: _evidence,
        unknowns: _unknowns,
        ...existingPayload
      } = existingObs;
      if (!deepEqual(payload, existingPayload)) {
        throw new Error(
          `Compiler error: generated observation ID "${obsId}" collides with a curated record having a conflicting payload.`
        );
      }

      const existingEvidence = Array.isArray(existingObs.evidence)
        ? (existingObs.evidence as Array<Record<string, unknown>>)
        : [];
      existingObs.evidence = mergeEvidenceDeterministically(existingEvidence, rawEvidence);

      manualObservationMappings.push({
        claimId: claim.id,
        recordId: obsId,
        mappedKind: mapping.kind,
        outcome: 'success',
      });
      claimsById.set(claim.id, {
        id: claim.id,
        kind: claim.kind,
        disposition,
        outcome: 'reused',
        recordId: obsId,
        outputKind: mapping.kind,
        evidence: claimEvidence,
      });
      continue;
    }

    if (usedObservationIds.has(obsId)) {
      throw new Error(`Compiler error: generated observation ID "${obsId}" collides with curated data.`);
    }

    usedObservationIds.add(obsId);
    observations.push(newObs);

    observationStubs.push({
      claimId: claim.id,
      recordId: obsId,
      kind: mapping.kind,
      eventId: anchorEventId,
      outcome: 'compiled',
    });
    manualObservationMappings.push({
      claimId: claim.id,
      recordId: obsId,
      mappedKind: mapping.kind,
      outcome: 'success',
    });
    claimsById.set(claim.id, {
      id: claim.id,
      kind: claim.kind,
      disposition,
      outcome: 'compiled',
      recordId: obsId,
      outputKind: mapping.kind,
      evidence: claimEvidence,
    });
  }

  // Emit claims in original research YAML order.
  const claims: ImportCoverageReport['claims'] = researchDoc.claims.map((c) => {
    const entry = claimsById.get(c.id);
    if (!entry) {
      throw new Error(`Compiler error: Internal accounting bug — claim "${c.id}" has no outcome record.`);
    }
    return entry;
  });

  // R0.3 / R4.4: Derive all aggregate summary counters, disposition lists, and outcome lists
  // directly from item-level arrays so totals are guaranteed to reconcile.
  const dispositions: ImportCoverageReport['dispositions'] = {
    promote: [],
    review: [],
    ledger_only: [],
    missing: [],
    invalid: [],
  };
  const outcomes: ImportCoverageReport['outcomes'] = {
    compiled: [],
    reused: [],
    unresolved: [],
    rejected: [],
    not_applicable: [],
  };

  const inputClaimsSummary = { total: 0, event: 0, observation: 0, state: 0 };
  const reusedRecordsSummary = { events: 0, observations: 0 };

  for (const claimRecord of claims) {
    inputClaimsSummary.total++;
    inputClaimsSummary[claimRecord.kind]++;
    dispositions[claimRecord.disposition].push(claimRecord.id);
    outcomes[claimRecord.outcome].push(claimRecord.id);
    if (claimRecord.outcome === 'reused') {
      if (claimRecord.kind === 'event') reusedRecordsSummary.events++;
      else if (claimRecord.kind === 'observation') reusedRecordsSummary.observations++;
    }
  }

  const unknownsSummary = { total: 0, event: 0, observation: 0, state: 0, unresolved: 0 };
  for (const uk of unknowns) {
    unknownsSummary.total++;
    unknownsSummary[uk.claimKind]++;
    if (uk.status === 'unresolved') {
      unknownsSummary.unresolved++;
    }
  }

  const stubEventsByType: Record<string, number> = {};
  for (const stub of eventStubs) {
    incrementCount(stubEventsByType, stub.eventType ?? 'unset');
  }

  const stubObservationsByKind: Record<string, number> = {};
  for (const stub of observationStubs) {
    incrementCount(stubObservationsByKind, stub.kind);
  }

  const manualEventsByType: Record<string, number> = {};
  for (const mapped of manualEventMappings) {
    incrementCount(manualEventsByType, mapped.mappedType);
  }

  const manualObservationsByKind: Record<string, number> = {};
  let obsMappingSuccess = 0;
  let obsMappingUnresolved = 0;
  for (const mapped of manualObservationMappings) {
    if (mapped.outcome === 'success') {
      obsMappingSuccess++;
      incrementCount(manualObservationsByKind, mapped.mappedKind);
    } else {
      obsMappingUnresolved++;
    }
  }

  const diagnosticsByCode: Record<string, number> = {};
  for (const diag of diagnostics) {
    incrementCount(diagnosticsByCode, diag.code);
  }

  const report: ImportCoverageReport = {
    schemaVersion: 'crawler-import-report/v1',
    storyId: researchDoc.storyId,
    floor: researchDoc.floor,
    summary: {
      inputClaims: inputClaimsSummary,
      unknowns: unknownsSummary,
      generatedStubs: {
        events: eventStubs.length,
        observations: observationStubs.length,
        eventsByType: sortCountMap(stubEventsByType),
        observationsByKind: sortCountMap(stubObservationsByKind),
      },
      reusedRecords: reusedRecordsSummary,
      manualMappings: {
        events: manualEventMappings.length,
        observations: obsMappingSuccess,
        eventsByType: sortCountMap(manualEventsByType),
        observationsByKind: sortCountMap(manualObservationsByKind),
        observationOutcomes: {
          success: obsMappingSuccess,
          unresolved: obsMappingUnresolved,
        },
      },
      dispositions: {
        promote: dispositions.promote.length,
        review: dispositions.review.length,
        ledger_only: dispositions.ledger_only.length,
        missing: dispositions.missing.length,
        invalid: dispositions.invalid.length,
      },
      outcomes: {
        compiled: outcomes.compiled.length,
        reused: outcomes.reused.length,
        unresolved: outcomes.unresolved.length,
        rejected: outcomes.rejected.length,
        not_applicable: outcomes.not_applicable.length,
      },
      diagnostics: {
        total: diagnostics.length,
        byCode: sortCountMap(diagnosticsByCode),
      },
    },
    unknowns,
    eventStubs,
    observationStubs,
    manualMappings: {
      events: manualEventMappings,
      observations: manualObservationMappings,
    },
    dispositions,
    outcomes,
    diagnostics,
    claims,
  };

  const reportVal = validateImportReport(report);
  if (!reportVal.valid) {
    throw new Error(
      `Compiler error: Generated import report failed schema validation: ${reportVal.errors.join(', ')}`
    );
  }

  const sourceMap = new Map<string, Record<string, unknown>>();
  for (const source of existingSources) {
    sourceMap.set(String(source.id), source);
  }
  for (const source of researchDoc.sources) {
    if (!sourceMap.has(source.id)) {
      sourceMap.set(source.id, {
        id: source.id,
        kind: source.kind,
        trust: source.trust,
        title: source.title,
        url: source.url,
        ...(source.citationStyle ? { citationStyle: source.citationStyle } : {}),
        ...(source.accessedAt ? { accessedAt: source.accessedAt } : {}),
        ...(source.revision ? { revision: source.revision } : {}),
      });
    }
  }

  return {
    sources: Array.from(sourceMap.values()),
    catalog: {
      items: existingCatalogItems,
      achievements: existingCatalogAchievements,
    },
    events,
    observations,
    report,
  };
}

export function compileResearchTrace(
  researchDoc: ResearchClaimDocument,
  modelingDoc: ModelingDecisionDocument
): CompiledResearchOutput {
  const claimMappings: ResearchClaimTraceMapping[] = [];

  let promotedClaimCount = 0;
  let reviewClaimCount = 0;
  let ledgerOnlyClaimCount = 0;

  const decisionMap = new Map<string, typeof modelingDoc.decisions[0]>();
  for (const decision of modelingDoc.decisions) {
    decisionMap.set(decision.claimId, decision);
  }

  const researchVal = validateResearchClaimDocument(researchDoc);
  if (!researchVal.valid) {
    throw new Error(`Compiler error: Research document schema/semantic validation failed:\n  - ${researchVal.errors.join('\n  - ')}`);
  }

  const modelingVal = validateModelingDecisionDocument(modelingDoc);
  if (!modelingVal.valid) {
    throw new Error(`Compiler error: Modeling decision document schema validation failed:\n  - ${modelingVal.errors.join('\n  - ')}`);
  }

  const semanticVal = validateSemanticModelingDecisions(researchDoc, modelingDoc);
  if (!semanticVal.valid) {
    throw new Error(`Compiler error: Semantic modeling decision validation failed:\n  - ${semanticVal.errors.join('\n  - ')}`);
  }

  const completenessVal = validateTraceCompleteness(researchDoc, modelingDoc);
  if (!completenessVal.valid) {
    throw new Error(`Compiler error: Trace completeness validation failed:\n  - ${completenessVal.errors.join('\n  - ')}`);
  }

  for (const claim of researchDoc.claims) {
    const modelingDecision = decisionMap.get(claim.id);
    if (!modelingDecision) {
      throw new Error(`Compiler error: Research claim "${claim.id}" has no corresponding modeling decision.`);
    }

    const decision = modelingDecision.disposition;

    if (decision === 'promote') {
      if (!modelingDecision.target?.domain || !modelingDecision.target?.concept) {
        if (!modelingDecision.observationMapping) {
          throw new Error(`Compiler error: Promoted claim "${claim.id}" lacks target domain or concept.`);
        }
      }
      promotedClaimCount++;
    } else if (decision === 'review') {
      reviewClaimCount++;
    } else if (decision === 'ledger_only') {
      ledgerOnlyClaimCount++;
    }

    claimMappings.push({
      claimId: claim.id,
      domain: claim.domain,
      kind: claim.kind,
      summary: claim.claim.summary,
      modeling: {
        disposition: modelingDecision.disposition,
        target: modelingDecision.target,
        rationale: modelingDecision.rationale,
      },
      originatingClaimIds: [claim.id],
      evidence: deepClone(claim.evidence) as unknown as ResearchClaimTraceMapping['evidence'],
      unknowns: claim.unknowns ? [...claim.unknowns] : undefined,
    });
  }

  return {
    storyId: researchDoc.storyId,
    floor: researchDoc.floor,
    promotedClaimCount,
    reviewClaimCount,
    ledgerOnlyClaimCount,
    claimMappings,
  };
}
