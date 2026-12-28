import type {
  AttributeName,
  CrawlerState,
  ProjectedObservationsState,
  ProjectedObservationValue,
  ActiveEffect,
} from "../../../app/domain/types";
import { getStatBreakdown, type StatBreakdown } from "../../../app/domain/stats.ts";
import type { PresentationTone } from "../../presentation/semantic/public.ts";
import {
  displayedReadingAuthority,
  selectDisplayedReading,
  type DisplayAuthority,
} from "../timeline/public.ts";
import { groupConditions } from "./health/condition-presentation.ts";

export type { StatBreakdown };

export interface DerivedAttributePresentation {
  name: AttributeName;
  color: "red" | "green" | "yellow" | "blue" | "purple";
  tone: PresentationTone;
  value: number | undefined;
  meterPercent: number | null;
  causalValue: number | undefined;
  observation?: ProjectedObservationValue;
  displayAuthority: DisplayAuthority;
}

export interface DerivedVitalPresentation {
  name: string;
  current: number | null;
  maximum: number | null;
  formattedCurrent: string;
  formattedMaximum: string;
  percent: number | null;
  causalValue: number | null;
  observation?: ProjectedObservationValue;
  displayAuthority: DisplayAuthority;
  color: "red" | "blue" | "yellow";
  tone: PresentationTone;
}

export interface DerivedCrawlerPresentation {
  sequence: number;
  name: string;
  portraitInitial: string;
  crawlerNumber?: string;
  race: string;
  class: string;
  level: number | null | undefined;
  xp: number | undefined;
  maxXp: number | undefined;
  xpPercent: number | undefined;
  xpObservation?: ProjectedObservationValue;
  xpAuthority: DisplayAuthority;
  availablePoints: number | undefined;
  availablePointsObservation?: ProjectedObservationValue;
  availablePointsAuthority: DisplayAuthority;
  canAllocatePoints: boolean;
  sharedAttributesObservation?: ProjectedObservationValue;
  sharedAttributesAuthority?: DisplayAuthority;
  hasSharedAttributesEvidence: boolean;
  attributes: DerivedAttributePresentation[];
  vitals: DerivedVitalPresentation[];
  effects: {
    beneficial: ActiveEffect[];
    harmful: ActiveEffect[];
    injuries: ActiveEffect[];
    other: ActiveEffect[];
    status: "known-empty" | "established" | "unavailable";
  };
}

const ATTRIBUTE_CONFIGS: Array<[AttributeName, "red" | "green" | "yellow" | "blue" | "purple", PresentationTone]> = [
  ["Strength", "red", "danger"],
  ["Dexterity", "green", "positive"],
  ["Constitution", "yellow", "warning"],
  ["Intelligence", "blue", "info"],
  ["Charisma", "purple", "accent"],
];

export function deriveStatBreakdown(state: CrawlerState, statName: string): StatBreakdown {
  return getStatBreakdown(state, statName);
}

