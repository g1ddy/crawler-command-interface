#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { loadResearchClaimDocument, loadModelingDecisionDocument } from '../app/domain/research-loader.ts';
import { compileRawFloor } from '../app/domain/research-compiler.ts';

const USAGE = [
  'Usage:',
  '  node --experimental-strip-types scripts/compile-research-raw.mjs \\',
  '    --research <path> --modeling <path> --out <dir>',
  '',
  'Required:',
  '  --modeling <path>  Path to crawler-modeling/v1 YAML decisions file (required)',
  '',
  'Optional:',
  '  --research <path>  Path to crawler-research/v1 YAML file (default: data/raw/research/floor-3/pet-research.yaml)',
  '  --out <dir>        Target raw floor directory (default: data/raw/floors/floor-3)',
  '  --help, -h         Show this help message',
].join('\n');

function parseCliArgs(argv) {
  let researchPath = 'data/raw/research/floor-3/pet-research.yaml';
  let outputDirArg = 'data/raw/floors/floor-3';
  let modelingPath;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(USAGE);
      process.exit(0);
    }

    if (arg === '--research' || arg === '--out' || arg === '--modeling') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error(`Missing value for required option ${arg}.\n\n${USAGE}`);
      }
      if (arg === '--research') researchPath = next;
      else if (arg === '--out') outputDirArg = next;
      else if (arg === '--modeling') modelingPath = next;
      i++;
      continue;
    }

    if (arg.startsWith('--')) {
      throw new Error(`Unknown CLI option "${arg}".\n\n${USAGE}`);
    }

    throw new Error(
      `Unexpected positional argument "${arg}". Positional arguments are not supported; pass explicit --research, --modeling, and --out flags.\n\n${USAGE}`
    );
  }

  if (!modelingPath) {
    throw new Error(
      `Missing required --modeling <path> argument. The research compiler requires explicit modeling decisions and will not implicitly promote claims.\n\n${USAGE}`
    );
  }

  return { researchPath, outputDirArg, modelingPath };
}

