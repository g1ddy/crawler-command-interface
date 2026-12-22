"use client";
import { useMemo, useState } from "react";
import type { CrawlerEvent, Spell } from "../../../app/domain/types";
import { AbilityWorkspace, abilityInspectorStyles } from "../../shared/ui/AbilityInspector.tsx";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
import { deriveMagicPresentation, type MagicOwnerFilter } from "./magic-presentation";

export interface MagicViewProps {
  spells: readonly Spell[];
  events?: readonly CrawlerEvent[];
  selectedSequence?: number;
}

export function MagicView({ spells, events, selectedSequence }: MagicViewProps) {
  const [filter, setFilter] = useState<MagicOwnerFilter>("carl");
  const [selectedSpellKey, setSelectedSpellKey] = useState<string | undefined>(undefined);

  const presentation = useMemo(
    () =>
      deriveMagicPresentation({
        spells,
        filter,
        selectedSpellKey,
        events,
        selectedSequence,
      }),
    [spells, filter, selectedSpellKey, events, selectedSequence],
  );

  const filterOptions = presentation.tabs
    .filter((tab) => tab.visible)
    .map((tab) => ({
      id: tab.id,
      label: tab.label,
      active: presentation.effectiveFilter === tab.id,
      onSelect: () => setFilter(tab.id),
    }));

  const entries = presentation.displayedSpells.map((spell) => ({
    key: spell.key,
    name: spell.name,
    subtitle: `${spell.sourceKindLabel} · ${spell.sourceName}`,
    ownerLabel: spell.ownerLabel,
    ownerTone: spell.ownerTone,
    trailing: spell.levelLabel,
    selected: presentation.selectedSpell?.key === spell.key,
    onSelect: () => setSelectedSpellKey(spell.key),
  }));

  const selectedView = presentation.selectedSpellView;

  return (
    <section className={abilityInspectorStyles.viewContent} aria-label="Acquired spells">
      <FeatureHeader
        eyebrow="ACQUIRED SPELLS"
        title="MAGIC"
        filters={filterOptions}
        filtersLabel="Filter spells by owner"
      />

      <AbilityWorkspace
        libraryTitle="SPELL LIBRARY"
        inspectorTitle="SPELL INSPECTOR"
        entries={entries}
        emptyMessage={presentation.emptyMessage}
        selectedTitle={selectedView?.name}
        selectedBadges={
          selectedView
            ? [
                { label: selectedView.ownerLabel, tone: selectedView.ownerTone },
                { label: selectedView.sourceKindLabel.toUpperCase() },
              ]
            : undefined
        }
        metadataRows={selectedView?.metadataRows}
        provenanceNote={selectedView?.provenanceNote}
      />
    </section>
  );
}
