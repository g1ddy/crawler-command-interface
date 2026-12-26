import type {
  ChatChannelKind,
  ProjectedChatChannel,
  ProjectedMessageEntry,
} from "../../../app/domain/types.ts";

export type MessageChannelFilter = "all" | ChatChannelKind;

export interface DerivedChannelCard {
  channelId: string;
  kind: ChatChannelKind;
  kindLabel: string;
  label: string;
  participants: string[];
  participantsLabel: string;
  directionLabel: string;
  isOneWay: boolean;
  isEphemeral: boolean;
  unlockedAtSequence: number;
  isUnlockedAtCurrentSequence: boolean;
  note?: string;
}

export interface DerivedMessageCard {
  messageId: string;
  sequence: number;
  channelId: string;
  channelKind: ChatChannelKind;
  channelKindLabel: string;
  channelLabel: string;
  sender: string;
  recipients: string[];
  routeLabel: string;
  directionLabel: string;
  isOneWay: boolean;
  isEphemeral: boolean;
  summary: string;
  verbatimTextKnown: boolean;
  verbatimText?: string;
  isAuthoredAtCurrentSequence: boolean;
}

export interface DerivedMessageFilterOption {
  id: MessageChannelFilter;
  label: string;
  count: number;
}

export interface DerivedMessagesPresentation {
  sequence: number;
  effectiveFilter: MessageChannelFilter;
  filterOptions: DerivedMessageFilterOption[];
  channels: DerivedChannelCard[];
  entries: DerivedMessageCard[];
  totalChannelCount: number;
  totalMessageCount: number;
  hasChannels: boolean;
  hasEntries: boolean;
  badgeLabel: string;
}

const CHANNEL_KIND_LABELS: Record<ChatChannelKind, string> = {
  party: "PARTY CHAT",
  "admin-pr": "ADMIN / PR",
  manager: "MANAGER",
  quest: "QUEST CHAT",
  external: "EXTERNAL",
};

const CHANNEL_KIND_ORDER: readonly ChatChannelKind[] = [
  "party",
  "admin-pr",
  "manager",
  "quest",
  "external",
];

function formatChannelKind(kind: ChatChannelKind): string {
  return CHANNEL_KIND_LABELS[kind] ?? kind.toUpperCase();
}

export function deriveMessagesPresentation({
  messages,
  sequence,
  filterChannelKind = "all",
}: {
  messages?: {
    channels: readonly ProjectedChatChannel[];
    entries: readonly ProjectedMessageEntry[];
  };
  sequence: number;
  filterChannelKind?: MessageChannelFilter;
}): DerivedMessagesPresentation {
  const rawChannels = messages?.channels ?? [];
  const rawEntries = messages?.entries ?? [];

  const channelLabelById = new Map<string, string>();
  for (const channel of rawChannels) {
    channelLabelById.set(channel.channelId, channel.label);
  }

  const allChannels: DerivedChannelCard[] = rawChannels.map((channel) => ({
    channelId: channel.channelId,
    kind: channel.kind,
    kindLabel: formatChannelKind(channel.kind),
    label: channel.label,
    participants: [...channel.participants],
    participantsLabel:
      channel.participants.length > 0 ? channel.participants.join(" · ") : "Participants unrecorded",
    directionLabel: channel.direction === "one-way" ? "ONE-WAY" : "TWO-WAY",
    isOneWay: channel.direction === "one-way",
    isEphemeral: channel.ephemeral,
    unlockedAtSequence: channel.unlockedAtSequence,
    isUnlockedAtCurrentSequence: channel.unlockedAtSequence === sequence,
    note: channel.note,
  }));

  const allEntries: DerivedMessageCard[] = [...rawEntries]
    .sort((a, b) => b.sequence - a.sequence)
    .map((entry) => ({
      messageId: entry.messageId,
      sequence: entry.sequence,
      channelId: entry.channelId,
      channelKind: entry.channelKind,
      channelKindLabel: formatChannelKind(entry.channelKind),
      channelLabel: channelLabelById.get(entry.channelId) ?? formatChannelKind(entry.channelKind),
      sender: entry.sender,
      recipients: [...entry.recipients],
      routeLabel:
        entry.recipients.length > 0
          ? `${entry.sender} → ${entry.recipients.join(", ")}`
          : entry.sender,
      directionLabel: entry.direction === "one-way" ? "ONE-WAY" : "TWO-WAY",
      isOneWay: entry.direction === "one-way",
      isEphemeral: entry.ephemeral,
      summary: entry.summary,
      verbatimTextKnown: entry.verbatimTextKnown,
      verbatimText: entry.verbatimText,
      isAuthoredAtCurrentSequence: entry.sequence === sequence,
    }));

  const presentKinds = CHANNEL_KIND_ORDER.filter(
    (kind) =>
      allChannels.some((channel) => channel.kind === kind) ||
      allEntries.some((entry) => entry.channelKind === kind),
  );

  const effectiveFilter: MessageChannelFilter =
    filterChannelKind === "all" || presentKinds.includes(filterChannelKind)
      ? filterChannelKind
      : "all";

  const filterOptions: DerivedMessageFilterOption[] =
    presentKinds.length > 1
      ? [
          { id: "all", label: "ALL", count: allEntries.length },
          ...presentKinds.map((kind) => ({
            id: kind,
            label: formatChannelKind(kind),
            count: allEntries.filter((entry) => entry.channelKind === kind).length,
          })),
        ]
      : [];

  const channels =
    effectiveFilter === "all"
      ? allChannels
      : allChannels.filter((channel) => channel.kind === effectiveFilter);

  const entries =
    effectiveFilter === "all"
      ? allEntries
      : allEntries.filter((entry) => entry.channelKind === effectiveFilter);

  const channelWord = allChannels.length === 1 ? "CHANNEL" : "CHANNELS";
  const messageWord = allEntries.length === 1 ? "MESSAGE" : "MESSAGES";

  return {
    sequence,
    effectiveFilter,
    filterOptions,
    channels,
    entries,
    totalChannelCount: allChannels.length,
    totalMessageCount: allEntries.length,
    hasChannels: channels.length > 0,
    hasEntries: entries.length > 0,
    badgeLabel: `${allChannels.length} ${channelWord} · ${allEntries.length} ${messageWord}`,
  };
}
