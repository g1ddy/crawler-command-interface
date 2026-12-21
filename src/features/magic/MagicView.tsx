"use client";
import { useMemo, useState } from "react";
import type { Spell } from "../../../app/domain/types";
import { deriveMagicPresentation, type MagicOwnerFilter } from "./magic-presentation";
import styles from "./MagicView.module.css";

export interface MagicViewProps {
  spells: readonly Spell[];
}

export function MagicView({ spells }: MagicViewProps) {
  const [filter, setFilter] = useState<MagicOwnerFilter>("ALL");

  const presentation = useMemo(
    () => deriveMagicPresentation({ spells, filter }),
    [spells, filter],
  );

  return (
    <section className={styles.viewContent} aria-label="Acquired spells">
      <header className={styles.title}>
        <div>
          <p className={styles.eyebrow}>ACQUIRED SPELLS</p>
          <h1>MAGIC</h1>
        </div>
        {presentation.totalCount > 0 && (
          <div className={styles.filters} role="group" aria-label="Filter spells by owner">
            {presentation.tabs
              .filter((tab) => tab.visible)
              .map((tab) => {
                const isActive = presentation.effectiveFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.filterButton} ${isActive ? styles.filterButtonActive : ""}`}
                    onClick={() => setFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                );
              })}
          </div>
        )}
      </header>

      {presentation.displayedSpells.length > 0 ? (
        <ul className={styles.roster}>
          {presentation.displayedSpells.map((spell) => (
            <li key={spell.key} className={styles.spellCard}>
              <div className={styles.cardHeader}>
                <h2 className={styles.spellName}>{spell.name}</h2>
                <span className={styles.ownerBadge} data-tone={spell.ownerTone}>
                  {spell.ownerLabel}
                </span>
              </div>
              <p className={styles.sourceRow}>
                <span className={styles.sourceKind}>{spell.sourceKindLabel}</span>
                <span aria-hidden="true">·</span>
                <span className={styles.sourceName}>{spell.sourceName}</span>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.emptyNotice}>{presentation.emptyMessage}</p>
      )}
    </section>
  );
}
