import assert from 'node:assert/strict';
import test from 'node:test';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  loadResearchClaimDocument,
  parseResearchClaimDocument,
  loadModelingDecisionDocument
} from '../../app/domain/research-loader.ts';
import { validateResearchClaimDocument, validateModelingDecisionDocument, validateSemanticModelingDecisions } from '../../app/domain/research-validator.ts';
import {
  compileResearchTrace,
  compileRawFloor,
  validateImportReport,
} from '../../app/domain/research-compiler.ts';
import { validateRawCrawlerFloor } from '../../app/domain/validation.ts';
import { loadRawFloorDocument } from '../../app/domain/raw-loader.ts';
import { compileRawFloorFiles } from '../../app/domain/raw-compiler.ts';
import { projectObservations } from '../../app/domain/projection.ts';

const PET_RESEARCH_FIXTURE = 'data/raw/research/floor-3/pet-research.yaml';
const PET_MODELING_FIXTURE = 'data/raw/research/floor-3/pet-modeling-decisions.yaml';
const GENERAL_RESEARCH_FIXTURE = 'data/raw/research/floor-3/research.yaml';
const GENERAL_MODELING_FIXTURE = 'data/raw/research/floor-3/modeling-decisions.yaml';

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

test('Research Ingestion: valid Floor 3 research claim fixture parses and validates', () => {
  const content = fs.readFileSync(PET_RESEARCH_FIXTURE, 'utf8');
  const parsedDoc = parseResearchClaimDocument(content);
  assert.equal(parsedDoc.schemaVersion, 'crawler-research/v1');

  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  assert.equal(doc.schemaVersion, 'crawler-research/v1');
  assert.equal(doc.storyId, 'dcc');
  assert.equal(doc.floor, 3);
  assert.equal(doc.claims.length, 15);

  const validation = validateResearchClaimDocument(doc);
  assert.equal(validation.valid, true);
  assert.deepEqual(validation.errors, []);
});

test('Research Compiler: produces direct CCI raw floor shapes matching existing raw floor files', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument('data/raw/research/floor-3/pet-modeling-decisions.yaml');
  const compiled = compileRawFloor(doc, undefined, modeling);

  assert.ok(Array.isArray(compiled.sources));
  assert.ok(Array.isArray(compiled.catalog.items));
  assert.ok(Array.isArray(compiled.events));
  assert.equal(compiled.events.length, 5); // Some claims are observations or ledger_only
});

test('Research Compiler: produces deterministic byte-equivalent outputs for identical inputs', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument('data/raw/research/floor-3/pet-modeling-decisions.yaml');

  const compiled1 = compileRawFloor(doc, undefined, modeling);
  const compiled2 = compileRawFloor(doc, undefined, modeling);

  assert.deepEqual(compiled1, compiled2);
});

test('Research Compiler: strictly preserves research YAML claim ordering in generated raw curation records', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument('data/raw/research/floor-3/pet-modeling-decisions.yaml');
  const compiled = compileRawFloor(doc, undefined, modeling);

  assert.equal(compiled.events.length, 5); // Expect 5 promoted events based on modeling
  const eventClaims = doc.claims.filter(c =>
    c.kind === 'event' &&
    modeling.decisions.some(d => d.claimId === c.id && d.disposition === 'promote')
  );

  for (let i = 0; i < eventClaims.length; i++) {
    assert.equal(compiled.events[i].summary, eventClaims[i].claim.summary);
  }
});

test('Research Compiler: preserves evidence, locators, and explicit unknowns directly without data loss', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument('data/raw/research/floor-3/pet-modeling-decisions.yaml');
  const compiled = compileRawFloor(doc, undefined, modeling);

  const p2Claim = doc.claims.find((c) => c.id === 'P3-PET-002');
  assert.ok(p2Claim);

  const p2Event = compiled.events.find((e) => String(e.summary) === p2Claim.claim.summary);
  assert.ok(p2Event);

  assert.equal(p2Event.summary, p2Claim.claim.summary);
  assert.deepEqual(p2Event.evidence, p2Claim.evidence);
  assert.deepEqual(p2Event.unknowns, p2Claim.unknowns);
});

test('Research Compiler: leaves event type unpopulated for curation when no established CCI contract exists', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument('data/raw/research/floor-3/pet-modeling-decisions.yaml');
  const compiled = compileRawFloor(doc, undefined, modeling);

  for (const event of compiled.events) {
    assert.equal(event.type, undefined);
  }
});

test('Research Compiler: uncurated raw records fail existing CCI raw floor schema validation with expected curation gap error', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument('data/raw/research/floor-3/pet-modeling-decisions.yaml');
  const compiled = compileRawFloor(doc, undefined, modeling);

  const mockRawDoc = {
    authoringVersion: 'crawler-floor-raw/v1',
    storyId: doc.storyId,
    floor: {
      id: 'floor-3',
      ordinal: 3,
      title: 'The Over City',
      book: 2,
      continuity: 'canonical',
      coverage: {
        kind: 'curated-critical',
        statement: 'Test compilation',
        completeness: 'partial',
      },
    },
    sources: compiled.sources,
    catalog: compiled.catalog,
    events: compiled.events,
  };

  const validation = validateRawCrawlerFloor(mockRawDoc);
  assert.equal(validation.valid, false);
  assert.ok(
    validation.errors.some((err) => err.includes("must have required property 'type'"))
  );
});

test('Research Compiler: CLI script generates raw artifacts and coverage report with explicit flags', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const tmpDir = path.resolve(process.cwd(), '.tmp/test-research-compile');
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const scriptPath = path.resolve(process.cwd(), 'scripts/compile-research-raw.mjs');
  const output = execFileSync('node', [
    '--experimental-strip-types',
    scriptPath,
    '--research', PET_RESEARCH_FIXTURE,
    '--modeling', PET_MODELING_FIXTURE,
    '--out', tmpDir,
  ], { encoding: 'utf8' });

  assert.ok(output.includes('[Research Raw Compiler Success]'));
  assert.ok(output.includes('[Coverage Report]'));

  const eventsContent = JSON.parse(fs.readFileSync(path.join(tmpDir, 'events.json'), 'utf8'));
  const observationsContent = JSON.parse(fs.readFileSync(path.join(tmpDir, 'observations.json'), 'utf8'));
  const catalogContent = JSON.parse(fs.readFileSync(path.join(tmpDir, 'catalog.json'), 'utf8'));
  const sourcesContent = JSON.parse(fs.readFileSync(path.join(tmpDir, 'sources.json'), 'utf8'));
  const reportContent = JSON.parse(fs.readFileSync(path.join(tmpDir, 'research-import-report.json'), 'utf8'));

  assert.equal(eventsContent.length, 5);
  assert.equal(observationsContent.length, 0);
  assert.ok(Array.isArray(catalogContent.items));
  assert.equal(sourcesContent.length, doc.sources.length);
  assert.equal(reportContent.schemaVersion, 'crawler-import-report/v1');
  assert.equal(validateImportReport(reportContent).valid, true);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('Research Ingestion Contract: rejects duplicate claim IDs', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const dupDoc = deepClone(doc);
  dupDoc.claims[1].id = dupDoc.claims[0].id;

  const validation = validateResearchClaimDocument(dupDoc);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some((err) => err.includes('Duplicate claim ID')));
});

test('Research Ingestion Contract: rejects missing source references', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const badDoc = deepClone(doc);
  badDoc.claims[0].evidence[0].sourceId = 'src-missing-999';

  const validation = validateResearchClaimDocument(badDoc);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some((err) => err.includes('references missing source ID "src-missing-999"')));
});

test('Research Ingestion Contract: trace compilation executes cleanly when modeling decisions are provided', () => {
  const doc = loadResearchClaimDocument(GENERAL_RESEARCH_FIXTURE);
  const modelingDoc = loadModelingDecisionDocument(GENERAL_MODELING_FIXTURE);

  const compiled = compileResearchTrace(doc, modelingDoc);
  assert.equal(compiled.storyId, 'dcc');
  assert.equal(compiled.floor, 3);
  assert.equal(compiled.claimMappings.length, 5);
});

test('Research Compiler: reconciles existing raw floor records without creating duplicates', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument(PET_MODELING_FIXTURE);

  const existingRaw = {
    events: [
      {
        id: 'evt-f3-magical-pet-carrier-acquired',
        type: 'ItemAcquired',
        position: { floor: 3, book: 2, chapter: 14 },
        summary: 'The party acquires a Magical Pet Carrier on Floor 3.',
        evidence: [
          {
            sourceId: 'src-bookworm-carrier',
            locator: { book: 2, chapter: 14 },
            confidence: 'corroborated'
          }
        ],
        item: {
          instanceId: 'inst-magical-pet-carrier-1',
          itemId: 'item-magical-pet-carrier',
          quantity: { known: true, value: 1 }
        }
      }
    ]
  };

  const compiled = compileRawFloor(doc, existingRaw, modeling);

  const matchingEvents = compiled.events.filter(
    (e) => String(e.id) === 'evt-f3-magical-pet-carrier-acquired'
  );

  assert.equal(matchingEvents.length, 1, 'Reconciliation must not create duplicate events');
  assert.equal(matchingEvents[0].id, 'evt-f3-magical-pet-carrier-acquired');
  assert.equal(matchingEvents[0].type, 'ItemAcquired', 'Authored event type must be preserved');
});

