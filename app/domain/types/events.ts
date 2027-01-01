import type {
  PatronInfo,
  RewardSpec,
  TimelineEvidence,
} from './catalogs.ts';
import type { QuantityValue, TimelinePosition } from './observations.ts';

export type EventCategory = 'loot' | 'combat' | 'skills' | 'quest' | 'levelup' | 'system';

export interface SpoilerScope {
  book?: number;
  chapter?: number;
  floor?: number;
}

export interface TimelineItem {
  instanceId: string;
  itemId?: string;
  name: string;
  category: 'equipment' | 'consumable' | 'quest-item' | 'crafting' | 'box' | 'weapon' | 'tool' | 'document' | 'vehicle' | 'miscellaneous';
  rarity?: import('./catalogs.ts').ItemRarity;
  quantity: QuantityValue;
  maxStack?: number;
  slot?: string;
  description?: string;
  stats?: Record<string, number>;
  requirements?: Record<string, number | string>;
  sourceDescription?: string;
  durability?: { current: number; max: number };
  owner?: 'carl' | 'donut' | 'party';
}

export interface TimelineAchievement {
  id: string;
  title: string;
  recipient?: 'carl' | 'donut' | 'party';
  sourceTitle?: string;
  description?: string;
  repeatCount?: number;
  reward?: RewardSpec[];
}

export interface TimelineEntitlement {
  id: string;
  name: string;
  location?: string;
  description?: string;
}

export interface SpellAcquisitionSource {
  kind: 'crawler-menu' | 'loot-box' | 'equipment' | 'dungeon-book';
  name: string;
  /** Present only when a spell is granted by a particular equipped item. */
  itemInstanceId?: string;
}

/** Magic is deliberately modeled separately from ordinary crawler skills. */
export interface Spell {
  spellId: string;
  name: string;
  owner: 'carl' | 'donut';
  abilityKind: 'spell';
  acquisitionSource: SpellAcquisitionSource;
  level?: number;
  manaCost?: string;
  castDelay?: string;
  cooldown?: string;
  duration?: string;
  target?: string;
  description?: string;
}

/** A sourced crawler roster. It deliberately excludes pets and social groups. */
export interface PartyMember {
  crawlerId: string;
  name: string;
  role: 'leader' | 'member';
}

export interface Party {
  partyId: string;
  name: string;
  members: PartyMember[];
}

export type NotificationKind = 'achievement' | 'progression' | 'skill' | 'quest' | 'reward' | 'system' | 'floor';
export type NotificationSeverity = 'info' | 'success' | 'warning' | 'critical';
export interface NotificationDelivery {
  delivered: true;
  kind: NotificationKind;
  severity: NotificationSeverity;
  title?: string;
  message?: string;
}

export interface TimelineEventBase {
  id: string;
  sequence: number;
  type: string;
  position: TimelinePosition;
  summary: string;
  spoilerScope?: SpoilerScope;
  causationId?: string;
  correlationId?: string;
  evidence: TimelineEvidence[];
  /** Omitted for authored events; runtime actions never claim story evidence. */
  origin?: 'user-runtime';
  notificationDelivery?: NotificationDelivery;
  effects?: import('./state.ts').ActiveEffect[];
  effectStateAuthority?: 'unestablished' | 'established';
}

export interface AchievementUnlockedEvent extends TimelineEventBase {
  type: 'AchievementUnlocked';
  achievementId?: string;
  achievement?: TimelineAchievement;
}

export interface ItemAcquiredEvent extends TimelineEventBase {
  type: 'ItemAcquired';
  item: TimelineItem;
}

export interface CraftingProvenance {
  workstation?: string;
  inputs?: string[];
  recipeSource?: string;
}

export interface ItemCraftedEvent extends TimelineEventBase {
  type: 'ItemCrafted';
  item: TimelineItem;
  crafting?: CraftingProvenance;
}

export interface ItemConsumedEvent extends TimelineEventBase {
  type: 'ItemConsumed';
  itemInstanceId: string;
  quantity?: QuantityValue;
  outcome?: string;
  healthRestored?: number;
  manaRestored?: number;
}

