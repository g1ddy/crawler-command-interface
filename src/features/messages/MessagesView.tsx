"use client";
import { Lock, ShieldAlert, Skull } from "lucide-react";
import { useId, useMemo, useState } from "react";
import type { ProjectedChatChannel, ProjectedMessageEntry } from "../../../app/domain/types";
import { cn } from "../../shared/lib/utils.ts";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
import { Badge } from "../../shared/ui/shadcn/badge.tsx";
import { Button } from "../../shared/ui/shadcn/button.tsx";
import {
  ChatBubble,
  ChatBubbleAvatar,
  ChatBubbleMessage,
  ChatBubbleTimestamp,
} from "../../shared/ui/shadcn/chat/chat-bubble.tsx";
import { ChatMessageList } from "../../shared/ui/shadcn/chat/chat-message-list.tsx";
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
      className={cn(styles.viewContent, "grid min-w-0 gap-4")}
      aria-label="Crawler messages and chat channels"
      data-testid="messages-view"
    >
      <FeatureHeader
        eyebrow="COMMUNICATIONS"
        title="MESSAGES"
        filters={filterOptions}
        filtersLabel="Filter messages by channel type"
        trailing={
          <b className="whitespace-nowrap rounded border border-border bg-card px-2.5 py-1 font-mono text-sm tabular-nums text-muted-foreground">
            {presentation.badgeLabel}
          </b>
        }
      />

      {!presentation.hasChannels || !activeChannel ? (
        <div className="rounded-md border border-border bg-card p-6">
          <p className="m-0 text-sm text-muted-foreground">
            No chat channels have unlocked up to sequence #{presentation.sequence}.
          </p>
        </div>
      ) : (
        <>
          <div className={cn(styles.mobilePicker, "min-w-0 items-center gap-2")}>
            <label
              htmlFor={mobileSelectId}
              className="whitespace-nowrap font-mono text-[0.6875rem] tracking-wider text-muted-foreground"
            >
              CHANNEL
            </label>
            <select
              id={mobileSelectId}
              className="min-h-11 min-w-0 flex-1 rounded border border-border bg-muted px-2.5 font-mono text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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

          <div className={cn(styles.chatShell, "grid min-w-0 items-stretch gap-4")}>
            <aside
              className={cn(
                styles.channelRail,
                "grid min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-2 rounded-md border border-border bg-card p-2.5",
              )}
              aria-label="Chat channels"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
                <h2 className="m-0 font-mono text-[0.6875rem] tracking-widest text-muted-foreground">
                  CHANNELS
                </h2>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {presentation.channels.length}
                </span>
              </div>

              <div className="grid max-h-[42rem] content-start gap-4 overflow-y-auto overscroll-contain pe-1 [scrollbar-gutter:stable]">
                {presentation.threadGroups.map((group) => (
                  <div key={group.key} className="grid gap-1">
                    <h3 className="m-0 px-1.5 font-mono text-[0.6875rem] tracking-wider text-muted-foreground">
                      {group.label}
                    </h3>
                    <ul className="m-0 grid list-none gap-1 p-0" role="list">
                      {group.channels.map((channel) => {
                        const hasMetaTags = Boolean(
                          channel.subtitleTag ||
                            channel.isEphemeral ||
                            channel.isOneWay ||
                            channel.isDeceased,
                        );
                        const isSelected = presentation.effectiveChannelId === channel.channelId;
                        return (
                          <li key={channel.channelId}>
                            <button
                              type="button"
                              className={cn(
                                "grid min-h-11 w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded border border-border border-s-[3px] border-s-[var(--tone)] bg-muted px-2.5 py-1.5 text-start text-foreground transition-colors hover:border-ring hover:border-s-[var(--tone)] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                                isSelected &&
                                  "border-[var(--tone)] bg-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--tone)_30%,transparent)]",
                                channel.hasActivityAtCurrentSequence &&
                                  "bg-[var(--hud-evidence-current-bg)]",
                              )}
                              data-kind={channel.kind}
                              data-deceased={channel.isDeceased ? "true" : undefined}
                              aria-pressed={isSelected}
                              onClick={() => setSelectedChannelId(channel.channelId)}
                            >
                              <span
                                className="text-sm leading-none text-[var(--tone)]"
                                aria-hidden="true"
                              >
                                {channel.glyph}
                              </span>
                              <span className="grid min-w-0 gap-0.5">
                                <span
                                  className={cn(
                                    "break-words text-xs font-semibold leading-snug text-foreground",
                                    channel.isDeceased &&
                                      "text-muted-foreground line-through decoration-slate-400",
                                  )}
                                >
                                  {channel.label}
                                </span>
                                {hasMetaTags && (
                                  <span className="flex flex-wrap items-center gap-1 font-mono text-[0.625rem]">
                                    {channel.subtitleTag && (
                                      <Badge className="border-[color-mix(in_srgb,var(--tone)_45%,transparent)] bg-transparent px-1 py-0 text-[0.625rem] text-[var(--tone)]">
                                        {channel.subtitleTag}
                                      </Badge>
                                    )}
                                    {channel.isOneWay && (
                                      <Badge className="border-[color-mix(in_srgb,var(--tone)_45%,transparent)] bg-transparent px-1 py-0 text-[0.625rem] text-[var(--tone)]">
                                        ONE-WAY
                                      </Badge>
                                    )}
                                    {channel.isEphemeral && (
                                      <Badge className="border-[color-mix(in_srgb,var(--tone)_45%,transparent)] bg-transparent px-1 py-0 text-[0.625rem] text-[var(--tone)]">
                                        EPHEMERAL
                                      </Badge>
                                    )}
                                    {channel.isDeceased && (
                                      <Badge className="border-[color-mix(in_srgb,var(--tone)_45%,transparent)] bg-transparent px-1 py-0 text-[0.625rem] text-[var(--tone)]">
                                        DECEASED
                                      </Badge>
                                    )}
                                  </span>
                                )}
                              </span>
                              <span className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                                {channel.messageCount}
                              </span>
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
              className="grid min-w-0 grid-rows-[auto_minmax(0,1fr)_auto] gap-4 rounded-md border border-border border-t-2 border-t-[var(--tone)] bg-card p-4"
              data-testid="messages-transcript"
              data-kind={activeChannel.kind}
              data-deceased={activeChannel.isDeceased ? "true" : undefined}
            >
              <header className="grid gap-1.5 border-b border-border pb-3">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <h2
                    className={cn(
                      "m-0 inline-flex items-center gap-2 break-words text-base font-semibold text-foreground",
                      activeChannel.isDeceased &&
                        "text-muted-foreground line-through decoration-slate-400",
                    )}
                  >
                    <span className="text-[var(--tone)]" aria-hidden="true">
                      {activeChannel.glyph}
                    </span>
                    {activeChannel.label}
                  </h2>
                  <div className="inline-flex flex-wrap items-center gap-1.5">
                    <Badge
                      data-kind={activeChannel.kind}
                      data-deceased={activeChannel.isDeceased ? "true" : undefined}
                      className="border-[color-mix(in_srgb,var(--tone)_40%,transparent)] bg-[color-mix(in_srgb,var(--tone)_12%,var(--hud-panel-raised-bg))] text-[var(--tone)]"
                    >
                      {activeChannel.kindLabel}
                    </Badge>
                    {activeChannel.isOneWay && <Badge>ONE-WAY</Badge>}
                    {activeChannel.isEphemeral && <Badge>EPHEMERAL</Badge>}
                    {activeChannel.isDeceased && <Badge>DECEASED</Badge>}
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => onNavigateToSequence(activeChannel.unlockedAtSequence)}
                      aria-label={`Jump to channel unlock at sequence #${activeChannel.unlockedAtSequence}`}
                      className="tabular-nums"
                    >
                      UNLOCKED SEQ #{activeChannel.unlockedAtSequence}
                    </Button>
                  </div>
                </div>

                <p className="m-0 break-words font-mono text-xs text-muted-foreground">
                  {activeChannel.participantsLabel}
                </p>
                {activeChannel.note && (
                  <p className="m-0 break-words text-xs text-muted-foreground/80">
                    {activeChannel.note}
                  </p>
                )}
              </header>

              {!presentation.hasEntries ? (
                <div className="grid min-h-48 place-items-center rounded border border-dashed border-border bg-muted p-4">
                  <p className="m-0 text-sm text-muted-foreground">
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
                      <ChatBubbleMessage
                        variant={entry.bubbleVariant}
                        isCurrent={entry.isAuthoredAtCurrentSequence}
                      >
                        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex min-w-0 flex-wrap items-baseline gap-1.5">
                            <span
                              className={cn(
                                "break-words text-sm font-semibold text-foreground",
                                entry.isDeceased &&
                                  "text-muted-foreground line-through decoration-slate-400",
                              )}
                            >
                              {entry.sender}
                            </span>
                            {entry.recipients.length > 0 && (
                              <span className="break-words font-mono text-xs text-muted-foreground">
                                → {entry.recipients.join(", ")}
                              </span>
                            )}
                          </span>
                          <div className="inline-flex flex-wrap items-center gap-1.5">
                            {entry.isOneWay && <Badge>ONE-WAY</Badge>}
                            {entry.isEphemeral && <Badge>EPHEMERAL</Badge>}
                            {entry.isDeceased && <Badge>DECEASED</Badge>}
                            <ChatBubbleTimestamp
                              sequence={entry.sequence}
                              onJump={onNavigateToSequence}
                            />
                          </div>
                        </div>

                        {entry.verbatimTextKnown && entry.verbatimText ? (
                          <blockquote className="m-0 break-words border-s-2 border-s-[var(--tone)] bg-card px-3 py-2 text-sm leading-relaxed text-foreground">
                            {entry.verbatimText}
                          </blockquote>
                        ) : (
                          <>
                            <p className="m-0 break-words text-sm leading-relaxed text-muted-foreground">
                              {entry.summary}
                            </p>
                            <p className="m-0 font-mono text-[0.6875rem] text-muted-foreground/75">
                              Summary only · verbatim text unrecorded
                            </p>
                          </>
                        )}
                      </ChatBubbleMessage>
                    </ChatBubble>
                  ))}
                </ChatMessageList>
              )}

              <footer
                className="flex items-center gap-2 rounded border border-border bg-muted px-3 py-2"
                aria-label="Chat channel status"
              >
                {activeChannel.isDeceased ? (
                  <Skull className="size-3.5 shrink-0 text-[var(--tone)]" aria-hidden="true" />
                ) : activeChannel.isEphemeral || activeChannel.isOneWay ? (
                  <ShieldAlert className="size-3.5 shrink-0 text-[var(--tone)]" aria-hidden="true" />
                ) : (
                  <Lock className="size-3.5 shrink-0 text-[var(--tone)]" aria-hidden="true" />
                )}
                <span className="break-words font-mono text-xs text-muted-foreground">
                  {activeChannel.composerStatusText}
                </span>
              </footer>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