function readJsonFileStrict(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Malformed existing raw JSON file "${filePath}": ${(err && err.message) || String(err)}`);
  }
}

/**
 * Atomically writes all output files using same-directory `.tmp` staging files
 * and rollback backups so any write or rename failure leaves pre-existing files intact.
 */
function writeFilesAtomically(outputDir, fileEntries) {
  fs.mkdirSync(outputDir, { recursive: true });

  const suffix = `${process.pid}.${Date.now()}`;
  const staged = [];
  const replaced = [];

  try {
    for (const { targetPath, content } of fileEntries) {
      const tmpPath = `${targetPath}.${suffix}.tmp`;
      fs.writeFileSync(tmpPath, content, 'utf8');
      staged.push({ targetPath, tmpPath, backupPath: `${targetPath}.${suffix}.bak`, hadExisting: false });
    }

    for (const entry of staged) {
      if (fs.existsSync(entry.targetPath)) {
        fs.copyFileSync(entry.targetPath, entry.backupPath);
        entry.hadExisting = true;
      }
      fs.renameSync(entry.tmpPath, entry.targetPath);
      replaced.push(entry);
    }

    for (const entry of replaced) {
      if (entry.hadExisting && fs.existsSync(entry.backupPath)) {
        fs.rmSync(entry.backupPath, { force: true });
      }
    }
  } catch (err) {
    for (const entry of replaced.reverse()) {
      try {
        if (entry.hadExisting && fs.existsSync(entry.backupPath)) {
          fs.renameSync(entry.backupPath, entry.targetPath);
        } else if (!entry.hadExisting && fs.existsSync(entry.targetPath)) {
          fs.rmSync(entry.targetPath, { force: true });
        }
      } catch {
        // Best-effort rollback for remaining files
      }
    }

    for (const entry of staged) {
      if (fs.existsSync(entry.tmpPath)) {
        fs.rmSync(entry.tmpPath, { force: true });
      }
      if (fs.existsSync(entry.backupPath)) {
        fs.rmSync(entry.backupPath, { force: true });
      }
    }

    throw err;
  }
}

try {
  const { researchPath, outputDirArg, modelingPath } = parseCliArgs(process.argv.slice(2));

  const resolvedResearchPath = path.isAbsolute(researchPath)
    ? researchPath
    : path.resolve(process.cwd(), researchPath);

  const resolvedModelingPath = path.isAbsolute(modelingPath)
    ? modelingPath
    : path.resolve(process.cwd(), modelingPath);

  const resolvedOutputDir = path.isAbsolute(outputDirArg)
    ? outputDirArg
    : path.resolve(process.cwd(), outputDirArg);

  console.log(`[Research Raw Compiler] Reading research claims: ${resolvedResearchPath}`);
  console.log(`[Research Raw Compiler] Reading modeling decisions: ${resolvedModelingPath}`);
  console.log(`[Research Raw Compiler] Target raw directory: ${resolvedOutputDir}`);

  if (!fs.existsSync(resolvedResearchPath)) {
    throw new Error(`Research file not found: ${resolvedResearchPath}`);
  }

  if (!fs.existsSync(resolvedModelingPath)) {
    throw new Error(`Modeling decisions file not found: ${resolvedModelingPath}`);
  }

  const researchDoc = loadResearchClaimDocument(resolvedResearchPath);
  const modelingDoc = loadModelingDecisionDocument(resolvedModelingPath);

  const eventsPath = path.join(resolvedOutputDir, 'events.json');
  const catalogPath = path.join(resolvedOutputDir, 'catalog.json');
  const sourcesPath = path.join(resolvedOutputDir, 'sources.json');
  const observationsPath = path.join(resolvedOutputDir, 'observations.json');
  const reportPath = path.join(resolvedOutputDir, 'research-import-report.json');

  let existingRaw;
  if (
    fs.existsSync(eventsPath) ||
    fs.existsSync(catalogPath) ||
    fs.existsSync(sourcesPath) ||
    fs.existsSync(observationsPath)
  ) {
    existingRaw = {
      events: fs.existsSync(eventsPath) ? readJsonFileStrict(eventsPath) : undefined,
      catalog: fs.existsSync(catalogPath) ? readJsonFileStrict(catalogPath) : undefined,
      sources: fs.existsSync(sourcesPath) ? readJsonFileStrict(sourcesPath) : undefined,
      observations: fs.existsSync(observationsPath) ? readJsonFileStrict(observationsPath) : undefined,
    };
  }

  const rawFloor = compileRawFloor(researchDoc, existingRaw, modelingDoc);

  const filesToWrite = [
    { targetPath: eventsPath, content: `${JSON.stringify(rawFloor.events, null, 2)}\n` },
    { targetPath: catalogPath, content: `${JSON.stringify(rawFloor.catalog, null, 2)}\n` },
    { targetPath: sourcesPath, content: `${JSON.stringify(rawFloor.sources, null, 2)}\n` },
    { targetPath: observationsPath, content: `${JSON.stringify(rawFloor.observations, null, 2)}\n` },
  ];

  if (rawFloor.report) {
    filesToWrite.push({
      targetPath: reportPath,
      content: `${JSON.stringify(rawFloor.report, null, 2)}\n`,
    });
  }

  writeFilesAtomically(resolvedOutputDir, filesToWrite);

  console.log(`\n[Research Raw Compiler Success] Updated raw floor JSON files under ${resolvedOutputDir}`);
  console.log(`  - events.json (${rawFloor.events.length} raw floor events)`);
  console.log(`  - observations.json (${rawFloor.observations.length} observations)`);
  console.log(`  - catalog.json (${rawFloor.catalog.items.length} catalog items)`);
  console.log(`  - sources.json (${rawFloor.sources.length} sources)`);

  if (rawFloor.report) {
    const { summary } = rawFloor.report;
    console.log(`\n[Coverage Report]`);
    console.log(`  - Claims: ${summary.inputClaims.total}`);
    console.log(`  - Unknown entries: ${summary.unknowns.total}`);
    console.log(`  - Event stubs generated: ${summary.generatedStubs.events}`);
    console.log(`  - Observation stubs generated: ${summary.generatedStubs.observations}`);
    console.log(`  - Reused records: ${summary.reusedRecords.events} events, ${summary.reusedRecords.observations} observations`);
    console.log(`  - Manual event types mapped: ${summary.manualMappings.events}`);
    console.log(`  - Manual observation kinds mapped: ${summary.manualMappings.observations}`);
    console.log(`  - Unresolved/Rejected/Diagnostic: ${summary.outcomes.unresolved + summary.outcomes.rejected + summary.diagnostics.total}\n`);
  }
} catch (err) {
  console.error(`\n[Research Raw Compiler Failed]`);
  console.error((err && err.message) || String(err));
  process.exit(1);
}
