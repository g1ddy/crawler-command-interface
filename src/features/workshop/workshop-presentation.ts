import type { CrawlerEvent, InventoryItem, Skill } from "../../../app/domain/types.ts";

export type WorkshopRecipeFilter = "all" | "sappers-table" | "other-tables" | "field-crafted";

export interface WorkshopStationSummary {
  id: string;
  name: string;
  levelLabel: string;
  statusNote: string;
  capabilities?: string[];
  sequence: number;
  floorLabel: string;
}

export interface WorkshopSkillSummary {
  skillId: string;
  name: string;
  roleTag: "TRAP" | "DEMOLITIONS";
  rankLabel: string;
  description: string;
}

export interface WorkshopToolSummary {
  instanceId: string;
  name: string;
  description: string;
  acquiredAtSequence: number;
}

export interface WorkshopRecipeEntry {
  eventId: string;
  sequence: number;
  itemName: string;
  quantityLabel: string;
  floorLabel: string;
  workstation: string;
  category: Exclude<WorkshopRecipeFilter, "all">;
  recipeSource?: string;
  inputs?: string[];
  summary: string;
}

export interface WorkshopPresentation {
  eyebrow: string;
  title: string;
  stations: WorkshopStationSummary[];
  skills: WorkshopSkillSummary[];
  tools: WorkshopToolSummary[];
  recipes: WorkshopRecipeEntry[];
  counts: Record<WorkshopRecipeFilter, number>;
}

function formatFloorPosition(position?: { floor?: number; book?: number; chapter?: number }): string {
  if (!position) return "FLOOR UNSTATED";
  const parts: string[] = [];
  if (typeof position.floor === "number") parts.push(`F${position.floor}`);
  if (typeof position.book === "number") parts.push(`B${position.book}`);
  if (typeof position.chapter === "number") parts.push(`Ch.${position.chapter}`);
  return parts.length > 0 ? parts.join(" · ") : "FLOOR UNSTATED";
}

function classifyWorkstation(workstation: string): Exclude<WorkshopRecipeFilter, "all"> {
  if (/^field-crafted$/i.test(workstation.trim())) return "field-crafted";
  if (/sapper/i.test(workstation)) return "sappers-table";
  return "other-tables";
}

function formatQuantity(quantity: unknown): string {
  if (typeof quantity === "number") return `×${quantity}`;
  if (quantity && typeof quantity === "object") {
    const q = quantity as { known?: boolean; value?: number };
    if (q.known && typeof q.value === "number") return `×${q.value}`;
  }
  return "×1";
}

const WORKBENCH_TOOL_PATTERN = /goo-inator|gorgon marital aid|sapper'?s table|workbench|fabricator/i;
const TRAP_SKILL_PATTERN = /trap engineer|find trap|backfire/i;
const DEMOLITIONS_SKILL_PATTERN = /explosives handling|dangerous explosives handling/i;

const SKILL_FALLBACK_DESCRIPTIONS: Record<string, string> = {
  "Trap Engineer":
    "Trap assembly and programming routed through the Demolitions Workshop (Proximity Triggers, Fear-imbued Alarm Modules, and Summoning Traps).",
  "Find Trap":
    "Improves trap detection in the dungeon; folds into Carl's Demolitions Workshop trap toolkit.",
  Backfire:
    "Allows picking up, disassembling, and reusing untriggered traps and trap components.",
  "Explosives Handling":
    "Core demolition skill gating the Demolitions Workshop tab and boosting explosive assembly.",
  "Dangerous Explosives Handling":
    "High-yield ordnance handling boosted by Carl's Floor 6 Bomb Upgrade Patch.",
};

function formatSkillRank(skill: Skill): string {
  if (skill.rank && skill.rank.trim().length > 0) return skill.rank.trim().toUpperCase();
  if (typeof skill.levelsGained === "number" && skill.levelsGained > 0) return `+${skill.levelsGained} LVL`;
  if (skill.modifier && skill.modifier.trim().length > 0) return skill.modifier.trim().toUpperCase();
  return "ACTIVE";
}