export interface ItemDiscardedEvent extends TimelineEventBase {
  type: 'ItemDiscarded';
  itemInstanceId: string;
  quantity?: QuantityValue;
  reason?: string;
}

export interface ItemQuantityChangedEvent extends TimelineEventBase {
  type: 'ItemQuantityChanged';
  itemInstanceId: string;
  delta: number;
  quantity?: QuantityValue;
  reason?: string;
}

export interface ItemEquippedEvent extends TimelineEventBase {
  type: 'ItemEquipped';
  itemInstanceId: string;
  slot?: string;
}

export interface ItemUnequippedEvent extends TimelineEventBase {
  type: 'ItemUnequipped';
  itemInstanceId: string;
  slot?: string;
}

export interface PermanentEntitlementGrantedEvent extends TimelineEventBase {
  type: 'PermanentEntitlementGranted';
  entitlement: TimelineEntitlement;
}

export interface SpellGrantedEvent extends TimelineEventBase {
  type: 'SpellGranted';
  spell: Spell;
}

export interface PartyFormedEvent extends TimelineEventBase {
  type: 'PartyFormed';
  party: Party;
}

export interface PartyMemberJoinedEvent extends TimelineEventBase {
  type: 'PartyMemberJoined';
  member: PartyMember;
  promoteToLeader?: boolean;
}

export interface PartyMemberLeftEvent extends TimelineEventBase {
  type: 'PartyMemberLeft';
  crawlerId: string;
  newLeaderCrawlerId?: string;
}

export type PetOrigin = 'surface-origin' | 'dungeon-origin';
export type PetClassification = 'pet-class' | 'dungeon-familiar' | 'crawler' | 'animal-companion';
export type PetHostility = 'hostile' | 'non-hostile';
export type PetBondState = 'unbonded' | 'bonded';

export interface PetSpec {
  petId: string;
  name?: string;
  species: string;
  title?: string;
  origin: PetOrigin;
  classification: PetClassification;
  hostility: PetHostility;
  bondState: PetBondState;
  bondHolderCrawlerId?: string;
}

export interface PetAcquiredEvent extends TimelineEventBase {
  type: 'PetAcquired';
  pet: PetSpec;
}

export interface PetHostilityChangedEvent extends TimelineEventBase {
  type: 'PetHostilityChanged';
  petId: string;
  hostility: PetHostility;
}

export interface PetBondedEvent extends TimelineEventBase {
  type: 'PetBonded';
  petId: string;
  bondHolderCrawlerId: string;
  name?: string;
  title?: string;
}

export interface PetClassificationChangedEvent extends TimelineEventBase {
  type: 'PetClassificationChanged';
  petId: string;
  classification: PetClassification;
  reason?: string;
}

export interface PetItemEquippedEvent extends TimelineEventBase {
  type: 'PetItemEquipped';
  petId: string;
  itemInstanceId?: string;
  name: string;
  slot?: string;
}

export interface PetUpdatedEvent extends TimelineEventBase {
  type: 'PetUpdated';
  petId: string;
  level?: number;
  deployment?: 'active' | 'contained' | 'stored' | 'unknown';
  conditionStatus?: string;
  title?: string;
}

export interface NarrativeEvent extends TimelineEventBase {
  type: 'NarrativeEvent';
  kind: 'floor-entered' | 'floor-exited' | 'floor-collapsed' | 'encounter-started' | 'encounter-resolved' | 'episode-released' | 'rule-changed' | 'location-discovered' | 'dialogue' | 'choice-made' | 'transformation' | 'party-changed' | 'other';
  entities?: string[];
}

export type NarrativeEventKind = NarrativeEvent['kind'];

export interface LevelChangedEvent extends TimelineEventBase {
  type: 'LevelChanged';
  level: number;
  previousLevel?: number;
  reason?: string;
}

export interface AttributeModifiedEvent extends TimelineEventBase {
  type: 'AttributeModified';
  attribute: string;
  delta: number;
  source?: string;
  reason?: string;
  isAllocation?: boolean;
}

