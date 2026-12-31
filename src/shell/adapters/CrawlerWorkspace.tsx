"use client";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { ActiveFeatureView } from "../ActiveFeatureView";
import { PersistentHud } from "../hud/PersistentHud";
import { CountdownEvidenceModal } from "../../features/timeline/public.tsx";
import { LiveAnnouncer } from "../../shared/ui/LiveAnnouncer";
import { ModalBoundary } from "../../shared/ui/ModalBoundary";
import { deriveHudComposition } from "../hud/public.ts";
import { deriveNotificationsPresentation } from "../../features/notifications/public.ts";
import { derivePetPresentationSummary } from "../../features/pet/public.ts";
import {
  availableRootViews,
  deriveNavigationContract,
  getCurrentLocationSearch,
  getServerLocationSearch,
  pushTabUrl,
  replaceTabUrl,
  resolveRootView,
  resolveTabFromSearch,
  subscribeTabUrl,
} from "../navigation/public";
import { RootNavigation } from "../navigation/RootNavigation";
import { ReplaySurface } from "../replay/ReplaySurface";
import { WorkspaceOverlays } from "../overlays/WorkspaceOverlays";
import { ShellFrame } from "../ShellFrame";
import { findCapabilityUnlockBoundary } from "../../application/capabilities";
import type { CrawlerSession } from "../../application/crawler-session";

import type {
  InventoryItem,
  ProjectedEquipmentObservation,
  ProjectedItemObservation,
  ProjectedObservationValue,
} from "../../../app/domain/types";
import type { RootView } from "../navigation/public";
import type { EquipmentSlot } from "../../application/crawler-action-contracts";

