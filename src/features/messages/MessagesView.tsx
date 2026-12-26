"use client";
import { useMemo, useState } from "react";
import type { ProjectedChatChannel, ProjectedMessageEntry } from "../../../app/domain/types";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
import { Panel } from "../../shared/ui/Panel.tsx";
import {
  deriveMessagesPresentation,
  type MessageChannelFilter,
} from "./messages-presentation";
import styles from "./MessagesView.module.css";

export interface MessagesViewProps {
  messages?: {
    channels: readonly ProjectedChatChannel[];
    entries: readonly ProjectedMessageEntry[];
  };
  sequence: number;
  onNavigateToSequence: (sequence: number) => void;
}

export function MessagesView({
  messages,
  sequence,
  onNavigateToSequence,
}: MessagesViewProps) {
  const [filter, setFilter] = useState<MessageChannelFilter>("all");

  const presentation = useMemo(
    () =>
      deriveMessagesPresentation({
        messages,
        sequence,
        filterChannelKind: filter,
      }),
    [messages, sequence, filter],
  );

  const filterOptions = presentation.filterOptions.map((option) => ({
    id: option.id,
    label: option.label,
    active: presentation.effectiveFilter === option.id,
    onSelect: () => setFilter(option.id),
  }));

  return (
    <section className={styles.viewContent} aria-label="Crawler messages and chat channels">
      <FeatureHeader
        eyebrow="COMMUNICATIONS"
        title="MESSAGES"
        filters={filterOptions}
        filtersLabel="Filter messages by channel"
        trailing={<b className={styles.countBadge}>{presentation.badgeLabel}</b>}
      />

      <Panel title="UNLOCKED CHANNELS">
        {!presentation.hasChannels ? (
          <p className={styles.emptyText}>
            No chat channels have unlocked up to sequence #{presentation.sequence}.
          </p>
        ) : (
          <ul className={styles.channelGrid} aria-label="Unlocked chat channels">
            {presentation.channels.map((channel) => (
              <li
                key={channel.channelId}
                className={`${styles.channelCard} ${
                  channel.isUnlockedAtCurrentSequence ? styles.currentDelivery : ""
                }`}
              >
                <div className={styles.cardMetaRow}>
                  <span className={styles.kindTag}>{channel.kindLabel}</span>
                  <div className={styles.badgeGroup}>
                    {channel.isOneWay && <span className={styles.semanticBadge}>ONE-WAY</span>}
                    {channel.isEphemeral && <span className={styles.semanticBadge}>EPHEMERAL</span>}
                    <button
                      type="button"
                      className={styles.sequenceLink}
                      onClick={() => onNavigateToSequence(channel.unlockedAtSequence)}
                      aria-label={`Jump to sequence #${channel.unlockedAtSequence}`}
                    >
                      SEQ #{channel.unlockedAtSequence}
                    </button>
                  </div>
                </div>
                <h3 className={styles.cardHeading}>{channel.label}</h3>
                <p className={styles.participants}>{channel.participantsLabel}</p>
                {channel.note && <p className={styles.noteText}>{channel.note}</p>}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="MESSAGE LOG">
        {!presentation.hasEntries ? (
          <p className={styles.emptyText}>
            No sourced messages recorded for this filter up to sequence #{presentation.sequence}.
          </p>
        ) : (
          <ol className={styles.messageList} aria-label="Sourced message log">
            {presentation.entries.map((entry) => (
              <li
                key={entry.messageId}
                className={`${styles.messageCard} ${
                  entry.isAuthoredAtCurrentSequence ? styles.currentDelivery : ""
                }`}
              >
                <div className={styles.cardMetaRow}>
                  <span className={styles.kindTag}>{entry.channelLabel}</span>
                  <div className={styles.badgeGroup}>
                    {entry.isOneWay && <span className={styles.semanticBadge}>ONE-WAY</span>}
                    {entry.isEphemeral && <span className={styles.semanticBadge}>EPHEMERAL</span>}
                    <button
                      type="button"
                      className={styles.sequenceLink}
                      onClick={() => onNavigateToSequence(entry.sequence)}
                      aria-label={`Jump to sequence #${entry.sequence}`}
                    >
                      SEQ #{entry.sequence}
                    </button>
                  </div>
                </div>
                <h3 className={styles.cardHeading}>{entry.routeLabel}</h3>
                <p className={styles.summaryText}>{entry.summary}</p>
                {entry.verbatimTextKnown && entry.verbatimText ? (
                  <blockquote className={styles.verbatimQuote}>{entry.verbatimText}</blockquote>
                ) : (
                  <p className={styles.provenanceNote}>Verbatim text unrecorded in source</p>
                )}
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </section>
  );
}
