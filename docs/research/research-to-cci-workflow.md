# Research-to-CCI Ingestion Workflow

## Status

Living workflow documentation for the CCI research-ingestion pipeline.

**Canonical end state for observation import and coverage reporting (#325):** the research ledger remains evidence-focused; CCI modeling decisions are explicit; one deterministic importer performs repeatable transformations into the existing raw-shaped files; and a deterministic report accounts for every claim, unknown, output, and unresolved condition. This document owns the end-to-end sequence. [Observation Ingestion and Research-to-CCI Mapping Design](./observation-ingestion-design.md) owns the detailed mapping, anchor, reconciliation, and report contract.

The importer is a bulk mechanical transformer, not a second LLM and not an authority generator. Do not ask Jules to manually recreate routine transformations the script can perform deterministically. Jules/human curation should concentrate on genuinely semantic choices: final domain event IDs/types, payload correctness, ambiguous identity, and unresolved anchors. Missing or invalid decisions must remain visible; they must never be silently promoted or guessed.

This document defines the practical handoff between:

1. canon research;
2. LLM-assisted extraction into structured YAML;
3. deterministic parsing and validation;
4. CCI-aware semantic validation;
5. explicit modeling decisions;
6. direct raw floor compilation;
7. human/Jules working-tree curation & reconciliation;
8. authoritative CCI raw authoring & timeline compilation.

It is intended to be referenced by domain research issues such as #181 rather than repeating the entire workflow in every issue.

For the detailed contract governing typed observation mapping, anchor resolution, deterministic compilation, provenance, and replay invariants, see [Observation Ingestion and Research-to-CCI Mapping Design](./observation-ingestion-design.md). Future implementation issues should reference that design rather than duplicate it.

The workflow is deliberately conservative:

> **LLMs discover and extract evidence. Deterministic code validates structure and internal consistency. CCI-aware modeling decides what the evidence means operationally. Existing raw-floor data remains authoritative.**

---

## 1. End-to-end pipeline

```text
Stage 1 — Research LLM / researcher
  evidence-rich report with URLs, locators, chronology, uncertainty
       |
       v
Stage 2 — Extraction LLM
  crawler-research/v1 YAML: atomic claims + evidence + unknowns
       |
       v
Stage 2.5 — Deterministic ledger validation
  parse + schema + IDs/references + semantic consistency
       |
       v
Stage 3 — CCI-aware modeling / curation
  crawler-modeling/v1 decisions: disposition + event target or typed
  observationMapping (kind + payload + explicit anchor)
       |
       v
Stage 4 — Deterministic importer (compileRawFloor)
  existing raw-shaped outputs: events.json, observations.json,
  catalog/sources as applicable + research-import-report.json
       |
       v
Stage 5 — Jules / human reconciliation in the working tree
  resolve semantic IDs/types, payload/anchor conflicts, unresolved items;
  preserve unrelated authored records and inspect the diff
       |
       v
Stage 6 — Deterministic acceptance checks
  raw schema + domain invariants + fixture/timeline compilation
  + projection/replay checks
       |
       v
Curated decomposed raw floor files are authoritative;
compiled runtime data is derived and must not be edited by hand.
```

### Stage contract and exit conditions

| Stage | Input | Responsible actor | Output | Exit condition |
| --- | --- | --- | --- | --- |
| 1. Research | Research scope and accessible online evidence | Researcher / research LLM | Evidence-rich report | Claims trace to identifiable sources; uncertainty and missing evidence are explicit. |
| 2. Extraction | Report, extraction prompt, current research schema | Extraction LLM | `crawler-research/v1` YAML | Evidence ledger only; no invented URLs, CCI payloads, runtime IDs, or promotion decisions. |
| 2.5. Ledger validation | Research YAML | Deterministic validators | Validated ledger or actionable errors | Schema, IDs, source/evidence references, and cross-record rules pass. |
| 3. Modeling | Validated ledger, current CCI contracts, existing raw records | Modeling/curation LLM plus human review as needed | `crawler-modeling/v1` decisions | Disposition is explicit; promoted observations have typed payloads and explicit resolvable anchors. |
| 4. Import | Validated ledger + modeling decisions + existing raw floor data | Deterministic importer | Raw-shaped outputs + `research-import-report.json` | Mechanical work is complete; every claim/unknown is accounted for; failures are itemized. |
| 5. Reconciliation | Generated output, report, existing authored raw files | Jules / human | Curated authoritative raw JSON | Resolve semantic IDs/types, payload/anchor issues, and conflicts; preserve unrelated authored data. |
| 6. Runtime acceptance | Curated raw JSON | Deterministic tests and human review | Compiled floor/timeline and verified replay | Raw schemas, semantic invariants, compiler output, and sequence-scoped behavior pass. |

A stage may produce useful partial progress without declaring the floor complete. The importer must not hide an unresolved claim to keep output clean. The report distinguishes mechanical import success from curation readiness and runtime acceptance.

### Representation boundaries

| Representation | Purpose | Authority |
| --- | --- | --- |
| Research report | Human-auditable evidence gathering | Research source |
| `research.yaml` | Structured claims and provenance | Evidence-oriented authoring format |
| Uncurated raw JSON | Mechanically compiled raw floor updates | Non-authoritative working-tree state |
| `data/raw/floors/**` | Executable CCI authoring | **Authoritative** |
| Generated runtime state | Application execution/replay | Existing CCI pipeline |

Research YAML is an evidence-oriented authoring format. It is not another runtime model.
The compiler automates mechanical translation but intentionally leaves unresolved CCI mappings incomplete so existing validation exposes the remaining curation work.

A research artifact never becomes authoritative merely because it passes JSON Schema validation.

---

## Core design intent: authoring scaffold, not finished data

The compiler is an authoring assistant, not an authoritative-data generator. Its purpose is to eliminate repetitive mechanical work between the research ledger and CCI raw-data authoring while refusing to invent CCI domain semantics.

The output is therefore an incomplete, raw-shaped authoring scaffold. It must be syntactically valid JSON, but it does not need to pass the CCI raw-data schema.

Intentional validation failures are expected whenever the research evidence does not establish a required CCI mapping. Those failures are the curation checklist for Jules/human review.

The compiler's success criterion is not "generated output is validator-clean." It is "mechanical authoring work has been eliminated and every remaining domain decision is explicit and actionable."

Raw-shaped does not mean raw-valid.
Intentional schema incompleteness (such as unpopulated event `type` discriminators) must be distinguished from malformed JSON or compiler defects.

---

# Stage 1 — Canon Research

## Goal

Produce a detailed, evidence-rich research report that another model can extract into structured claims.

The researcher should optimize for:

- the best accessible and reasonably credible evidence;
- precise source identification and locators when available;
- chronology;
- explicit uncertainty and contradictions;
- distinction between a source's statement and the researcher's inference.

This project’s research workflow does not have direct access to the physical books. Treat accessible online material as the available evidence base; do not imply that a novel, ebook, or audiobook was directly inspected unless that access actually occurred. Primary text and official material are preferred when accessible, but they are not prerequisites. Credible fan wikis, chapter summaries, fan compendia, interviews, articles, and community discussions may establish useful research claims when they are the best available evidence. Do not leave a clear, credible finding unusable merely because the underlying book passage cannot be located online. Record source type and limitations honestly, and preserve unresolved conflicts or ambiguity.

The research agent does **not** need to know CCI's internal schema.

It should not produce CCI events, runtime payloads, reducer state, or application JSON.

## Pet research prompt

The following prompt is the standard starting point for the Floor 3 Pet pilot.

### Prompt

The reusable Floor 3 Pet canon-research prompt is maintained separately:

[Stage 1 — Canon / Deep Research Prompt](./prompts/floor-3-pet-research-stage-1.md)


---

# Stage 2 — LLM-Assisted Research → YAML

## Goal

Convert the Stage 1 research report into a structured research-claim artifact.

The extraction LLM receives:

1. the complete Stage 1 research report, or an explicitly labeled excerpt;
2. any supplemental evidence notes supplied for this extraction, when claims were researched or checked separately;
3. the current repository JSON Schema;
4. the extraction prompt below.

An excerpt is a bounded summary, not a claim that the full research is exhaustive. Supplemental evidence notes may be concise; a full research report does not need to be checked into the repository. Each supplemental note must identify the specific accessible online source and its exact URL, locator where available, the proposition it supports, and any material limitation or uncertainty. If the original citation has no URL, locate an accessible online source that actually supports or identifies the cited material before using it; otherwise, leave that evidence out of Stage 2 source records and preserve the provenance gap. URL-less notes are not sufficient evidence for a valid Stage 2 source record. A source list by itself does not establish a claim.

Stage 2 may extract claims supported by either the excerpt and its cited evidence or the explicitly supplied supplemental evidence notes. The extraction model does not browse: it must not add claims based on its own outside knowledge, and must not treat a claim as supported merely because a URL appears in a source list. Preserve all source/evidence details in the YAML so the resulting ledger remains auditable without requiring a checked-in full report.

The extraction LLM does **not** need CCI source code or repository access.

Its job is **structured evidence extraction**, not CCI modeling, semantic validation, or authoritative authoring.

The Stage 2 contract should stay deliberately small. The prompt guides reasoning about evidence; deterministic tooling enforces syntax, structure, enums, references, and cross-record consistency.

### Source identifiability

A source record represents an **actual identifiable source**, not merely a source category or generic canon corpus. A source ID is only a stable foreign key; it is not provenance by itself.

Stage 2 should preserve enough identifying information to distinguish the source when the research report provides it:

- online sources of any type: specific page/work/interview identity and exact URL;
- available source locators and relevant bibliographic details, when supplied by the accessible online source.

Do not create generic records such as `src-canon-general`, `src-book`, or `src-wiki` merely to satisfy the schema. If the report does not identify an accessible online source precisely enough to provide its exact URL, preserve the provenance gap rather than inventing a plausible source. Every source record must include `url`, as required by the repository schema. Do not emit a source record without a URL.

### Prompt examples are part of the extraction contract

The Stage 2 prompt is itself an input to the extraction model, so examples are not neutral formatting samples. They teach the model what a successful extraction looks like. An example that uses a generic source identity, an invented URL, or an unnecessary placeholder can reinforce exactly the behavior the contract is intended to prevent.

For that reason, examples should demonstrate **source fidelity**, not merely schema shape:

- use an identifiable, mnemonic source ID when the source identity is known;
- preserve the exact URL supplied by the research report for web sources;
- require an exact URL for every emitted source record; if no accessible online source URL is supplied, preserve the provenance gap and do not emit a schema-invalid source record;
- never use placeholder URLs such as `example.com` or `example.invalid`;
- never invent bibliographic details to make an example look complete;
- prefer realistic, traceable source metadata over generic examples when illustrating provenance.

This is a prompt-design lesson, not a downstream validation rule. Deterministic validation can reject malformed or structurally invalid source records, but it cannot reliably correct an LLM that has been taught the wrong provenance behavior by its own examples.

The same principle applies to claim examples: they should demonstrate the desired reasoning boundary without smuggling in unsupported generalizations, false contradictions, or software abstractions.

## What a good Stage 2 extraction does

A good extraction follows this reasoning sequence:

1. Identify meaningful claims established by the research report.
2. Make each claim as atomic as practical.
3. Preserve the terminology used by the source/report.
4. Separate what the evidence directly establishes from interpretation.
5. Preserve uncertainty and missing precision.
6. Preserve genuine contradictions rather than resolving them.
7. Record provenance and available locators.
8. Distinguish direct support, corroboration, contradiction, and context.
9. Assign confidence based on the strength of the evidence for the proposition.
10. Keep research scope separate from the chronology of individual evidence.
11. Avoid making CCI modeling or promotion decisions.
12. Output only the research YAML contract.

### The narrowest-supported-proposition rule

Prefer the **narrowest proposition actually established by the evidence**.

If the report documents one pet receiving a particular item, extract that fact. Do not turn it into a general System rule unless the report explicitly establishes the rule.

For example, evidence that Mongo receives pet-specific equipment does not by itself establish that the System dynamically changes all loot tables whenever any active pet exists.

Similarly, evidence that one character exhibits a behavior does not establish a universal pet mechanic.

### Evidence is not implementation

Research claims may describe canon concepts such as pets, crawlers, equipment, achievements, System behavior, or interface behavior. They must not be translated into CCI concepts such as:

- runtime state;
- reducer actions;
- application events;
- UI components;
- capabilities;
- database records;
- API payloads;
- executable event IDs;
- promotion/disposition decisions.

Those decisions belong to later CCI-aware modeling.

### Contradiction means incompatibility

Only record a contradiction when the evidence establishes **mutually incompatible propositions**.

Different perspectives, terminology, behaviors, or layers of the System are not contradictions merely because they appear conceptually tense.

For example, an AI addressing a character in a pet-oriented manner does not contradict a separate claim that the System has mechanically registered that character as a Crawler.

### Scope is not chronology

The document-level `floor` identifies the research scope. Individual evidence retains its own chronology.

A Floor 3 research report may contain useful Book 1 or Book 2 evidence. Preserve the actual book/chapter/section locator when supplied rather than rejecting the claim because it predates the research scope.

### Research completeness is not promotion

Stage 2 should extract useful claims even when they are not currently known to map cleanly to CCI.

The extractor must not decide:

- whether a claim should be promoted;
- whether a claim is runtime-relevant;
- which CCI event or observation represents it;
- whether a new domain contract is required.

Those decisions belong to Stage 3.

## CCI event authoring boundary

Stage 2 extracts canon claims. Stage 3 is where a supported claim is given an existing CCI representation. When the evidence crosses an item lifecycle boundary, preserve that boundary explicitly rather than collapsing several facts into one event.

### Event-type delineation

| Event type | Meaning | Authoring boundary |
| --- | --- | --- |
| NarrativeEvent | A source-backed story fact, causal transition, reward/upgrade announcement, veto, grant, or other timeline fact that does **not** establish a specific inventory instance. | Use when the evidence establishes what happened in the story but does not establish one concrete item instance entering inventory. |
| ItemAcquired | A specific item instance becomes owned/available to a crawler. | Use only when the evidence establishes an individual acquisition boundary. This event establishes the instanceId that later item lifecycle events may reference. |
| ItemConsumed | An already-acquired item instance is used, opened, expended, or otherwise consumed. | Use only after the referenced item instance has been established by an earlier ItemAcquired boundary. Do not use it to establish acquisition. |
| ItemCrafted | A specific item-creation act is established by the evidence. | Use for the causal creation of an item when the story establishes that act. Do not infer a general recipe, workstation, materials system, timer, or reusable crafting capability from one creation event. |

### Reward quantity is not inventory cardinality

A narrative reward can establish a quantity without creating that many inventory instances.

For example, if the evidence says that the Bandit achievement upgrades **83 Platinum Quest Boxes to Celestial tier**, the upgrade remains a NarrativeEvent. It records the causal reward/upgrade fact and its quantity; it does not imply that CCI has 83 individually identified inventory objects.

If the evidence separately establishes that Carl acquires one of those Celestial boxes, represent that boundary as an ItemAcquired event with one concrete instanceId. If Quan Ch separately receives and opens a box, those are represented as narrative events because the existing item projection contract represents the current crawler's inventory and has no recipient/owner field.

The resulting sequence is intentionally:

AchievementUnlocked → NarrativeEvent (83-box population upgrade) → ItemAcquired (Carl's one box) → NarrativeEvent (Quan Ch receives one box) → NarrativeEvent (Quan Ch opens his box) → NarrativeEvent (82 boxes vetoed)

This distinction prevents a reward quantity from being mistaken for an inventory object count and keeps item lifecycle validation meaningful.

### Persistence remains evidence-driven

Catalog item persistent is tri-state:

- true — the authored evidence establishes persistence;
- false — the authored evidence establishes non-persistence;
- omitted — persistence is not established by the available evidence.

Do not manufacture false merely because a catalog item lacks evidence of persistence. Likewise, do not add true without supporting evidence.

### Extraction-to-authoring rule

When an extraction claim appears to span more than one lifecycle boundary, keep the claim evidence intact and split the CCI representation at the point where the source establishes the boundary. Do not force a single event type to carry acquisition, consumption, reward quantity, and narrative causality simultaneously.


## Conceptual schema

The repository's **current JSON Schema is authoritative**. The example below illustrates the intended contract using an identifiable secondary source; it is not a replacement for the repository schema.

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 3

sources:
  - id: src-dccfansite-ch11
    kind: fan-compendium
    trust: corroborating
    title: Book 2, Chapter 11 · Unofficial DCC Index
    url: https://www.dccfansite.com/book/2/ch/11/

claims:
  - id: F3-PROG-013
    domain: crawler
    kind: event
    claim:
      summary: Carl establishes a mind-link with Grimaldi and Signet to help broker peace between them.
    evidence:
      - sourceId: src-dccfansite-ch11
        locator:
          book: 2
          chapter: 11
          section: One of Us
        relationship: supports
        confidence: corroborated
    unknowns:
      - exact_mechanism_beyond_the_reported_parasite_enabled_mind_link
```

### Source records

A source ID is an identifier, not provenance by itself.

For each source, preserve the information supplied by the research report, such as:

- source ID;
- source kind;
- trust classification;
- title;
- exact URL for the accessible online source (required by the schema);
- bibliographic information and other schema-supported metadata when supplied.

Every source record must include an exact URL for an accessible online source. If the original citation has no URL (for example, a physical-book citation), first find an accessible online source that actually supports or identifies the cited material and record that page's exact URL. A citation to a URL-less source is not an exemption from the URL requirement. If no suitable accessible URL can be found, do not invent one and do not emit a source record; preserve the provenance gap and do not treat claims supported solely by that untraceable source as valid extracted claims.

Prefer **stable, short, mnemonic source IDs** when the source identity is clear. For example, use `src-book-2-preview`, `src-donut-wiki`, or `src-interview-online` when those IDs identify the specific accessible online source, rather than opaque incremental IDs such as `src-27`. Mnemonic IDs give the extraction model a useful retrieval cue when the same source is referenced repeatedly.

Do not overload IDs with locator or claim semantics. Avoid IDs such as `src-book-2-chapter-14-mongo-leveling-secondary-fandom`; book, chapter, trust, domain, and other metadata belong in structured fields. If no useful mnemonic is available, a simple stable identifier such as `src-27` is acceptable.

### Claim records

Claims should contain:

- stable ID;
- domain;
- claim kind;
- factual proposition;
- evidence references;
- explicit unknowns when relevant;
- dependencies only when genuinely established;
- contradictions only when genuinely established.

Use an object for the `claim` field when required by the supplied schema:

```yaml
claim:
  summary: Mongo reaches Level 3.
  detail: Optional additional context.
```

Do not collapse an object-shaped claim into a scalar:

```yaml
# Incorrect when the schema expects an object
claim: Mongo reaches Level 3.
```

### Evidence relationships

Use only values allowed by the supplied schema. The current conceptual vocabulary is:

- `supports` — evidence directly supports the proposition.
- `corroborates` — evidence independently reinforces it.
- `contradicts` — evidence establishes an incompatible proposition.
- `context` — evidence provides relevant context but does not establish the proposition.

Do not invent relationship kinds.

### Confidence

Use only confidence values defined by the supplied schema. The current schema-defined vocabulary is:

- `confirmed`
- `corroborated`
- `candidate`
- `disputed`

Confidence describes the strength and condition of the evidence for the **specific claim**, not whether CCI should implement it and not whether a researcher inspected the physical novel.

Allowed values and definitions:

- **`confirmed`** — The available evidence establishes the proposition strongly enough for this research workflow to treat it as established. This can be supported by multiple credible, materially independent online sources that agree on the material details, or by exceptionally strong and specific evidence from one credible source. In particular, a claim corroborated by independent credible secondary sites may be `confirmed` when their combined claim-specific evidence meets this threshold. No material contradiction remains unresolved. `confirmed` does **not** mean the physical novel was inspected.
- **`corroborated`** — Credible evidence supports the proposition, but is narrower, less specific, less independent, or otherwise not strong enough for `confirmed`. A single credible secondary source may support a claim at this level when it is the best accessible evidence.
- **`candidate`** — A plausible lead with weak, incomplete, indirect, or insufficiently traceable support. Do not present it as established.
- **`disputed`** — Credible evidence materially conflicts, or a significant unresolved ambiguity prevents the proposition from being treated as settled. Preserve the competing accounts.

These are not simply four rungs on a ladder: `disputed` denotes conflict. Source trust and claim confidence are separate. Keep the source's actual kind/trust (for example, `wiki` / `corroborating`) even when the claim is `confirmed`.

Count corroboration by independent evidence chains, not URL count. Several sites that copy or paraphrase the same underlying recap do not count as independent sources. Use source-specific evidence notes/locators where available and scale the required strength to claim precision and consequence. Do not require a primary book passage as a gate to `confirmed`; do not imply primary-text access when none occurred. Inference remains inference even when its premises are confirmed.

### Unknowns

Preserve meaningful unknowns explicitly:

```yaml
unknowns:
  - exact_timestamp
  - exact_quantity
  - exact_duration
```

Do not invent precision merely because the downstream application might prefer a concrete value.

Omission of an unknown does not mean the value is known; extract an explicit unknown when the research report identifies missing precision or when the requested fact remains unresolved.

## Prompt

The reusable Stage 2 extraction prompt is maintained separately:

[Stage 2 — Research → YAML Extraction Prompt](./prompts/research-yaml-extraction-stage-2.md)


## Why the prompt is intentionally limited

Observed Stage 2 failures show that adding every failure case to the prompt eventually recreates the validator in prose.

One refinement is especially important: **prompt examples are behavioral guidance**. During the extraction pilot, a conceptual source example that used a placeholder URL (`example.com`/`example.invalid`) undermined the adjacent provenance rule by demonstrating fabricated completeness. The example was more likely to be copied than the prose rule was to override it. We therefore treat examples as part of the contract's teaching surface: every example must itself obey the provenance and evidence rules we want Gemini to follow.

The extraction prompt should also avoid exposing internal design reasoning. The workflow records why the prompt has these boundaries; the Gemini-facing prompt should contain the operational extraction rules and examples needed to produce the artifact, not the retrospective reasoning used to design those rules.

The prompt should therefore teach **reasoning principles**, while deterministic tooling enforces **mechanical constraints**.

### LLM reasoning belongs in the prompt

The extractor should reason about:

- what constitutes a useful claim;
- atomicity;
- evidence versus interpretation;
- canon terminology;
- uncertainty;
- genuine contradictions;
- source provenance;
- evidence relationships;
- confidence;
- chronology versus research scope;
- the boundary between evidence extraction and CCI modeling.

### Deterministic enforcement belongs downstream

The parser/schema/semantic validator should enforce:

- YAML syntax;
- property names;
- object/scalar shape;
- required fields;
- enum values;
- ID uniqueness;
- foreign-key integrity;
- source references;
- claim references;
- schema compliance;
- cross-record consistency.

This division is deliberate. The Stage 2 prompt should not become a prose implementation of AJV or the CCI semantic validator.

## Known failure patterns to use as regression cases

The following failures are particularly valuable as Stage 2 regression fixtures:

| Failure | Expected behavior |
| --- | --- |
| `claim: "..."` when an object is required | Produce the schema-defined claim object |
| Invented relationship/system enum | Use only supplied schema enums |
| Specific example generalized into universal mechanic | Keep the claim specific |
| Missing exact timestamp/quantity | Preserve as unknown |
| Source ID treated as provenance | Use the source registry and evidence locator |
| Generic source category presented as a source | Require an identifiable source when the report provides one; otherwise preserve the provenance gap |
| Source has no accessible URL | Do not fabricate a URL or emit a source record; preserve the provenance gap and exclude claims that depend solely on that source from valid extraction |
| Missing source details filled with invented provenance | Preserve the deficiency; never fabricate source identity, URL, or bibliographic details |
| Floor 3 scope treated as evidence restriction | Preserve actual chronology |
| Strong source claim automatically treated as CCI promotion | Keep promotion out of Stage 2 |
| Different system behaviors labeled contradictory | Require actual proposition incompatibility |
| Secondary evidence treated as primary | Keep the source classified as secondary; it may still support a `confirmed` claim when credible and clear |
| One broad synthesis replaces multiple atomic facts | Prefer independently reviewable claims |
| Canon term replaced with software abstraction | Preserve canon terminology |

The supplied research output should be judged against these principles rather than against a requirement that the LLM reproduce the validator's logic.

## Stage 2 acceptance criteria

A useful Stage 2 implementation should demonstrate that it can:

1. extract atomic, source-backed claims;
2. preserve source terminology;
3. preserve identifiable source provenance and available locators;
4. preserve meaningful unknowns;
5. distinguish evidence from interpretation;
6. avoid generalizing examples into system-wide mechanics;
7. preserve genuine contradictions without resolving them;
8. avoid false contradictions;
9. keep research scope separate from chronology;
10. keep evidence confidence independent from CCI modeling disposition;
11. emit only the supplied contract's structural vocabulary;
12. leave structural and semantic enforcement to deterministic validation.

The output should be considered a **research artifact**, not authoritative CCI data, even when every structural and semantic validation check passes.

# Stage 2.5 — Deterministic YAML → JSON Validation

## The important architectural decision

The YAML-to-JSON conversion should **not** be another LLM task.

Use deterministic code:

```
research.yaml
    |
    v
YAML parser
    |
    v
JavaScript object / JSON-compatible value
    |
    v
AJV JSON Schema validation
    |
    v
CCI semantic validation
    |
    v
validated research document
```

The conversion itself is mechanical.

## Responsibility of each validator

### YAML parser

Answers:

> Is this valid YAML that can be parsed?

It should not decide whether the research is true.

### JSON Schema / AJV

Answers:

> Does the parsed object conform to the research contract?

It catches:

- missing required fields;
- incorrect types;
- invalid enum values;
- malformed evidence;
- malformed sources;
- malformed claims;
- unexpected properties;
- invalid schema version;
- structural violations.

The repository's existing AJV setup should remain the structural validation gate.

### CCI semantic validator

Answers:

> Does a structurally valid research document make internal sense?

It should detect things that JSON Schema cannot conveniently express, including:

- duplicate source IDs;
- duplicate claim IDs;
- missing source references;
- missing claim references;
- self-references where invalid;
- invalid dependency relationships;
- invalid contradiction relationships;
- modeling decisions referencing nonexistent claims;
- candidate proposals referencing unknown claims;
- contradictory evidence entering candidate projection;
- explicit unknowns being violated by concrete projection values;
- other cross-record consistency rules.

Semantic validation is CCI-specific code. It is not part of the extraction LLM.

---

# Stage 2.6 — Optional LLM Review / "Polishing"

An LLM may optionally review the validated artifact for **problems**, but it should not silently rewrite the artifact.

Preferred pattern:

```
validated research.yaml
        |
        v
optional review LLM
        |
        v
diagnostics / suggested corrections
        |
        v
human or deterministic correction
        |
        v
validate again
```

Example diagnostic:

```json
{
  "claimId": "P3-PET-007",
  "problem": "Evidence is marked supports, but the research report describes this source as contextual.",
  "suggestedChange": {
    "relationship": "context"
  }
}
```

Avoid:

```
LLM → JSON → LLM polish → trusted JSON
```

The second LLM could alter claims without a deterministic audit trail.

If a correction is accepted, rerun the complete validation pipeline.

---

# Stage 3 — Modeling Decisions

Once research claims are validated, CCI-aware modeling begins.

This stage requires repository access because the model must understand:

- existing Pet domain contracts;
- raw-floor schemas;
- existing events;
- projections;
- provenance;
- loaders;
- compiler behavior;
- tests;
- Floors 1–3 examples.

The key question changes from:

> What does the evidence establish?

to:

> How, if at all, should CCI represent it?

## Modeling decision conceptual schema

```yaml
schemaVersion: crawler-modeling/v1

decisions:
  - claimId: P3-PET-001

    disposition: promote

    target:
      domain: pet
      concept: progression

    rationale: >
      The claim is sufficiently supported and maps to an
      existing Pet-domain representation without invented precision.
```

Current conceptual dispositions:

- `promote`
- `review`
- `ledger_only`

### Critical distinction

```
confidence = evidence strength

disposition = CCI modeling decision
```

They are independent.

For example:

```yaml
confidence: confirmed
disposition: review
```

is valid when the evidence is strong but the CCI representation is not yet established.

Likewise, `promote` means:

> eligible for disposable candidate-review projection

It does **not** mean:

> automatically write authoritative runtime data.

---

# Stage 4 — Raw Floor Compilation & Working Tree Curation

The research compiler (`compileRawFloor`) is a deterministic transformation directly into the existing CCI raw representation. It outputs standard CCI raw floor JSON structures directly into the target raw floor working tree (`data/raw/floors/<floor>/`).

```
validated research (research.yaml) + modeling decisions
        |
        v
compileRawFloor()
        |
        v
working tree diff (data/raw/floors/<floor>/*)
        |
        v
validateRawCrawlerFloor() -> curation errors
        |
        v
Jules/human curation & reconciliation
        |
        v
authoritative raw data & compiled timeline
```

## Why Existing Raw JSON is the Compiler Target
Existing raw JSON files under `data/raw/floors/<floor>/` (`events.json`, `catalog.json`, `sources.json`) are the single source of truth for raw floor authoring. Compiling research directly into raw JSON format eliminates artificial staging layers (such as separate candidate models, proposal sidecars, or staging directories).

## Git Working Tree + Diff as Staging & Review Mechanism
The Git working tree and `git diff` serve as the curation surface. Compiling research updates raw JSON files in place or generates draft records directly in the raw directory. Reviewers use standard Git diffs to inspect, reconcile, and curate changes before committing.

## Reconciling Research Claims with Existing Raw Records
When curating research-derived events:
- **Check for existing occurrences**: Determine if an equivalent event already exists in `data/raw/floors/<floor>/events.json`. Reconcile existing records rather than creating duplicates.
- **Event ID Preservation**: Preserve stable, existing event IDs when reconciling an existing occurrence.
- **New Event ID Crafting**: For genuinely new events, use stable domain-oriented IDs matching `evt-f<floor>-<stable-domain-occurrence>` (e.g. `evt-f3-magical-pet-carrier-acquired`, `evt-f3-fang-caps-equipped`). Research claim IDs remain traceable as provenance within the event's `evidence` array, but are never used as permanent runtime IDs.
- **Catalog Consultation**: Check floor-local (`data/raw/floors/<floor>/catalog.json`) and shared catalogs (`data/raw/catalogs/items.json`) to reuse existing entity identities before declaring new catalog items.

## Selecting Event Types & Payload Contracts
Never map research `claim.kind` directly to a CCI event type or infer event types from prose heuristic strings. Select event types only after inspecting:
1. `app/domain/schema/crawler-floor-raw.schema.json`
2. `app/domain/types/events.ts`
3. Domain compiler transformers (`app/domain/compiler.ts`)
4. Reducer/projection handlers (`app/domain/projection/`)
5. Existing test suites across Floors 1–3

If an existing event contract fits (e.g. `ItemAcquired`), supply the required payload fields. If no existing contract fits, leave the semantic discriminator `type` intentionally unpopulated or keep the claim as research context in `pet-research.yaml` / `pet-modeling-decisions.yaml` without inventing speculative runtime semantics.

## Distinguishing Events, Observations, and Catalog Definitions
- **Catalog Definitions** answer: *What entities does CCI know about?*
- **Timeline Events** answer: *What discrete state-modifying occurrences happened in sequence?*
- **Telemetry Observations** answer: *What point-in-time state readings were observed without necessarily asserting a causal event?*

## Establishing Chronology & Compiled Cross-Checks
Research YAML order represents authoring order, not automatic runtime sequence order. Chronology is established from floor scope, book/chapter locators, and causal dependencies. After curation:
1. Run `npm run generate:fixture` to compile raw floor files into `data/floors/floor-3.json` and `data/compiled-timeline.json`.
2. Inspect `data/floors/floor-3.json` to verify floor segment compilation.
3. Inspect `data/compiled-timeline.json` to cross-check global chronological sequence, neighboring event ordering, and projected runtime states.

## Preserving Provenance & Explicit Unknowns
Every raw event preserves traceable provenance (`raw event -> research claim ID -> source ID -> locator`). Explicit unknowns (such as unknown timestamp, quantity, or duration) must remain explicit in `unknowns` arrays and quantity objects (`{ known: false }`). Never replace explicit unknowns with speculative concrete numbers merely to pass validation.

## Compiler Defects vs. Intentional Curation Gaps
- **Compiler Defects**: Malformed JSON, corruption of existing raw structures, dropping mechanically knowable authored data, inventing unestablished semantics, or generating invalid ID formats (`evt-draft-*`).
- **Intentional Curation Gaps**: Leaving required semantic fields (such as `type`) unpopulated when research evidence does not mechanically specify a CCI domain mapping. These gaps trigger actionable validation errors in `validateRawCrawlerFloor` to guide human/Jules curation.

---

# Direct Research-to-CCI Curation Workflow

The research ingestion pilot writes directly to the existing CCI raw representation. Git provides the working-tree staging and review surface; no candidate/proposal/draft runtime model is required.

```
Research report
  ↓
research.yaml
  ↓
research schema + semantic validation
  ↓
deterministic compiler
  ↓
existing data/raw/floors/<floor>/**
  ↓
Git diff
  ↓
claim ↔ existing raw ↔ catalogs ↔ event contracts
  ↓
Jules/manual curation
  ↓
normal CCI raw validation
  ↓
existing CCI compiler
  ↓
data/floors/<floor>.json + data/compiled-timeline.json
```

## Compiler responsibility

The compiler is a deterministic editor of the existing raw representation:

`existing raw + mechanically established research changes → updated raw`

It preserves unrelated authored data, research ordering, provenance, and explicit unknowns. It does not choose event types, invent payload semantics, infer chronology, or create item identities merely to satisfy schema validation.

Generated records may therefore be temporarily incomplete while they are being curated on the working branch. The merged raw representation must pass the normal CCI validator.

## Curation order

For every research claim:

1. Read the claim and its evidence/unknowns.
2. Find equivalent existing raw records before creating anything.
3. Check the Floor catalog and shared catalogs for established entity identity.
4. Inspect existing event types, payload contracts, compiler behavior, and tests.
5. Decide whether the claim is a timeline event, observation, catalog/reference fact, or research-only fact.
6. Reuse an established CCI semantic representation when one exists.
7. Preserve an existing event ID when the occurrence already exists.
8. For a genuinely new event, use a stable domain-oriented ID such as `evt-f3-magical-pet-carrier-acquired`.
9. Preserve the research claim ID in provenance; it is not automatically the runtime event identity.
10. If no existing CCI representation is justified, leave the mapping unresolved rather than inventing one.
11. Compile and inspect the resulting floor and timeline projections.
12. Run normal validation and `npm run verify`.
13. Review the final Git diff as the audit trail.

A source locator is evidence, not record identity. Two distinct claims supported by the same chapter must not be merged solely because their source and locator match.

## Catalogs, events, and observations

Catalogs establish what CCI knows an entity is. Events establish occurrences in the timeline. Observations record supported measurements/state observations without implying a state transition.

Catalog membership does not prove acquisition. An acquisition event should reference an established catalog identity rather than duplicate its definition.

## Event type selection

Never map research `kind`, research `domain`, or a modeling target directly to an event type.

Select an event type only after inspecting the existing event union, raw schema, payload shape, compiler/projection, and examples/tests. Prefer an exact existing semantic match. If none exists, use an existing compatible event/observation contract only when its semantics are genuinely correct. Otherwise leave the claim unresolved.

For the Floor 3 Pet pilot, do not invent `PetLevelChanged`, `PetConditionChanged`, `PetEquipmentEquipped`, or `PetDeploymentChanged`. Verify generic established types such as `LevelChanged`, `ConditionChanged`, and `ItemEquipped` against their actual contracts before using them. `ItemAcquired` is appropriate for the Magical Pet Carrier only because that contract already exists and the catalog identity is established.

## Event IDs

Existing authored IDs are stable and must be preserved.

New research-derived IDs should be deterministic, readable, and based on the stable domain occurrence rather than incidental prose, chapter number, or claim wording. Do not use sequence numbers. Do not derive a semantic event ID from a modeling target.

The compiler may use a deterministic claim-derived ID as a temporary curation key when no authored domain identity exists; it must not be mistaken for the final semantic naming decision.

## Provenance and unknowns

Keep the chain:

`raw record → research claim ID → source ID → locator`

Preserve explicit unknowns. Never manufacture timestamps, quantities, mechanics, ownership, or chronology.

## Compiled-output review

After raw curation, inspect `data/floors/<floor>.json` and `data/compiled-timeline.json`. These are verification surfaces, not manually edited authoring sources.

Check:

- event type and payload projection;
- catalog/item resolution;
- chronology and neighboring events;
- absence of unrelated changes;
- runtime behavior implied by the selected existing contract.

If compiled output is wrong, investigate the raw representation, catalog identity, event contract, compiler, projection, or chronology. Do not add another data layer to conceal the mismatch.

## Compiler defects versus curation gaps

Compiler defects include malformed JSON, data loss, unrelated mutations, nondeterministic output, duplicate generation on repeated runs, and invented CCI semantics.

Curation gaps include an unsupported event type, unresolved item identity, unknown chronology, or a research observation for which no existing executable representation is justified.

Do not weaken the raw validator to hide a curation gap.

## Required tests

The ingestion tests should prove:

- existing authored records survive compilation;
- equivalent research does not create duplicates;
- shared locators do not imply identity;
- deterministic compiler keys are stable;
- research claim IDs remain traceable;
- existing catalog identities are reused by curated records;
- unsupported event semantics remain unresolved;
- repeated compilation is idempotent;
- compiled floor/timeline output is checked after valid curation.

## Notification Delivery Classification Rules (Issue #323 Standard)

An event occurring in the story is **not** the same fact as the Dungeon System delivering a HUD notification to Carl. Apply these rules across all future floor research (Floor 4+) and retro-audits:

1. **Never infer `notificationDelivery` from event type:** `AchievementUnlocked`, `LevelChanged`, `ItemAcquired`, `PermanentEntitlementGranted`, `QuestUpdated`, `SkillGranted`, and `SpellGranted` are **not** automatically delivered notifications. Only set `notificationDelivery: { delivered: true, ... }` when cited evidence establishes that a notice was delivered to Carl through the System/HUD.
2. **Use the 5-way delivery rubric in Stage 1 & Stage 2:**
   - `delivered-hud-notice` — Explicit System, Dungeon AI, Cascadia, or Admin HUD notice delivered to Carl (record `kind`: `achievement | progression | skill | quest | reward | system | floor`, `severity`: `info | success | warning | critical`, and whether verbatim notice text is sourced or `verbatim_notice_text_unrecorded`).
   - `viewer-broadcast` — Broadcast, recap, or syndicate announcement addressed to viewers rather than Carl's HUD (belongs to `#322` Broadcast/Ratings, not Notifications).
   - `personal-message-127` — Party Chat, external crawler message, or 1:1 admin message (e.g., Zev, Mukta, Brandon) governed by `#127` Messages semantics; never duplicate in Notifications.
   - `non-carl-recipient` — Achievement, skill, spell, or notice granted exclusively to Princess Donut or another crawler without evidence Carl received a HUD notice.
   - `timeline-event-only-unestablished` — Valid underlying story, achievement, level, reward, or inventory fact whose HUD delivery to Carl is not established by available evidence. Preserve the event in Timeline and omit `notificationDelivery` (missing delivery evidence means *not established*, never delete the event).
3. **Keep achievement popups and reward/box transitions distinct:** Proving Carl received an achievement popup does not prove a separate `ItemAcquired` box-award or `PermanentEntitlementGranted` event had its own standalone HUD notification (and vice versa).
4. **Require direct event-level evidence:** Any event carrying `notificationDelivery: { delivered: true }` must have matching delivery backing in its cited evidence (and corresponding research claim when research-derived). Never fabricate verbatim AI/System notice text; when verbatim text is unrecorded, use a neutral descriptive `title`, rely on `event.summary`, and record `verbatim_notice_text_unrecorded` in `unknowns`.
5. **Use manifest-anchored retro-audits for existing floors:** When auditing an already-authored floor, run `node scripts/generate-notification-audit-manifest.mjs` and pair the generated manifest with `docs/research/prompts/notifications-audit-stage-1.md` and `notifications-audit-stage-2.md` so every `eventId` is audited 1:1.

## Living-workflow principle

This document is the process authority for future research pilots. It deliberately uses the existing repository representations rather than introducing a parallel candidate model. The goal is to reduce mechanical authoring while making every remaining CCI/domain decision explicit, reviewable, and visible in Git.
