import { useMemo, type ComponentProps } from "react";
import type {
  InventoryItem,
  ProjectedEquipmentObservation,
  ProjectedItemObservation,
  ProjectedObservationValue,
} from "../../../app/domain/types";
import type { CrawlerSession } from "../../application/crawler-session";
import type { ReplayCommandCallbacks } from "../../application/replay-presentation";
import { deriveStatBreakdown } from "../../features/crawler/public.ts";
import { StatInspectorModal } from "../../features/crawler/public.tsx";
import { FloorRules } from "../../features/floor/public.tsx";
import { ItemProvenanceDrawer } from "../../features/inventory/public.tsx";
import {
  TelemetryInspectorModal,
  TimelineEvidence,
  TimelineHistory,
} from "../../features/timeline/public.tsx";
import { TimelineControls } from "../replay/TimelineControls";
import { ModalBoundary } from "../../shared/ui/ModalBoundary";
import { TimelineToolsModal } from "../tools/TimelineToolsModal";

type Reading = ProjectedObservationValue | ProjectedItemObservation | ProjectedEquipmentObservation;

/** Feature-owned inspectors composed here, not inside the layout frame. */
export function WorkspaceOverlays({
  snapshot,
  commands,
  inspectStat,
  closeStat,
  inspectObservation,
  closeObservation,
  onInspectObservation,
  provenanceItem,
  closeProvenance,
  showFloorRules,
  closeFloorRules,
  showTimelineHistory,
  closeHistory,
  showTimelineEvidence,
  closeEvidence,
  showTimelinePanel,
  closeTimelinePanel,
  replayCommands,
  tools,
}: {
  snapshot: Pick<
    CrawlerSession["snapshot"],
    | "projectedState"
    | "events"
    | "sources"
    | "currentSeq"
    | "selectedFloorOrdinal"
    | "projectedObservations"
    | "replayPresentation"
  >;
  commands: Pick<CrawlerSession["commands"], "selectSequence">;
  inspectStat: string | null;
  closeStat: () => void;
  inspectObservation: Reading | null;
  closeObservation: () => void;
  onInspectObservation: (reading: Reading) => void;
  provenanceItem: InventoryItem | null;
  closeProvenance: () => void;
  showFloorRules: boolean;
  closeFloorRules: () => void;
  showTimelineHistory: boolean;
  closeHistory: () => void;
  showTimelineEvidence: boolean;
  closeEvidence: () => void;
  showTimelinePanel: boolean;
  closeTimelinePanel: () => void;
  replayCommands: ReplayCommandCallbacks;
  tools: ComponentProps<typeof TimelineToolsModal> | null;
}) {
  const { projectedState, events, sources, currentSeq, selectedFloorOrdinal, projectedObservations } = snapshot;
  const breakdown = useMemo(
    () => (inspectStat ? deriveStatBreakdown(projectedState, inspectStat) : null),
    [projectedState, inspectStat],
  );
  const historyProps = {
    events,
    sources,
    sequence: currentSeq,
    selectedFloorOrdinal,
    onNavigateToSequence: commands.selectSequence,
    isModal: true,
  };
  return (
    <>
      {showFloorRules && (
        <ModalBoundary label="Floor rules" onClose={closeFloorRules}>
          <FloorRules {...historyProps} onClose={closeFloorRules} />
        </ModalBoundary>
      )}
      {showTimelineHistory && (
        <ModalBoundary label="Timeline history" onClose={closeHistory}>
          <TimelineHistory {...historyProps} recentLogs={projectedState.recentLogs} onClose={closeHistory} />
        </ModalBoundary>
      )}
      {showTimelineEvidence && (
        <ModalBoundary label="Timeline evidence" onClose={closeEvidence}>
          <TimelineEvidence
            observations={projectedObservations}
            sequence={currentSeq}
            sources={sources}
            onInspectObservation={onInspectObservation}
            onClose={closeEvidence}
            isModal
          />
        </ModalBoundary>
      )}
      {breakdown && (
        <ModalBoundary label="Stat provenance" onClose={closeStat}>
          <StatInspectorModal breakdown={breakdown} onClose={closeStat} />
        </ModalBoundary>
      )}
      {provenanceItem && (
        <ModalBoundary label="Item provenance" onClose={closeProvenance}>
          <ItemProvenanceDrawer
            item={provenanceItem}
            events={events}
            selectedSequence={currentSeq}
            onClose={closeProvenance}
            onNavigateToSequence={commands.selectSequence}
          />
        </ModalBoundary>
      )}
      {inspectObservation && (
        <ModalBoundary label="Telemetry provenance" onClose={closeObservation}>
          <TelemetryInspectorModal observation={inspectObservation} sources={sources} onClose={closeObservation} />
        </ModalBoundary>
      )}
      <TimelineControls
        open={showTimelinePanel}
        model={snapshot.replayPresentation}
        commands={replayCommands}
        onClose={closeTimelinePanel}
      />
      {tools && (
        <ModalBoundary label="System tools" onClose={tools.onClose}>
          <TimelineToolsModal {...tools} />
        </ModalBoundary>
      )}
    </>
  );
}
