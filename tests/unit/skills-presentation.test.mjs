import assert from "node:assert/strict";
import { test } from "node:test";
import {
  deriveSkillsPresentation,
  deriveHotlistPresentation,
  filterSkills,
  countCategorySkills,
  canAssignSkillToHotlist,
} from "../../src/features/skills/skills-presentation.ts";

const mockSkills = [
  {
    skillId: "sk-1",
    name: "Power Slash",
    icon: "⚔️",
    rank: "RANK 1",
    description: "Deals heavy physical damage.",
    cooldown: "5s",
    category: "combat",
    cost: "10 Mana",
  },
  {
    skillId: "sk-2",
    name: "Sprint",
    icon: "🏃",
    rank: "RANK 2",
    description: "Increases movement speed.",
    cooldown: "15s",
    category: "utility",
  },
  {
    skillId: "sk-3",
    name: "Tough Skin",
    icon: "🛡️",
    rank: "RANK 1",
    description: "Passively increases armor.",
    cooldown: "PASSIVE",
    category: "passive",
  },
];

test("filterSkills filters skills by category correctly including unknown category", () => {
  const skillsWithUnknownCategory = [
    ...mockSkills,
    {
      skillId: "sk-4",
      name: "Scutelliphily",
      owner: "donut",
    },
  ];

  assert.equal(filterSkills(skillsWithUnknownCategory, "ALL SKILLS").length, 4);
  assert.equal(filterSkills(skillsWithUnknownCategory, "ACTIVE").length, 2);
  assert.equal(filterSkills(skillsWithUnknownCategory, "PASSIVE").length, 1);
  assert.equal(filterSkills(skillsWithUnknownCategory, "COMBAT").length, 1);
  assert.equal(filterSkills(skillsWithUnknownCategory, "UTILITY").length, 1);
});

test("countCategorySkills returns accurate skill counts with unknown category skills", () => {
  const skillsWithUnknownCategory = [
    ...mockSkills,
    {
      skillId: "sk-4",
      name: "Scutelliphily",
      owner: "donut",
    },
  ];

  assert.equal(countCategorySkills(skillsWithUnknownCategory, "ALL SKILLS"), 4);
  assert.equal(countCategorySkills(skillsWithUnknownCategory, "ACTIVE"), 2);
  assert.equal(countCategorySkills(skillsWithUnknownCategory, "PASSIVE"), 1);
  assert.equal(countCategorySkills(skillsWithUnknownCategory, "COMBAT"), 1);
  assert.equal(countCategorySkills(skillsWithUnknownCategory, "UTILITY"), 1);
});

test("deriveHotlistPresentation maps hotlist slots to skills", () => {
  const hotlist = ["sk-1", "", "sk-3"];
  const slots = deriveHotlistPresentation(hotlist, mockSkills);

  assert.equal(slots.length, 10);
  assert.equal(slots[0].isAssigned, true);
  assert.equal(slots[0].skill?.name, "Power Slash");
  assert.equal(slots[1].isAssigned, false);
  assert.equal(slots[1].skill, undefined);
  assert.equal(slots[2].isAssigned, true);
  assert.equal(slots[2].skill?.name, "Tough Skin");
});

test("deriveSkillsPresentation defaults to CARL with CARL | DONUT | ALL order and hides empty categories", () => {
  const skillsWithOwnership = [
    {
      skillId: "sk-carl-1",
      name: "Backfire",
      owner: "carl",
      levelsGained: 5,
    },
    {
      skillId: "sk-donut-1",
      name: "Scutelliphily",
      owner: "donut",
    },
    {
      skillId: "sk-legacy",
      name: "Cesta Punta",
    },
  ];

  const defaultView = deriveSkillsPresentation(skillsWithOwnership);
  assert.equal(defaultView.effectiveOwnerFilter, "carl");
  assert.equal(defaultView.hasCategorizedSkills, false);
  assert.deepEqual(
    defaultView.ownerTabs.map((t) => t.id),
    ["carl", "donut", "ALL"],
  );
  assert.deepEqual(
    defaultView.displayedSkills.map((s) => s.name),
    ["Backfire", "Cesta Punta"],
  );
  assert.equal(defaultView.selectedSkillView?.progressionLabel, "+5 levels");

  const donutView = deriveSkillsPresentation(skillsWithOwnership, "ALL SKILLS", undefined, "donut");
  assert.equal(donutView.effectiveOwnerFilter, "donut");
  assert.deepEqual(
    donutView.displayedSkills.map((s) => s.name),
    ["Scutelliphily"],
  );

  const allView = deriveSkillsPresentation(skillsWithOwnership, "ALL SKILLS", undefined, "ALL");
  assert.equal(allView.effectiveOwnerFilter, "ALL");
  assert.equal(allView.displayedSkills.length, 3);
});

test("deriveSkillsPresentation reports a category-aware empty state when a category filter has zero matches", () => {
  const activeOnlySkills = [
    { skillId: "sk-1", name: "Power Slash", owner: "carl", category: "combat" },
    { skillId: "sk-2", name: "Sprint", owner: "donut", category: "utility" },
  ];

  const allPassiveMiss = deriveSkillsPresentation(activeOnlySkills, "PASSIVE", undefined, "ALL");
  assert.equal(allPassiveMiss.displayedSkills.length, 0);
  assert.equal(
    allPassiveMiss.emptyMessage,
    "No skills match the PASSIVE filter at this timeline sequence.",
  );
  assert.doesNotMatch(allPassiveMiss.emptyMessage, /Donut/i);

  const carlUtilityMiss = deriveSkillsPresentation(activeOnlySkills, "UTILITY", undefined, "carl");
  assert.equal(carlUtilityMiss.displayedSkills.length, 0);
  assert.equal(
    carlUtilityMiss.emptyMessage,
    "No skills match the UTILITY filter at this timeline sequence.",
  );
});

test("hotlist assignment helper permits Carl and legacy skills but rejects Donut-owned skills", () => {
  assert.equal(canAssignSkillToHotlist({ skillId: "carl-skill", name: "Cesta Punta", owner: "carl" }), true);
  assert.equal(canAssignSkillToHotlist({ skillId: "legacy-skill", name: "Existing Skill" }), true);
  assert.equal(canAssignSkillToHotlist({ skillId: "donut-skill", name: "Scutelliphily", owner: "donut" }), false);
  assert.equal(canAssignSkillToHotlist(undefined), false);
});