/** Composition adapter for existing features; the replaceable frame only receives slots. */
export function CrawlerWorkspace({
  session: { snapshot, commands },
  toastMessage,
  setToastMessage,
}: {
  session: {
    snapshot: Pick<
      CrawlerSession["snapshot"],
      | "timelineDoc"
      | "events"
      | "sources"
      | "currentSeq"
      | "selectedFloorOrdinal"
      | "isLive"
      | "projectedState"
      | "projectedObservations"
      | "projectedNotifications"
      | "liveState"
      | "capabilities"
      | "activeCountdown"
      | "replayPresentation"
      | "floorHudTitle"
      | "floorHudOrdinal"
    >;
    commands: Pick<
      CrawlerSession["commands"],
      | "selectSequence"
      | "returnToLive"
      | "replayCommands"
      | "actions"
      | "exportJson"
      | "importJson"
      | "resetTimeline"
    >;
  };
  toastMessage: string | null;
  setToastMessage: (message: string | null) => void;
}) {
  const {
    timelineDoc,
    events,
    sources,
    currentSeq,
    selectedFloorOrdinal,
    isLive,
    projectedState,
    projectedObservations,
    projectedNotifications,
    liveState,
    capabilities,
    activeCountdown,
    replayPresentation,
    floorHudTitle,
    floorHudOrdinal,
  } = snapshot;

  const locationSearch = useSyncExternalStore(
    subscribeTabUrl,
    getCurrentLocationSearch,
    getServerLocationSearch,
  );
  const { view: resolvedView, shouldReplaceUrl } = resolveTabFromSearch(locationSearch);
  const isActiveViewLocked = !capabilities[resolvedView];
  const unlockBoundary = useMemo(
    () => (isActiveViewLocked ? findCapabilityUnlockBoundary(timelineDoc, resolvedView) : null),
    [isActiveViewLocked, timelineDoc, resolvedView],
  );

  useEffect(() => {
    if (shouldReplaceUrl) {
      replaceTabUrl(resolvedView);
    }
  }, [shouldReplaceUrl, resolvedView]);

  const [inspectStat, setInspectStat] = useState<string | null>(null);
  const [inspectObservation, setInspectObservation] = useState<
    | ProjectedObservationValue
    | ProjectedItemObservation
    | ProjectedEquipmentObservation
    | null
  >(null);
  const [provenanceItem, setProvenanceItem] = useState<InventoryItem | null>(null);
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [showFloorRules, setShowFloorRules] = useState(false);
  const [showTimelineHistory, setShowTimelineHistory] = useState(false);
  const [showTimelineEvidence, setShowTimelineEvidence] = useState(false);
  const [showCountdownEvidence, setShowCountdownEvidence] = useState(false);
  const [showTimelinePanel, setShowTimelinePanel] = useState(false);
  const [inventoryFilter, setInventoryFilter] = useState("ALL ITEMS");
  const [equipmentSlot, setEquipmentSlot] = useState<EquipmentSlot>("TORSO");

  const transitionView = useCallback(
    (nextView: RootView) => {
      const targetView = resolveRootView(nextView, capabilities);
      if (targetView === resolvedView) return;
      const canTransition =
        typeof document !== "undefined" &&
        typeof document.startViewTransition === "function" &&
        !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (!canTransition) {
        pushTabUrl(targetView);
        return;
      }
      document.startViewTransition(() => {
        flushSync(() => pushTabUrl(targetView));
      });
    },
    [capabilities, resolvedView],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        target?.closest('input, textarea, select, [contenteditable="true"], dialog, [role="dialog"]')
      )
        return;
      if (
        inspectStat ||
        inspectObservation ||
        provenanceItem ||
        showJsonModal ||
        showFloorRules ||
        showTimelineHistory ||
        showTimelineEvidence ||
        showCountdownEvidence
      )
        return;
      const destination = availableRootViews(capabilities)[Number(event.key) - 1];
      if (destination) transitionView(destination);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    inspectStat,
    inspectObservation,
    provenanceItem,
    showJsonModal,
    showFloorRules,
    showTimelineHistory,
    showTimelineEvidence,
    showCountdownEvidence,
    capabilities,
    transitionView,
  ]);

  const notificationsSummary = useMemo(() => {
    const presentation = deriveNotificationsPresentation({
      notifications: projectedNotifications,
      sequence: currentSeq,
    });
    return {
      totalNotificationsCount: presentation.totalCount,
      currentSequenceNotificationCount: presentation.currentSequenceNotificationCount,
      hasActiveAlerts: presentation.hasActiveAlerts,
      latestNotificationTitle: presentation.latestNotificationTitle,
      latestNotificationMessage: presentation.latestNotificationMessage,
    };
  }, [projectedNotifications, currentSeq]);

  const prevIsLiveRef = useRef(isLive);
  const prevSeqRef = useRef(currentSeq);

  // eslint-disable-next-line react-hooks/refs
  const prevIsLive = prevIsLiveRef.current;
  // eslint-disable-next-line react-hooks/refs
  const prevSeq = prevSeqRef.current;

  const isLivePetTransition = isLive && prevIsLive && currentSeq > prevSeq;

  const petSummary = useMemo(
    () =>
      derivePetPresentationSummary({
        pets: projectedState.pets,
        events,
        currentSeq,
        isLivePetTransition,
      }),
    [projectedState.pets, events, currentSeq, isLivePetTransition]
  );

  useEffect(() => {
    prevIsLiveRef.current = isLive;
    prevSeqRef.current = currentSeq;
  }, [isLive, currentSeq]);

  const composition = useMemo(
    () =>
      deriveHudComposition({
        projectedObservations,
        projectedState,
        activeCountdown,
        sequence: currentSeq,
        floorHudTitle,
        selectedFloorOrdinal: floorHudOrdinal ?? (selectedFloorOrdinal === "all" ? undefined : selectedFloorOrdinal),
        notificationsSummary,
        petSummary,
        activeView: resolvedView,
      }),
    [
      projectedObservations,
      projectedState,
      activeCountdown,
      currentSeq,
      floorHudTitle,
      selectedFloorOrdinal,
      floorHudOrdinal,
      notificationsSummary,
      petSummary,
      resolvedView,
    ]
  );

  const navigationContract = useMemo(
    () =>
      deriveNavigationContract({
        capabilities,
        activeView: resolvedView,
        notificationsSummary,
      }),
    [capabilities, resolvedView, notificationsSummary]
  );

  const handleExportJson = useCallback(() => {
    commands.exportJson();
  }, [commands]);

  const handleImportJson = useCallback(() => {
    setImportError(null);
    const result = commands.importJson(jsonText);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    setShowJsonModal(false);
    setToastMessage("✓ Imported timeline successfully");
  }, [commands, jsonText, setToastMessage]);

  const handleReset = useCallback(() => {
    commands.resetTimeline();
    setShowJsonModal(false);
    setToastMessage("🔄 Reset timeline to default fixture");
  }, [commands, setToastMessage]);

  const openTools = useCallback(() => {
    setImportError(null);
    setJsonText("");
    setShowJsonModal(true);
  }, []);

  const handleJsonTextChange = useCallback((value: string) => {
    setJsonText(value);
    setImportError(null);
  }, []);

  const replayCommandsWithInspect = useMemo(
    () => ({
      ...commands.replayCommands,
      selectSequence: commands.selectSequence,
      returnToLive: commands.returnToLive,
      openFloorRules: () => {
        setShowTimelinePanel(false);
        setShowFloorRules(true);
      },
      openTimelineHistory: () => {
        setShowTimelinePanel(false);
        setShowTimelineHistory(true);
      },
      openTimelineEvidence: () => {
        setShowTimelinePanel(false);
        setShowTimelineEvidence(true);
      },
      openCountdownEvidence: () => {
        setShowTimelinePanel(false);
        setShowCountdownEvidence(true);
      },
      inspectObservation: setInspectObservation,
    }),
    [commands.replayCommands, commands.selectSequence, commands.returnToLive]
  );

  return (
    <ShellFrame
      isLive={isLive}
      hud={
        <PersistentHud
          composition={composition}
          state={projectedState}
          countdown={activeCountdown}
          floorTitle={floorHudTitle}
          onInspectCountdown={() => setShowCountdownEvidence(true)}
          onOpenNotifications={() => transitionView("notifications")}
        />
      }
      navigation={
        <RootNavigation
          active={resolvedView}
          set={transitionView}
          capabilities={capabilities}
          onOpenTimeline={() => setShowTimelinePanel(true)}
          onOpenTools={openTools}
          isTimelineOpen={showTimelinePanel}
          timelinePanelId="timeline-controls-panel"
          contract={navigationContract.primaryNavigation}
        />
      }
      replay={
        <ReplaySurface
          model={replayPresentation}
          commands={replayCommandsWithInspect}
        />
      }
      feedback={
        <LiveAnnouncer
          politeMessage={null}
          toastMessage={toastMessage}
          onDismissToast={() => setToastMessage(null)}
        />
      }
      overlays={
        <>
          {showCountdownEvidence && activeCountdown && (
            <ModalBoundary label="Countdown evidence" onClose={() => setShowCountdownEvidence(false)}>
              <CountdownEvidenceModal
                countdown={activeCountdown}
                onClose={() => setShowCountdownEvidence(false)}
                onNavigateToSequence={commands.selectSequence}
              />
            </ModalBoundary>
          )}
          <WorkspaceOverlays
            snapshot={snapshot}
            commands={commands}
            inspectStat={inspectStat}
            closeStat={() => setInspectStat(null)}
            inspectObservation={inspectObservation}
            closeObservation={() => setInspectObservation(null)}
            onInspectObservation={setInspectObservation}
            provenanceItem={provenanceItem}
            closeProvenance={() => setProvenanceItem(null)}
            showFloorRules={showFloorRules}
            closeFloorRules={() => setShowFloorRules(false)}
            showTimelineHistory={showTimelineHistory}
            closeHistory={() => setShowTimelineHistory(false)}
            showTimelineEvidence={showTimelineEvidence}
            closeEvidence={() => setShowTimelineEvidence(false)}
            showTimelinePanel={showTimelinePanel}
            closeTimelinePanel={() => setShowTimelinePanel(false)}
            replayCommands={replayCommandsWithInspect}
            tools={
              showJsonModal
                ? {
                    jsonText,
                    importError,
                    onJsonTextChange: handleJsonTextChange,
                    onImport: handleImportJson,
                    onExport: handleExportJson,
                    onReset: handleReset,
                    onClose: () => setShowJsonModal(false),
                  }
                : null
            }
          />
        </>
      }
    >
      <ActiveFeatureView
        view={resolvedView}
        state={projectedState}
        liveState={liveState}
        observations={projectedObservations}
        projectedNotifications={projectedNotifications}
        sources={sources}
        events={events}
        sequence={currentSeq}
        isLive={isLive}
        isLocked={isActiveViewLocked}
        unlockBoundary={unlockBoundary}
        onSelectView={transitionView}
        provenanceItem={provenanceItem}
        setProvenanceItem={setProvenanceItem}
        inventoryFilter={inventoryFilter}
        setInventoryFilter={setInventoryFilter}
        equipmentSlot={equipmentSlot}
        setEquipmentSlot={setEquipmentSlot}
        onNavigateToSequence={commands.selectSequence}
        actions={commands.actions}
        onInspectObservation={setInspectObservation}
        onInspectStat={setInspectStat}
      />
    </ShellFrame>
  );
}
