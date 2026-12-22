import type { CrawlerEvent, Spell, SpellAcquisitionSource } from "../../../app/domain/types";
import type { PresentationTone } from "../../presentation/semantic/public.ts";

export type MagicOwnerFilter = "carl" | "donut" | "ALL";

export interface DerivedSpellEntry {
  key: string;
  spellId: string;
  name: string;
  owner: Spell["owner"];
  ownerLabel: string;
  ownerTone: PresentationTone;
  sourceKind: SpellAcquisitionSource["kind"];
  sourceKindLabel: string;
  sourceName: string;
  levelLabel?: string;
  level?: number;
  manaCost?: string;
  castDelay?: string;
  cooldown?: string;
  duration?: string;
  target?: string;
  description?: string;
}

export interface SpellMetadataRow {
  label: string;
  value: string;
  mono?: boolean;
  unstated?: boolean;
}

export interface SelectedSpellView {
  key: string;
  name: string;
  ownerLabel: string;
  ownerTone: PresentationTone;
  sourceKindLabel: string;
  metadataRows: SpellMetadataRow[];
  provenanceNote?: string;
}

export interface MagicFilterTab {
  id: MagicOwnerFilter;
  label: string;
  count: number;
  visible: boolean;
}

export interface DerivedMagicPresentation {
  spells: DerivedSpellEntry[];
  displayedSpells: DerivedSpellEntry[];
  carlCount: number;
  donutCount: number;
  totalCount: number;
  effectiveFilter: MagicOwnerFilter;
  tabs: MagicFilterTab[];
  selectedSpell?: DerivedSpellEntry;
  selectedSpellView?: SelectedSpellView;
  emptyMessage: string;
}

const OWNER_LABELS: Record<Spell["owner"], string> = {
  carl: "CARL",
  donut: "DONUT",
};

const OWNER_TONES: Record<Spell["owner"], PresentationTone> = {
  carl: "neutral",
  donut: "info",
};

const SOURCE_KIND_LABELS: Record<SpellAcquisitionSource["kind"], string> = {
  "crawler-menu": "Crawler Menu",
  "loot-box": "Loot Box",
  equipment: "Equipment",
  "dungeon-book": "Dungeon Book",
};

function toDerivedSpellEntry(spell: Spell): DerivedSpellEntry {
  return {
    key: `${spell.spellId}:${spell.owner}`,
    spellId: spell.spellId,
    name: spell.name,
    owner: spell.owner,
    ownerLabel: OWNER_LABELS[spell.owner] ?? spell.owner.toUpperCase(),
    ownerTone: OWNER_TONES[spell.owner] ?? "neutral",
    sourceKind: spell.acquisitionSource.kind,
    sourceKindLabel: SOURCE_KIND_LABELS[spell.acquisitionSource.kind] ?? spell.acquisitionSource.kind,
    sourceName: spell.acquisitionSource.name,
    level: spell.level,
    levelLabel: typeof spell.level === "number" ? `LVL ${spell.level}` : undefined,
    manaCost: spell.manaCost,
    castDelay: spell.castDelay,
    cooldown: spell.cooldown,
    duration: spell.duration,
    target: spell.target,
    description: spell.description,
  };
}

function findSpellProvenance(
  spell: DerivedSpellEntry,
  events?: readonly CrawlerEvent[],
  selectedSequence?: number,
): string | undefined {
  if (!events || events.length === 0) return undefined;
  const match = events.find((event) => {
    if (event.type !== "SpellGranted") return false;
    if (typeof selectedSequence === "number" && event.sequence > selectedSequence) return false;
    const grantedSpell = event.spell as Partial<Spell> | undefined;
    return grantedSpell?.spellId === spell.spellId && grantedSpell?.owner === spell.owner;
  });
  if (!match) return undefined;

  const parts: string[] = [];
  if (typeof match.position?.floor === "number") parts.push(`Floor ${match.position.floor}`);
  if (typeof match.position?.book === "number") parts.push(`Book ${match.position.book}`);
  if (typeof match.position?.chapter === "number") parts.push(`Ch. ${match.position.chapter}`);
  const location = parts.length > 0 ? ` (${parts.join(", ")})` : "";
  return `${match.summary}${location}`;
}