export interface ConditionChangedEvent extends TimelineEventBase {
  type: 'ConditionChanged';
  currentHealth?: number;
  maxHealth?: number;
  healthDelta?: number;
  currentMana?: number;
  maxMana?: number;
  manaDelta?: number;
  currentStamina?: number;
  maxStamina?: number;
  staminaDelta?: number;
  reason?: string;
}

export interface XPChangedEvent extends TimelineEventBase {
  type: 'XPChanged';
  xp?: number;
  xpDelta?: number;
  maxXp?: number;
  reason?: string;
}

export interface QuestUpdatedEvent extends TimelineEventBase {
  type: 'QuestUpdated';
  questId: string;
  title?: string;
  urgency?: 'URGENT' | 'STANDARD' | 'COMPLETED';
  goals?: string[];
  rewards?: string;
  status: 'active' | 'completed' | 'failed';
}

export interface SkillGrantedEvent extends TimelineEventBase {
  type: 'SkillGranted';
  skillId: string;
  name: string;
  owner?: 'carl' | 'donut';
  rank?: string;
  icon?: string;
  description?: string;
  cooldown?: string;
  category?: 'combat' | 'utility' | 'passive';
  cost?: string;
  synergies?: string[];
  modifier?: string;
  levelsGained?: number;
}

export interface CrawlerRegisteredEvent extends TimelineEventBase {
  type: 'CrawlerRegistered';
  crawlerId?: string;
  name: string;
  crawlerNumber?: string | number;
  race?: string;
}

export type ChatChannelKind = 'party' | 'admin-pr' | 'manager' | 'quest' | 'external';

export interface ChatChannelSpec {
  channelId: string;
  kind: ChatChannelKind;
  label: string;
  participants: string[];
  direction?: 'two-way' | 'one-way';
  ephemeral?: boolean;
  note?: string;
}

export interface MessageSpec {
  messageId: string;
  channelId: string;
  channelKind: ChatChannelKind;
  sender: string;
  recipients: string[];
  direction?: 'two-way' | 'one-way';
  ephemeral?: boolean;
  summary: string;
  verbatimTextKnown?: boolean;
  verbatimText?: string;
}

export interface ChatChannelUnlockedEvent extends TimelineEventBase {
  type: 'ChatChannelUnlocked';
  channel: ChatChannelSpec;
}

export interface MessageReceivedEvent extends TimelineEventBase {
  type: 'MessageReceived';
  message: MessageSpec;
}

export interface RaceClassSelectedEvent extends TimelineEventBase {
  type: 'RaceClassSelected';
  crawlerId?: string;
  race?: string;
  class?: string;
}

export interface HotlistUpdatedEvent extends TimelineEventBase {
  type: 'HotlistUpdated';
  hotlist?: string[];
  skillId?: string;
  index?: number;
}

export interface EffectExpiredEvent extends TimelineEventBase {
  type: 'EffectExpired';
  effectId: string;
  reason?: string;
}

export interface CountdownResetEvent extends TimelineEventBase {
  type: 'CountdownReset';
  countdownId: string;
  newRemainingSeconds?: number;
  phase?: string;
  reason?: string;
}

export interface CountdownPausedEvent extends TimelineEventBase {
  type: 'CountdownPaused';
  countdownId: string;
  phase?: string;
  reason?: string;
}

export interface CountdownResumedEvent extends TimelineEventBase {
  type: 'CountdownResumed';
  countdownId: string;
  phase?: string;
  reason?: string;
}

export interface CountdownPhaseChangedEvent extends TimelineEventBase {
  type: 'CountdownPhaseChanged';
  countdownId: string;
  fromPhase?: string;
  toPhase?: string;
  newRemainingSeconds?: number;
  reason?: string;
}

export interface BroadcastUpdatedEvent extends TimelineEventBase {
  type: 'BroadcastUpdated';
  viewers?: number;
  viewerDelta?: string;
  followers?: number;
  fameRank?: string;
  sponsorInterest?: boolean;
  patrons?: PatronInfo[];
  favorites?: (string | PatronInfo)[];
  metrics?: Record<string, unknown>;
}

