# HUD reinvention — executable concept brief

This document owns #160's visual decisions and comparison criteria, not canon evidence,
domain readiness, architecture, or the screenshot publication contract. Those remain in
[CANON_READINESS.md](CANON_READINESS.md), [ARCHITECTURE.md](ARCHITECTURE.md),
[SCREENSHOTS.md](SCREENSHOTS.md), and the floor-local evidence.

> **Retirement note (#171 & #217):** The isolated concept comparison lab (`#171`) and
> the experimental Arwes presentation adapter (`#217`) have been retired. The application
> now ships a single production HUD shell while preserving the renderer-neutral semantic
> vocabulary in `src/presentation/semantic/` and historical POC notes in
> `docs/research/arwes-authority-poc.md`.

## Evidence into presentation

This first brief uses the repository's existing authored evidence; no additional primary
book passages were accessed. A primary label below describes the repository's citation,
not a fresh verification of the published text. Exact colors, typography, shapes, motion,
and spatial placement remain application interpretations.

| Existing evidence | Tier / locator | Visual consequence | Interpretation boundary |
| --- | --- | --- | --- |
| First Floor countdown is displayed | Corroborating, `evt-f1-countdown-start`, Floor Timeline & Patch Notes | Clock deserves a persistent, prominent location | Size, urgency thresholds, and animation are not specified canon |
| Carl's HUD shows 3/3 mana during Magic tutorial | Primary citation, Book 1 ch. 6; readiness ledger Magic row | Distinct numerical vitals, with inspectable evidence | Do not invent bars, maximums, or continuing readings |
| Party forms after Donut's reclassification | Primary/corroborating, `evt-f1-party-royal-court-formed`, Book 1 ch. 2 | Navigation must grow with the replay sequence | No always-present Party placeholder |
| Authored achievements have explicit delivery semantics | Corroborating, Floor 1 events and their `notificationDelivery` records | A reward may receive a deliberate visual treatment | Historical event selection is not a new notification arrival |
| Mongo's bond is distinct from Party | Corroborating, readiness ledger Pet section | Pet uses the same visual grammar as a supported replay-aware capability | Bounded by sourced bond boundary; unsupported Pet mechanics must not be invented |

Inference: collapse pressure and repeated system deliveries justify a stronger hierarchy
and selective theatrical emphasis. They do not justify invented AI dialogue, extra
notifications, an autonomous ticking clock, or a fictional map.

## Frontend implementation choices

Keep React, Vite, existing host adapters and typed actions. Following the retirement of
the concept comparison lab (#171) and Arwes proof-of-concept adapter (#217), the Pages
build emits a single production entry point (`dist-pages/index.html`) backed by the
persistent production shell and standard local device persistence.

No new runtime UI framework dependency is required; the renderer-neutral semantic layer
in `src/presentation/semantic/` stays decoupled from React and feature modules.

## Competing concepts

| Concept | Composition | Strength | Tradeoff to evaluate |
| --- | --- | --- | --- |
| Authority | Horizontal identity/clock/telemetry masthead; broad workspace | Balanced information hierarchy and room for dense inventory | Less theatrical than the notice-led candidate |
| Tactical | Sticky vertical domain rail; compact header and narrower content | Fast repeat navigation and clear destination ownership | Rail costs width and requires compact-screen reflow |
| Theater | Oversized collapse notice above identity and menu ribbon | Strongest system presence and countdown emphasis | Can overemphasize a completed or stale clock; lower content density |

All use identical story state. Palette differences accompany actual composition changes;
they are not the only distinction. These are exploratory treatments, not assertions
about the books' literal appearance. Existing feature interiors are restyled for comparison,
not yet a complete domain-by-domain redesign.

## Visual grammar

- Identity, collapse context, observed vitals, and live/replay mode occupy the header.
- Replay/Live state may be persistent system context, but sequence scrubbing, stepping, and Return to Live are application controls owned by the replay surface; application tools remain separate.
- Observed, estimated, unknown, stale, and unavailable have text labels. Dashed edges
  reinforce estimates/staleness; color never carries the distinction alone.
- The production and experimental headers deliberately show **observations**, not projection defaults,
  and labels missing readings unknown. Causal state remains available in the features.
- Readings link to their actual evidence inspector; the clock opens countdown evidence.
- Surface, text, accent, warning, and border colors are scoped CSS tokens. Layout uses
  Grid/Flexbox. No canvas, external fonts, generated artwork, or new data model.
- Only short color/border transitions run, and only without reduced-motion preference.
  Scrubbing does not replay celebratory effects or generate notification delivery.
- Touch controls have a 44px minimum height; primary new labels use 14px or larger.
  Existing feature microtext still needs a complete accessibility pass after selection.

## Comparison and acceptance (historical)

The standalone concept comparison lab and URL preview switcher have been retired (#171)
alongside the experimental Arwes adapter (#217). All builds now produce the single
production application entry point (`dist-pages/index.html`), honoring
`PAGES_BASE_PATH=/` for custom-domain builds.

Run `npm run build:pages`, then serve with
`npx vite preview --config vite.pages.config.ts` to preview the production static build,
and run `npm run verify` + `npm run test:e2e` for verification.

Acceptance reviews still check: early replay before Party formation; a sourced vital
reading; live Floor 2/3; Inventory/Equipment; Notifications; Pet bond boundary; and open
evidence inspectors. Quests remain a synthetic-only test subject.

Design evolution continues to weigh canon identity, readability, information hierarchy,
system personality, replay clarity, source honesty, responsive behavior, accessibility,
and implementation cost. Source honesty and functional replay are gates, not tradeable
aesthetic scores.

## Production tokens and style ownership (#170)

The current shell establishes a provisional, semantic token vocabulary in `src/styles/hud-tokens.css`; the token vocabulary is not a commitment to Authority as the final visual direction:

- **Surfaces and borders:** `--hud-canvas-bg`, `--hud-panel-bg`, `--hud-panel-raised-bg`, `--hud-border-color`, `--hud-border-subtle`, `--hud-border-focus`, `--hud-focus-ring`.
- **Text and hierarchy:** `--hud-text-primary`, `--hud-text-secondary`, `--hud-text-subdued`, `--hud-text-author`, `--hud-label-compact`.
- **State and urgency:** `--hud-state-neutral`, `--hud-state-info`, `--hud-state-success`, `--hud-state-warning`, `--hud-state-danger`, `--hud-urgency-high`.
- **Evidence freshness:** `--hud-evidence-current-*`, `--hud-evidence-last-known-*`, `--hud-evidence-estimated-*`, `--hud-evidence-causal-*`, `--hud-evidence-unknown-*`.
- **Layout and touch standards:** `--hud-space-xs`, `--hud-space-sm`, `--hud-space-md`, `--hud-space-lg`, `--hud-radius-sm`, `--hud-radius-md`, `--hud-touch-target-min` (44px min-height/touch area).

### Scoped Style Boundaries for Feature Migration

To prevent new feature presentations from depending on global `application.css` side effects:
1. Shell components and system tools use CSS Modules (e.g. `TimelineToolsModal.module.css`) or feature-scoped selectors backed by `hud-tokens.css`.
2. Features migrating in #172 (e.g., Crawler View) and subsequent features must consume approved semantic tokens directly or via local CSS Modules rather than inventing ad hoc hex values or relying on legacy DOM parent classes.
3. React components remain framework bindings around framework-neutral state controllers; styling primitives handle visual grammar, accessibility (`:focus-visible`, `aria-pressed`, min touch targets), and reduced motion (`prefers-reduced-motion`) without altering application session truth or domain state.

## Remaining #160 delivery

The current persistent composition provides horizontal identity/clock/observed-telemetry context, capability-driven canon navigation, a separate System Tools entry, and persistent Live/Replay state. Replay controls are owned by the replay surface rather than the fictional HUD hierarchy. This composition is a migration/architecture slice, not the final visual direction. Mobile remains intentionally responsive, and no clock ticking, notification arrivals, or unsupported capabilities are synthesized.

The shell frame is layout-only. A session-facing composition adapter supplies slots and
retains existing feature views; it does not duplicate projection or action machinery.
Overlays share keyboard focus trapping, Escape handling, and focus restoration. The
concept comparison lab, System Tools presentation switcher, and retired Arwes adapter
have been removed (#171, #217).
