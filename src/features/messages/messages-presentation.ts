import type {
  ChatChannelKind,
  ProjectedChatChannel,
  ProjectedMessageEntry,
} from "../../../app/domain/types.ts";

export type MessageChannelFilter = "all" | ChatChannelKind;

export type ThreadGroupKey = "party" | "rooms" | "direct" | "admin";

export interface DerivedChannelCard {
  channelId: string;
  kind: ChatChannelKind;
  kindLabel: string;
  group: ThreadGroupKey;
  groupLabel: string;
  glyph: string;
  label: string;
  subtitleTag?: string;
  composerStatusText: string;
  participants: string[];
  participantsLabel: string;
  directionLabel: string;
  isOneWay: boolean;
  isEphemeral: boolean;
  isDeceased: boolean;
  isSynthesized: boolean;
  unlockedAtSequence: number;
  latestSequence: number;
  messageCount: number;
  isUnlockedAtCurrentSequence: boolean;
  hasActivityAtCurrentSequence: boolean;
  note?: string;
}

export interface DerivedThreadGroup {
  key: ThreadGroupKey;
  label: string;
  channels: DerivedChannelCard[];
}

export interface DerivedMessageCard {
  messageId: string;
  sequence: number;
  channelId: string;
  channelKind: ChatChannelKind;
  channelKindLabel: string;
  channelGlyph: string;
  channelLabel: string;
  sender: string;
  senderInitials: string;
  recipients: string[];
  routeLabel: string;
  directionLabel: string;
  bubbleVariant: "sent" | "received";
  isOneWay: boolean;
  isEphemeral: boolean;
  isDeceased: boolean;
  isFromCarl: boolean;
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
  effectiveChannelId: string | null;
  filterOptions: DerivedMessageFilterOption[];
  channels: DerivedChannelCard[];
  threadGroups: DerivedThreadGroup[];
  activeChannel: DerivedChannelCard | null;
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

const THREAD_GROUP_ORDER: readonly ThreadGroupKey[] = [
  "party",
  "rooms",
  "direct",
  "admin",
];

const THREAD_GROUP_LABELS: Record<ThreadGroupKey, string> = {
  party: "PARTY & MANAGER",
  rooms: "GROUP & QUEST ROOMS",
  direct: "DIRECT MESSAGES",
  admin: "ADMIN / PR",
};

function formatChannelKind(kind: ChatChannelKind): string {
  return CHANNEL_KIND_LABELS[kind] ?? kind.toUpperCase();
}

function formatDisplayLabel(rawLabel: string): string {
  return rawLabel
    .replace(/^(?:Admin\s+PR\s+Chat|Party\s+Chat|Group\s+Quest\s+Chat)\s*[—-]\s*/i, "")
    .trim();
}

function resolveThreadGroup(kind: ChatChannelKind, isExplicitChannel: boolean): ThreadGroupKey {
  if (kind === "party" || kind === "manager") return "party";
  if (kind === "admin-pr") return "admin";
  if (kind === "quest") return "rooms";
  return isExplicitChannel ? "rooms" : "direct";
}

function resolveSubtitleTag(kind: ChatChannelKind, group: ThreadGroupKey): string | undefined {
  // Only add a sub-tag when it disambiguates items inside the same sidebar group
  if (group === "rooms" && kind === "quest") return "QUEST";
  return undefined;
}

function resolveComposerStatusText(opts: {
  isDeceased: boolean;
  isOneWay: boolean;
  isEphemeral: boolean;
}): string {
  if (opts.isDeceased) return "Deceased crawler — archived final thread (read-only)";
  if (opts.isEphemeral || opts.isOneWay) {
    return "Admin-initiated / one-way channel — replies disabled";
  }
  return "Mental composition locked — read-only canon replay";
}

function resolveChannelGlyph(kind: ChatChannelKind, group: ThreadGroupKey, isDeceased: boolean): string {
  if (isDeceased) return "✝";
  if (kind === "party" || kind === "manager") return "◈";
  if (kind === "admin-pr") return "▲";
  if (group === "rooms") return "#";
  return "◉";
}

function computeInitials(name: string): string {
  const cleaned = name.replace(/\([^)]*\)/g, "").trim();
  if (/^carl\s*&\s*princess\s*donut$/i.test(cleaned)) return "CD";
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function isOutgoingSender(sender: string): boolean {
  const normalized = sender.trim().toLowerCase();
  return normalized === "carl" || normalized.startsWith("carl &");
}

function isDeceasedMessage(entry: ProjectedMessageEntry): boolean {
  const haystack = `${entry.summary} ${entry.verbatimText ?? ""}`.toLowerCase();
  return (
    haystack.includes("posthumous") ||
    haystack.includes("deceased crawlers") ||
    haystack.includes("moments before dying")
  );
}

function deriveSynthesizedLabel(entries: readonly ProjectedMessageEntry[], kind: ChatChannelKind): string {
  const selfNames = new Set(["carl", "princess donut", "carl & princess donut"]);
  for (const entry of entries) {
    if (!selfNames.has(entry.sender.toLowerCase())) {
      return entry.sender;
    }
    for (const recipient of entry.recipients) {
      if (!selfNames.has(recipient.toLowerCase())) {
        return recipient;
      }
    }
  }
  return entries[0]?.sender ?? formatChannelKind(kind);
}

export function deriveMessagesPresentation({
  messages,
  sequence,
  filterChannelKind = "all",
  selectedChannelId,
}: {
  messages?: {
    channels: readonly ProjectedChatChannel[];
    entries: readonly ProjectedMessageEntry[];
  };
  sequence: number;
  filterChannelKind?: MessageChannelFilter;
  selectedChannelId?: string | null;
}): DerivedMessagesPresentation {
  const rawChannels = messages?.channels ?? [];
  const rawEntries = messages?.entries ?? [];

  // Group entries by channelId in chronological order (oldest -> newest)
  const entriesByChannel = new Map<string, ProjectedMessageEntry[]>();
  const chronologicalRawEntries = [...rawEntries].sort((a, b) => a.sequence - b.sequence);
  for (const entry of chronologicalRawEntries) {
    const bucket = entriesByChannel.get(entry.channelId);
    if (bucket) {
      bucket.push(entry);
    } else {
      entriesByChannel.set(entry.channelId, [entry]);
    }
  }

  const explicitChannelIds = new Set(rawChannels.map((c) => c.channelId));
  const channelMap = new Map<string, DerivedChannelCard>();

  for (const channel of rawChannels) {
    const channelEntries = entriesByChannel.get(channel.channelId) ?? [];
    const group = resolveThreadGroup(channel.kind, true);
    const isDeceased = channelEntries.some(isDeceasedMessage);
    const isOneWay = channel.direction === "one-way";
    const isEphemeral = channel.ephemeral;
    const latestSeq =
      channelEntries.length > 0
        ? Math.max(channel.unlockedAtSequence, channelEntries[channelEntries.length - 1].sequence)
        : channel.unlockedAtSequence;

    channelMap.set(channel.channelId, {
      channelId: channel.channelId,
      kind: channel.kind,
      kindLabel: formatChannelKind(channel.kind),
      group,
      groupLabel: THREAD_GROUP_LABELS[group],
      glyph: resolveChannelGlyph(channel.kind, group, isDeceased),
      label: formatDisplayLabel(channel.label),
      subtitleTag: resolveSubtitleTag(channel.kind, group),
      composerStatusText: resolveComposerStatusText({ isDeceased, isOneWay, isEphemeral }),
      participants: [...channel.participants],
      participantsLabel:
        channel.participants.length > 0 ? channel.participants.join(" · ") : "Participants unrecorded",
      directionLabel: isOneWay ? "ONE-WAY" : "TWO-WAY",
      isOneWay,
      isEphemeral,
      isDeceased,
      isSynthesized: false,
      unlockedAtSequence: channel.unlockedAtSequence,
      latestSequence: latestSeq,
      messageCount: channelEntries.length,
      isUnlockedAtCurrentSequence: channel.unlockedAtSequence === sequence,
      hasActivityAtCurrentSequence:
        channel.unlockedAtSequence === sequence ||
        channelEntries.some((entry) => entry.sequence === sequence),
      note: channel.note,
    });
  }

  // Synthesize thread entries for 1:1 / ad-hoc channels that only appear in MessageReceived
  for (const [channelId, channelEntries] of entriesByChannel.entries()) {
    if (explicitChannelIds.has(channelId) || channelEntries.length === 0) continue;
    const first = channelEntries[0];
    const last = channelEntries[channelEntries.length - 1];
    const participantSet = new Set<string>();
    for (const entry of channelEntries) {
      participantSet.add(entry.sender);
      for (const r of entry.recipients) participantSet.add(r);
    }
    const participants = [...participantSet];
    const group = resolveThreadGroup(first.channelKind, false);
    const isDeceased = channelEntries.some(isDeceasedMessage);
    const isOneWay = channelEntries.every((entry) => entry.direction === "one-way");
    const isEphemeral = channelEntries.some((entry) => entry.ephemeral);

    channelMap.set(channelId, {
      channelId,
      kind: first.channelKind,
      kindLabel: formatChannelKind(first.channelKind),
      group,
      groupLabel: THREAD_GROUP_LABELS[group],
      glyph: resolveChannelGlyph(first.channelKind, group, isDeceased),
      label: formatDisplayLabel(deriveSynthesizedLabel(channelEntries, first.channelKind)),
      subtitleTag: resolveSubtitleTag(first.channelKind, group),
      composerStatusText: resolveComposerStatusText({ isDeceased, isOneWay, isEphemeral }),
      participants,
      participantsLabel:
        participants.length > 0 ? participants.join(" · ") : "Participants unrecorded",
      directionLabel: isOneWay ? "ONE-WAY" : "TWO-WAY",
      isOneWay,
      isEphemeral,
      isDeceased,
      isSynthesized: true,
      unlockedAtSequence: first.sequence,
      latestSequence: last.sequence,
      messageCount: channelEntries.length,
      isUnlockedAtCurrentSequence: first.sequence === sequence,
      hasActivityAtCurrentSequence: channelEntries.some((entry) => entry.sequence === sequence),
    });
  }

  const allChannels = [...channelMap.values()].sort((a, b) => {
    const groupDiff = THREAD_GROUP_ORDER.indexOf(a.group) - THREAD_GROUP_ORDER.indexOf(b.group);
    if (groupDiff !== 0) return groupDiff;
    return b.latestSequence - a.latestSequence;
  });

  const allEntries: DerivedMessageCard[] = chronologicalRawEntries.map((entry) => {
    const thread = channelMap.get(entry.channelId);
    const deceased = isDeceasedMessage(entry);
    const kind = entry.channelKind;
    const group = thread?.group ?? resolveThreadGroup(kind, explicitChannelIds.has(entry.channelId));
    const fromCarl = isOutgoingSender(entry.sender);
    return {
      messageId: entry.messageId,
      sequence: entry.sequence,
      channelId: entry.channelId,
      channelKind: kind,
      channelKindLabel: formatChannelKind(kind),
      channelGlyph: resolveChannelGlyph(kind, group, deceased),
      channelLabel: thread?.label ?? formatChannelKind(kind),
      sender: entry.sender,
      senderInitials: computeInitials(entry.sender),
      recipients: [...entry.recipients],
      routeLabel:
        entry.recipients.length > 0
          ? `${entry.sender} → ${entry.recipients.join(", ")}`
          : entry.sender,
      directionLabel: entry.direction === "one-way" ? "ONE-WAY" : "TWO-WAY",
      bubbleVariant: fromCarl ? "sent" : "received",
      isOneWay: entry.direction === "one-way",
      isEphemeral: entry.ephemeral,
      isDeceased: deceased,
      isFromCarl: fromCarl,
      summary: entry.summary,
      verbatimTextKnown: entry.verbatimTextKnown,
      verbatimText: entry.verbatimText,
      isAuthoredAtCurrentSequence: entry.sequence === sequence,
    };
  });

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

  const filteredChannels =
    effectiveFilter === "all"
      ? allChannels
      : allChannels.filter(
          (channel) =>
            channel.kind === effectiveFilter ||
            allEntries.some(
              (entry) =>
                entry.channelId === channel.channelId && entry.channelKind === effectiveFilter,
            ),
        );

  // Thread-first: always resolve to an active thread when any channel is available
  const defaultChannel =
    filteredChannels.find((channel) => channel.messageCount > 0) ?? filteredChannels[0] ?? null;
  const activeChannel =
    selectedChannelId &&
    filteredChannels.find((channel) => channel.channelId === selectedChannelId)
      ? (filteredChannels.find((channel) => channel.channelId === selectedChannelId) ?? null)
      : defaultChannel;
  const effectiveChannelId = activeChannel?.channelId ?? null;

  const threadGroups: DerivedThreadGroup[] = THREAD_GROUP_ORDER.map((key) => ({
    key,
    label: THREAD_GROUP_LABELS[key],
    channels: filteredChannels.filter((channel) => channel.group === key),
  })).filter((group) => group.channels.length > 0);

  const entries = activeChannel
    ? allEntries.filter((entry) => {
        if (entry.channelId !== activeChannel.channelId) return false;
        if (effectiveFilter !== "all" && entry.channelKind !== effectiveFilter) return false;
        return true;
      })
    : [];

  const channelWord = allChannels.length === 1 ? "THREAD" : "THREADS";
  const messageWord = allEntries.length === 1 ? "MESSAGE" : "MESSAGES";

  return {
    sequence,
    effectiveFilter,
    effectiveChannelId,
    filterOptions,
    channels: filteredChannels,
    threadGroups,
    activeChannel,
    entries,
    totalChannelCount: allChannels.length,
    totalMessageCount: allEntries.length,
    hasChannels: filteredChannels.length > 0,
    hasEntries: entries.length > 0,
    badgeLabel: `${allChannels.length} ${channelWord} · ${allEntries.length} ${messageWord}`,
  };
}