export type TimelineEvent =
  | AchievementUnlockedEvent
  | ItemAcquiredEvent
  | ItemCraftedEvent
  | ItemConsumedEvent
  | ItemDiscardedEvent
  | ItemQuantityChangedEvent
  | ItemEquippedEvent
  | ItemUnequippedEvent
  | PermanentEntitlementGrantedEvent
  | SkillGrantedEvent
  | SpellGrantedEvent
  | PartyFormedEvent
  | PartyMemberJoinedEvent
  | PartyMemberLeftEvent
  | PetAcquiredEvent
  | PetHostilityChangedEvent
  | PetBondedEvent
  | PetClassificationChangedEvent
  | PetItemEquippedEvent
  | PetUpdatedEvent
  | NarrativeEvent
  | CrawlerRegisteredEvent
  | ChatChannelUnlockedEvent
  | MessageReceivedEvent
  | LevelChangedEvent
  | RaceClassSelectedEvent
  | AttributeModifiedEvent
  | ConditionChangedEvent
  | XPChangedEvent
  | QuestUpdatedEvent
  | HotlistUpdatedEvent
  | EffectExpiredEvent
  | CountdownResetEvent
  | CountdownPausedEvent
  | CountdownResumedEvent
  | CountdownPhaseChangedEvent
  | BroadcastUpdatedEvent
  | LeaderboardPublishedEvent
  | SponsorshipUpdatedEvent
  | TimelineEventBase;

export interface LeaderboardEntry {
  rank: number;
  crawlerName: string;
  crawlerId?: string;
  level?: number;
  bountyGold?: number;
  tied?: boolean;
}

export interface LeaderboardPublishedEvent extends TimelineEventBase {
  type: 'LeaderboardPublished';
  status: 'draft' | 'official';
  label: string;
  entries: LeaderboardEntry[];
  note?: string;
}

export type SponsorshipRecipient = 'carl' | 'donut' | 'katia';
export type SponsorshipStatus = 'active' | 'voided' | 'ended';

export interface SponsorshipUpdatedEvent extends TimelineEventBase {
  type: 'SponsorshipUpdated';
  sponsorshipId: string;
  recipient: SponsorshipRecipient;
  slot: 1 | 2 | 3;
  sponsorName: string;
  organization?: string;
  status: SponsorshipStatus;
  benefits?: string;
  obligations?: string;
  note?: string;
}

export interface FloorEventItemRef {
  instanceId: string;
  itemId: string;
  quantity: import('./observations.ts').QuantityObject;
  owner?: 'carl' | 'donut' | 'party';
}

/** Authoritative list of floor event discriminators. */
export const FLOOR_EVENT_TYPES = [
  'NarrativeEvent',
  'CrawlerRegistered',
  'ChatChannelUnlocked',
  'MessageReceived',
  'AchievementUnlocked',
  'ItemAcquired',
  'ItemCrafted',
  'ItemConsumed',
  'ItemDiscarded',
  'ItemQuantityChanged',
  'ItemEquipped',
  'ItemUnequipped',
  'ItemLocked',
  'ItemUnlocked',
  'ItemLockToggled',
  'ItemRepaired',
  'PermanentEntitlementGranted',
  'SpellGranted',
  'PartyFormed',
  'PartyMemberJoined',
  'PartyMemberLeft',
  'PetAcquired',
  'PetHostilityChanged',
  'PetBonded',
  'PetClassificationChanged',
  'PetItemEquipped',
  'PetUpdated',
  'LevelChanged',
  'AttributeModified',
  'ConditionChanged',
  'XPChanged',
  'QuestUpdated',
  'HotlistUpdated',
  'EffectApplied',
  'EffectExpired',
  'SkillGranted',
  'RaceClassSelected',
  'CountdownReset',
  'CountdownPaused',
  'CountdownResumed',
  'CountdownPhaseChanged',
  'BroadcastUpdated',
  'LeaderboardPublished',
  'SponsorshipUpdated',
] as const;

/** Event discriminators accepted by the authored/generated floor contracts. */
export type FloorEventType = typeof FLOOR_EVENT_TYPES[number];

/** Closed set of event discriminators that are explicitly projection-neutral for CrawlerState. */
export type ProjectionNeutralEventType =
  | 'NarrativeEvent'
  | 'CountdownReset'
  | 'CountdownPaused'
  | 'CountdownResumed'
  | 'CountdownPhaseChanged';

