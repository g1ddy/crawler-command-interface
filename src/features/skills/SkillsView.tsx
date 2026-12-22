"use client";
import { useMemo, useState } from "react";
import type { Skill } from "../../../app/domain/types.ts";
import { AbilityWorkspace, abilityInspectorStyles } from "../../shared/ui/AbilityInspector.tsx";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
import { deriveSkillsPresentation, type SkillOwnerFilter } from "./skills-presentation.ts";

export interface SkillsViewProps {
  skills: Skill[];
}

export function SkillsView({ skills: rawSkills }: SkillsViewProps) {
  const [ownerFilter, setOwnerFilter] = useState<SkillOwnerFilter>("carl");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL SKILLS");
  const [selectedSkillId, setSelectedSkillId] = useState<string | undefined>(undefined);

  const presentation = useMemo(
    () => deriveSkillsPresentation(rawSkills, categoryFilter, selectedSkillId, ownerFilter),
    [rawSkills, categoryFilter, selectedSkillId, ownerFilter],
  );

  const ownerFilterOptions = presentation.ownerTabs
    .filter((tab) => tab.visible)
    .map((tab) => ({
      id: tab.id,
      label: tab.label,
      active: presentation.effectiveOwnerFilter === tab.id,
      onSelect: () => setOwnerFilter(tab.id),
    }));

  const entries = presentation.displayedSkills.map((skill) => ({
    key: skill.skillId,
    name: skill.name,
    subtitle: skill.subtitle,
    ownerLabel: skill.ownerLabel,
    ownerTone: skill.ownerTone,
    trailing: skill.trailing,
    selected: presentation.selectedSkill?.skillId === skill.skillId,
    onSelect: () => setSelectedSkillId(skill.skillId),
  }));

  const selectedView = presentation.selectedSkillView;
  const selectedBadges = selectedView
    ? [
        { label: selectedView.ownerLabel, tone: selectedView.ownerTone },
        ...(selectedView.rank ? [{ label: selectedView.rank }] : []),
        ...(selectedView.categoryLabel ? [{ label: selectedView.categoryLabel }] : []),
      ]
    : undefined;

  const categoryHeaderSlot = presentation.hasCategorizedSkills ? (
    <div
      className={abilityInspectorStyles.secondaryFilters}
      role="group"
      aria-label="Filter skills by category"
    >
      {presentation.categoryFilters.map((cat) => (
        <button
          key={cat.id}
          type="button"
          aria-pressed={categoryFilter === cat.id}
          className={`${abilityInspectorStyles.secondaryFilterButton} ${
            categoryFilter === cat.id ? abilityInspectorStyles.secondaryFilterActive : ""
          }`}
          onClick={() => setCategoryFilter(cat.id)}
        >
          {cat.label} ({cat.count})
        </button>
      ))}
    </div>
  ) : undefined;

  return (
    <section className={abilityInspectorStyles.viewContent} aria-label="Acquired skills">
      <FeatureHeader
        eyebrow="ABILITY MANAGEMENT"
        title="SKILLS"
        filters={ownerFilterOptions}
        filtersLabel="Filter skills by owner"
      />

      <AbilityWorkspace
        libraryTitle="SKILL LIBRARY"
        inspectorTitle="SKILL INSPECTOR"
        entries={entries}
        emptyMessage={presentation.emptyMessage}
        libraryHeaderSlot={categoryHeaderSlot}
        selectedTitle={selectedView?.name}
        selectedBadges={selectedBadges}
        metadataRows={selectedView?.metadataRows}
      />
    </section>
  );
}
