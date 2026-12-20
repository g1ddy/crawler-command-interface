import { getNarrativePresentation } from "../../../app/domain/narrative-presentation.ts";
import type { NarrativeEventKind } from "../../../app/domain/types.ts";

export interface DerivedSequenceBadgePresentation {
  group: string;
  terminal: boolean;
  icon: string;
  labelUpper: string;
  accessibleLabel: string;
  className: string;
}

export function deriveSequenceBadgePresentation(
  kind: NarrativeEventKind | string | undefined,
): DerivedSequenceBadgePresentation {
  const presentation = getNarrativePresentation(kind);
  return {
    group: presentation.group,
    terminal: Boolean(presentation.terminal),
    icon: presentation.icon,
    labelUpper: presentation.label.toUpperCase(),
    accessibleLabel: presentation.accessibleLabel,
    className: `sequence-badge sequence-${presentation.group} ${presentation.terminal ? "terminal" : ""}`,
  };
}