test('Research Compiler: changing research wording does not alter an established event ID during reconciliation', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument(PET_MODELING_FIXTURE);

  const existingRaw = {
    events: [
      {
        id: 'evt-f3-magical-pet-carrier-acquired',
        type: 'ItemAcquired',
        position: { floor: 3, book: 2, chapter: 14 },
        summary: 'Original authored summary: Carrier acquired.',
        evidence: [
          {
            sourceId: 'src-bookworm-carrier',
            locator: { book: 2, chapter: 14 },
            confidence: 'corroborated'
          }
        ]
      }
    ]
  };

  const compiled = compileRawFloor(doc, existingRaw, modeling);
  const matchedEvent = compiled.events.find((e) => String(e.id) === 'evt-f3-magical-pet-carrier-acquired');

  assert.ok(matchedEvent);
  assert.equal(matchedEvent.id, 'evt-f3-magical-pet-carrier-acquired', 'Established event ID must be preserved regardless of prose changes');
});

test('Research Compiler: claims with identical summaries represent separate occurrences and are not merged', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument(PET_MODELING_FIXTURE);
  const testDoc = deepClone(doc);

  testDoc.claims[1].claim.summary = 'The party acquires an item.';
  testDoc.claims[3].claim.summary = 'The party acquires an item.';

  const compiled = compileRawFloor(testDoc, undefined, modeling);
  assert.equal(compiled.events.length, 5);
  const matchingSummaries = compiled.events.filter((e) => String(e.summary) === 'The party acquires an item.');
  assert.equal(matchingSummaries.length, 2, 'Claims with identical summaries must be compiled as distinct occurrences');
});

test('Research Compiler: existing authored fields absent from research survive compilation unchanged', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument(PET_MODELING_FIXTURE);

  const existingRaw = {
    events: [
      {
        id: 'evt-f3-magical-pet-carrier-acquired',
        type: 'ItemAcquired',
        position: { floor: 3, book: 2, chapter: 14 },
        summary: 'The party acquires a Magical Pet Carrier on Floor 3.',
        correlationId: 'corr-custom-123',
        causationId: 'cause-123',
        evidence: [
          {
            sourceId: 'src-bookworm-carrier',
            locator: { book: 2, chapter: 14 },
            confidence: 'corroborated'
          }
        ],
        item: {
          instanceId: 'inst-magical-pet-carrier-1',
          itemId: 'item-magical-pet-carrier',
          quantity: { known: true, value: 1 }
        }
      }
    ]
  };

  const compiled = compileRawFloor(doc, existingRaw, modeling);
  const matchedEvent = compiled.events.find((e) => String(e.id) === 'evt-f3-magical-pet-carrier-acquired');

  assert.ok(matchedEvent);
  assert.equal(matchedEvent.correlationId, 'corr-custom-123', 'Custom authored fields must survive compilation (correlationId)');
  assert.equal(matchedEvent.causationId, 'cause-123', 'Custom authored fields must survive compilation (causationId)');
  assert.equal(matchedEvent.type, 'ItemAcquired', 'Custom authored fields must survive compilation (type)');
  assert.deepEqual(matchedEvent.position, { floor: 3, book: 2, chapter: 14 }, 'Custom authored fields must survive compilation (position)');
  assert.deepEqual(matchedEvent.item, {
    instanceId: 'inst-magical-pet-carrier-1',
    itemId: 'item-magical-pet-carrier',
    quantity: { known: true, value: 1 }
  }, 'Custom authored fields must survive compilation (item)');
});

test('Research Compiler: P3-PET-010 carrier behavior observation is not emitted as an event', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument(PET_MODELING_FIXTURE);
  const compiled = compileRawFloor(doc, undefined, modeling);

  const p10Claim = doc.claims.find((c) => c.id === 'P3-PET-010');
  assert.ok(p10Claim);

  const p10Event = compiled.events.find((e) => String(e.summary) === p10Claim.claim.summary);
  assert.equal(p10Event, undefined, 'P3-PET-010 is an observation and must not be emitted as an event');
});

test('Research Compiler: generates collision-safe deterministic domain event IDs', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument(PET_MODELING_FIXTURE);
  const compiled1 = compileRawFloor(doc, undefined, modeling);
  const compiled2 = compileRawFloor(doc, undefined, modeling);

  assert.deepEqual(compiled1.events.map((e) => e.id), compiled2.events.map((e) => e.id));

  for (const e of compiled1.events) {
    assert.ok(
      String(e.id).match(/^evt-f3-research-[a-z0-9-]+$/),
      `Event ID "${e.id}" must match raw floor domain event ID convention`
    );
  }
});

test('Research Compiler: collision detection fails compilation when two different claim IDs normalize to the same event ID', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const badDoc = deepClone(doc);

  // Inject two claims that will normalize to the same string (finding valid claim indexes based on fixture)
  badDoc.claims[1].id = 'P3-PET-X';
  badDoc.claims[3].id = 'p3-pet-x';

  const badModelingDoc = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      { claimId: 'P3-PET-X', disposition: 'promote', target: { domain: 'crawler', concept: 'NarrativeEvent' }, rationale: '...' },
      { claimId: 'p3-pet-x', disposition: 'promote', target: { domain: 'crawler', concept: 'NarrativeEvent' }, rationale: '...' }
    ]
  };

  assert.throws(
    () => compileRawFloor(badDoc, undefined, badModelingDoc),
    /Compiler error: Normalization collision detected\. Claims "P3-PET-X" and "p3-pet-x" both normalize to "evt-f3-research-p3-pet-x"\./,
    'Compiler must detect normalization collisions and fail'
  );
});

test('Research Compiler: a changed summary combined with incomplete evidence does not silently overwrite an existing record', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const testDoc = deepClone(doc);

  // Modify the summary and use only partial evidence for P3-PET-002
  const modifiedClaimId = testDoc.claims[1].id;
  testDoc.claims[1].claim.summary = 'A different, modified summary for the carrier.';
  testDoc.claims[1].evidence = [testDoc.claims[1].evidence[0]];

  const existingRaw = {
    events: [
      {
        id: 'evt-f3-authored-occurrence',
        type: 'NarrativeEvent',
        position: { floor: 3, book: 2, chapter: 14 },
        summary: 'Original exact summary from P3-PET-002.',
        evidence: deepClone(doc.claims[1].evidence)
      }
    ]
  };

  const modeling = loadModelingDecisionDocument('data/raw/research/floor-3/pet-modeling-decisions.yaml');
  const compiled = compileRawFloor(testDoc, existingRaw, modeling);

  // The modified claim should generate its own deterministic ID and not merge into the existing one
  const generatedEvent = compiled.events.find(e => e.id.includes(modifiedClaimId.toLowerCase().replace(/[^a-z0-9]+/g, '-')));
  assert.ok(generatedEvent);

  const existingEvent = compiled.events.find(e => e.id === 'evt-f3-authored-occurrence');
  assert.ok(existingEvent);
  assert.notEqual(
    generatedEvent.id,
    existingEvent.id,
    'A changed summary without full evidence match should not reconcile'
  );
});

test('Research Compiler: deterministic identity prevents overwriting of existing events when evidence matches but ID differs', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const testDoc = deepClone(doc);

  // We are going to test against P3-PET-002 claim. It's event claim.
  const claimId = testDoc.claims[1].id;

  const existingRaw = {
    events: [
      {
        id: 'evt-f3-different-id', // ID differs from the deterministically generated one
        type: 'NarrativeEvent',
        summary: testDoc.claims[1].claim.summary, // Summary matches
        evidence: deepClone(testDoc.claims[1].evidence) // Evidence matches
      }
    ]
  };

  const modeling = loadModelingDecisionDocument('data/raw/research/floor-3/pet-modeling-decisions.yaml');
  const compiled = compileRawFloor(testDoc, existingRaw, modeling);

  // The claim should generate its own deterministic ID instead of merging because its ID doesn't match the existing event
  const expectedIdPart = claimId.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const generatedEvent = compiled.events.find(e => e.id.includes(expectedIdPart));
  assert.ok(generatedEvent);

  const existingEvent = compiled.events.find(e => e.id === 'evt-f3-different-id');
  assert.ok(existingEvent);

  assert.equal(compiled.events.length, existingRaw.events.length + 5); // the original existing + the 5 events generated by the compiler
});


test('Research Compiler: shared source locators do not imply record identity', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const testDoc = deepClone(doc);

  // use a valid sourceId that exists in the doc's sources
  const validSourceId = testDoc.sources[0].id;

  testDoc.claims[1].evidence = [{ sourceId: validSourceId, locator: { chapter: 14 }, confidence: 'confirmed' }];
  testDoc.claims[3].evidence = [{ sourceId: validSourceId, locator: { chapter: 14 }, confidence: 'confirmed' }];

  const existingRaw = {
    events: [
      {
        id: 'evt-f3-authored-occurrence',
        type: 'NarrativeEvent',
        kind: 'other',
        position: { floor: 3, book: 2, chapter: 14 },
        summary: 'Existing authored occurrence.',
        evidence: [{ sourceId: validSourceId, locator: { chapter: 14 }, confidence: 'confirmed' }]
      }
    ]
  };

  const modeling = loadModelingDecisionDocument('data/raw/research/floor-3/pet-modeling-decisions.yaml');
  const compiled = compileRawFloor(testDoc, existingRaw, modeling);
  assert.equal(
    compiled.events.filter((event) => event.id === 'evt-f3-authored-occurrence').length,
    1
  );
  assert.equal(
    compiled.events.filter((event) => String(event.id).startsWith('evt-f3-research-p3-pet-')).length,
    5,
    'Research claims must not collapse into an existing event solely because their locator matches'
  );
});

