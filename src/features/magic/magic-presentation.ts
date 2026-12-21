import type { Spell, SpellAcquisitionSource } from "../../../app/domain/types";
import type { PresentationTone } from "../../presentation/semantic/public.ts";

export type MagicOwnerFilter = "ALL" | "carl" | "donut";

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
  };
}

export function deriveMagicPresentation({
  spells,
  filter = "ALL",
}: {
  spells: readonly Spell[];
  filter?: MagicOwnerFilter;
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

  const tabs: MagicFilterTab[] = [
    { id: "ALL", label: `ALL (${entries.length})`, count: entries.length, visible: true },
    { id: "carl", label: `CARL (${carlSpells.length})`, count: carlSpells.length, visible: carlSpells.length > 0 },
    { id: "donut", label: `DONUT (${donutSpells.length})`, count: donutSpells.length, visible: donutSpells.length > 0 },
  ];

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
    emptyMessage,
  };
}
