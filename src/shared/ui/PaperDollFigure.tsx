"use client";
import type { CSSProperties } from "react";
import { cn } from "../lib/utils.ts";
import type {
  PaperDollAnatomy,
  PaperDollRarityTone,
  PaperDollSlotNode,
} from "./paper-doll-types.ts";

const VIEWBOX_DIMS: Record<PaperDollAnatomy, { width: number; height: number; stageClass: string }> = {
  humanoid: { width: 220, height: 416, stageClass: "h-[26rem]" },
  raptor: { width: 220, height: 260, stageClass: "h-[16.25rem]" },
  feline: { width: 220, height: 260, stageClass: "h-[16.25rem]" },
};

const RARITY_BORDER: Record<PaperDollRarityTone, string> = {
  legendary: "border-[var(--rarity-legendary)]",
  epic: "border-[var(--rarity-epic)]",
  gold: "border-[var(--amber-400)]",
  rare: "border-[var(--rarity-rare)]",
  silver: "border-[var(--slate-300)]",
  uncommon: "border-[var(--rarity-uncommon)]",
  common: "border-border",
  unknown: "border-border",
};

function regionStyle(slot: PaperDollSlotNode | undefined, isSelected: boolean): CSSProperties {
  if (isSelected) {
    return {
      fill: "rgb(92 196 182 / 0.32)",
      stroke: "var(--teal-300)",
      strokeWidth: 2,
    };
  }
  if (slot?.isOccupied) {
    return {
      fill: "rgb(92 196 182 / 0.16)",
      stroke: "var(--hud-text-author)",
      strokeWidth: 1.4,
    };
  }
  return {
    fill: "rgb(128 147 164 / 0.05)",
    stroke: "var(--slate-600)",
    strokeWidth: 1,
    strokeDasharray: "3 2",
  };
}

