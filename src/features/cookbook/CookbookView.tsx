"use client";
import { useMemo, useState } from "react";
import type { CrawlerEvent } from "../../../app/domain/types";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
import { Panel } from "../../shared/ui/Panel.tsx";
import {
  deriveCookbookPresentation,
  type CookbookBrowseMode,
  type CookbookCategoryFilter,
  type CookbookSubTab,
} from "./cookbook-presentation";
import styles from "./CookbookView.module.css";

export interface CookbookViewProps {
  events: CrawlerEvent[];
  sequence: number;
  onNavigateToSequence: (sequence: number) => void;
}

export function CookbookView({
  events,
  sequence,
  onNavigateToSequence,
}: CookbookViewProps) {
  const [subTab, setSubTab] = useState<CookbookSubTab>("archive");
  const [browseMode, setBrowseMode] = useState<CookbookBrowseMode>("discovery");
  const [categoryFilter, setCategoryFilter] = useState<CookbookCategoryFilter>("all");

  const presentation = useMemo(
    () =>
      deriveCookbookPresentation({
        events,
        sequence,
        activeSubTab: subTab,
        browseMode,
        categoryFilter,
      }),
    [events, sequence, subTab, browseMode, categoryFilter],
  );

  const subTabFilters = [
    {
      id: "archive",
      label: `ARCHIVE (${presentation.totalArchiveCount})`,
      active: subTab === "archive",
      onSelect: () => setSubTab("archive"),
    },
    {
      id: "edition25",
      label: `25TH EDITION (${presentation.carlEntries.length})`,
      active: subTab === "edition25",
      onSelect: () => setSubTab("edition25"),
    },
    {
      id: "authors",
      label: `AUTHORS (${presentation.authorDossiers.length})`,
      active: subTab === "authors",
      onSelect: () => setSubTab("authors"),
    },
  ];

  return (
    <section
      className={styles.wrapper}
      aria-label="The Dungeon Anarchist's Cookbook"
      data-testid="cookbook-view"
    >
      <FeatureHeader
        eyebrow="HIDDEN EXTENSION · ESCAPE PLAN"
        title="COOKBOOK"
        filters={subTabFilters}
        filtersLabel="Cookbook sections"
        trailing={<b className={styles.countBadge}>{presentation.badgeLabel}</b>}
      />

      <div className={styles.stealthBanner} role="note" aria-label="Cookbook cover status">
        <span className={styles.stealthDot} aria-hidden="true" />
        <span className={styles.stealthText}>{presentation.stealthBannerLabel}</span>
        <span className={styles.stealthScratchpad}>{presentation.scratchpadStatus.label}</span>
      </div>

      {subTab === "archive" && (
        <div className={styles.archiveSection} data-testid="cookbook-archive">
          <div className={styles.controlsBar}>
            <div className={styles.modeToggle} role="group" aria-label="Archive sort order">
              <button
                type="button"
                className={styles.controlChip}
                aria-pressed={browseMode === "discovery"}
                onClick={() => setBrowseMode("discovery")}
              >
                DISCOVERY ORDER
              </button>
              <button
                type="button"
                className={styles.controlChip}
                aria-pressed={browseMode === "edition"}
                onClick={() => setBrowseMode("edition")}
              >
                BY EDITION (1ST–24TH)
              </button>
            </div>

            <div className={styles.categoryGroup} role="group" aria-label="Filter archive by category">
              {presentation.categoryCounts.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={styles.categoryChip}
                  data-category={cat.id}
                  aria-pressed={categoryFilter === cat.id}
                  onClick={() => setCategoryFilter(cat.id)}
                >
                  {cat.label} ({cat.count})
                </button>
              ))}
            </div>
          </div>

          {presentation.archiveEntries.length === 0 ? (
            <Panel title="PRIOR EDITIONS ARCHIVE">
              <p className={styles.emptyText}>
                No prior-author entries revealed for this filter up to SEQ #{presentation.sequence}.
              </p>
            </Panel>
          ) : (
            <ol
              className={styles.entryList}
              role="list"
              aria-label="Prior edition Cookbook entries"
            >
              {presentation.archiveEntries.map((entry) => (
                <li
                  key={entry.id}
                  className={`${styles.entryCard} ${
                    entry.isCurrentSequence ? styles.currentDelivery : ""
                  }`}
                  data-category={entry.category}
                >
                  <div className={styles.entryMetaRow}>
                    <div className={styles.authorMeta}>
                      <span className={styles.editionBadge}>{entry.editionLabel}</span>
                      <span className={styles.authorName}>{entry.author}</span>
                      <span className={styles.categoryPill} data-category={entry.category}>
                        {entry.categoryLabel}
                      </span>
                      {entry.inReplyToAuthor && entry.replyRelationLabel && (
                        <span className={styles.replyContextPill}>
                          {entry.replyRelationLabel} {entry.inReplyToAuthor}
                        </span>
                      )}
                    </div>
                    <div className={styles.seqMeta}>
                      <span className={styles.positionTag}>{entry.positionLabel}</span>
                      <button
                        type="button"
                        className={styles.seqButton}
                        onClick={() => onNavigateToSequence(entry.revealSequence)}
                        aria-label={`Jump to ${entry.subject} reveal at sequence #${entry.revealSequence}`}
                      >
                        SEQ #{entry.revealSequence}
                      </button>
                    </div>
                  </div>

                  <h2 className={styles.entryTitle}>{entry.subject}</h2>
                  <p className={styles.entryProse}>{entry.prose}</p>

                  {entry.linkedOutcome && (
                    <p className={styles.outcomeNote}>
                      <strong>Tactical Outcome:</strong> {entry.linkedOutcome}
                    </p>
                  )}

                  {entry.replies.length > 0 && (
                    <div className={styles.marginaliaBlock}>
                      <h3 className={styles.marginaliaHeading}>
                        MARGINALIA &amp; CROSS-AUTHOR REPLIES ({entry.replies.length})
                      </h3>
                      <ol
                        className={styles.replyList}
                        role="list"
                        aria-label={`Marginalia replies to ${entry.subject}`}
                      >
                        {entry.replies.map((reply) => (
                          <li
                            key={reply.id}
                            className={`${styles.replyCard} ${
                              reply.isCurrentSequence ? styles.currentDelivery : ""
                            }`}
                            data-relation={reply.replyRelation}
                          >
                            <div className={styles.entryMetaRow}>
                              <div className={styles.authorMeta}>
                                <span className={styles.relationBadge}>
                                  {reply.replyRelationLabel}
                                </span>
                                <span className={styles.editionBadge}>{reply.editionLabel}</span>
                                <span className={styles.authorName}>{reply.author}</span>
                              </div>
                              <div className={styles.seqMeta}>
                                <span className={styles.positionTag}>{reply.positionLabel}</span>
                                <button
                                  type="button"
                                  className={styles.seqButton}
                                  onClick={() => onNavigateToSequence(reply.revealSequence)}
                                  aria-label={`Jump to ${reply.author} reply at sequence #${reply.revealSequence}`}
                                >
                                  SEQ #{reply.revealSequence}
                                </button>
                              </div>
                            </div>
                            <p className={styles.entryProse}>{reply.prose}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {subTab === "edition25" && (
        <div className={styles.edition25Section} data-testid="cookbook-edition25">
          <Panel title="HUD SCRATCHPAD INTEGRATION">
            <div className={styles.scratchpadCard}>
              <div className={styles.entryMetaRow}>
                <span className={styles.editionBadge}>{presentation.scratchpadStatus.label}</span>
                <button
                  type="button"
                  className={styles.seqButton}
                  onClick={() =>
                    onNavigateToSequence(presentation.scratchpadStatus.updatedAtSequence)
                  }
                  aria-label={`Jump to scratchpad state change at sequence #${presentation.scratchpadStatus.updatedAtSequence}`}
                >
                  SEQ #{presentation.scratchpadStatus.updatedAtSequence}
                </button>
              </div>
              <p className={styles.entryProse}>{presentation.scratchpadStatus.detail}</p>
            </div>
          </Panel>

          <Panel title="CARL'S 25TH EDITION ENTRIES">
            {presentation.carlEntries.length === 0 ? (
              <p className={styles.emptyText}>
                Carl has not authored any 25th Edition entries up to SEQ #{presentation.sequence}.
              </p>
            ) : (
              <ol
                className={styles.entryList}
                role="list"
                aria-label="Carl's 25th Edition entries"
              >
                {presentation.carlEntries.map((entry) => (
                  <li
                    key={entry.id}
                    className={`${styles.entryCard} ${styles.carlEntryCard} ${
                      entry.isCurrentSequence ? styles.currentDelivery : ""
                    }`}
                  >
                    <div className={styles.entryMetaRow}>
                      <div className={styles.authorMeta}>
                        <span className={styles.editionBadge}>25th Ed. · Carl</span>
                        <span className={styles.surfaceBadge}>{entry.surfaceLabel}</span>
                        {entry.inReplyToAuthor && (
                          <span className={styles.replyContextPill}>
                            ADDRESSED TO: {entry.inReplyToAuthor}
                          </span>
                        )}
                      </div>
                      <div className={styles.seqMeta}>
                        <span className={styles.positionTag}>{entry.positionLabel}</span>
                        <button
                          type="button"
                          className={styles.seqButton}
                          onClick={() => onNavigateToSequence(entry.revealSequence)}
                          aria-label={`Jump to Carl's entry ${entry.subject} at sequence #${entry.revealSequence}`}
                        >
                          SEQ #{entry.revealSequence}
                        </button>
                      </div>
                    </div>
                    <h2 className={styles.entryTitle}>{entry.subject}</h2>
                    <p className={styles.entryProse}>{entry.prose}</p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
      )}

      {subTab === "authors" && (
        <div className={styles.authorsSection} data-testid="cookbook-authors">
          <Panel title="ENCOUNTERED COOKBOOK AUTHORS (CARL POV · REPLAY-GATED)">
            {presentation.authorDossiers.length === 0 ? (
              <p className={styles.emptyText}>
                No prior Cookbook authors encountered up to SEQ #{presentation.sequence}.
              </p>
            ) : (
              <ul
                className={styles.authorGrid}
                role="list"
                aria-label="Encountered Cookbook authors"
              >
                {presentation.authorDossiers.map((dossier) => (
                  <li
                    key={dossier.author}
                    className={styles.authorCard}
                    data-status={dossier.knownStatus}
                  >
                    <div className={styles.entryMetaRow}>
                      <div className={styles.authorMeta}>
                        <span className={styles.editionBadge}>{dossier.editionLabel}</span>
                        <h2 className={styles.authorHeading}>{dossier.author}</h2>
                      </div>
                      <span className={styles.statusPill} data-status={dossier.knownStatus}>
                        {dossier.knownStatusLabel}
                      </span>
                    </div>

                    <div className={styles.authorStatsRow}>
                      <span>
                        {dossier.entryCount} {dossier.entryCount === 1 ? "entry" : "entries"} ·{" "}
                        {dossier.replyCount} {dossier.replyCount === 1 ? "reply" : "replies"}
                      </span>
                      <button
                        type="button"
                        className={styles.seqButton}
                        onClick={() => onNavigateToSequence(dossier.firstEncounteredSequence)}
                        aria-label={`Jump to first encounter with ${dossier.author} at sequence #${dossier.firstEncounteredSequence}`}
                      >
                        FIRST READ: {dossier.firstEncounteredLabel}
                      </button>
                    </div>

                    {dossier.dossierNotes.length > 0 ? (
                      <ul className={styles.dossierNotesList} role="list">
                        {dossier.dossierNotes.map((note) => (
                          <li key={note.id} className={styles.dossierNoteItem}>
                            <span className={styles.positionTag}>{note.positionLabel}</span>
                            <p className={styles.entryProse}>{note.prose}</p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className={styles.emptyNote}>
                        No biographical fate revealed to Carl up to SEQ #{presentation.sequence}.
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </section>
  );
}