/** Closed set of event discriminators expected to participate in state projection reducers. */
export type ProjectedEventType = Exclude<FloorEventType, ProjectionNeutralEventType>;

interface FloorEventCommon {
  id: string;
  order: number;
  position: TimelinePosition;
  summary: string;
  correlationId?: string;
  causationId?: string;
  evidence: TimelineEvidence[];
  achievementId?: string;
  item?: FloorEventItemRef;
  crafting?: CraftingProvenance;
  entitlement?: TimelineEntitlement;
  spell?: Spell;
  party?: Party;
  pet?: PetSpec;
  channel?: ChatChannelSpec;
  message?: MessageSpec;
  petId?: string;
  hostility?: PetHostility;
  bondHolderCrawlerId?: string;
  classification?: PetClassification;
  itemInstanceId?: string;
  slot?: string;
  level?: number;
  previousLevel?: number;
  skillId?: string;
  name?: string;
  crawlerNumber?: string | number;
  owner?: 'carl' | 'donut';
  icon?: string;
  rank?: string;
  description?: string;
  cooldown?: string;
  category?: 'combat' | 'utility' | 'passive';
  modifier?: string;
  levelsGained?: number;
  race?: string;
  class?: string;
  crawlerId?: string;
  effectId?: string;
  effectType?: 'good' | 'bad' | 'injury' | 'other';
  effects?: import('./state.ts').ActiveEffect[];
  effectStateAuthority?: 'unestablished' | 'established';
  notificationDelivery?: NotificationDelivery;
  durationSeconds?: number;
  statModifiers?: Record<string, number>;
  viewers?: number;
  viewerDelta?: string;
  followers?: number;
  fameRank?: string;
  sponsorInterest?: boolean;
  attribute?: string;
  delta?: number;
  source?: string;
  reason?: string;
  isAllocation?: boolean;
  currentHealth?: number;
  maxHealth?: number;
  healthDelta?: number;
  currentMana?: number;
  maxMana?: number;
  manaDelta?: number;
  currentStamina?: number;
  maxStamina?: number;
  staminaDelta?: number;
  xp?: number;
  xpDelta?: number;
  maxXp?: number;
  quantity?: QuantityValue;
  outcome?: string;
  healthRestored?: number;
  manaRestored?: number;
  questId?: string;
  title?: string;
  urgency?: 'URGENT' | 'STANDARD' | 'COMPLETED';
  goals?: string[];
  rewards?: string;
  status?: 'active' | 'completed' | 'failed';
  hotlist?: string[];
  index?: number;
  countdownId?: string;
  newRemainingSeconds?: number;
  phase?: string;
  fromPhase?: string;
  toPhase?: string;
  patrons?: PatronInfo[];
  favorites?: (string | PatronInfo)[];
  metrics?: Record<string, unknown>;
}

type NonNarrativeFloorEventType = Exclude<FloorEventType, 'NarrativeEvent'>;

/**
 * Floor authoring is schema-shaped: NarrativeEvent always carries an authored
 * kind. The compiler preserves it rather than inventing a fallback value.
 */
export type FloorEventBase =
  | (FloorEventCommon & {
      type: 'NarrativeEvent';
      kind: NarrativeEventKind;
    })
  | (FloorEventCommon & {
      type: NonNarrativeFloorEventType;
      kind?: never;
    });

type WithoutOrder<T> = T extends unknown ? Omit<T, 'order'> : never;
export type RawFloorEvent = WithoutOrder<FloorEventBase>;

// UI State Types
export interface BaseEvent {
  sequence: number;
  occurred_at: string; // Floor time string e.g., "04:17:32"
  recorded_at?: string; // ISO string
  causation_id?: string;
  correlation_id?: string;
  summary: string;
  category: EventCategory;
}

export interface CrawlerEventAdapter extends BaseEvent {
  id?: string;
  type: string;
  position: TimelinePosition;
  notificationDelivery?: NotificationDelivery;
  achievement?: TimelineAchievement;
  [key: string]: unknown;
}

export type CrawlerEvent = CrawlerEventAdapter;