test('Research Compiler: repeated compilation is idempotent', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument(PET_MODELING_FIXTURE);
  const initial = {
    events: [
      {
        id: 'evt-f3-magical-pet-carrier-acquired',
        type: 'ItemAcquired',
        position: { floor: 3, book: 2, chapter: 14 },
        summary: 'The party acquires a Magical Pet Carrier on Floor 3.',
        evidence: [{ sourceId: 'src-book-2', locator: { chapter: 14 }, confidence: 'confirmed' }],
        item: {
          instanceId: 'inst-f3-magical-pet-carrier',
          itemId: 'item-magical-pet-carrier',
          quantity: { known: true, value: 1 }
        }
      }
    ]
  };

  const once = compileRawFloor(doc, initial, modeling);
  const twice = compileRawFloor(doc, once, modeling);
  assert.deepEqual(twice.events, once.events);
  assert.deepEqual(twice.observations, once.observations);
  assert.equal(twice.report.summary.generatedStubs.events, 0);
  assert.equal(twice.report.summary.reusedRecords.events, 5);
});


// ---- NEW TESTS FOR OBSERVATION MAPPING ----

test('Research Ingestion: Modeling decision schema validates valid observation mappings', () => {
  const doc = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'P3-OBS-001',
        disposition: 'promote',
        observationMapping: {
          kind: 'xp-progress',
          anchor: {
            kind: 'event-id',
            eventId: 'evt-f3-some-event'
          },
          payload: { level: 27 }
        },
        rationale: 'Valid mapping test'
      }
    ]
  };
  const validation = validateModelingDecisionDocument(doc);
  assert.equal(validation.valid, true);
});

test('Research Ingestion: Modeling decision schema rejects invalid observation mappings', () => {
  const doc = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'P3-OBS-001',
        disposition: 'promote',
        observationMapping: {
          kind: 'xp-progress',
          anchor: { kind: 'wrong-kind', eventId: '123' },
          payload: { level: 27 }
        },
        rationale: 'Invalid anchor kind'
      }
    ]
  };
  const validation = validateModelingDecisionDocument(doc);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some(e => e.includes('must be equal to constant') || e.includes('must match exactly one schema in oneOf')));
});

test('Research Validator: Semantic validation enforces mapping claim-kind rules', () => {
  // Try to put observationMapping on an event claim
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  // P3-PET-002 is an event claim. Let's map it as an observation.
  const modeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'P3-PET-002',
        disposition: 'promote',
        observationMapping: {
          kind: 'xp-progress',
          anchor: { kind: 'event-id', eventId: 'evt-f3-something' },
          payload: { level: 10 }
        },
        rationale: 'Wrong mapping type for claim'
      }
    ]
  };
  const val = validateSemanticModelingDecisions(research, modeling);
  assert.equal(val.valid, false);
  assert.ok(val.errors.some(e => e.includes('MODELING_DECISION_INVALID_MAPPING')));
});

test('Research Compiler: Valid xp-progress observation is compiled and mapped correctly', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  // Let's create a minimal research and modeling doc
  const doc = deepClone(research);
  doc.claims = [
    {
      id: 'F3-EVENT-001',
      domain: 'crawler',
      kind: 'event',
      claim: { summary: 'An event happened.' },
      evidence: [{ sourceId: doc.sources[0].id, confidence: 'confirmed' }]
    },
    {
      id: 'F3-OBS-001',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl is level 27.' },
      evidence: [{ sourceId: doc.sources[0].id, confidence: 'confirmed' }]
    }
  ];

  const modeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'F3-EVENT-001',
        disposition: 'promote',
        target: { domain: 'crawler', concept: 'NarrativeEvent' },
        rationale: 'Keep event'
      },
      {
        claimId: 'F3-OBS-001',
        disposition: 'promote',
        observationMapping: {
          kind: 'xp-progress',
          anchor: { kind: 'claim-id', claimId: 'F3-EVENT-001' },
          payload: { level: 27 }
        },
        rationale: 'Obs mapping'
      }
    ]
  };

  const compiled = compileRawFloor(doc, undefined, modeling);

  // 1 event emitted
  assert.equal(compiled.events.length, 1);
  const eventId = compiled.events[0].id;

  // 1 observation emitted
  assert.equal(compiled.observations.length, 1);
  const obs = compiled.observations[0];
  assert.equal(obs.kind, 'xp-progress');
  assert.equal(obs.eventId, eventId); // anchor resolved correctly
  assert.equal(obs.level, 27);
  assert.ok(obs.id.startsWith('obs-f3-research-f3-obs-001'));

  // Check report
  const report = compiled.report;
  assert.ok(report);

  // Total claims should equal total outcomes
  const outcomes = report.summary.outcomes;
  const totalOutcomes = outcomes.compiled + outcomes.reused + outcomes.unresolved + outcomes.rejected + outcomes.not_applicable;
  assert.equal(report.summary.inputClaims.total, totalOutcomes, 'Total outcomes must equal total input claims');

  assert.equal(report.summary.inputClaims.total, 2);
  assert.equal(report.summary.outcomes.compiled, 2);
});

test('Research Compiler: Generates valid import report with accurate counts', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modelingPath = path.resolve(process.cwd(), 'data/raw/research/floor-3/pet-modeling-decisions.yaml');
  const modelingDoc = loadModelingDecisionDocument(modelingPath);

  const compiled = compileRawFloor(doc, undefined, modelingDoc);
  const report = compiled.report;

  assert.ok(report);
  assert.equal(report.schemaVersion, 'crawler-import-report/v1');

  // Total claims should equal total outcomes
  const outcomes = report.summary.outcomes;
  const totalOutcomes = outcomes.compiled + outcomes.reused + outcomes.unresolved + outcomes.rejected + outcomes.not_applicable;
  assert.equal(report.summary.inputClaims.total, totalOutcomes, 'Total outcomes must equal total input claims');

  assert.equal(report.claims.length, report.summary.inputClaims.total);
});

test('Research Compiler: Rejects attempt to supply compiler-controlled observation fields in payload', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const doc = deepClone(research);
  doc.claims = [
    {
      id: 'F3-EVENT-001',
      domain: 'crawler',
      kind: 'event',
      claim: { summary: 'An event happened.' },
      evidence: [{ sourceId: doc.sources[0].id, confidence: 'confirmed' }]
    },
    {
      id: 'F3-OBS-001',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl is level 27.' },
      evidence: [{ sourceId: doc.sources[0].id, confidence: 'confirmed' }]
    }
  ];

  const modeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'F3-EVENT-001',
        disposition: 'promote',
        target: { domain: 'crawler', concept: 'NarrativeEvent' },
        rationale: 'Keep event'
      },
      {
        claimId: 'F3-OBS-001',
        disposition: 'promote',
        observationMapping: {
          kind: 'xp-progress',
          anchor: { kind: 'claim-id', claimId: 'F3-EVENT-001' },
          payload: { id: 'obs-f3-invalid-id', level: 27 } // attempt to override 'id'
        },
        rationale: 'Obs mapping'
      }
    ]
  };

  const compiled = compileRawFloor(doc, undefined, modeling);
  assert.equal(compiled.observations.length, 0);

  const report = compiled.report;
  assert.equal(report.summary.outcomes.rejected, 1);
  assert.equal(report.summary.diagnostics.total, 1);
  assert.ok(report.diagnostics[0].message.includes('Mapping payload cannot override compiler-controlled fields'));
});

test('Research Compiler: Conflicts with existing observations payloads fail visibly rather than being overwritten', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const doc = deepClone(research);
  doc.claims = [
    {
      id: 'F3-EVENT-001',
      domain: 'crawler',
      kind: 'event',
      claim: { summary: 'An event happened.' },
      evidence: [{ sourceId: doc.sources[0].id, confidence: 'confirmed' }]
    },
    {
      id: 'F3-OBS-001',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl is level 27.' },
      evidence: [{ sourceId: doc.sources[0].id, confidence: 'confirmed' }]
    }
  ];

  const modeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'F3-EVENT-001',
        disposition: 'promote',
        target: { domain: 'crawler', concept: 'NarrativeEvent' },
        rationale: 'Keep event'
      },
      {
        claimId: 'F3-OBS-001',
        disposition: 'promote',
        observationMapping: {
          kind: 'xp-progress',
          anchor: { kind: 'claim-id', claimId: 'F3-EVENT-001' },
          payload: { level: 27 } // level 27 payload
        },
        rationale: 'Obs mapping'
      }
    ]
  };

  const existingRaw = {
    observations: [
      {
        id: 'obs-f3-research-f3-obs-001',
        kind: 'xp-progress',
        eventId: 'evt-f3-research-f3-event-001',
        level: 28, // Conflict: 28 instead of 27
        evidence: []
      }
    ]
  };

  assert.throws(
    () => compileRawFloor(doc, existingRaw, modeling),
    /Compiler error: generated observation ID "obs-f3-research-f3-obs-001" collides with a curated record having a conflicting payload\./,
    'Conflicting existing payload must fail visibly'
  );
});

