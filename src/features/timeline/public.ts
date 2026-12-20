/** Pure TypeScript public contract for the timeline feature (Node-safe, zero React/JSX/CSS). */
export {
  deriveCountdownEvidenceModalPresentation,
  deriveCountdownEvidencePresentation,
  deriveEvidencePresentation,
  deriveTelemetryInspectorPresentation,
  deriveTimelineEvidencePresentation,
  displayedReadingAuthority,
  evidenceConfidenceLabel,
  evidenceGlanceMarker,
  evidenceSummary,
  firstCountdownEvidenceSummary,
  formatEvidenceLocator,
  mapEvidenceToSemantics,
  selectDisplayedReading,
  type DerivedCountdownEvidenceModalPresentation,
  type DerivedCountdownReferencePointView,
  type DerivedTelemetryInspectorEvidenceItem,
  type DerivedTelemetryInspectorPresentation,
  type DerivedTimelineEvidencePresentation,
  type DerivedTimelineEvidenceRow,
  type DisplayAuthority,
  type EvidenceGlanceMarker,
  type EvidencePresentation,
  type EvidenceState,
} from "./evidence/evidencePresentation.ts";
export {
  deriveSequenceBadgePresentation,
  type DerivedSequenceBadgePresentation,
} from "./narrative-badge-presentation.ts";
export {
  deriveTimelineHistoryPresentation,
  type DerivedTimelineHistoryEntry,
  type DerivedTimelineHistoryPresentation,
  type TimelineRecentLog,
} from "./history/history-presentation.ts";
export {
  deriveTimelineDiagnosticsPresentation,
  type DerivedEventMarker,
  type DerivedObservationMarker,
  type TimelineFeedMode,
  type TimelineSemanticFilter,
} from "./diagnostics/diagnostics-presentation.ts";