function toSelectedSpellView(
  spell: DerivedSpellEntry,
  events?: readonly CrawlerEvent[],
  selectedSequence?: number,
): SelectedSpellView {
  const metadataRows: SpellMetadataRow[] = [
    { label: "OWNER", value: spell.ownerLabel, mono: true },
    { label: "SOURCE", value: `${spell.sourceKindLabel} · ${spell.sourceName}` },
    {
      label: "LEVEL",
      value: typeof spell.level === "number" ? `Level ${spell.level}` : "Unstated",
      mono: true,
      unstated: typeof spell.level !== "number",
    },
    {
      label: "MANA COST",
      value: spell.manaCost ?? "Unstated",
      mono: true,
      unstated: !spell.manaCost,
    },
    {
      label: "CAST DELAY",
      value: spell.castDelay ?? "Unstated",
      mono: true,
      unstated: !spell.castDelay,
    },
    {
      label: "COOLDOWN",
      value: spell.cooldown ?? "Unstated",
      mono: true,
      unstated: !spell.cooldown,
    },
    {
      label: "DURATION",
      value: spell.duration ?? "Unstated",
      mono: true,
      unstated: !spell.duration,
    },
    {
      label: "TARGET",
      value: spell.target ?? "Unstated",
      unstated: !spell.target,
    },
    {
      label: "EFFECT",
      value: spell.description ?? "Unstated",
      unstated: !spell.description,
    },
  ];

  return {
    key: spell.key,
    name: spell.name,
    ownerLabel: spell.ownerLabel,
    ownerTone: spell.ownerTone,
    sourceKindLabel: spell.sourceKindLabel,
    metadataRows,
    provenanceNote: findSpellProvenance(spell, events, selectedSequence),
  };
}

export function deriveMagicPresentation({
  spells,
  filter = "carl",
  selectedSpellKey,
  events,
  selectedSequence,
}: {
  spells: readonly Spell[];
  filter?: MagicOwnerFilter;
  selectedSpellKey?: string;
  events?: readonly CrawlerEvent[];
  selectedSequence?: number;
}): DerivedMagicPresentation {
  const entries = spells.map(toDerivedSpellEntry);
  const carlSpells = entries.filter((entry) => entry.owner === "carl");
  const donutSpells = entries.filter((entry) => entry.owner === "donut");

  const effectiveFilter: MagicOwnerFilter =
    (filter === "carl" && carlSpells.length === 0) ||
    (filter === "donut" && donutSpells.length === 0)
      ? "ALL"
      : filter;

  const displayedSpells =
    effectiveFilter === "carl"
      ? carlSpells
      : effectiveFilter === "donut"
        ? donutSpells
        : entries;

  // Tab order: CARL | DONUT | ALL (Carl-first HUD default, party-wide access via DONUT & ALL)
  const tabs: MagicFilterTab[] = [
    { id: "carl", label: `CARL (${carlSpells.length})`, count: carlSpells.length, visible: carlSpells.length > 0 },
    { id: "donut", label: `DONUT (${donutSpells.length})`, count: donutSpells.length, visible: donutSpells.length > 0 },
    { id: "ALL", label: `ALL (${entries.length})`, count: entries.length, visible: entries.length > 0 },
  ];

  const selectedSpell =
    (selectedSpellKey ? displayedSpells.find((entry) => entry.key === selectedSpellKey) : undefined) ??
    displayedSpells[0];

  const emptyMessage =
    entries.length === 0
      ? "No acquired spells recorded at this timeline sequence."
      : effectiveFilter === "carl"
        ? "No spells recorded for Carl at this timeline sequence."
        : "No spells recorded for Donut at this timeline sequence.";

  return {
    spells: entries,
    displayedSpells,
    carlCount: carlSpells.length,
    donutCount: donutSpells.length,
    totalCount: entries.length,
    effectiveFilter,
    tabs,
    selectedSpell,
    selectedSpellView: selectedSpell
      ? toSelectedSpellView(selectedSpell, events, selectedSequence)
      : undefined,
    emptyMessage,
  };
}
