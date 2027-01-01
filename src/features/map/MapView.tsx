"use client";
import { useMemo, useState } from "react";
import type { CrawlerEvent } from "../../../app/domain/types";
import { FeatureHeader } from "../../shared/ui/FeatureHeader";
import { Panel } from "../../shared/ui/Panel";
import {
  deriveMapPresentation,
  type DiscoveredMapNode,
} from "./map-presentation";
import type { MapNodeKind } from "./floor-maps-data";
import styles from "./MapView.module.css";

const NODE_GLYPH: Record<MapNodeKind, string> = {
  entrance: "▼",
  "safe-room": "✚",
  guild: "⬡",
  boss: "☠",
  landmark: "◆",
  stairwell: "◎",
};

function resolvePublicAssetUrl(relativePath: string): string {
  const baseUrl =
    (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";
  const cleanBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return `${cleanBase}${relativePath.replace(/^\//, "")}`;
}

export interface MapViewProps {
  events: CrawlerEvent[];
  sequence: number;
  onNavigateToSequence: (sequence: number) => void;
}

export function MapView({ events, sequence, onNavigateToSequence }: MapViewProps) {
  const [floorOverride, setFloorOverride] = useState<number | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const presentation = useMemo(
    () => deriveMapPresentation({ events, sequence, selectedFloorOverride: floorOverride }),
    [events, sequence, floorOverride],
  );

  const activeNode: DiscoveredMapNode | null = useMemo(() => {
    if (presentation.discoveredNodes.length === 0) return null;
    if (selectedNodeId) {
      const match = presentation.discoveredNodes.find((n) => n.id === selectedNodeId);
      if (match) return match;
    }
    return presentation.discoveredNodes[presentation.discoveredNodes.length - 1];
  }, [presentation.discoveredNodes, selectedNodeId]);

  const handleSelectFloor = (floor: number) => {
    setFloorOverride(floor);
    setSelectedNodeId(null);
  };

  return (
    <section
      className={styles.wrapper}
      aria-label="Floor Map"
      data-testid="map-view"
    >
      <FeatureHeader eyebrow={presentation.eyebrow} title={presentation.title} />

      <div className={styles.floorToolbar}>
        <div className={styles.floorChips} role="group" aria-label="Select charted floor map">
          {presentation.floorOptions.map((opt) => (
            <button
              key={opt.floor}
              type="button"
              className={styles.floorChip}
              aria-pressed={presentation.selectedFloor === opt.floor}
              onClick={() => handleSelectFloor(opt.floor)}
            >
              {opt.label} ({opt.discoveredCount}/{opt.totalCount})
            </button>
          ))}
        </div>
        {presentation.definition && (
          <span className={styles.discoveryCounter}>
            {presentation.discoveredNodes.length} OF {presentation.totalNodesOnFloor} LOCATIONS CHARTED AT SEQ #{sequence}
          </span>
        )}
      </div>

      {presentation.definition ? (
        <Panel title={presentation.definition.subtitle.toUpperCase()}>
          <p className={styles.archetypeNote}>{presentation.definition.archetypeNote}</p>

          <div className={styles.stageLayout}>
            <div className={styles.mapStage} data-testid="map-stage">
              {/* eslint-disable-next-line @next/next/no-img-element -- static Vite/Pages build requires native <img> */}
              <img
                src={resolvePublicAssetUrl(presentation.definition.imagePath)}
                alt={presentation.definition.imageAlt}
                className={styles.mapImage}
                decoding="async"
              />

              {presentation.discoveredRoutes.length > 0 && (
                <svg
                  className={styles.routeOverlay}
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {presentation.discoveredRoutes.map((route) => (
                    <line
                      key={route.id}
                      x1={route.fromX}
                      y1={route.fromY}
                      x2={route.toX}
                      y2={route.toY}
                      stroke={route.color}
                      strokeWidth="0.45"
                      strokeDasharray="1.4 0.9"
                      strokeOpacity="0.85"
                    />
                  ))}
                </svg>
              )}

              {presentation.discoveredNodes.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  className={styles.pinButton}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  data-kind={node.kind}
                  data-current={node.isCurrentLocation ? "true" : undefined}
                  aria-pressed={activeNode?.id === node.id}
                  aria-label={`${node.label} (${node.kind}, ${node.floorLabel})`}
                  onClick={() => setSelectedNodeId(node.id)}
                >
                  <span className={styles.pinCore} aria-hidden="true">
                    {NODE_GLYPH[node.kind]}
                  </span>
                </button>
              ))}
            </div>

            <div className={styles.inspector} data-testid="map-location-inspector">
              {activeNode ? (
                <>
                  <div className={styles.inspectorHeader}>
                    <h2 className={styles.inspectorTitle}>{activeNode.label}</h2>
                    <span className={styles.kindBadge}>{activeNode.kind}</span>
                  </div>
                  <p className={styles.inspectorNote}>{activeNode.note}</p>
                  <p className={styles.inspectorNote}>
                    <strong>Anchor Event:</strong> {activeNode.eventSummary}
                  </p>
                  <div className={styles.inspectorMeta}>
                    <span className={styles.floorTag}>{activeNode.floorLabel}</span>
                    <button
                      type="button"
                      className={styles.seqButton}
                      onClick={() => onNavigateToSequence(activeNode.discoveredAtSequence)}
                      aria-label={`Jump to ${activeNode.label} discovery at sequence ${activeNode.discoveredAtSequence}`}
                    >
                      JUMP TO SEQ #{activeNode.discoveredAtSequence}
                    </button>
                  </div>
                </>
              ) : (
                <p className={styles.emptyNotice}>
                  No locations discovered on Floor {presentation.selectedFloor} at SEQ #{sequence} yet. Scrub forward to chart this floor.
                </p>
              )}
            </div>
          </div>
        </Panel>
      ) : (
        <Panel title="FLOOR MAP NOT YET CHARTED">
          <p className={styles.emptyNotice}>
            Floor {presentation.selectedFloor} cartography is not yet loaded in this Floors 1–3 experiment. Select one of the charted Floors 1–3 buttons above to inspect their interactive maps.
          </p>
        </Panel>
      )}

      {presentation.discoveredNodes.length > 0 && (
        <Panel title="DISCOVERED LOCATIONS">
          <ul className={styles.locationList} role="list">
            {presentation.discoveredNodes.map((node) => (
              <li key={node.id}>
                <button
                  type="button"
                  className={styles.locationRow}
                  aria-pressed={activeNode?.id === node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                >
                  <span>
                    {NODE_GLYPH[node.kind]} {node.label}
                  </span>
                  <span className={styles.floorTag}>{node.floorLabel}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </section>
  );
}
