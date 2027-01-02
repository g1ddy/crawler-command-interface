# Interface Screenshots

These images are generated **canonical product views** of the Crawler Command Interface. Refresh the complete set with `npm run test:screenshots`; do not retouch generated images manually.

Canonical screenshots obey the same source-honesty rule as the application: a documented product view must come from real supported story/application state or an explicitly truthful unavailable state. Isolated synthetic Playwright fixtures may exercise rendering behavior, but they are not promoted into `docs/images/` or presented here as story-backed product state.

## Canonical vs. Synthetic Rendering Fixtures

- **Canonical Product Views (`docs/images/screenshot-*.png`)**: Captured directly from the compiled runtime timeline (`data/compiled-timeline.json`) at realistic, supported replay sequence positions. They represent authentic product state backed by authored evidence.
- **Synthetic Test Fixtures**: Isolated Playwright test scenarios (e.g., in `tests/e2e/`) that mock or inject temporary event payloads to exercise UI edge cases or unauthored domain components. These visual outputs are ephemeral test artifacts and are never published as canonical documentation.

## Availability and Replay Reachability Rules

Root navigation and feature availability are strictly capability-driven based on projected state at the selected sequence:

- **Baseline Destinations**: Crawler, Inventory, and Skills are available across all sequence checkpoints.
- **Conditional Destinations**: Magic, Quests, Ratings, Party, Pet, Notifications, and future domains become navigable only when projected state contains non-empty supported data at the active sequence.
- **Replay Boundary Enforcement**: When scrubbing backward before a domain's activation boundary, its navigation entry disappears and active selection safely resolves to Crawler.

## Top-level views

### Crawler
![Crawler view](images/screenshot-crawler.png)

### Inventory
![Inventory view](images/screenshot-inventory.png)

### Equipment & Loadouts
Multi-anatomy tactical paper-doll view (humanoid, velociraptor, and feline) with orthogonal leader lines, 1-click quick swaps, and saved/built-in loadout presets.
![Equipment paper-doll and loadouts view](images/screenshot-equipment.png)

### Awards / Boxes
Awards and Boxes appear only after an explicit, source-backed award-to-inventory transition. The ledger preserves award history after a box is opened without claiming that it remains in inventory.
![Awards and Boxes view](images/screenshot-awards.png)

### Skills
![Skills view](images/screenshot-skills.png)

### Magic
Magic appears only after the first sourced spell grant and presents acquired spells and their acquisition sources in a read-only Library + Inspector layout without inventing unestablished mechanics.
![Magic view](images/screenshot-magic.png)

### Ratings
Broadcast-domain observations are presented in canon-aligned Ratings groups without renaming the underlying data model.
![Ratings view](images/screenshot-ratings.png)

### Party
The Party roster appears only after the sourced Floor 1 formation sequence and shows no inferred teammate state.
![Party view](images/screenshot-party.png)

### Pet
The Pet view appears only after a sourced bond unlock and presents origin, classification, hostility, and bond state without Party roster confusion.
![Pet view](images/screenshot-pet.png)

### Notifications
Only crawler-visible delivered semantics are represented; generic Timeline activity remains separate.
![Notifications view](images/screenshot-notifications.png)

## Crawler views

### Player Stats
![Crawler stats](images/screenshot-crawler-stats.png)

### Health / Conditions
Vitals are separate from beneficial, harmful, injury, and other condition presentation. Injuries are never inferred from effect text.
![Crawler health and conditions](images/screenshot-crawler-health.png)

## Timeline and floor context views

### Floor Rules
![Floor rules view](images/screenshot-floor-rules.png)

### Timeline History
![Timeline history view](images/screenshot-timeline-history.png)

## Persistent shell acceptance states

Authority is the production shell. Feature interiors remain on their existing presentation
contracts until their incremental migrations. These captures use the real compiled timeline;
the early replay state has no invented telemetry or conditional canon destinations.

![Early replay shell](images/screenshot-shell-early-replay.png)

![Pet bond replay boundary](images/screenshot-shell-pet-boundary.png)

### System Tools

The pre-shell baseline was committed with #179. This capture is refreshed with the shell
integration; presentation selection does not reset the session or change its persistence policy.

![System Tools modal](images/screenshot-system-tools.png)

Desktop/mobile interaction and narrow-layout captures live in the Playwright E2E artifacts;
they are not additional fixed-size canonical manifest entries.

## Noncanonical visual scenarios and regeneration workflow

Playwright may use isolated synthetic timelines for component behavior that has no source-backed Floors 1–2 product state yet. Quests currently fall into this category: the browser test verifies that a projected Quest can render and become navigable, but no Quests screenshot is published as canonical until authored source-backed quest state exists in the supported story scope.

### Screenshot Regeneration and Artifact Verification

1. **Local Regeneration**: Run `npm run test:screenshots` to render the canonical set into `.screenshots-staging/` and promote them to `docs/images/`. Commit updated PNGs in your feature PR when UI or timeline sequences change; do not manually edit or retouch generated images.
2. **Read-Only Automated Verification**: The `verify-screenshots` job in `.github/workflows/publish-artifacts.yml` regenerates and validates the canonical PNG set on pull request updates and uploads it as a downloadable workflow artifact without mutating the PR branch. See [WORKFLOW_GOVERNANCE.md](WORKFLOW_GOVERNANCE.md).
