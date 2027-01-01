import type { CrawlerEvent } from "../../../app/domain/types.ts";
import {
  FLOOR_MAP_DEFINITIONS,
  getFloorMapDefinition,
  type FloorMapDefinition,
  type MapNodeKind,
} from "./floor-maps-data.ts";

export interface DiscoveredMapNode {
  id: string;
  label: string;
  kind: MapNodeKind;
  x: number;
  y: number;
  discoveredAtSequence: number;
  floorLabel: string;
  note: string;
  eventSummary: string;
  isCurrentLocation: boolean;
}

export interface DiscoveredMapRoute {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: string;
}

export interface FloorMapTabOption {
  floor: number;
  label: string;
  discoveredCount: number;
  totalCount: number;
  hasChart: boolean;
}

export interface MapPresentation {
  eyebrow: string;
  title: string;
  currentReplayFloor: number;
  selectedFloor: number;
  floorOptions: FloorMapTabOption[];
  definition: FloorMapDefinition | null;
  discoveredNodes: DiscoveredMapNode[];
  discoveredRoutes: DiscoveredMapRoute[];
  totalNodesOnFloor: number;
  undiscoveredCount: number;
}

function formatPosition(position?: { floor?: number; book?: number; chapter?: number }): string {
  if (!position) return "FLOOR UNSTATED";
  const parts: string[] = [];
  if (typeof position.floor === "number") parts.push(`F${position.floor}`);
  if (typeof position.book === "number") parts.push(`B${position.book}`);
  if (typeof position.chapter === "number") parts.push(`Ch.${position.chapter}`);
  return parts.length > 0 ? parts.join(" · ") : "FLOOR UNSTATED";
}

function isFloorEntryEvent(event: CrawlerEvent): boolean {
  if (event.id === "evt-f1-entered") return true;
  const kind = (event as { kind?: string }).kind;
  return event.type === "NarrativeEvent" && kind === "floor-entered";
}

function resolveCurrentReplayFloor(scopedEvents: readonly CrawlerEvent[]): number {
  for (let i = scopedEvents.length - 1; i >= 0; i--) {
    if (!isFloorEntryEvent(scopedEvents[i])) continue;
    const floor = scopedEvents[i].position?.floor;
    if (typeof floor === "number" && floor >= 1) {
      return floor;
    }
  }
  return 1;
}

export function deriveMapPresentation({
  events,
  sequence,
  selectedFloorOverride,
}: {
  events: CrawlerEvent[];
  sequence: number;
  selectedFloorOverride?: number | null;
}): MapPresentation {
  const scopedEvents = events
    .filter((event) => event.sequence <= sequence)
    .sort((a, b) => a.sequence - b.sequence);

  const eventById = new Map<string, CrawlerEvent>();
  const reachedFloors = new Set<number>();
  for (const event of scopedEvents) {
    if (event.id) eventById.set(event.id, event);
    if (isFloorEntryEvent(event) && typeof event.position?.floor === "number") {
      reachedFloors.add(event.position.floor);
    }
  }

  const currentReplayFloor = resolveCurrentReplayFloor(scopedEvents);
  const floorOptions: FloorMapTabOption[] = FLOOR_MAP_DEFINITIONS.filter((def) =>
    reachedFloors.has(def.floor),
  ).map((def) => {
    const discovered = def.nodes.filter((n) => eventById.has(n.discoveredAtEventId)).length;
    return {
      floor: def.floor,
      label: `FLOOR ${def.floor}`,
      discoveredCount: discovered,
      totalCount: def.nodes.length,
      hasChart: true,
    };
  });

  // If the user hasn't picked an override, follow the current replay floor (or fall back to the highest charted floor if on Floor 4+)
  const preferredFloor =
    selectedFloorOverride !== undefined &&
    selectedFloorOverride !== null &&
    reachedFloors.has(selectedFloorOverride)
      ? selectedFloorOverride
      : currentReplayFloor;

  const definition = getFloorMapDefinition(preferredFloor) ?? null;

  if (!definition) {
    return {
      eyebrow: `FLOOR ${preferredFloor} · CARTOGRAPHY`,
      title: `Floor ${preferredFloor} Map`,
      currentReplayFloor,
      selectedFloor: preferredFloor,
      floorOptions,
      definition: null,
      discoveredNodes: [],
      discoveredRoutes: [],
      totalNodesOnFloor: 0,
      undiscoveredCount: 0,
    };
  }

  const rawDiscovered = definition.nodes
    .map((node) => {
      const ev = eventById.get(node.discoveredAtEventId);
      if (!ev) return null;
      return { node, ev };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .sort((a, b) => a.ev.sequence - b.ev.sequence);

  const latestSequence =
    rawDiscovered.length > 0 ? rawDiscovered[rawDiscovered.length - 1].ev.sequence : -1;

  const discoveredNodes: DiscoveredMapNode[] = rawDiscovered.map(({ node, ev }) => ({
    id: node.id,
    label: node.label,
    kind: node.kind,
    x: node.x,
    y: node.y,
    discoveredAtSequence: ev.sequence,
    floorLabel: formatPosition(ev.position),
    note: node.note,
    eventSummary: ev.summary,
    isCurrentLocation:
      preferredFloor === currentReplayFloor && ev.sequence === latestSequence,
  }));

  const discoveredById = new Map(discoveredNodes.map((n) => [n.id, n]));
  const discoveredRoutes: DiscoveredMapRoute[] = definition.routes
    .map((route) => {
      const from = discoveredById.get(route.fromNodeId);
      const to = discoveredById.get(route.toNodeId);
      if (!from || !to) return null;
      return {
        id: route.id,
        fromX: from.x,
        fromY: from.y,
        toX: to.x,
        toY: to.y,
        color: route.color,
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  return {
    eyebrow: `TACTICAL CARTOGRAPHY · ${definition.archetypeLabel}`,
    title: definition.title,
    currentReplayFloor,
    selectedFloor: preferredFloor,
    floorOptions,
    definition,
    discoveredNodes,
    discoveredRoutes,
    totalNodesOnFloor: definition.nodes.length,
    undiscoveredCount: Math.max(0, definition.nodes.length - discoveredNodes.length),
  };
}