test('Research Compiler: Unresolvable claim-id anchor causes rejection and diagnostic', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const doc = deepClone(research);
  doc.claims = [
    {
      id: 'F3-OBS-001',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl is level 27.' },
      evidence: [{ sourceId: doc.sources[0].id, confidence: 'confirmed' }]
    }
  ];

  const modeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'F3-OBS-001',
        disposition: 'promote',
        observationMapping: {
          kind: 'xp-progress',
          anchor: { kind: 'claim-id', claimId: 'F3-EVENT-NONEXISTENT' },
          payload: { level: 27 }
        },
        rationale: 'Obs mapping'
      }
    ]
  };

  const compiled = compileRawFloor(doc, undefined, modeling);
  assert.equal(compiled.observations.length, 0);

  const report = compiled.report;
  assert.equal(report.summary.outcomes.rejected, 1);
  assert.equal(report.summary.diagnostics.total, 1);
  assert.ok(report.diagnostics[0].message.includes('does not exist'));
});

// ---- R0 / R2 / R3 / R4 / R5 COMPREHENSIVE CONTRACT TESTS ----

function assertReportReconciles(report) {
  const validation = validateImportReport(report);
  assert.equal(validation.valid, true, `Report failed schema validation: ${validation.errors.join('; ')}`);

  // Input claims reconcile to claims[]
  assert.equal(report.summary.inputClaims.total, report.claims.length);
  assert.equal(
    report.summary.inputClaims.total,
    report.summary.inputClaims.event + report.summary.inputClaims.observation + report.summary.inputClaims.state
  );
  for (const kind of ['event', 'observation', 'state']) {
    assert.equal(
      report.summary.inputClaims[kind],
      report.claims.filter((c) => c.kind === kind).length,
      `inputClaims.${kind} mismatch`
    );
  }

  // Dispositions reconcile to dispositions[] and claims[]
  for (const disp of ['promote', 'review', 'ledger_only', 'missing', 'invalid']) {
    assert.equal(report.summary.dispositions[disp], report.dispositions[disp].length);
    assert.equal(
      report.summary.dispositions[disp],
      report.claims.filter((c) => c.disposition === disp).length,
      `dispositions.${disp} mismatch`
    );
  }
  assert.equal(
    report.summary.inputClaims.total,
    report.summary.dispositions.promote +
      report.summary.dispositions.review +
      report.summary.dispositions.ledger_only +
      report.summary.dispositions.missing +
      report.summary.dispositions.invalid
  );

  // Outcomes reconcile to outcomes[] and claims[]
  for (const outcome of ['compiled', 'reused', 'unresolved', 'rejected', 'not_applicable']) {
    assert.equal(report.summary.outcomes[outcome], report.outcomes[outcome].length);
    assert.equal(
      report.summary.outcomes[outcome],
      report.claims.filter((c) => c.outcome === outcome).length,
      `outcomes.${outcome} mismatch`
    );
  }
  assert.equal(
    report.summary.inputClaims.total,
    report.summary.outcomes.compiled +
      report.summary.outcomes.reused +
      report.summary.outcomes.unresolved +
      report.summary.outcomes.rejected +
      report.summary.outcomes.not_applicable
  );

  // Unknowns reconcile
  assert.equal(report.summary.unknowns.total, report.unknowns.length);
  assert.equal(
    report.summary.unknowns.total,
    report.summary.unknowns.event + report.summary.unknowns.observation + report.summary.unknowns.state
  );
  assert.equal(
    report.summary.unknowns.unresolved,
    report.unknowns.filter((u) => u.status === 'unresolved').length
  );

  // Generated stubs reconcile
  assert.equal(report.summary.generatedStubs.events, report.eventStubs.length);
  assert.equal(report.summary.generatedStubs.observations, report.observationStubs.length);
  assert.equal(
    Object.values(report.summary.generatedStubs.eventsByType).reduce((a, b) => a + b, 0),
    report.eventStubs.length
  );
  assert.equal(
    Object.values(report.summary.generatedStubs.observationsByKind).reduce((a, b) => a + b, 0),
    report.observationStubs.length
  );

  // Reused records reconcile
  assert.equal(
    report.summary.reusedRecords.events,
    report.claims.filter((c) => c.kind === 'event' && c.outcome === 'reused').length
  );
  assert.equal(
    report.summary.reusedRecords.observations,
    report.claims.filter((c) => c.kind === 'observation' && c.outcome === 'reused').length
  );

  // Manual mappings reconcile
  assert.equal(report.summary.manualMappings.events, report.manualMappings.events.length);
  assert.equal(
    Object.values(report.summary.manualMappings.eventsByType).reduce((a, b) => a + b, 0),
    report.manualMappings.events.length
  );
  assert.equal(
    report.summary.manualMappings.observations,
    report.summary.manualMappings.observationOutcomes.success
  );
  assert.equal(
    report.summary.manualMappings.observationOutcomes.success +
      report.summary.manualMappings.observationOutcomes.unresolved,
    report.manualMappings.observations.length
  );
  assert.equal(
    Object.values(report.summary.manualMappings.observationsByKind).reduce((a, b) => a + b, 0),
    report.summary.manualMappings.observations
  );

  // Diagnostics reconcile
  assert.equal(report.summary.diagnostics.total, report.diagnostics.length);
  assert.equal(
    Object.values(report.summary.diagnostics.byCode).reduce((a, b) => a + b, 0),
    report.diagnostics.length
  );
}

test('R0.1 CLI: fails non-zero before writing when --modeling is missing, unreadable, malformed, or positional args are passed', () => {
  const scriptPath = path.resolve(process.cwd(), 'scripts/compile-research-raw.mjs');
  const tmpDir = path.resolve(process.cwd(), '.tmp/test-cli-r01');
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const runCli = (args) =>
    spawnSync('node', ['--experimental-strip-types', scriptPath, ...args], { encoding: 'utf8' });

  // 1. Missing --modeling flag
  const missingFlag = runCli(['--research', PET_RESEARCH_FIXTURE, '--out', tmpDir]);
  assert.notEqual(missingFlag.status, 0);
  assert.match(missingFlag.stderr, /Missing required --modeling/);
  assert.equal(fs.existsSync(tmpDir), false, 'Must not create output dir when --modeling is missing');

  // 2. Positional argument rejected
  const positional = runCli([PET_RESEARCH_FIXTURE, tmpDir]);
  assert.notEqual(positional.status, 0);
  assert.match(positional.stderr, /Positional arguments are not supported/);
  assert.equal(fs.existsSync(tmpDir), false);

  // 3. Missing modeling file
  const missingFile = runCli([
    '--research', PET_RESEARCH_FIXTURE,
    '--modeling', 'data/raw/research/floor-3/does-not-exist.yaml',
    '--out', tmpDir,
  ]);
  assert.notEqual(missingFile.status, 0);
  assert.match(missingFile.stderr, /Modeling decisions file not found/);
  assert.equal(fs.existsSync(tmpDir), false);

  // 4. Malformed modeling document
  const badModelingPath = path.resolve(process.cwd(), '.tmp/test-bad-modeling.yaml');
  fs.mkdirSync(path.dirname(badModelingPath), { recursive: true });
  fs.writeFileSync(badModelingPath, 'schemaVersion: crawler-modeling/v1\ndecisions: "not-an-array"\n', 'utf8');
  const malformed = runCli([
    '--research', PET_RESEARCH_FIXTURE,
    '--modeling', badModelingPath,
    '--out', tmpDir,
  ]);
  assert.notEqual(malformed.status, 0);
  assert.match(malformed.stderr, /Modeling decision document validation failed/);
  assert.equal(fs.existsSync(tmpDir), false);

  fs.rmSync(badModelingPath, { force: true });
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('R0.2: missing modeling document or missing claim decisions never implicitly promote claims', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);

  // No modelingDoc passed at all
  const withoutModeling = compileRawFloor(doc);
  assert.equal(withoutModeling.events.length, 0, 'Must emit zero events without modeling decisions');
  assert.equal(withoutModeling.observations.length, 0, 'Must emit zero observations without modeling decisions');
  assert.equal(withoutModeling.report.summary.dispositions.promote, 0);
  assert.equal(withoutModeling.report.summary.dispositions.missing, doc.claims.length);
  assert.equal(withoutModeling.report.summary.outcomes.unresolved, doc.claims.length);
  assert.equal(withoutModeling.report.summary.diagnostics.byCode.MODELING_DECISION_MISSING, doc.claims.length);
  assert.ok(withoutModeling.report.claims.every((c) => c.disposition === 'missing' && c.outcome === 'unresolved'));
  assertReportReconciles(withoutModeling.report);

  // Partial modelingDoc (only 1 promoted event claim)
  const partialModeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'P3-PET-002',
        disposition: 'promote',
        target: { domain: 'pet', concept: 'PetLevelChanged' },
        rationale: 'Explicit single promotion',
      },
    ],
  };
  const partial = compileRawFloor(doc, undefined, partialModeling);
  assert.equal(partial.events.length, 1);
  assert.equal(partial.observations.length, 0);
  assert.equal(partial.report.summary.dispositions.promote, 1);
  assert.equal(partial.report.summary.dispositions.missing, doc.claims.length - 1);
  assertReportReconciles(partial.report);
});

test('R0.2 / R1.3: semantic validation catches duplicate and unknown claim decisions without masking valid ones', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);

  const duplicateAndUnknown = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'P3-PET-002',
        disposition: 'promote',
        target: { domain: 'pet', concept: 'PetLevelChanged' },
        rationale: 'Valid decision',
      },
      {
        claimId: 'P3-PET-002',
        disposition: 'ledger_only',
        rationale: 'Duplicate decision for same claim',
      },
      {
        claimId: 'P3-UNKNOWN-999',
        disposition: 'ledger_only',
        rationale: 'Decision for unknown claim',
      },
    ],
  };

  const val = validateSemanticModelingDecisions(doc, duplicateAndUnknown);
  assert.equal(val.valid, false);
  assert.ok(val.errors.some((e) => e.includes('MODELING_DECISION_DUPLICATE')));
  assert.ok(val.errors.some((e) => e.includes('MODELING_DECISION_UNKNOWN_CLAIM')));
});

