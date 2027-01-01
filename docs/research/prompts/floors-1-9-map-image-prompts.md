# Floor Maps Image-Generator Prompt Builder (Dungeon Crawler Carl — Floors 1–9 / Books 1–7)

## Purpose

Research canon geographic, architectural, and cartographic references for **Floors 1 through 9** of *Dungeon Crawler Carl* (Books 1–7), and generate a **cohesive, ready-to-use image-generator prompt for each floor's map** suitable for rendering in a diegetic **Crawler Command Interface (CCI)** tactical HUD.

Scope:
- **Floor 1** (*Book 1 — Tutorial / Subterranean Dungeon*)
- **Floor 2** (*Book 1 — The Second Floor*)
- **Floor 3** (*Book 2 — The Over City*)
- **Floor 4** (*Book 3 — The Iron Tangle*)
- **Floor 5** (*Book 4 — The Bubbles*)
- **Floor 6** (*Book 5 — The Hunting Grounds*)
- **Floor 7** (*Book 5 Epilogue — The Great Race*)
- **Floor 8** (*Book 6 — The Eye of the Bedlam Bride / Recreated Earth*)
- **Floor 9** (*Book 7 — Faction Wars / Larracos*)

**Strict Upper Cap:** Stop at **Floor 9 (Book 7)**. Do not include Floor 10+ (Book 8+) spoilers.

---

## Step 1: Find & Cite Canon Map References (Floors 1–9)

Before writing any image prompt, research reputable online *Dungeon Crawler Carl* sources to gather accurate spatial, structural, and visual details for each floor:

### Sources to Consult
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/` (`First_Floor` through `Ninth_Floor`, `The_Iron_Tangle`, `The_Bubbles`, `The_Hunting_Grounds`, `Larracos`, `Faction_Wars`, `Book_1` through `Book_7` summaries)
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/`
- **DCC Database / Unofficial DCC Index:** `https://www.dccdatabase.com/wiki/`, `https://www.dccfansite.com/book/`
- **Community / Fan Cartography References (`r/DungeonCrawlerCarl`, fan maps, wiki galleries):** Search for notable fan-drawn maps or diagrams (especially for *The Iron Tangle* subway topology, *Bubble #543* four quadrants, *The Hunting Grounds* biomes/CrawlCon, and *Larracos / Faction Wars* siege layout) and record their exact URLs as reference context.

For **each floor (1–9)**, document:
1. **Macro Topology & Geometry** (e.g., subterranean grid/corridor maze, vast domed metropolis, multi-level color-coded subway rail network over an abyss, spherical/geodesic biome domes split into four quadrants, open wilderness hunting reserve, stacked race pods / collapsing track, recreated Earth coastlines/cities, walled desert basin & fortress city).
2. **Key Canon Landmarks & Zones** (only canon-sourced locations — e.g., Safe Rooms, Tutorial Guild, Desperado Club, Station 83 / Red Line / Station 36, Bubble #543's four quadrant castles & Necropolis of Anser, CrawlCon arena & Masquerade castle, Pole Position chamber, Cuba/Havana & Earth zones, Larracos central city & nine faction camps).
3. **Environmental Palette, Atmosphere & Lighting** (stone/torchlit corridors, neon-lit fantasy urban sprawl, industrial iron/rust/colored rail lines, distinct quad-biome colors, forest/savanna/blood-red dusk, shattering glass/void track, satellite-style Earth terrain with glowing card zones, arid siege-trench warzone).
4. **Exact Source URLs** supporting the floor's layout and any existing map references found.

---

## Step 2: Shared Visual Style Guide (Apply to All 9 Maps)

To ensure all 9 generated images look like a unified set of tactical HUD floor maps for the Crawler Command Interface, anchor **every** prompt to a consistent visual grammar:
- **Perspective:** Clean **top-down orthographic** or **steep 3/4 isometric tactical cartography** (pick one consistent angle per floor's geometry — e.g., top-down schematic for Floors 1, 2, 4, 8, 9; slight isometric cutaway/relief for 3D-vertical floors like Floor 3 Over City, Floor 5 Bubbles, Floor 6 Hunting Grounds, Floor 7 Great Race).
- **Aesthetic:** Sci-fi / grim-tactical **diegetic dungeon HUD cartography** — deep obsidian/charcoal background (`#0b0e14`), crisp luminous vector contour lines, subtle coordinate grid, muted slate terrain fills, and high-contrast glowing accent pathways/markers tailored to each floor's theme.
- **No Garbled Text Rule (CRITICAL):** Explicitly instruct the image generator to produce **zero readable text, no letters, no numbers, no logos, no watermarks, and no UI chrome/borders** — use purely geometric symbols, glowing nodes, color-coded routes, and architectural silhouettes so labels can be overlaid cleanly in code later.
- **Aspect Ratio:** `16:9` widescreen tactical map canvas (with focal topology centered and generous dark margin around edges for clean UI framing).

---

## Step 3: Output Format

Produce a single structured Markdown document containing:

1. **Master Style System**
   - Shared style prefix, color/lighting tokens, and universal negative prompt (`no text, no letters, no numbers, no watermark, no frame...`) that keeps all 9 maps visually cohesive.
2. **Sources & Map Reference Index**
   - Complete table of all canon wiki pages and fan-map reference URLs consulted across Floors 1–9.
3. **Floor-by-Floor Sections (`Floor 1` through `Floor 9`)**, each formatted with:
   - **Canon Map References:** Bullet list of verified spatial facts + exact source URLs.
   - **Visual & Spatial Blueprint:** Perspective, focal landmarks, zone color coding, and lighting/atmosphere.
   - **Image Generator Prompt (Copy-Paste Ready):** A single, self-contained, richly detailed prompt paragraph (100–180 words) ready to paste directly into Imagen / Midjourney / Flux / Gemini image generation, followed by a concise **Avoid / Negative Prompt** line and recommended **Aspect Ratio** (`16:9`).

## Safeguards
- **Stay faithful to canon:** Do not invent landmarks or biomes that contradict Books 1–7. If a floor's full macro layout is only partially described in canon (e.g., Floor 1, Floor 2, Floor 7), lean into canon-faithful architectural motifs (corridor grid, safe-room nodes, stairwell hubs, stacked pods) rather than fabricating named regions.
- **Keep prompts visually concrete:** Describe shapes, lines, elevation, lighting, textures, and color contrasts — not abstract plot summaries.
- **Zero text in generated art:** Every single floor prompt must enforce text-free cartography.
