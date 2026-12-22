"use client";
import type { ReactNode } from "react";
import { Panel } from "./Panel.tsx";
import styles from "./AbilityInspector.module.css";

export interface AbilityBadge {
  label: string;
  tone?: string;
}

export interface AbilityMetadataRow {
  label: string;
  value: string;
  mono?: boolean;
  unstated?: boolean;
}

export interface AbilityListEntry {
  key: string;
  name: string;
  subtitle?: string;
  ownerLabel?: string;
  ownerTone?: string;
  trailing?: string;
  selected: boolean;
  onSelect: () => void;
}

export function AbilityWorkspace({
  libraryTitle,
  inspectorTitle,
  entries,
  emptyMessage,
  libraryHeaderSlot,
  selectedTitle,
  selectedBadges,
  metadataRows,
  provenanceNote,
}: {
  libraryTitle: string;
  inspectorTitle: string;
  entries: readonly AbilityListEntry[];
  emptyMessage: string;
  libraryHeaderSlot?: ReactNode;
  selectedTitle?: string;
  selectedBadges?: readonly AbilityBadge[];
  metadataRows?: readonly AbilityMetadataRow[];
  provenanceNote?: string;
}) {
  if (entries.length === 0) {
    return <p className={styles.emptyNotice}>{emptyMessage}</p>;
  }

  return (
    <div className={styles.workspace}>
      <Panel title={libraryTitle}>
        {libraryHeaderSlot}
        <ul className={styles.list}>
          {entries.map((entry) => (
            <li key={entry.key}>
              <button
                type="button"
                aria-pressed={entry.selected}
                className={`${styles.listItemButton} ${entry.selected ? styles.listItemSelected : ""}`}
                onClick={entry.onSelect}
              >
                <span className={styles.listItemMain}>
                  <span className={styles.listItemTitleRow}>
                    <span className={styles.listItemName}>{entry.name}</span>
                    {entry.ownerLabel && (
                      <span className={styles.badge} data-tone={entry.ownerTone ?? "neutral"}>
                        {entry.ownerLabel}
                      </span>
                    )}
                  </span>
                  {entry.subtitle && (
                    <span className={styles.listItemSubtitle}>{entry.subtitle}</span>
                  )}
                </span>
                {entry.trailing && (
                  <span className={styles.listItemTrailing}>{entry.trailing}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      {selectedTitle && metadataRows && (
        <Panel title={inspectorTitle}>
          <div className={styles.inspectorHeader}>
            <h2 className={styles.inspectorTitle}>{selectedTitle}</h2>
            {selectedBadges && selectedBadges.length > 0 && (
              <div className={styles.badgeRow}>
                {selectedBadges.map((badge) => (
                  <span
                    key={badge.label}
                    className={styles.badge}
                    data-tone={badge.tone ?? "neutral"}
                  >
                    {badge.label}
                  </span>
                ))}
              </div>
            )}
          </div>
          <dl className={styles.details}>
            {metadataRows.map((row) => (
              <div key={row.label} className={styles.detailRow}>
                <dt className={styles.detailTerm}>{row.label}</dt>
                <dd
                  className={`${styles.detailValue} ${
                    row.unstated
                      ? styles.detailValueUnstated
                      : row.mono
                        ? styles.detailValueMono
                        : ""
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
          {provenanceNote && <p className={styles.provenance}>{provenanceNote}</p>}
        </Panel>
      )}
    </div>
  );
}

export { styles as abilityInspectorStyles };