function renderAnatomyPaths(
  anatomy: PaperDollAnatomy,
  byId: Map<string, PaperDollSlotNode>,
  selectedSlotId?: string | null,
) {
  const rs = (id: string) => regionStyle(byId.get(id), selectedSlotId === id);

  if (anatomy === "humanoid") {
    return (
      <g>
        {/* Base body wireframe silhouette */}
        <path
          d="M110 18c16 0 26 12 26 28 0 11-5 21-13 25v10l32 14c10 5 16 14 19 26l14 68c1 8 2 18 0 28-2 8-8 10-12 5l-2-10-4-12-10-48-6 1v54l16 74 12 88c1 7 8 10 10 16 1 5-4 8-12 8h-16c-6 0-8-4-7-10l-12-78-22-74-22 74-12 78c1 6-1 10-7 10H54c-8 0-13-3-12-8 2-6 9-9 10-16l12-88 16-74v-54l-6-1-10 48-4 12-2 10c-4 5-10 3-12-5-2-10-1-20 0-28l14-68c3-12 9-21 19-26l32-14V71c-8-4-13-14-13-25 0-16 10-28 26-28Z"
          fill="rgb(19 24 30 / 0.72)"
          stroke="var(--slate-600)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        {/* Subtle centerline axis ticks */}
        <line x1="110" y1="10" x2="110" y2="404" stroke="var(--slate-750)" strokeWidth="0.75" strokeDasharray="3 4" />
        {/* HEAD / cranium */}
        <path d="M86 38c3-16 12-22 24-22s21 6 24 22l-4 3c-12-5-28-5-40 0l-4-3Z" style={rs("HEAD")} />
        {/* FACE / visor */}
        <rect x="92" y="44" width="36" height="14" rx="5" style={rs("FACE")} />
        {/* NECK / collar */}
        <path d="M96 72q14 10 28 0l4 10q-18 11-36 0l4-10Z" style={rs("NECK")} />
        {/* SPECIAL / right shoulder mount */}
        <path d="M138 86l22 9c7 4 11 10 13 18l-14 6c-3-8-8-14-17-16l-4-17Z" style={rs("SPECIAL")} />
        {/* TORSO / battle rattle vest */}
        <path d="M80 96l30 8 30-8 4 74-34 8-34-8 4-74Z" style={rs("TORSO")} />
        {/* WAIST / belt */}
        <rect x="75" y="176" width="70" height="14" rx="4" style={rs("WAIST")} />
        {/* WRISTS / forearm bracers */}
        <path d="M40 162l14 3-5 24-14-3 5-24Zm126 3l14-3 5 24-14 3-5-24Z" style={rs("WRISTS")} />
        {/* RING / right hand ring node */}
        <circle cx="184" cy="212" r="8" style={rs("RING")} />
        {/* LEGS / boxers */}
        <path d="M74 192h72l10 66-32 4-14-32-14 32-32-4 10-66Z" style={rs("LEGS")} />
        {/* KNEES / spiked kneepads */}
        <path d="M76 286l20-4 6 24-22 4-4-24Zm48-4l20 4-4 24-22-4 6-24Z" style={rs("KNEES")} />
        {/* FEET / barefoot + toe ring */}
        <path d="M68 370l18 2 4 18H56c0-9 5-16 12-20Zm66 2l18-2c7 4 12 11 12 20h-34l4-18Z" style={rs("FEET")} />
      </g>
    );
  }

  if (anatomy === "raptor") {
    return (
      <g>
        {/* Base Mongoliensis velociraptor profile silhouette */}
        <path
          d="M22 72c6-12 20-19 36-19 10 0 18 4 21 11 2 6-1 14-8 19l11 2c11 4 16 14 23 20 15 1 31 0 46 3l54 5c7 1 11 3 12 5-3 4-9 6-18 6l-46 5c-9 1-14 6-17 14 4 8 6 18 2 28l-8 19 8 24c4 3 10 4 11 8-1 4-8 4-17 3l-12-2-10-20 4-18-10-6c-4 9-5 19-4 28l6 15c2 5-2 9-9 8-5-1-8-6-7-12l-5-12-10 3c-2-5 1-10 6-12 2-12 1-23-4-32-10-3-18-10-23-19l-8-14c-8-1-16 1-22 6l-6-4c3-5 8-9 14-11l-7-15c-6-1-13-4-16-9-4-1-8-3-9-7 1-3 5-5 10-6l18-2-10-4c-6-1-10-2-11-5Z"
          fill="rgb(19 24 30 / 0.72)"
          stroke="var(--slate-600)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        {/* Feathered tail plume & crest detail */}
        <path d="M168 110c14-5 28-6 41-2M174 126c12 4 24 5 35 2M54 54l8-8m-1 9l8-6" stroke="var(--slate-500)" strokeWidth="1" fill="none" strokeLinecap="round" />
        {/* Eye */}
        <circle cx="54" cy="64" r="2.2" fill="var(--slate-300)" />
        {/* FANGS / toothed jaws */}
        <path d="M22 72l28 2 2 9-25 1c-5-2-7-6-5-12Z" style={rs("FANGS")} />
        {/* NECK / collar */}
        <path d="M62 88l22 7-7 19-21-8 6-18Z" style={rs("NECK")} />
        {/* BACK / saddle */}
        <path d="M98 102l42-1 8 18-12 10H98l-6-13 6-14Z" style={rs("BACK")} />
        {/* CLAWS / raised sickle talon & hindfeet */}
        <path d="M104 206h34l8 22h-42l-4-11 4-11Z" style={rs("CLAWS")} />
      </g>
    );
  }

  return (
    <g>
      {/* Base Persian feline profile silhouette */}
      <path
        d="M52 54l8-16 14 10c7-3 17-3 24 1l12-10 6 18c8 8 10 20 5 31 5 6 7 14 5 22 18 1 35 7 47 18 8-14 15-31 15-50 0-12 9-18 16-12 7 7 6 26-2 45-6 15-15 26-22 33 4 14 4 30-1 45l4 24c1 6-3 10-9 10h-14c-6 0-8-5-6-11l2-18h-12l-2 18c1 6-2 11-8 11h-12c-5 0-8-4-7-10l2-12-20 1-1 13c1 5-2 9-7 9H78c-6 0-9-4-7-10l4-20-6-22c-10-4-17-12-19-23-7-5-11-12-11-21 0-13 4-23 13-30Z"
        fill="rgb(19 24 30 / 0.72)"
        stroke="var(--slate-600)"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Eye & whisker hints */}
      <circle cx="64" cy="68" r="2.2" fill="var(--slate-300)" />
      <circle cx="80" cy="68" r="2.2" fill="var(--slate-300)" />
      {/* HEAD / crown & ears */}
      <path d="M52 52l8-14 14 9c7-2 17-2 24 1l12-9 6 15-12 6c-14-4-28-4-42 0l-10-8Z" style={rs("HEAD")} />
      {/* NECK / ruff collar */}
      <path d="M54 96q28 12 58-2l4 18q-34 15-66 0l4-16Z" style={rs("NECK")} />
      {/* TORSO / coat & back */}
      <path d="M100 116l52 6c10 12 12 28 6 44l-56-2-6-24 4-24Z" style={rs("TORSO")} />
      {/* FEET / paws & anklets */}
      <path d="M68 206h38l2 20H64l4-20Zm58 0h42l4 20h-48l2-20Z" style={rs("FEET")} />
    </g>
  );
}

