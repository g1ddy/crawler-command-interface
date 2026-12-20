import { useState } from "react";
import type { Skill } from "../../../app/domain/types.ts";
import { Panel } from "../../shared/ui/Panel.tsx";
import type { SkillActions } from "../../application/crawler-action-contracts.ts";
import { deriveSkillsPresentation } from "./skills-presentation.ts";
import styles from "./SkillsView.module.css";

export function SkillsView({
  skills: rawSkills,
  hotlist,
  isLive = true,
  actions,
}: {
  skills: Skill[];
  hotlist: string[];
  isLive?: boolean;
  actions: SkillActions;
}) {
  const [selectedSkillId, setSelectedSkillId] = useState<string | undefined>(undefined);
  const [filter, setFilter] = useState<string>("ALL SKILLS");

  const presentation = deriveSkillsPresentation(
    rawSkills,
    hotlist,
    filter,
    selectedSkillId,
  );

  const {
    skills,
    filteredSkills,
    categoryFilters,
    selectedSkill,
    selectedSkillView,
    canAssignSelectedSkill,
    hotlistSlots,
  } = presentation;

  const handleAssignHotlist = (hotlistIndex: number) => {
    if (!isLive || !selectedSkill || !canAssignSelectedSkill) return;
    actions.assignHotlistSlot(hotlistIndex, selectedSkill.skillId);
  };

  return (
    <section className={styles.viewContent}>
      <header className={styles.title}>
        <div>
          <p className={styles.eyebrow}>ABILITY MANAGEMENT</p>
          <h1>SKILLS</h1>
        </div>
        <b className={styles.titleCount}>{skills.length} ABILITIES DISCOVERED</b>
      </header>

      <div className={styles.skillsGrid}>
        <Panel title="ABILITY TYPE">
          <div className={styles.categories}>
            {categoryFilters.map((cat) => (
              <button
                type="button"
                className={filter === cat.id ? styles.on : ""}
                onClick={() => setFilter(cat.id)}
                key={cat.id}
              >
                {cat.label}
                <b>{cat.count}</b>
              </button>
            ))}
          </div>
        </Panel>

        <Panel title="SKILL LIBRARY">
          <div className={styles.skillList}>
            {filteredSkills.map((x) => (
              <button
                type="button"
                className={`${styles.skillItem} ${selectedSkill?.skillId === x.skillId ? styles.selected : ""}`}
                key={x.skillId}
                onClick={() => setSelectedSkillId(x.skillId)}
              >
                <i>{x.icon || "✦"}</i>
                <span>
                  <b>
                    {x.name}
                    {x.owner && <small className={styles.ownerBadge}> · {x.owner.toUpperCase()}</small>}
                  </b>
                  <small>{x.description || "—"}</small>
                </span>
                <em>{x.cooldown || "—"}</em>
              </button>
            ))}
          </div>
        </Panel>

        {selectedSkillView && (
          <Panel title="SKILL INSPECTOR" className={styles.inspectorPanel}>
            <div className={styles.hero}>{selectedSkillView.icon}</div>
            <h3 className={styles.inspectorTitle}>{selectedSkillView.titleUpper}</h3>
            <i className={styles.badge}>{selectedSkillView.rank}</i>
            <i className={`${styles.badge} ${styles.activeTag}`}>
              {selectedSkillView.categoryLabel}
            </i>
            <dl className={styles.details}>
              {selectedSkillView.ownerLabel && (
                <div>
                  <dt>OWNER</dt>
                  <dd>{selectedSkillView.ownerLabel}</dd>
                </div>
              )}
              <div>
                <dt>EFFECT</dt>
                <dd>{selectedSkillView.description}</dd>
              </div>
              <div>
                <dt>COOLDOWN</dt>
                <dd>{selectedSkillView.cooldown}</dd>
              </div>
              {selectedSkillView.modifier && (
                <div>
                  <dt>MODIFIER</dt>
                  <dd>{selectedSkillView.modifier}</dd>
                </div>
              )}
              {selectedSkillView.progressionLabel && (
                <div>
                  <dt>PROGRESSION</dt>
                  <dd>{selectedSkillView.progressionLabel}</dd>
                </div>
              )}
              {selectedSkillView.cost && (
                <div>
                  <dt>RESOURCE COST</dt>
                  <dd>{selectedSkillView.cost}</dd>
                </div>
              )}
            </dl>

            <div className={styles.assignSection}>
              <p className={styles.eyebrow}>ASSIGN TO HOTLIST SLOT</p>
              <div className={styles.slotButtons}>
                {hotlistSlots.map((slot) => (
                  <button
                    type="button"
                    key={slot.slotIndex}
                    className={`${styles.slotBtn} ${slot.isAssignedToSelectedSkill ? styles.assigned : ""}`}
                    disabled={!isLive || !canAssignSelectedSkill}
                    onClick={() => handleAssignHotlist(slot.slotIndex)}
                    aria-label={`Assign to hotlist slot ${slot.slotNumber}`}
                  >
                    Slot #{slot.slotNumber}
                  </button>
                ))}
              </div>
            </div>
          </Panel>
        )}
      </div>
    </section>
  );
}
