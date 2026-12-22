import type { Skill } from "../../../app/domain/types.ts";
import type { PresentationTone } from "../../presentation/semantic/public.ts";

export type SkillOwnerFilter = "carl" | "donut" | "ALL";

export interface HotlistSlotPresentation {
  slotIndex: number; // 0..9
  slotNumber: number; // 1..10
  skill?: Skill;
  isAssigned: boolean;
  isAssignedToSelectedSkill: boolean;
}

export interface CategoryFilterPresentation {
  id: string;
  label: string;
  count: number;
}

export interface SkillOwnerTab {
  id: SkillOwnerFilter;
  label: string;
  count: number;
  visible: boolean;
}

export interface SkillMetadataRow {
  label: string;
  value: string;
  mono?: boolean;
  unstated?: boolean;
}

export interface DerivedSkillEntry {
  skillId: string;
  name: string;
  owner: "carl" | "donut";
  ownerLabel: string;
  ownerTone: PresentationTone;
  subtitle?: string;
  trailing?: string;
}

export interface SelectedSkillView {
  skillId: string;
  name: string;
  titleUpper: string;
  ownerLabel: string;
  ownerTone: PresentationTone;
  rank?: string;
  categoryLabel?: string;
  description: string;
  cooldown: string;
  modifier?: string;
  progressionLabel?: string;
  cost?: string;
  metadataRows: SkillMetadataRow[];
}

export interface SkillsPresentation {
  skills: Skill[];
  displayedSkills: DerivedSkillEntry[];
  filteredSkills: Skill[];
  carlCount: number;
  donutCount: number;
  totalCount: number;
  effectiveOwnerFilter: SkillOwnerFilter;
  ownerTabs: SkillOwnerTab[];
  hasCategorizedSkills: boolean;
  categoryFilters: CategoryFilterPresentation[];
  selectedSkill?: Skill;
  selectedSkillView?: SelectedSkillView;
  emptyMessage: string;
}

export const SKILLS_CATEGORY_FILTERS = ["ALL SKILLS", "ACTIVE", "PASSIVE", "COMBAT", "UTILITY"] as const;

export function filterSkills(skills: Skill[], filter: string): Skill[] {
  return skills.filter((s) => {
    if (filter === "ALL SKILLS") return true;
    if (!s.category) return false;
    if (filter === "ACTIVE") return s.category !== "passive";
    if (filter === "PASSIVE") return s.category === "passive";
    return s.category.toUpperCase() === filter;
  });
}

export function countCategorySkills(skills: Skill[], filter: string): number {
  if (filter === "ALL SKILLS") return skills.length;
  if (filter === "ACTIVE") return skills.filter((s) => s.category && s.category !== "passive").length;
  if (filter === "PASSIVE") return skills.filter((s) => s.category === "passive").length;
  return skills.filter((s) => s.category && s.category.toUpperCase() === filter).length;
}

export function canAssignSkillToHotlist(skill: Skill | undefined): boolean {
  return skill !== undefined && skill.owner !== "donut";
}

export function deriveHotlistPresentation(
  hotlist: string[],
  skills: Skill[],
  selectedSkillId?: string,
): HotlistSlotPresentation[] {
  const skillsById = new Map(skills.map((skill) => [skill.skillId, skill]));
  return Array.from({ length: 10 }, (_, index) => {
    const skillId = hotlist[index];
    const skill = skillId ? skillsById.get(skillId) : undefined;
    return {
      slotIndex: index,
      slotNumber: index + 1,
      skill,
      isAssigned: Boolean(skill),
      isAssignedToSelectedSkill: Boolean(selectedSkillId && skill?.skillId === selectedSkillId),
    };
  });
}

function normalizedOwner(skill: Skill): "carl" | "donut" {
  return skill.owner === "donut" ? "donut" : "carl";
}

function toDerivedSkillEntry(skill: Skill): DerivedSkillEntry {
  const owner = normalizedOwner(skill);
  const trailing =
    typeof skill.levelsGained === "number"
      ? `+${skill.levelsGained} LVL`
      : skill.rank || skill.cooldown;

  return {
    skillId: skill.skillId,
    name: skill.name,
    owner,
    ownerLabel: owner.toUpperCase(),
    ownerTone: owner === "donut" ? "info" : "neutral",
    subtitle: skill.description || skill.modifier,
    trailing,
  };
}