export function PaperDollSilhouette({
  anatomy,
  slots,
  selectedSlotId,
  className,
  showLeaders = false,
}: {
  anatomy: PaperDollAnatomy;
  slots: readonly PaperDollSlotNode[];
  selectedSlotId?: string | null;
  className?: string;
  showLeaders?: boolean;
}) {
  const { width, height } = VIEWBOX_DIMS[anatomy];
  const byId = new Map(slots.map((s) => [s.id, s]));
  const leftSlots = slots.filter((s) => s.side === "left");
  const rightSlots = slots.filter((s) => s.side === "right");

  const renderLeaders = (list: PaperDollSlotNode[], side: "left" | "right") =>
    list.map((slot, idx) => {
      const edgeX = side === "left" ? 2 : width - 2;
      const edgeY = ((idx + 0.5) / Math.max(list.length, 1)) * height;
      const elbowX = side === "left" ? Math.max(18, slot.anchor.x - 28) : Math.min(width - 18, slot.anchor.x + 28);
      const isSelected = selectedSlotId === slot.id;
      const stroke = isSelected
        ? "var(--teal-300)"
        : slot.isOccupied
          ? "var(--hud-text-author)"
          : "var(--slate-600)";

      return (
        <g key={slot.id}>
          {showLeaders && (
            <path
              d={`M${slot.anchor.x} ${slot.anchor.y} L${elbowX} ${edgeY} L${edgeX} ${edgeY}`}
              fill="none"
              stroke={stroke}
              strokeWidth={isSelected ? 1.6 : 1}
              strokeDasharray={slot.isOccupied || isSelected ? undefined : "2 3"}
              opacity={isSelected ? 1 : slot.isOccupied ? 0.85 : 0.5}
            />
          )}
          <circle
            cx={slot.anchor.x}
            cy={slot.anchor.y}
            r={isSelected ? 4.5 : slot.isOccupied ? 3.2 : 2.4}
            fill={isSelected ? "var(--teal-300)" : slot.isOccupied ? "var(--hud-text-author)" : "var(--slate-850)"}
            stroke={isSelected ? "var(--hud-canvas-bg)" : stroke}
            strokeWidth={isSelected ? 1.2 : 1}
          />
        </g>
      );
    });

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      className={cn("block h-full w-full select-none", className)}
    >
      {/* Subtle tactical scan grid backdrop */}
      <defs>
        <pattern id={`pd-grid-${anatomy}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgb(67 82 98 / 0.18)" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect x="0" y="0" width={width} height={height} fill={`url(#pd-grid-${anatomy})`} rx="4" />
      {renderAnatomyPaths(anatomy, byId, selectedSlotId)}
      {renderLeaders(leftSlots, "left")}
      {renderLeaders(rightSlots, "right")}
    </svg>
  );
}

function SlotCard({
  slot,
  isSelected,
  onSelectSlot,
}: {
  slot: PaperDollSlotNode;
  isSelected: boolean;
  onSelectSlot?: (slotId: string) => void;
}) {
  const rarityClass = slot.rarity ? RARITY_BORDER[slot.rarity] : "border-border";
  const baseClasses = cn(
    "flex min-h-11 w-full min-w-0 flex-col justify-center gap-0.5 rounded border bg-card px-2.5 py-1.5 text-start transition-colors",
    slot.isObserved && !isSelected && "border-dashed",
    isSelected
      ? "border-primary bg-[var(--color-accent-surface)] shadow-[inset_0_0_0_1px_var(--hud-text-author)]"
      : slot.isOccupied
        ? rarityClass
        : "border-border bg-muted/70",
    onSelectSlot && "cursor-pointer hover:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  );

  const content = (
    <>
      <span className="flex min-w-0 justify-between gap-1.5 font-mono text-[0.6875rem] tracking-wider text-muted-foreground">
        <span className="truncate">
          {slot.codeLabel}
          {slot.isObserved && (
            <>
              {" "}
              <span className="text-primary" aria-label="observed">
                📡
              </span>
            </>
          )}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "shrink-0 text-[0.625rem]",
            isSelected || slot.isOccupied ? "text-primary" : "text-muted-foreground/50",
          )}
        >
          {slot.isOccupied ? "●" : "○"}
        </span>
      </span>
      <span className="flex min-w-0 justify-between gap-1">
        <span
          className={cn(
            "truncate text-xs font-medium",
            slot.isOccupied ? "text-foreground" : "text-muted-foreground/70",
          )}
        >
          {slot.itemName ?? "— Empty Slot"}
        </span>
        {slot.extraCount !== undefined && slot.extraCount > 0 && (
          <span className="shrink-0 rounded border border-border bg-muted px-1 font-mono text-[0.625rem] tabular-nums text-primary">
            +{slot.extraCount}
          </span>
        )}
      </span>
    </>
  );

  if (onSelectSlot) {
    return (
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={() => onSelectSlot(slot.id)}
        className={baseClasses}
      >
        {content}
      </button>
    );
  }

  return <div className={baseClasses}>{content}</div>;
}