export function deriveWorkshopPresentation({
  events,
  inventory,
  skills = [],
  sequence,
}: {
  events: CrawlerEvent[];
  inventory: InventoryItem[];
  skills?: Skill[];
  sequence: number;
}): WorkshopPresentation {
  const scopedEvents = events
    .filter((event) => event.sequence <= sequence)
    .sort((a, b) => a.sequence - b.sequence);

  const byId = new Map(scopedEvents.map((e) => [e.id, e]));
  const stations: WorkshopStationSummary[] = [];

  const placedEvt = byId.get("evt-f4-sappers-table-placed");
  const lvl3Evt = byId.get("evt-f4-crafting-sappers-table-lvl3");
  const lvl4Evt = byId.get("evt-f5-crafting-sappers-table-lvl4");
  const lvl5Evt = byId.get("evt-f6-crafting-sappers-table-lvl5");

  if (placedEvt || lvl3Evt || lvl4Evt || lvl5Evt) {
    const latest = lvl5Evt ?? lvl4Evt ?? lvl3Evt ?? placedEvt!;
    const levelLabel = lvl5Evt
      ? "LVL 5 · ADVANCED BOMBER'S STUDIO"
      : lvl4Evt
        ? "LVL 4"
        : lvl3Evt
          ? "LVL 3 · INFUSION UNLOCKED"
          : "LVL 1 · PLACED";
    const capabilities: string[] = ["Bomb & trap assembly", "Proximity Triggers"];
    if (lvl3Evt || lvl4Evt || lvl5Evt) capabilities.push("Potion-to-bomb Infusion");
    if (lvl4Evt || lvl5Evt) capabilities.push("Surefire guided & trap options");
    if (lvl5Evt) capabilities.push("Summoning Traps");
    stations.push({
      id: "station-sappers-table",
      name: "Sapper's Table",
      levelLabel,
      statusNote: latest.summary,
      capabilities,
      sequence: latest.sequence,
      floorLabel: formatFloorPosition(latest.position),
    });
  }

  if (placedEvt) {
    stations.push({
      id: "station-engineers-table",
      name: "Engineer's Table",
      levelLabel: "PLACED · STUDIO",
      statusNote: "Placed in the Royal Palace Enhanced Crafting Studio alongside the Sapper's Table.",
      sequence: placedEvt.sequence,
      floorLabel: formatFloorPosition(placedEvt.position),
    });
  }

  const batteryEvt = byId.get("evt-f4-dwarven-batteries-crafted");
  if (batteryEvt) {
    stations.push({
      id: "station-dwarven-battery-fabricator",
      name: "Dwarven Battery Fabricator",
      levelLabel: "OPERATIONAL",
      statusNote: "Used to charge blank Dwarven Battery blocks with full mana potions.",
      sequence: batteryEvt.sequence,
      floorLabel: formatFloorPosition(batteryEvt.position),
    });
  }

  const charmEvt = byId.get("evt-f6-charm-animal-potion-acquired");
  if (charmEvt) {
    stations.push({
      id: "station-alchemy-table",
      name: "Alchemy Table",
      levelLabel: "LVL 5 · ROYAL PALACE",
      statusNote: "Operated by Mordecai for Benefactor Box potion recipes (including Charm Animal Potion).",
      sequence: charmEvt.sequence,
      floorLabel: formatFloorPosition(charmEvt.position),
    });
  }

  const workshopSkills: WorkshopSkillSummary[] = skills
    .filter(
      (skill) =>
        (skill.owner === undefined || skill.owner === "carl") &&
        (TRAP_SKILL_PATTERN.test(skill.name) || DEMOLITIONS_SKILL_PATTERN.test(skill.name)),
    )
    .map((skill) => ({
      skillId: skill.skillId,
      name: skill.name,
      roleTag: TRAP_SKILL_PATTERN.test(skill.name) ? "TRAP" : "DEMOLITIONS",
      rankLabel: formatSkillRank(skill),
      description:
        skill.description?.trim() ||
        SKILL_FALLBACK_DESCRIPTIONS[skill.name] ||
        "Demolitions Workshop skill.",
    }));

  const tools: WorkshopToolSummary[] = inventory
    .filter((item) => WORKBENCH_TOOL_PATTERN.test(item.name))
    .map((item) => ({
      instanceId: item.instanceId,
      name: item.name,
      description: item.description || "Workbench tool held in inventory.",
      acquiredAtSequence: item.acquiredAtSequence,
    }));

  const recipes: WorkshopRecipeEntry[] = scopedEvents
    .filter((event) => event.type === "ItemCrafted")
    .map((event) => {
      const payload = event as CrawlerEvent & {
        item?: { name?: string; quantity?: unknown };
        crafting?: { workstation?: string; inputs?: string[]; recipeSource?: string };
      };
      const workstation = payload.crafting?.workstation?.trim() || "Field-crafted";
      return {
        eventId: event.id || `seq-${event.sequence}`,
        sequence: event.sequence,
        itemName: payload.item?.name || "Crafted Item",
        quantityLabel: formatQuantity(payload.item?.quantity),
        floorLabel: formatFloorPosition(event.position),
        workstation,
        category: classifyWorkstation(workstation),
        recipeSource: payload.crafting?.recipeSource,
        inputs: payload.crafting?.inputs,
        summary: event.summary,
      };
    })
    .reverse();

  const counts: Record<WorkshopRecipeFilter, number> = {
    all: recipes.length,
    "sappers-table": recipes.filter((r) => r.category === "sappers-table").length,
    "other-tables": recipes.filter((r) => r.category === "other-tables").length,
    "field-crafted": recipes.filter((r) => r.category === "field-crafted").length,
  };

  return {
    eyebrow: "DEMOLITIONS WORKSHOP",
    title: "Crafting Studio & Ordnance",
    stations,
    skills: workshopSkills,
    tools,
    recipes,
    counts,
  };
}

export function filterWorkshopRecipes(
  recipes: readonly WorkshopRecipeEntry[],
  filter: WorkshopRecipeFilter,
): WorkshopRecipeEntry[] {
  if (filter === "all") return [...recipes];
  return recipes.filter((recipe) => recipe.category === filter);
}
