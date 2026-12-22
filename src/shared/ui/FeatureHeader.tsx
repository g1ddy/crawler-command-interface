"use client";
import type { ReactNode } from "react";
import styles from "./FeatureHeader.module.css";

export interface FeatureFilterOption {
  id: string;
  label: string;
  active: boolean;
  onSelect: () => void;
}

export interface FeatureHeaderProps {
  eyebrow: string;
  title: string;
  filters?: readonly FeatureFilterOption[];
  filtersLabel?: string;
  trailing?: ReactNode;
}

export function FeatureHeader({
  eyebrow,
  title,
  filters,
  filtersLabel,
  trailing,
}: FeatureHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.headingGroup}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1 className={styles.title}>{title}</h1>
      </div>
      {(filters && filters.length > 0) || trailing ? (
        <div className={styles.controls}>
          {filters && filters.length > 0 && (
            <div className={styles.filters} role="group" aria-label={filtersLabel}>
              {filters.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={option.active}
                  className={`${styles.filterButton} ${option.active ? styles.filterButtonActive : ""}`}
                  onClick={option.onSelect}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
          {trailing}
        </div>
      ) : null}
    </header>
  );
}
