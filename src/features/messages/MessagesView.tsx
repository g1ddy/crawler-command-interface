"use client";
import { useId, useMemo, useState } from "react";
import type { ProjectedChatChannel, ProjectedMessageEntry } from "../../../app/domain/types";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
import {
  ChatBubble,
  ChatBubbleAvatar,
  ChatBubbleMessage,
  ChatBubbleTimestamp,
} from "./chat/ChatBubble.tsx";
import { ChatMessageList } from "./chat/ChatMessageList.tsx";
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
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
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
      setSelectedChannelId(null);
    },
  }));

  const activeChannel = presentation.activeChannel;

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

      {!presentation.hasChannels || !activeChannel ? (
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
              value={presentation.effectiveChannelId ?? ""}
              onChange={(event) => setSelectedChannelId(event.target.value)}
            >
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
                {presentation.threadGroups.map((group) => (
                  <div key={group.key} className={styles.threadGroup}>
                    <h3 className={styles.groupHeading}>{group.label}</h3>
                    <ul className={styles.channelList} role="list">
                      {group.channels.map((channel) => {
                        const hasMetaTags = Boolean(
                          channel.subtitleTag ||
                            channel.isEphemeral ||
                            channel.isOneWay ||
                            channel.isDeceased,
                        );
                        return (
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
                                {hasMetaTags && (
                                  <span className={styles.channelMetaLine}>
                                    {channel.subtitleTag && (
                                      <span className={styles.miniTag}>{channel.subtitleTag}</span>
                                    )}
                                    {channel.isOneWay && (
                                      <span className={styles.miniTag}>ONE-WAY</span>
                                    )}
                                    {channel.isEphemeral && (
                                      <span className={styles.miniTag}>EPHEMERAL</span>
                                    )}
                                    {channel.isDeceased && (
                                      <span className={styles.miniTag}>DECEASED</span>
                                    )}
                                  </span>
                                )}
                              </span>
                              <span className={styles.channelCount}>{channel.messageCount}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </aside>

            <div
              className={styles.transcriptPane}
              data-testid="messages-transcript"
              data-kind={activeChannel.kind}
              data-deceased={activeChannel.isDeceased ? "true" : undefined}
            >
              <header className={styles.transcriptHeader}>
                <div className={styles.transcriptTitleRow}>
                  <h2
                    className={`${styles.transcriptTitle} ${
                      activeChannel.isDeceased ? styles.deceasedName : ""
                    }`}
                  >
                    <span className={styles.headerGlyph} aria-hidden="true">
                      {activeChannel.glyph}
                    </span>
                    {activeChannel.label}
                  </h2>
                  <div className={styles.badgeGroup}>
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
                  </div>
                </div>

                <p className={styles.participants}>{activeChannel.participantsLabel}</p>
                {activeChannel.note && <p className={styles.noteText}>{activeChannel.note}</p>}
              </header>

              {!presentation.hasEntries ? (
                <div className={styles.emptyTranscript}>
                  <p className={styles.emptyText}>
                    Channel unlocked at SEQ #{activeChannel.unlockedAtSequence}, with no sourced
                    messages recorded up to SEQ #{presentation.sequence}.
                  </p>
                </div>
              ) : (
                <ChatMessageList ariaLabel={`${activeChannel.label} chronological transcript`}>
                  {presentation.entries.map((entry) => (
                    <ChatBubble
                      key={entry.messageId}
                      variant={entry.bubbleVariant}
                      isCurrent={entry.isAuthoredAtCurrentSequence}
                      data-kind={entry.channelKind}
                      data-deceased={entry.isDeceased ? "true" : undefined}
                    >
                      <ChatBubbleAvatar
                        fallback={entry.senderInitials}
                        isDeceased={entry.isDeceased}
                      />
                      <ChatBubbleMessage variant={entry.bubbleVariant}>
                        <div className={styles.bubbleHeader}>
                          <span className={styles.senderRoute}>
                            <span
                              className={`${styles.senderName} ${
                                entry.isDeceased ? styles.deceasedName : ""
                              }`}
                            >
                              {entry.sender}
                            </span>
                            {entry.recipients.length > 0 && (
                              <span className={styles.recipientRoute}>
                                → {entry.recipients.join(", ")}
                              </span>
                            )}
                          </span>
                          <div className={styles.badgeGroup}>
                            {entry.isOneWay && (
                              <span className={styles.semanticBadge}>ONE-WAY</span>
                            )}
                            {entry.isEphemeral && (
                              <span className={styles.semanticBadge}>EPHEMERAL</span>
                            )}
                            {entry.isDeceased && (
                              <span className={styles.semanticBadge}>DECEASED</span>
                            )}
                            <ChatBubbleTimestamp
                              sequence={entry.sequence}
                              onJump={onNavigateToSequence}
                            />
                          </div>
                        </div>

                        {entry.verbatimTextKnown && entry.verbatimText ? (
                          <blockquote className={styles.verbatimQuote}>
                            {entry.verbatimText}
                          </blockquote>
                        ) : (
                          <>
                            <p className={styles.summaryText}>{entry.summary}</p>
                            <p className={styles.provenanceNote}>
                              Summary only · verbatim text unrecorded
                            </p>
                          </>
                        )}
                      </ChatBubbleMessage>
                    </ChatBubble>
                  ))}
                </ChatMessageList>
              )}

              <footer className={styles.composerBar} aria-label="Chat channel status">
                <span className={styles.composerDot} aria-hidden="true" />
                <span className={styles.composerStatus}>{activeChannel.composerStatusText}</span>
              </footer>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
