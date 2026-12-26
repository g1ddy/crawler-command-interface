import type {
  ChatChannelSpec,
  CrawlerState,
  MessageSpec,
  TimelineEvidence,
} from '../types.ts';

export function applyChatChannelUnlocked(
  state: CrawlerState,
  event: Record<string, unknown>,
  sequence: number,
): void {
  const channel = event.channel as ChatChannelSpec | undefined;
  if (!channel?.channelId) return;

  const existing = state.messages.channels.find((c) => c.channelId === channel.channelId);
  if (existing) {
    const mergedParticipants = Array.from(
      new Set([...existing.participants, ...(channel.participants ?? [])]),
    );
    existing.participants = mergedParticipants;
    if (channel.label) existing.label = channel.label;
    if (channel.note) existing.note = channel.note;
    return;
  }

  state.messages.channels.push({
    channelId: channel.channelId,
    kind: channel.kind,
    label: channel.label,
    participants: [...(channel.participants ?? [])],
    direction: channel.direction ?? 'two-way',
    ephemeral: Boolean(channel.ephemeral),
    unlockedAtSequence: sequence,
    note: channel.note,
  });
}

export function applyMessageReceived(
  state: CrawlerState,
  event: Record<string, unknown>,
  sequence: number,
): void {
  const message = event.message as MessageSpec | undefined;
  if (!message?.messageId) return;

  const evidence = Array.isArray(event.evidence) ? (event.evidence as TimelineEvidence[]) : [];
  state.messages.entries.push({
    messageId: message.messageId,
    sequence,
    channelId: message.channelId,
    channelKind: message.channelKind,
    sender: message.sender,
    recipients: [...(message.recipients ?? [])],
    direction: message.direction ?? 'two-way',
    ephemeral: Boolean(message.ephemeral),
    summary: message.summary,
    verbatimTextKnown: Boolean(message.verbatimTextKnown),
    verbatimText: message.verbatimText,
    evidence,
  });
}