test('R0.4: rejects all compiler-owned reserved observation payload keys including falsy values', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const baseDoc = deepClone(research);
  baseDoc.claims = [
    {
      id: 'F3-EVT-R04',
      domain: 'crawler',
      kind: 'event',
      claim: { summary: 'Anchor event for R0.4 tests.' },
      evidence: [{ sourceId: baseDoc.sources[0].id, confidence: 'confirmed' }],
    },
    {
      id: 'F3-OBS-R04',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl is level 27.' },
      evidence: [{ sourceId: baseDoc.sources[0].id, confidence: 'confirmed' }],
    },
  ];

  const reservedKeys = ['id', 'kind', 'eventId', 'evidence', 'unknowns'];
  const testValues = ['spoofed-value', '', 0, false, null];

  for (const key of reservedKeys) {
    for (const val of testValues) {
      const modeling = {
        schemaVersion: 'crawler-modeling/v1',
        decisions: [
          {
            claimId: 'F3-EVT-R04',
            disposition: 'promote',
            target: { domain: 'crawler', concept: 'NarrativeEvent' },
            rationale: 'Anchor event',
          },
          {
            claimId: 'F3-OBS-R04',
            disposition: 'promote',
            observationMapping: {
              kind: 'xp-progress',
              anchor: { kind: 'claim-id', claimId: 'F3-EVT-R04' },
              payload: { level: 27, [key]: val },
            },
            rationale: `Attempt to supply reserved key ${key}=${JSON.stringify(val)}`,
          },
        ],
      };

      const compiled = compileRawFloor(baseDoc, undefined, modeling);
      assert.equal(compiled.observations.length, 0, `Reserved key "${key}" with value ${JSON.stringify(val)} must be rejected`);
      assert.equal(compiled.report.summary.outcomes.rejected, 1);
      assert.equal(compiled.report.summary.diagnostics.byCode.INVALID_PAYLOAD, 1);
      assertReportReconciles(compiled.report);
    }
  }
});

test('R0.5: CLI failure leaves pre-existing curated raw files completely unchanged and leaves no temp artifacts', () => {
  const scriptPath = path.resolve(process.cwd(), 'scripts/compile-research-raw.mjs');
  const tmpDir = path.resolve(process.cwd(), '.tmp/test-cli-atomic-r05');
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  const originalEvents = JSON.stringify([{ id: 'evt-f3-curated', type: 'NarrativeEvent', summary: 'Keep me' }], null, 2);
  const originalObs = JSON.stringify([{ id: 'obs-f3-curated', kind: 'xp-progress', eventId: 'evt-f3-curated', level: 12, evidence: [{ sourceId: 'src-1', confidence: 'confirmed' }] }], null, 2);
  const originalCatalog = JSON.stringify({ items: ['item-keep'], achievements: [] }, null, 2);
  const originalSources = JSON.stringify([{ id: 'src-1', kind: 'official-text', trust: 'primary', title: 'Book', url: 'https://example.com' }], null, 2);

  fs.writeFileSync(path.join(tmpDir, 'events.json'), originalEvents, 'utf8');
  fs.writeFileSync(path.join(tmpDir, 'observations.json'), originalObs, 'utf8');
  fs.writeFileSync(path.join(tmpDir, 'catalog.json'), originalCatalog, 'utf8');
  fs.writeFileSync(path.join(tmpDir, 'sources.json'), originalSources, 'utf8');

  // Create a modeling file with an unknown claim ID to force a semantic validation failure
  const badModelingPath = path.join(tmpDir, 'bad-modeling.yaml');
  fs.writeFileSync(
    badModelingPath,
    'schemaVersion: crawler-modeling/v1\ndecisions:\n  - claimId: DOES-NOT-EXIST\n    disposition: ledger_only\n    rationale: force failure\n',
    'utf8'
  );

  const res = spawnSync('node', [
    '--experimental-strip-types',
    scriptPath,
    '--research', PET_RESEARCH_FIXTURE,
    '--modeling', badModelingPath,
    '--out', tmpDir,
  ], { encoding: 'utf8' });

  assert.notEqual(res.status, 0);
  assert.equal(fs.readFileSync(path.join(tmpDir, 'events.json'), 'utf8'), originalEvents);
  assert.equal(fs.readFileSync(path.join(tmpDir, 'observations.json'), 'utf8'), originalObs);
  assert.equal(fs.readFileSync(path.join(tmpDir, 'catalog.json'), 'utf8'), originalCatalog);
  assert.equal(fs.readFileSync(path.join(tmpDir, 'sources.json'), 'utf8'), originalSources);
  assert.equal(fs.existsSync(path.join(tmpDir, 'research-import-report.json')), false);

  const leftoverTmp = fs.readdirSync(tmpDir).filter((f) => f.endsWith('.tmp') || f.endsWith('.bak'));
  assert.deepEqual(leftoverTmp, [], 'No stray .tmp or .bak files may remain');

  // Also test byte-equivalent report determinism on repeated valid CLI runs
  const cleanDir = path.resolve(process.cwd(), '.tmp/test-cli-determinism');
  fs.rmSync(cleanDir, { recursive: true, force: true });
  const run1 = spawnSync('node', [
    '--experimental-strip-types',
    scriptPath,
    '--research', PET_RESEARCH_FIXTURE,
    '--modeling', PET_MODELING_FIXTURE,
    '--out', cleanDir,
  ], { encoding: 'utf8' });
  assert.equal(run1.status, 0, run1.stderr);
  const report1 = fs.readFileSync(path.join(cleanDir, 'research-import-report.json'), 'utf8');

  const cleanDir2 = path.resolve(process.cwd(), '.tmp/test-cli-determinism-2');
  fs.rmSync(cleanDir2, { recursive: true, force: true });
  const run2 = spawnSync('node', [
    '--experimental-strip-types',
    scriptPath,
    '--research', PET_RESEARCH_FIXTURE,
    '--modeling', PET_MODELING_FIXTURE,
    '--out', cleanDir2,
  ], { encoding: 'utf8' });
  assert.equal(run2.status, 0, run2.stderr);
  const report2 = fs.readFileSync(path.join(cleanDir2, 'research-import-report.json'), 'utf8');
  assert.equal(report1, report2, 'Identical CLI imports must produce byte-equivalent reports');

  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.rmSync(cleanDir, { recursive: true, force: true });
  fs.rmSync(cleanDir2, { recursive: true, force: true });
});