function toSelectedSkillView(skill: Skill): SelectedSkillView {
  const owner = normalizedOwner(skill);
  const ownerLabel = owner.toUpperCase();
  const ownerTone: PresentationTone = owner === "donut" ? "info" : "neutral";
  const progressionLabel =
    typeof skill.levelsGained === "number" ? `+${skill.levelsGained} levels` : undefined;
  const categoryLabel = skill.category ? `${skill.category.toUpperCase()} ABILITY` : undefined;

  const metadataRows: SkillMetadataRow[] = [
    { label: "OWNER", value: ownerLabel, mono: true },
    {
      label: "RANK / LEVEL",
      value: skill.rank ?? progressionLabel ?? "Unstated",
      mono: true,
      unstated: !skill.rank && !progressionLabel,
    },
    ...(skill.rank && progressionLabel
      ? [{ label: "PROGRESSION", value: progressionLabel, mono: true }]
      : []),
    ...(categoryLabel ? [{ label: "CATEGORY", value: categoryLabel, mono: true }] : []),
    ...(skill.modifier ? [{ label: "MODIFIER", value: skill.modifier }] : []),
    ...(skill.cost ? [{ label: "RESOURCE COST", value: skill.cost, mono: true }] : []),
    {
      label: "COOLDOWN",
      value: skill.cooldown ?? "Unstated",
      mono: true,
      unstated: !skill.cooldown,
    },
    {
      label: "EFFECT",
      value: skill.description ?? "Unstated",
      unstated: !skill.description,
    },
  ];

  return {
    skillId: skill.skillId,
    name: skill.name,
    titleUpper: skill.name.toUpperCase(),
    ownerLabel,
    ownerTone,
    rank: skill.rank,
    categoryLabel,
    description: skill.description ?? "Unstated",
    cooldown: skill.cooldown ?? "Unstated",
    modifier: skill.modifier,
    progressionLabel,
    cost: skill.cost,
    metadataRows,
  };
}

export function deriveSkillsPresentation(
  skills: Skill[],
  activeCategoryFilter = "ALL SKILLS",
  selectedSkillId?: string,
  ownerFilter: SkillOwnerFilter = "carl",
): SkillsPresentation {
  const carlSkills = skills.filter((s) => normalizedOwner(s) === "carl");
  const donutSkills = skills.filter((s) => normalizedOwner(s) === "donut");

  const effectiveOwnerFilter: SkillOwnerFilter =
    (ownerFilter === "carl" && carlSkills.length === 0) ||
    (ownerFilter === "donut" && donutSkills.length === 0)
      ? "ALL"
      : ownerFilter;

  const ownerScopedSkills =
    effectiveOwnerFilter === "carl"
      ? carlSkills
      : effectiveOwnerFilter === "donut"
        ? donutSkills
        : skills;

  const hasCategorizedSkills = ownerScopedSkills.some((s) => Boolean(s.category));
  const effectiveCategoryFilter = hasCategorizedSkills ? activeCategoryFilter : "ALL SKILLS";
  const filteredSkills = filterSkills(ownerScopedSkills, effectiveCategoryFilter);

  const categoryFilters = SKILLS_CATEGORY_FILTERS.map((cat) => ({
    id: cat,
    label: cat,
    count: countCategorySkills(ownerScopedSkills, cat),
  }));

  // Tab order: CARL | DONUT | ALL (Carl-first HUD default, party-wide access via DONUT & ALL)
  const ownerTabs: SkillOwnerTab[] = [
    { id: "carl", label: `CARL (${carlSkills.length})`, count: carlSkills.length, visible: carlSkills.length > 0 },
    { id: "donut", label: `DONUT (${donutSkills.length})`, count: donutSkills.length, visible: donutSkills.length > 0 },
    { id: "ALL", label: `ALL (${skills.length})`, count: skills.length, visible: skills.length > 0 },
  ];

  const selectedSkill =
    (selectedSkillId ? filteredSkills.find((s) => s.skillId === selectedSkillId) : undefined) ||
    filteredSkills[0];

  const emptyMessage =
    skills.length === 0
      ? "No skills recorded at this timeline sequence."
      : effectiveCategoryFilter !== "ALL SKILLS" && ownerScopedSkills.length > 0
        ? `No skills match the ${effectiveCategoryFilter} filter at this timeline sequence.`
        : effectiveOwnerFilter === "carl"
          ? "No skills recorded for Carl at this timeline sequence."
          : effectiveOwnerFilter === "donut"
            ? "No skills recorded for Donut at this timeline sequence."
            : "No skills recorded at this timeline sequence.";

  return {
    skills,
    displayedSkills: filteredSkills.map(toDerivedSkillEntry),
    filteredSkills,
    carlCount: carlSkills.length,
    donutCount: donutSkills.length,
    totalCount: skills.length,
    effectiveOwnerFilter,
    ownerTabs,
    hasCategorizedSkills,
    categoryFilters,
    selectedSkill,
    selectedSkillView: selectedSkill ? toSelectedSkillView(selectedSkill) : undefined,
    emptyMessage,
  };
}
