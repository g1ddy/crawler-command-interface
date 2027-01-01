"use client";
import { useId, useMemo, useState } from "react";
import type { ProjectedChatChannel, ProjectedMessageEntry } from "../../../app/domain/types";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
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
  const [selectedChannelId, setSelectedChannelId] = useState<string>("all");
  const mobileSelectId = useId();

  const presentation = useMemo(
    () =>
      deriveMessagesPresentation({
        messages,
        sequence,
        filterChannelKind: filter,
        selectedChannelId,
      }),
    [messages, sequence, filter, selectedChannelId],
  );

  const filterOptions = presentation.filterOptions.map((option) => ({
    id: option.id,
    label: option.label,
    active: presentation.effectiveFilter === option.id,
    onSelect: () => {
      setFilter(option.id);
      setSelectedChannelId("all");
    },
  }));

  const activeChannel = presentation.activeChannel;
  const transcriptHeading = activeChannel
    ? activeChannel.label
    : presentation.effectiveFilter === "all"
      ? "All Messages"
      : `${presentation.filterOptions.find((f) => f.id === presentation.effectiveFilter)?.label ?? "Filtered"} Feed`;

  return (
    <section
      className={styles.viewContent}
      aria-label="Crawler messages and chat channels"
      data-testid="messages-view"
    >
      <FeatureHeader
        eyebrow="COMMUNICATIONS"
        title="MESSAGES"
        filters={filterOptions}
        filtersLabel="Filter messages by channel type"
        trailing={<b className={styles.countBadge}>{presentation.badgeLabel}</b>}
      />

      {!presentation.hasChannels ? (
        <div className={styles.emptyShell}>
          <p className={styles.emptyText}>
            No chat channels have unlocked up to sequence #{presentation.sequence}.
          </p>
        </div>
      ) : (
        <>
          <div className={styles.mobilePicker}>
            <label htmlFor={mobileSelectId} className={styles.mobilePickerLabel}>
              CHANNEL
            </label>
            <select
              id={mobileSelectId}
              className={styles.mobileSelect}
              value={presentation.effectiveChannelId}
              onChange={(event) => setSelectedChannelId(event.target.value)}
            >
              <option value="all">
                All Messages ({presentation.totalMessageCount})
              </option>
              {presentation.threadGroups.map((group) => (
                <optgroup key={group.key} label={group.label}>
                  {group.channels.map((channel) => (
                    <option key={channel.channelId} value={channel.channelId}>
                      {channel.label} ({channel.messageCount})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className={styles.chatShell}>
            <aside className={styles.channelRail} aria-label="Chat channels">
              <div className={styles.railHeader}>
                <h2 className={styles.railTitle}>CHANNELS</h2>
                <span className={styles.railCount}>{presentation.channels.length}</span>
              </div>

              <div className={styles.railBody}>
                <button
                  type="button"
                  className={styles.channelButton}
                  data-kind="all"
                  aria-pressed={presentation.effectiveChannelId === "all"}
                  onClick={() => setSelectedChannelId("all")}
                >
                  <span className={styles.channelGlyph} aria-hidden="true">
                    ≡
                  </span>
                  <span className={styles.channelButtonText}>
                    <span className={styles.channelName}>ALL MESSAGES</span>
                    <span className={styles.channelSub}>Unified chronological feed</span>
                  </span>
                  <span className={styles.channelCount}>{presentation.totalMessageCount}</span>
                </button>

                {presentation.threadGroups.map((group) => (
                  <div key={group.key} className={styles.threadGroup}>
                    <h3 className={styles.groupHeading}>{group.label}</h3>
                    <ul className={styles.channelList} role="list">
                      {group.channels.map((channel) => (
                        <li key={channel.channelId}>
                          <button
                            type="button"
                            className={`${styles.channelButton} ${
                              channel.hasActivityAtCurrentSequence ? styles.channelCurrent : ""
                            }`}
                            data-kind={channel.kind}
                            data-deceased={channel.isDeceased ? "true" : undefined}
                            aria-pressed={presentation.effectiveChannelId === channel.channelId}
                            onClick={() => setSelectedChannelId(channel.channelId)}
                          >
                            <span className={styles.channelGlyph} aria-hidden="true">
                              {channel.glyph}
                            </span>
                            <span className={styles.channelButtonText}>
                              <span
                                className={`${styles.channelName} ${
                                  channel.isDeceased ? styles.deceasedName : ""
                                }`}
                              >
                                {channel.label}
                              </span>
                              <span className={styles.channelMetaLine}>
                                <span>{channel.kindLabel}</span>
                                {channel.isEphemeral && (
                                  <span className={styles.miniTag}>EPHEMERAL</span>
                                )}
                                {channel.isDeceased && (
                                  <span className={styles.miniTag}>DECEASED</span>
                                )}
                              </span>
                            </span>
                            <span className={styles.channelCount}>{channel.messageCount}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </aside>

            <div
              className={styles.transcriptPane}
              data-testid="messages-transcript"
              data-kind={activeChannel?.kind ?? "all"}
              data-deceased={activeChannel?.isDeceased ? "true" : undefined}
            >
              <header className={styles.transcriptHeader}>
                <div className={styles.transcriptTitleRow}>
                  <h2
                    className={`${styles.transcriptTitle} ${
                      activeChannel?.isDeceased ? styles.deceasedName : ""
                    }`}
                  >
                    {activeChannel && (
                      <span className={styles.headerGlyph} aria-hidden="true">
                        {activeChannel.glyph}
                      </span>
                    )}
                    {transcriptHeading}
                  </h2>
                  <div className={styles.badgeGroup}>
                    {activeChannel ? (
                      <>
                        <span
                          className={styles.kindPill}
                          data-kind={activeChannel.kind}
                          data-deceased={activeChannel.isDeceased ? "true" : undefined}
                        >
                          {activeChannel.kindLabel}
                        </span>
                        {activeChannel.isOneWay && (
                          <span className={styles.semanticBadge}>ONE-WAY</span>
                        )}
                        {activeChannel.isEphemeral && (
                          <span className={styles.semanticBadge}>EPHEMERAL</span>
                        )}
                        {activeChannel.isDeceased && (
                          <span className={styles.semanticBadge}>DECEASED</span>
                        )}
                        <button
                          type="button"
                          className={styles.sequenceLink}
                          onClick={() => onNavigateToSequence(activeChannel.unlockedAtSequence)}
                          aria-label={`Jump to channel unlock at sequence #${activeChannel.unlockedAtSequence}`}
                        >
                          UNLOCKED SEQ #{activeChannel.unlockedAtSequence}
                        </button>
                      </>
                    ) : (
                      <span className={styles.streamHint}>
                        OLDEST → NEWEST · {presentation.entries.length} SOURCED
                      </span>
                    )}
                  </div>
                </div>

                {activeChannel ? (
                  <>
                    <p className={styles.participants}>{activeChannel.participantsLabel}</p>
                    {activeChannel.note && <p className={styles.noteText}>{activeChannel.note}</p>}
                  </>
                ) : (
                  <p className={styles.participants}>
                    Select any thread in the channel rail to inspect its dedicated transcript and
                    participants.
                  </p>
                )}
              </header>

              {!presentation.hasEntries ? (
                <div className={styles.emptyTranscript}>
                  <p className={styles.emptyText}>
                    {activeChannel
                      ? `Channel unlocked at SEQ #${activeChannel.unlockedAtSequence}, with no sourced messages recorded up to SEQ #${presentation.sequence}.`
                      : `No sourced messages recorded for this filter up to sequence #${presentation.sequence}.`}
                  </p>
                </div>
              ) : (
                <ol
                  className={styles.messageList}
                  role="list"
                  aria-label={`${transcriptHeading} chronological transcript`}
                >
                  {presentation.entries.map((entry) => (
                    <li
                      key={entry.messageId}
                      className={`${styles.messageCard} ${
                        entry.isAuthoredAtCurrentSequence ? styles.currentDelivery : ""
                      }`}
                      data-kind={entry.channelKind}
                      data-deceased={entry.isDeceased ? "true" : undefined}
                      data-self={entry.isFromCarl ? "true" : undefined}
                    >
                      <div className={styles.cardMetaRow}>
                        <div className={styles.senderGroup}>
                          <span
                            className={styles.kindPill}
                            data-kind={entry.channelKind}
                            data-deceased={entry.isDeceased ? "true" : undefined}
                          >
                            <span aria-hidden="true">{entry.channelGlyph}</span>{" "}
                            {activeChannel ? entry.channelKindLabel : entry.channelLabel}
                          </span>
                          <span
                            className={`${styles.routeLabel} ${
                              entry.isDeceased ? styles.deceasedName : ""
                            }`}
                          >
                            {entry.routeLabel}
                          </span>
                        </div>
                        <div className={styles.badgeGroup}>
                          {entry.isOneWay && <span className={styles.semanticBadge}>ONE-WAY</span>}
                          {entry.isEphemeral && (
                            <span className={styles.semanticBadge}>EPHEMERAL</span>
                          )}
                          {entry.isDeceased && (
                            <span className={styles.semanticBadge}>DECEASED</span>
                          )}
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

                      <p className={styles.summaryText}>{entry.summary}</p>
                      {entry.verbatimTextKnown && entry.verbatimText ? (
                        <blockquote className={styles.verbatimQuote}>
                          {entry.verbatimText}
                        </blockquote>
                      ) : (
                        <p className={styles.provenanceNote}>
                          Verbatim text unrecorded in source
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