test('R2.4 / R2.5 / R5.1: compiles multiple partial observation families, projects raw evidence safely, and preserves full provenance + unknowns in report', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const doc = deepClone(research);
  const srcId = doc.sources[0].id;

  doc.claims = [
    {
      id: 'F3-EVT-BASE',
      domain: 'crawler',
      kind: 'event',
      claim: { summary: 'Party enters Over City plaza.' },
      evidence: [{ sourceId: srcId, locator: { book: 2, chapter: 5 }, confidence: 'confirmed', relationship: 'supports' }],
    },
    {
      id: 'F3-OBS-XP',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl is level 27 (XP unstated).' },
      evidence: [{ sourceId: srcId, locator: { book: 2, chapter: 5 }, confidence: 'confirmed', relationship: 'supports', note: 'Explicit level callout' }],
      unknowns: ['Exact XP and maxXp are not stated in this scene.'],
    },
    {
      id: 'F3-OBS-ATTR',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl Intelligence is 18.' },
      evidence: [{ sourceId: srcId, locator: { book: 2, chapter: 5 }, confidence: 'corroborated', relationship: 'corroborates' }],
      unknowns: ['Other attributes not stated.'],
    },
    {
      id: 'F3-OBS-COND',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl current health is 140.' },
      evidence: [{ sourceId: srcId, locator: { book: 2, chapter: 5 }, confidence: 'confirmed' }],
    },
    {
      id: 'F3-OBS-CD',
      domain: 'floor-system',
      kind: 'observation',
      claim: { summary: 'Floor collapse timer has 7200 seconds remaining.' },
      evidence: [{ sourceId: srcId, locator: { book: 2, chapter: 5 }, confidence: 'confirmed' }],
    },
    {
      id: 'F3-OBS-REVIEW',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Unverified mana estimate.' },
      evidence: [{ sourceId: srcId, confidence: 'candidate' }],
    },
  ];

  const existingRaw = {
    events: [
      {
        id: 'evt-f3-curated-anchor',
        type: 'NarrativeEvent',
        kind: 'other',
        position: { floor: 3, book: 2, chapter: 4 },
        summary: 'Existing curated Floor 3 anchor.',
        evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
      },
    ],
  };

  const modeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      { claimId: 'F3-EVT-BASE', disposition: 'promote', target: { domain: 'crawler', concept: 'NarrativeEvent' }, rationale: 'Event anchor' },
      {
        claimId: 'F3-OBS-XP',
        disposition: 'promote',
        observationMapping: { kind: 'xp-progress', anchor: { kind: 'claim-id', claimId: 'F3-EVT-BASE' }, payload: { level: 27 } },
        rationale: 'Partial XP observation',
      },
      {
        claimId: 'F3-OBS-ATTR',
        disposition: 'promote',
        observationMapping: { kind: 'crawler-attributes', anchor: { kind: 'event-id', eventId: 'evt-f3-curated-anchor' }, payload: { attributes: { Intelligence: 18 } } },
        rationale: 'Partial attributes observation',
      },
      {
        claimId: 'F3-OBS-COND',
        disposition: 'promote',
        observationMapping: { kind: 'crawler-condition', anchor: { kind: 'event-id', eventId: 'evt-f3-curated-anchor' }, payload: { currentHealth: 140 } },
        rationale: 'Partial condition observation',
      },
      {
        claimId: 'F3-OBS-CD',
        disposition: 'promote',
        observationMapping: { kind: 'countdown-remaining', anchor: { kind: 'claim-id', claimId: 'F3-EVT-BASE' }, payload: { countdownId: 'floor-collapse', remainingSeconds: 7200 } },
        rationale: 'Countdown observation',
      },
      { claimId: 'F3-OBS-REVIEW', disposition: 'review', rationale: 'Requires further verification' },
    ],
  };

  const compiled = compileRawFloor(doc, existingRaw, modeling);
  assert.equal(compiled.observations.length, 4, 'All 4 promoted observations must compile while review observation is excluded');

  // Verify partial payloads stay partial and raw evidence stripped `relationship` and `unknowns`
  const xpObs = compiled.observations.find((o) => o.kind === 'xp-progress');
  assert.ok(xpObs);
  assert.equal(xpObs.level, 27);
  assert.equal(Object.hasOwn(xpObs, 'xp'), false);
  assert.equal(Object.hasOwn(xpObs, 'maxXp'), false);
  assert.equal(Object.hasOwn(xpObs, 'unknowns'), false, 'Raw observation must not carry non-schema unknowns property');
  assert.equal(Object.hasOwn(xpObs.evidence[0], 'relationship'), false, 'Raw evidence must project to raw-supported fields only');
  assert.equal(xpObs.evidence[0].note, 'Explicit level callout');

  const attrObs = compiled.observations.find((o) => o.kind === 'crawler-attributes');
  assert.deepEqual(attrObs.attributes, { Intelligence: 18 });

  const condObs = compiled.observations.find((o) => o.kind === 'crawler-condition');
  assert.equal(condObs.currentHealth, 140);
  assert.equal(Object.hasOwn(condObs, 'maxHealth'), false);

  const cdObs = compiled.observations.find((o) => o.kind === 'countdown-remaining');
  assert.equal(cdObs.countdownId, 'floor-collapse');
  assert.equal(cdObs.remainingSeconds, 7200);

  // Full provenance (relationship + unknowns) must remain intact in report
  const xpClaimReport = compiled.report.claims.find((c) => c.id === 'F3-OBS-XP');
  assert.equal(xpClaimReport.evidence[0].relationship, 'supports');
  assert.equal(compiled.report.unknowns.length, 2);
  assert.equal(compiled.report.summary.generatedStubs.observationsByKind['xp-progress'], 1);
  assert.equal(compiled.report.summary.generatedStubs.observationsByKind['crawler-attributes'], 1);
  assert.equal(compiled.report.summary.generatedStubs.observationsByKind['crawler-condition'], 1);
  assert.equal(compiled.report.summary.generatedStubs.observationsByKind['countdown-remaining'], 1);
  assertReportReconciles(compiled.report);
});

test('R1.4 / R2.4: rejects cross-floor event-id, wrong-kind claim-id, and non-promoted claim-id anchors', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const doc = deepClone(research);
  const srcId = doc.sources[0].id;

  doc.claims = [
    {
      id: 'F3-EVT-LEDGER',
      domain: 'crawler',
      kind: 'event',
      claim: { summary: 'Unpromoted event.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
    },
    {
      id: 'F3-STATE-001',
      domain: 'crawler',
      kind: 'state',
      claim: { summary: 'A state claim.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
    },
    {
      id: 'F3-OBS-CROSS',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Cross-floor anchor attempt.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
    },
    {
      id: 'F3-OBS-WRONG-KIND',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Anchor pointing to state claim.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
    },
    {
      id: 'F3-OBS-UNPROMOTED',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Anchor pointing to ledger_only event claim.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
    },
  ];

  const existingRaw = {
    events: [
      {
        id: 'evt-f2-other-floor',
        type: 'NarrativeEvent',
        position: { floor: 2, book: 1, chapter: 10 },
        summary: 'Event on Floor 2',
        evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
      },
    ],
  };

  const modeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      { claimId: 'F3-EVT-LEDGER', disposition: 'ledger_only', rationale: 'Not promoted' },
      { claimId: 'F3-STATE-001', disposition: 'ledger_only', rationale: 'State only' },
      {
        claimId: 'F3-OBS-CROSS',
        disposition: 'promote',
        observationMapping: { kind: 'xp-progress', anchor: { kind: 'event-id', eventId: 'evt-f2-other-floor' }, payload: { level: 27 } },
        rationale: 'Cross-floor test',
      },
      {
        claimId: 'F3-OBS-WRONG-KIND',
        disposition: 'promote',
        observationMapping: { kind: 'xp-progress', anchor: { kind: 'claim-id', claimId: 'F3-STATE-001' }, payload: { level: 27 } },
        rationale: 'Wrong kind test',
      },
      {
        claimId: 'F3-OBS-UNPROMOTED',
        disposition: 'promote',
        observationMapping: { kind: 'xp-progress', anchor: { kind: 'claim-id', claimId: 'F3-EVT-LEDGER' }, payload: { level: 27 } },
        rationale: 'Unpromoted event test',
      },
    ],
  };

  const compiled = compileRawFloor(doc, existingRaw, modeling);
  assert.equal(compiled.observations.length, 0);
  assert.equal(compiled.report.summary.outcomes.rejected, 3);
  assert.equal(compiled.report.summary.diagnostics.byCode.INVALID_ANCHOR, 3);
  assertReportReconciles(compiled.report);
});

test('R3.3 / R3.4: two-pass idempotency for events + observations preserves unrelated authored records and detects conflicts', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const doc = deepClone(research);
  const srcId = doc.sources[0].id;

  doc.claims = [
    {
      id: 'F3-EVT-IDEM',
      domain: 'crawler',
      kind: 'event',
      claim: { summary: 'Idempotent event.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
      unknowns: ['Shared unknown wording'],
    },
    {
      id: 'F3-OBS-IDEM',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl is level 27.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed', relationship: 'supports' }],
      unknowns: ['Shared unknown wording'],
    },
  ];

  const modeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      { claimId: 'F3-EVT-IDEM', disposition: 'promote', target: { domain: 'crawler', concept: 'NarrativeEvent' }, rationale: 'Event' },
      {
        claimId: 'F3-OBS-IDEM',
        disposition: 'promote',
        observationMapping: { kind: 'xp-progress', anchor: { kind: 'claim-id', claimId: 'F3-EVT-IDEM' }, payload: { level: 27 } },
        rationale: 'Obs',
      },
    ],
  };

  const unrelatedCuratedEvent = {
    id: 'evt-f3-curated-keep',
    type: 'NarrativeEvent',
    position: { floor: 3 },
    summary: 'Unrelated curated event',
    evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
  };
  const unrelatedCuratedObs = {
    id: 'obs-f3-curated-keep',
    kind: 'crawler-condition',
    eventId: 'evt-f3-curated-keep',
    currentHealth: 99,
    evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
  };

  const pass1 = compileRawFloor(doc, { events: [unrelatedCuratedEvent], observations: [unrelatedCuratedObs] }, modeling);
  assert.equal(pass1.events.length, 2);
  assert.equal(pass1.observations.length, 2);
  assert.equal(pass1.report.summary.generatedStubs.events, 1);
  assert.equal(pass1.report.summary.generatedStubs.observations, 1);
  assert.equal(pass1.report.summary.reusedRecords.events, 0);
  assert.equal(pass1.report.summary.reusedRecords.observations, 0);
  // Identical unknown text across two claims must count twice (per claim)
  assert.equal(pass1.report.summary.unknowns.total, 2);
  assertReportReconciles(pass1.report);

  const pass2 = compileRawFloor(doc, pass1, modeling);
  assert.deepEqual(pass2.events, pass1.events);
  assert.deepEqual(pass2.observations, pass1.observations);
  assert.deepEqual(pass2.events[0], unrelatedCuratedEvent);
  assert.deepEqual(pass2.observations[0], unrelatedCuratedObs);
  assert.equal(pass2.report.summary.generatedStubs.events, 0);
  assert.equal(pass2.report.summary.generatedStubs.observations, 0);
  assert.equal(pass2.report.summary.reusedRecords.events, 1);
  assert.equal(pass2.report.summary.reusedRecords.observations, 1);
  assertReportReconciles(pass2.report);

  // Conflicting existing observation kind fails visibly
  const badKindRaw = deepClone(pass1);
  badKindRaw.observations[1].kind = 'crawler-condition';
  assert.throws(
    () => compileRawFloor(doc, badKindRaw, modeling),
    /conflicting kind/
  );

  // Conflicting existing observation anchor fails visibly
  const badAnchorRaw = deepClone(pass1);
  badAnchorRaw.observations[1].eventId = 'evt-f3-curated-keep';
  assert.throws(
    () => compileRawFloor(doc, badAnchorRaw, modeling),
    /conflicting anchor/
  );

  // Observation normalized-ID collision fails visibly
  const obsCollisionDoc = deepClone(doc);
  obsCollisionDoc.claims.push({
    id: 'f3-obs-idem',
    domain: 'crawler',
    kind: 'observation',
    claim: { summary: 'Duplicate normalized obs ID.' },
    evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
  });
  const obsCollisionModeling = deepClone(modeling);
  obsCollisionModeling.decisions.push({
    claimId: 'f3-obs-idem',
    disposition: 'promote',
    observationMapping: { kind: 'xp-progress', anchor: { kind: 'claim-id', claimId: 'F3-EVT-IDEM' }, payload: { level: 27 } },
    rationale: 'Collision test',
  });
  assert.throws(
    () => compileRawFloor(obsCollisionDoc, undefined, obsCollisionModeling),
    /Normalization collision detected/
  );

  // Malformed existing raw file fails visibly
  assert.throws(
    () => compileRawFloor(doc, { observations: [{ id: '', kind: 'xp-progress', eventId: 'e1' }] }, modeling),
    /Malformed existing raw observation/
  );
});