export function deriveCrawlerPresentation(
  state: Pick<CrawlerState, "crawler" | "effects" | "effectStateAuthority" | "sequence" | "causalProvenance">,
  observations: Pick<ProjectedObservationsState, "xpProgress" | "attributes" | "condition">,
): DerivedCrawlerPresentation {
  const crawler = state.crawler;
  const trimmedName = crawler.name?.trim();
  const name = trimmedName || "—";
  const portraitInitial = trimmedName ? trimmedName.charAt(0).toUpperCase() : "—";
  const crawlerNumber = crawler.crawlerNumber != null ? String(crawler.crawlerNumber) : undefined;

  const level = selectDisplayedReading(crawler.level, observations.xpProgress.level?.value, state.causalProvenance.level);
  const xp = selectDisplayedReading(crawler.xp, observations.xpProgress.xp?.value, state.causalProvenance.xp);
  const maxXp = selectDisplayedReading(crawler.maxXp, observations.xpProgress.maxXp?.value, state.causalProvenance.maxXp);
  const xpAuthority = displayedReadingAuthority(crawler.xp, observations.xpProgress.xp?.value, state.causalProvenance.xp);
  const xpObservation = observations.xpProgress.xp || observations.xpProgress.maxXp;

  const hasAvailablePointsEvidence =
    observations.attributes.availableAttributePoints?.value !== undefined ||
    state.causalProvenance.availableAttributePoints !== undefined;

  const availablePoints = hasAvailablePointsEvidence
    ? selectDisplayedReading(
        crawler.availableAttributePoints,
        observations.attributes.availableAttributePoints?.value,
        state.causalProvenance.availableAttributePoints,
      )
    : undefined;

  const availablePointsAuthority = displayedReadingAuthority(
    crawler.availableAttributePoints,
    observations.attributes.availableAttributePoints?.value,
    state.causalProvenance.availableAttributePoints,
  );
  const availablePointsObservation = observations.attributes.availableAttributePoints;
  // Action availability must follow both the displayed value and causal state.
  // If the selected replay observation says 0, the live causal value must not
  // re-enable allocation; conversely, an observation-only snapshot without a
  // causal point balance cannot be mutated by AttributeModified commands.
  const canAllocatePoints =
    availablePoints != null &&
    availablePoints > 0 &&
    (crawler.availableAttributePoints ?? 0) > 0;

  const xpPercent =
    xp != null && maxXp != null && Number(maxXp) > 0
      ? Math.max(0, Math.min(100, Math.round((Number(xp) / Number(maxXp)) * 100)))
      : undefined;

  const attributesMap = crawler.attributes || {};
  const causalAttributesMap = state.causalProvenance?.attributes || {};
  const attributes: DerivedAttributePresentation[] = ATTRIBUTE_CONFIGS.map(([name, color, tone]) => {
    const obs = observations.attributes[name];
    const val = selectDisplayedReading(attributesMap[name], obs?.value, causalAttributesMap[name]);
    const auth = displayedReadingAuthority(attributesMap[name], obs?.value, causalAttributesMap[name]);
    return {
      name,
      color,
      tone,
      value: val,
      meterPercent: val != null ? Math.max(0, Math.min(100, Number(val) * 2)) : null,
      causalValue: attributesMap[name],
      observation: obs,
      displayAuthority: auth,
    };
  });

  const firstAuth = attributes[0]?.displayAuthority;
  const firstObs = attributes[0]?.observation;
  const allSameAuth = attributes.length === 5 && attributes.every((a) => a.displayAuthority === firstAuth);
  let hasSharedAttributesEvidence = false;
  let sharedAttributesObservation: ProjectedObservationValue | undefined = undefined;
  let sharedAttributesAuthority: DisplayAuthority | undefined = undefined;

  if (allSameAuth) {
    if (firstAuth === "observation") {
      const allHaveObs = attributes.every((a) => a.observation !== undefined);
      if (allHaveObs) {
        const getObsKey = (o?: ProjectedObservationValue) =>
          o ? `${o.sequence}:${o.status}:${(o.referenceObservationIds || []).join(",")}` : "";
        const firstKey = getObsKey(firstObs);
        const allSameObs = attributes.every((a) => getObsKey(a.observation) === firstKey);
        if (allSameObs) {
          hasSharedAttributesEvidence = true;
          sharedAttributesObservation = firstObs;
          sharedAttributesAuthority = "observation";
        }
      }
    } else if (firstAuth === "causal") {
      const firstCausalSeq = causalAttributesMap[attributes[0].name];
      if (firstCausalSeq !== undefined) {
        const allSameCausal = attributes.every(
          (attribute) =>
            causalAttributesMap[attribute.name] === firstCausalSeq,
        );

        if (allSameCausal) {
          hasSharedAttributesEvidence = true;
          sharedAttributesAuthority = "causal";
        }
      }
    }
  }

  const condition = crawler.condition || {};
  const causalConditionMap = state.causalProvenance?.condition || {};
  const vitalVal = (key: keyof typeof condition): number | null => {
    const val = selectDisplayedReading(condition[key], observations.condition[key]?.value ?? null, causalConditionMap[key]);
    return val !== undefined ? val : null;
  };
  const vitalAuth = (key: "currentHealth" | "currentMana" | "currentStamina") =>
    displayedReadingAuthority(condition[key], observations.condition[key]?.value, causalConditionMap[key]);

  const buildVital = (
    name: string,
    currentKey: "currentHealth" | "currentMana" | "currentStamina",
    maxKey: "maxHealth" | "maxMana" | "maxStamina",
    color: "red" | "blue" | "yellow",
    tone: PresentationTone,
  ): DerivedVitalPresentation => {
    const current = vitalVal(currentKey);
    const maximum = vitalVal(maxKey);
    const percent =
      maximum !== null && current !== null && maximum > 0
        ? Math.max(0, Math.min(100, Math.round((current / maximum) * 100)))
        : null;
    return {
      name,
      current,
      maximum,
      formattedCurrent: current !== null ? current.toLocaleString() : "—",
      formattedMaximum: maximum !== null ? maximum.toLocaleString() : "—",
      percent,
      causalValue: condition[currentKey] ?? null,
      observation: observations.condition[currentKey] || observations.condition[maxKey],
      displayAuthority: vitalAuth(currentKey),
      color,
      tone,
    };
  };

  const vitals: DerivedVitalPresentation[] = [
    buildVital("HEALTH", "currentHealth", "maxHealth", "red", "danger"),
    buildVital("MANA", "currentMana", "maxMana", "blue", "info"),
    buildVital("STAMINA", "currentStamina", "maxStamina", "yellow", "warning"),
  ];

  const groupedEffects = groupConditions(state.effects);
  // An empty initializer is not evidence that the crawler has no active effects.
  // Expiring a tracked effect also does not prove that the complete list is empty.
  if (state.effectStateAuthority !== 'established') {
    groupedEffects.status = 'unavailable';
  } else if (groupedEffects.beneficial.length + groupedEffects.harmful.length + groupedEffects.injuries.length + groupedEffects.other.length === 0) {
    groupedEffects.status = 'known-empty';
  }

  return {
    sequence: state.sequence,
    name,
    portraitInitial,
    crawlerNumber,
    race: crawler.race || "—",
    class: crawler.class || "—",
    level,
    xp,
    maxXp,
    xpPercent,
    xpObservation,
    xpAuthority,
    availablePoints,
    availablePointsObservation,
    availablePointsAuthority,
    canAllocatePoints,
    sharedAttributesObservation,
    sharedAttributesAuthority,
    hasSharedAttributesEvidence,
    attributes,
    vitals,
    effects: groupedEffects,
  };
}