export function PaperDollFigure({
  anatomy,
  slots,
  selectedSlotId,
  onSelectSlot,
  ariaLabel,
  className,
}: {
  anatomy: PaperDollAnatomy;
  slots: readonly PaperDollSlotNode[];
  selectedSlotId?: string | null;
  onSelectSlot?: (slotId: string) => void;
  ariaLabel: string;
  className?: string;
}) {
  const { stageClass } = VIEWBOX_DIMS[anatomy];
  const leftSlots = slots.filter((s) => s.side === "left");
  const rightSlots = slots.filter((s) => s.side === "right");

  return (
    <div
      className={cn("min-w-0 rounded border border-border bg-muted p-3", className)}
      role="group"
      aria-label={ariaLabel}
    >
      {/* Desktop 3-column tactical stage with aligned orthogonal CAD leader lines */}
      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)_13.75rem_minmax(0,1fr)] gap-0 @max-[760px]/workspace:hidden",
          stageClass,
        )}
      >
        <div className="grid h-full auto-rows-fr gap-1.5 py-1">
          {leftSlots.map((slot) => (
            <SlotCard
              key={slot.id}
              slot={slot}
              isSelected={selectedSlotId === slot.id}
              onSelectSlot={onSelectSlot}
            />
          ))}
        </div>

        <div className="h-full w-[13.75rem]">
          <PaperDollSilhouette
            anatomy={anatomy}
            slots={slots}
            selectedSlotId={selectedSlotId}
            showLeaders
          />
        </div>

        <div className="grid h-full auto-rows-fr gap-1.5 py-1">
          {rightSlots.map((slot) => (
            <SlotCard
              key={slot.id}
              slot={slot}
              isSelected={selectedSlotId === slot.id}
              onSelectSlot={onSelectSlot}
            />
          ))}
        </div>
      </div>

      {/* Narrow / mobile stacked layout */}
      <div className="hidden gap-3 @max-[760px]/workspace:grid">
        <div className="mx-auto h-48 w-auto">
          <PaperDollSilhouette
            anatomy={anatomy}
            slots={slots}
            selectedSlotId={selectedSlotId}
            showLeaders={false}
          />
        </div>
        <div className="grid grid-cols-2 gap-1.5 @max-[440px]/workspace:grid-cols-1">
          {slots.map((slot) => (
            <SlotCard
              key={slot.id}
              slot={slot}
              isSelected={selectedSlotId === slot.id}
              onSelectSlot={onSelectSlot}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