test('R4.1: import-report.schema.json rejects missing required fields, bad enums, negative counts, and extra properties', () => {
  const doc = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const modeling = loadModelingDecisionDocument(PET_MODELING_FIXTURE);
  const validReport = compileRawFloor(doc, undefined, modeling).report;

  assert.equal(validateImportReport(validReport).valid, true);

  // Missing required top-level field
  const missingStory = deepClone(validReport);
  delete missingStory.storyId;
  assert.equal(validateImportReport(missingStory).valid, false);

  // Invalid enum in claims[].disposition
  const badDisposition = deepClone(validReport);
  badDisposition.claims[0].disposition = 'auto_guessed';
  assert.equal(validateImportReport(badDisposition).valid, false);

  // Negative summary count
  const negativeCount = deepClone(validReport);
  negativeCount.summary.inputClaims.total = -1;
  assert.equal(validateImportReport(negativeCount).valid, false);

  // Unexpected top-level property
  const extraProp = deepClone(validReport);
  extraProp.unexpectedField = 'should fail';
  assert.equal(validateImportReport(extraProp).valid, false);
});

test('R5.2 / R5.3: end-to-end compiled observations pass raw validation, timeline compilation, and replay invariants without backward leakage', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const doc = deepClone(research);
  const srcId = doc.sources[0].id;

  doc.claims = [
    {
      id: 'F3-OBS-REPLAY-XP',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl is confirmed at level 27 at the second event.' },
      evidence: [{ sourceId: srcId, locator: { book: 2, chapter: 14 }, confidence: 'confirmed', relationship: 'supports' }],
      unknowns: ['Exact XP bar value is not given.'],
    },
    {
      id: 'F3-OBS-REPLAY-ATTR',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl Intelligence is 18 at the second event.' },
      evidence: [{ sourceId: srcId, locator: { book: 2, chapter: 14 }, confidence: 'confirmed' }],
    },
  ];

  const existingRaw = {
    sources: [
      {
        id: srcId,
        kind: doc.sources[0].kind,
        trust: doc.sources[0].trust,
        title: doc.sources[0].title,
        url: doc.sources[0].url,
      },
    ],
    events: [
      {
        id: 'evt-f3-step-1',
        type: 'NarrativeEvent',
        kind: 'other',
        position: { floor: 3, book: 2, chapter: 1, elapsedSeconds: 60 },
        summary: 'Floor 3 arrival.',
        evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
      },
      {
        id: 'evt-f3-step-2',
        type: 'NarrativeEvent',
        kind: 'other',
        position: { floor: 3, book: 2, chapter: 14, elapsedSeconds: 3600 },
        summary: 'Floor 3 mid-floor milestone.',
        evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
      },
    ],
  };

  const modeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'F3-OBS-REPLAY-XP',
        disposition: 'promote',
        observationMapping: {
          kind: 'xp-progress',
          anchor: { kind: 'event-id', eventId: 'evt-f3-step-2' },
          payload: { level: 27 },
        },
        rationale: 'Anchored XP observation',
      },
      {
        claimId: 'F3-OBS-REPLAY-ATTR',
        disposition: 'promote',
        observationMapping: {
          kind: 'crawler-attributes',
          anchor: { kind: 'event-id', eventId: 'evt-f3-step-2' },
          payload: { attributes: { Intelligence: 18 } },
        },
        rationale: 'Anchored attribute observation',
      },
    ],
  };

  const compiled = compileRawFloor(doc, existingRaw, modeling);
  assert.equal(compiled.observations.length, 2);
  assertReportReconciles(compiled.report);

  const rawFloorDoc = {
    authoringVersion: 'crawler-floor-raw/v1',
    storyId: 'dcc',
    floor: {
      id: 'floor-3',
      ordinal: 3,
      title: 'The Over City',
      book: 2,
      continuity: 'canonical',
      coverage: {
        kind: 'curated-critical',
        statement: 'End-to-end observation import acceptance test',
        completeness: 'partial',
      },
    },
    sources: compiled.sources,
    catalog: compiled.catalog,
    events: compiled.events,
    observations: compiled.observations,
  };

  // 1. Validate against authoritative raw floor schema + domain invariants
  const rawValidation = validateRawCrawlerFloor(rawFloorDoc);
  assert.equal(rawValidation.valid, true, `Raw floor validation failed: ${rawValidation.errors.join('; ')}`);

  // 2. Compile through authoritative raw-to-timeline compiler
  const timeline = compileRawFloorFiles([rawFloorDoc]);
  assert.equal(timeline.observations?.length, 2);

  // 3. Before anchor (sequence 1): observations must NOT leak backward
  const beforeAnchor = projectObservations(timeline, 1);
  assert.equal(beforeAnchor.xpProgress.level, undefined);
  assert.equal(beforeAnchor.attributes.Intelligence, undefined);

  // 4. At anchor (sequence 2): sourced partial fields appear; omitted fields remain unknown/absent
  const atAnchor = projectObservations(timeline, 2);
  assert.equal(atAnchor.xpProgress.level?.status, 'stated');
  assert.equal(atAnchor.xpProgress.level?.basis, 'exact-observation');
  assert.equal(atAnchor.xpProgress.level?.value, 27);
  assert.equal(atAnchor.xpProgress.level?.sequence, 2);
  assert.equal(atAnchor.xpProgress.xp, undefined, 'Partial XP observation must not fabricate xp');
  assert.equal(atAnchor.xpProgress.maxXp, undefined, 'Partial XP observation must not fabricate maxXp');
  assert.equal(atAnchor.attributes.Intelligence?.status, 'stated');
  assert.equal(atAnchor.attributes.Intelligence?.value, 18);
  assert.equal(atAnchor.attributes.Strength, undefined, 'Partial attributes observation must not fabricate other attributes');

  // 5. Scrubbing backward to sequence 1 removes later readings
  const scrubbedBack = projectObservations(timeline, 1);
  assert.equal(scrubbedBack.xpProgress.level, undefined);
  assert.equal(scrubbedBack.attributes.Intelligence, undefined);
});

// ---- ISSUE #318 REQUIRED TESTS #1, #7, #9 ADDITIONAL COVERAGE ----

test('Issue #318 Test #1: promoted observation supports optional target alongside observationMapping and rejects missing mapping, unsupported kind, and unknown payload fields', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const doc = deepClone(research);
  const srcId = doc.sources[0].id;

  doc.claims = [
    {
      id: 'F3-LEVEL-001',
      domain: 'crawler',
      kind: 'event',
      claim: { summary: 'Carl reaches level 27.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
    },
    {
      id: 'F3-PROG-001',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl level readout shows 27.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
    },
  ];

  // 1a. Canonical Issue #318 §1 shape: promoted observation WITH both `target` and `observationMapping`
  const canonicalModeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'F3-LEVEL-001',
        disposition: 'promote',
        target: { domain: 'crawler', concept: 'NarrativeEvent' },
        rationale: 'Event anchor',
      },
      {
        claimId: 'F3-PROG-001',
        disposition: 'promote',
        target: { domain: 'crawler', concept: 'XPProgress' },
        rationale: 'The reported level is supported by the cited evidence.',
        observationMapping: {
          kind: 'xp-progress',
          anchor: { kind: 'claim-id', claimId: 'F3-LEVEL-001' },
          payload: { level: 27 },
        },
      },
    ],
  };

  assert.equal(validateModelingDecisionDocument(canonicalModeling).valid, true);
  assert.equal(validateSemanticModelingDecisions(doc, canonicalModeling).valid, true);
  const compiled = compileRawFloor(doc, undefined, canonicalModeling);
  assert.equal(compiled.observations.length, 1);
  assert.equal(compiled.observations[0].kind, 'xp-progress');
  assert.equal(compiled.observations[0].level, 27);
  assertReportReconciles(compiled.report);

  // 1b. Promoted observation missing observationMapping (even when target is present)
  const missingObsMapping = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'F3-PROG-001',
        disposition: 'promote',
        target: { domain: 'crawler', concept: 'XPProgress' },
        rationale: 'Missing observationMapping',
      },
    ],
  };
  const missingVal = validateSemanticModelingDecisions(doc, missingObsMapping);
  assert.equal(missingVal.valid, false);
  assert.ok(missingVal.errors.some((e) => e.includes('MODELING_DECISION_MISSING_MAPPING')));

  // 1c. Unsupported observation kind
  const unsupportedKind = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'F3-PROG-001',
        disposition: 'promote',
        observationMapping: {
          kind: 'unsupported-made-up-kind',
          anchor: { kind: 'claim-id', claimId: 'F3-LEVEL-001' },
          payload: { level: 27 },
        },
        rationale: 'Unsupported kind test',
      },
    ],
  };
  assert.equal(validateModelingDecisionDocument(unsupportedKind).valid, false);

  // 1d. Unsupported (unknown, non-reserved) payload field fails authoritative raw schema check
  const unsupportedPayloadField = deepClone(canonicalModeling);
  unsupportedPayloadField.decisions[1].observationMapping.payload = { level: 27, bogusField: 123 };
  const rejectedCompiled = compileRawFloor(doc, undefined, unsupportedPayloadField);
  assert.equal(rejectedCompiled.observations.length, 0);
  assert.equal(rejectedCompiled.report.summary.outcomes.rejected, 1);
  assert.equal(rejectedCompiled.report.summary.diagnostics.byCode.INVALID_PAYLOAD, 1);
  assertReportReconciles(rejectedCompiled.report);
});

test('Issue #318 Test #7: mixed fixture reconciles actual matched curated event types without inferring from target.concept alongside multiple observation kinds and unresolved claims', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const doc = deepClone(research);
  const srcId = doc.sources[0].id;

  doc.claims = [
    {
      id: 'F3-EVT-CURATED',
      domain: 'inventory',
      kind: 'event',
      claim: { summary: 'Party acquires Magical Pet Carrier.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
      unknowns: ['Exact chapter page number'],
    },
    {
      id: 'F3-EVT-STUB',
      domain: 'pet',
      kind: 'event',
      claim: { summary: 'Mongo gains a level.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
      unknowns: ['Exact chapter page number'],
    },
    {
      id: 'F3-OBS-XP',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl is level 27.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
    },
    {
      id: 'F3-OBS-ATTR',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl Intelligence is 18.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
    },
    {
      id: 'F3-OBS-BROKEN',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Unanchored condition reading.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
    },
    {
      id: 'F3-EVT-MISSING-DECISION',
      domain: 'crawler',
      kind: 'event',
      claim: { summary: 'Event without a modeling decision.' },
      evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
    },
  ];

  // Existing curated event matching F3-EVT-CURATED deterministic ID with actual curated `type: 'ItemAcquired'`
  const existingRaw = {
    events: [
      {
        id: 'evt-f3-research-f3-evt-curated',
        type: 'ItemAcquired',
        position: { floor: 3, book: 2, chapter: 14 },
        summary: 'Party acquires Magical Pet Carrier.',
        evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
      },
    ],
  };

  const modeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'F3-EVT-CURATED',
        disposition: 'promote',
        target: { domain: 'inventory', concept: 'ItemAcquired' },
        rationale: 'Matches curated event',
      },
      {
        claimId: 'F3-EVT-STUB',
        disposition: 'promote',
        target: { domain: 'pet', concept: 'PetLevelChanged' },
        rationale: 'New stub; target.concept must NOT be counted as manual event type',
      },
      {
        claimId: 'F3-OBS-XP',
        disposition: 'promote',
        target: { domain: 'crawler', concept: 'XPProgress' },
        observationMapping: {
          kind: 'xp-progress',
          anchor: { kind: 'claim-id', claimId: 'F3-EVT-CURATED' },
          payload: { level: 27 },
        },
        rationale: 'XP reading',
      },
      {
        claimId: 'F3-OBS-ATTR',
        disposition: 'promote',
        observationMapping: {
          kind: 'crawler-attributes',
          anchor: { kind: 'claim-id', claimId: 'F3-EVT-STUB' },
          payload: { attributes: { Intelligence: 18 } },
        },
        rationale: 'Attribute reading',
      },
      {
        claimId: 'F3-OBS-BROKEN',
        disposition: 'promote',
        observationMapping: {
          kind: 'crawler-condition',
          anchor: { kind: 'event-id', eventId: 'evt-f3-nonexistent' },
          payload: { currentHealth: 100 },
        },
        rationale: 'Missing anchor',
      },
    ],
  };

  const compiled = compileRawFloor(doc, existingRaw, modeling);
  const { report } = compiled;

  assertReportReconciles(report);
  assert.equal(report.summary.unknowns.total, 2, 'Duplicate unknown text on two claims counts twice');
  assert.equal(report.summary.generatedStubs.events, 1);
  assert.equal(report.summary.reusedRecords.events, 1);
  assert.equal(report.summary.manualMappings.events, 1);
  assert.deepEqual(report.summary.manualMappings.eventsByType, { ItemAcquired: 1 });
  assert.equal(report.summary.manualMappings.eventsByType.PetLevelChanged, undefined, 'Must never infer manual event type from target.concept on a stub');
  assert.equal(report.summary.manualMappings.observations, 2);
  assert.deepEqual(report.summary.manualMappings.observationsByKind, {
    'crawler-attributes': 1,
    'xp-progress': 1,
  });
  assert.deepEqual(report.summary.manualMappings.observationOutcomes, {
    success: 2,
    unresolved: 1,
  });
  assert.equal(report.summary.outcomes.unresolved, 1);
  assert.equal(report.summary.outcomes.rejected, 1);
  assert.equal(report.summary.diagnostics.byCode.INVALID_ANCHOR, 1);
  assert.equal(report.summary.diagnostics.byCode.MODELING_DECISION_MISSING, 1);
});

test('Issue #318 Test #9: compiled raw files round-trip through raw-loader, raw validation, timeline compiler, and replay projection', () => {
  const research = loadResearchClaimDocument(PET_RESEARCH_FIXTURE);
  const doc = deepClone(research);
  const srcId = doc.sources[0].id;

  doc.claims = [
    {
      id: 'F3-OBS-DISK-XP',
      domain: 'crawler',
      kind: 'observation',
      claim: { summary: 'Carl is level 27 at event 2.' },
      evidence: [{ sourceId: srcId, locator: { book: 2, chapter: 14 }, confidence: 'confirmed', relationship: 'supports' }],
      unknowns: ['Exact XP bar not stated.'],
    },
  ];

  const existingRaw = {
    sources: [
      {
        id: srcId,
        kind: doc.sources[0].kind,
        trust: doc.sources[0].trust,
        title: doc.sources[0].title,
        url: doc.sources[0].url,
      },
    ],
    catalog: { items: [], achievements: [] },
    events: [
      {
        id: 'evt-f3-disk-1',
        type: 'NarrativeEvent',
        kind: 'other',
        position: { floor: 3, book: 2, chapter: 1, elapsedSeconds: 60 },
        summary: 'First floor event.',
        evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
      },
      {
        id: 'evt-f3-disk-2',
        type: 'NarrativeEvent',
        kind: 'other',
        position: { floor: 3, book: 2, chapter: 14, elapsedSeconds: 3600 },
        summary: 'Second floor event.',
        evidence: [{ sourceId: srcId, confidence: 'confirmed' }],
      },
    ],
  };

  const modeling = {
    schemaVersion: 'crawler-modeling/v1',
    decisions: [
      {
        claimId: 'F3-OBS-DISK-XP',
        disposition: 'promote',
        target: { domain: 'crawler', concept: 'XPProgress' },
        observationMapping: {
          kind: 'xp-progress',
          anchor: { kind: 'event-id', eventId: 'evt-f3-disk-2' },
          payload: { level: 27 },
        },
        rationale: 'Disk round-trip observation',
      },
    ],
  };

  const compiled = compileRawFloor(doc, existingRaw, modeling);

  const tmpRawRoot = path.resolve(process.cwd(), '.tmp/test-e2e-raw-loader');
  const floorDir = path.join(tmpRawRoot, 'floors', 'floor-3');
  fs.rmSync(tmpRawRoot, { recursive: true, force: true });
  fs.mkdirSync(floorDir, { recursive: true });

  fs.writeFileSync(
    path.join(floorDir, 'floor.json'),
    JSON.stringify({
      authoringVersion: 'crawler-floor-raw/v1',
      storyId: 'dcc',
      floor: {
        id: 'floor-3',
        ordinal: 3,
        title: 'The Over City',
        book: 2,
        continuity: 'canonical',
        coverage: {
          kind: 'curated-critical',
          statement: 'Loader round-trip acceptance test',
          completeness: 'partial',
        },
      },
    }, null, 2),
    'utf8'
  );
  fs.writeFileSync(path.join(floorDir, 'events.json'), JSON.stringify(compiled.events, null, 2), 'utf8');
  fs.writeFileSync(path.join(floorDir, 'observations.json'), JSON.stringify(compiled.observations, null, 2), 'utf8');
  fs.writeFileSync(path.join(floorDir, 'catalog.json'), JSON.stringify(compiled.catalog, null, 2), 'utf8');
  fs.writeFileSync(path.join(floorDir, 'sources.json'), JSON.stringify(compiled.sources, null, 2), 'utf8');

  try {
    const loadedFloor = loadRawFloorDocument(floorDir);
    const rawVal = validateRawCrawlerFloor(loadedFloor);
    assert.equal(rawVal.valid, true, `Loaded raw floor failed validation: ${rawVal.errors.join('; ')}`);

    const timeline = compileRawFloorFiles([loadedFloor]);
    assert.equal(timeline.observations?.length, 1);

    const before = projectObservations(timeline, 1);
    assert.equal(before.xpProgress.level, undefined, 'Future observation must not affect earlier replay');

    const atAnchor = projectObservations(timeline, 2);
    assert.equal(atAnchor.xpProgress.level?.value, 27);
    assert.equal(atAnchor.xpProgress.level?.sequence, 2);
    assert.equal(atAnchor.xpProgress.xp, undefined);
  } finally {
    fs.rmSync(tmpRawRoot, { recursive: true, force: true });
  }
});
