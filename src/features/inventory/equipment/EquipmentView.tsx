"use client";
import BookmarkPlus from "lucide-react/icons/bookmark-plus";
import Layers from "lucide-react/icons/layers";
import Trash2 from "lucide-react/icons/trash-2";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import type {
  AttributeName,
  CrawlerEvent,
  EquippedSlotMap,
  InventoryItem,
  Party,
  Pet,
  ProjectedEquipmentObservation,
  ProjectedItemObservation,
  ProjectedObservationValue,
} from "../../../../app/domain/types.ts";
import type { EquipmentSlot, InventoryActions } from "../../../application/crawler-action-contracts.ts";
import type { PresentationTone } from "../../../presentation/semantic/public.ts";
import { cn } from "../../../shared/lib/utils.ts";
import { Panel } from "../../../shared/ui/Panel.tsx";
import { PaperDollFigure } from "../../../shared/ui/PaperDollFigure.tsx";
import { Badge } from "../../../shared/ui/shadcn/badge.tsx";
import { Button } from "../../../shared/ui/shadcn/button.tsx";
import { TelemetryBadge } from "../../timeline/public.tsx";
import {
  deriveCompanionEquipmentPresentation,
  deriveStatDeltaTone,
  formatUnmetRequirementLines,
  type DerivedEquipmentPresentation,
} from "./equipment-presentation.ts";
import {
  deriveCanonBaselineSlots,
  deriveStatMaxLoadoutSlots,
  evaluateLoadoutPresets,
  loadCustomLoadouts,
  saveCustomLoadouts,
  type LoadoutPreset,
} from "./loadout-presets.ts";

type EquipmentSubject = "carl" | "mongo" | "donut";

const RARITY_BORDER: Record<string, string> = {
  legendary: "border-[var(--rarity-legendary)]",
  epic: "border-[var(--rarity-epic)]",
  gold: "border-[var(--amber-400)]",
  rare: "border-[var(--rarity-rare)]",
  silver: "border-[var(--slate-300)]",
  uncommon: "border-[var(--rarity-uncommon)]",
};

export function EquipmentView({
  presentation,
  inventory = [],
  equippedSlots = {},
  crawler,
  isLive = true,
  pets = [],
  party,
  events,
  selectedSequence,
  slot,
  setSlot,
  setSelectedCandidateId,
  actions,
  onOpenProvenance,
  onInspectObservation,
  onNavigateToSequence,
}: {
  presentation: DerivedEquipmentPresentation;
  inventory?: readonly InventoryItem[];
  equippedSlots?: EquippedSlotMap | Record<string, string | null | undefined>;
  crawler?: {
    attributes?: Partial<Record<AttributeName, number>>;
    level?: number | null;
    class?: string;
    race?: string;
  };
  isLive?: boolean;
  pets?: readonly Pet[];
  party?: Party;
  events?: readonly CrawlerEvent[];
  selectedSequence?: number;
  slot: EquipmentSlot;
  setSlot: (v: EquipmentSlot) => void;
  setSelectedCandidateId: (id: string | null) => void;
  actions: InventoryActions;
  onOpenProvenance: (item: InventoryItem) => void;
  onInspectObservation?: (
    obs: ProjectedObservationValue | ProjectedItemObservation | ProjectedEquipmentObservation,
  ) => void;
  onNavigateToSequence?: (sequence: number) => void;
}) {
  const {
    paperDollSlots,
    equippedItem,
    slotObservation,
    slotCandidates,
    quickEquipEligibleById,
    activeCandidate,
    requirements,
    statDeltas,
    candidateActions,
    canUnequipEquipped,
  } = presentation;

  const [subject, setSubject] = useState<EquipmentSubject>("carl");
  const [companionSlotId, setCompanionSlotId] = useState<string | null>(null);
  const [customLoadouts, setCustomLoadouts] = useState<LoadoutPreset[]>(() => loadCustomLoadouts());
  const [presetName, setPresetName] = useState("");

  useEffect(() => {
    saveCustomLoadouts(customLoadouts);
  }, [customLoadouts]);

  const mongoPet = useMemo(
    () =>
      pets.find((p) => p.petId === "pet-mongo") ??
      pets.find((p) => (p.species ?? "").toLowerCase().includes("mongoliensis")) ??
      pets[0],
    [pets],
  );
  const hasMongo = Boolean(mongoPet);
  const hasDonut = useMemo(
    () =>
      Boolean(party?.members?.some((m) => m.crawlerId === "crawler-donut")) ||
      inventory.some((i) => i.owner === "donut"),
    [party, inventory],
  );

  const effectiveSubject: EquipmentSubject =
    subject === "mongo" && !hasMongo
      ? "carl"
      : subject === "donut" && !hasDonut
        ? "carl"
        : subject;

  const companionPresentation = useMemo(
    () =>
      effectiveSubject === "carl"
        ? null
        : deriveCompanionEquipmentPresentation({
            subject: effectiveSubject,
            pet: effectiveSubject === "mongo" ? mongoPet : undefined,
            inventory,
            selectedSlotId: companionSlotId,
          }),
    [effectiveSubject, mongoPet, inventory, companionSlotId],
  );

  const canonSlots = useMemo(
    () => deriveCanonBaselineSlots(events, equippedSlots),
    [events, equippedSlots],
  );
  const statMaxSlots = useMemo(
    () => deriveStatMaxLoadoutSlots(inventory, crawler ?? {}, canonSlots),
    [inventory, crawler, canonSlots],
  );
  const evaluatedPresets = useMemo(
    () =>
      evaluateLoadoutPresets({
        customPresets: customLoadouts,
        canonSlots,
        statMaxSlots,
        equippedSlots,
        inventory,
        crawler: crawler ?? {},
        isLive,
      }),
    [customLoadouts, canonSlots, statMaxSlots, equippedSlots, inventory, crawler, isLive],
  );

  const handleSavePreset = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = presetName.trim();
    if (!trimmed) return;
    const snapshot: Partial<Record<EquipmentSlot, string | null>> = {};
    for (const s of paperDollSlots) {
      const slotKey = s.id as EquipmentSlot;
      const legacy = slotKey === "TORSO" ? equippedSlots.UNDERSHIRT : undefined;
      snapshot[slotKey] = equippedSlots[slotKey] ?? legacy ?? null;
    }
    const newPreset: LoadoutPreset = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      slots: snapshot,
    };
    setCustomLoadouts((prev) => [...prev, newPreset]);
    setPresetName("");
  };

  const handleDeletePreset = (id: string) => {
    setCustomLoadouts((prev) => prev.filter((preset) => preset.id !== id));
  };

  const activeSubjectSlot = effectiveSubject === "carl" ? slot : companionPresentation?.activeSlotId ?? slot;
  const showSubjectSwitcher = hasMongo || hasDonut;

  return (
    <div className="col-[2/-1] grid min-w-0 grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-start gap-6 @max-[1020px]/workspace:col-span-full @max-[920px]/workspace:grid-cols-1">
      <Panel title="ADAPTIVE LOADOUT · PAPER DOLL">
        {showSubjectSwitcher && (
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Select equipment subject"
          >
            <button
              type="button"
              aria-pressed={effectiveSubject === "carl"}
              onClick={() => setSubject("carl")}
              className={cn(
                "min-h-11 rounded border px-3 py-1.5 font-mono text-xs font-semibold tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                effectiveSubject === "carl"
                  ? "border-primary bg-[var(--color-accent-surface)] text-foreground"
                  : "border-border bg-muted text-muted-foreground hover:border-ring hover:text-foreground",
              )}
            >
              CARL · PRIMAL
            </button>
            {hasMongo && (
              <button
                type="button"
                aria-pressed={effectiveSubject === "mongo"}
                onClick={() => {
                  setSubject("mongo");
                  setCompanionSlotId(null);
                }}
                className={cn(
                  "min-h-11 rounded border px-3 py-1.5 font-mono text-xs font-semibold tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  effectiveSubject === "mongo"
                    ? "border-primary bg-[var(--color-accent-surface)] text-foreground"
                    : "border-border bg-muted text-muted-foreground hover:border-ring hover:text-foreground",
                )}
              >
                MONGO · VELOCIRAPTOR
              </button>
            )}
            {hasDonut && (
              <button
                type="button"
                aria-pressed={effectiveSubject === "donut"}
                onClick={() => {
                  setSubject("donut");
                  setCompanionSlotId(null);
                }}
                className={cn(
                  "min-h-11 rounded border px-3 py-1.5 font-mono text-xs font-semibold tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  effectiveSubject === "donut"
                    ? "border-primary bg-[var(--color-accent-surface)] text-foreground"
                    : "border-border bg-muted text-muted-foreground hover:border-ring hover:text-foreground",
                )}
              >
                DONUT · PERSIAN
              </button>
            )}
          </div>
        )}

        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {effectiveSubject === "carl"
            ? "Select an anatomy slot to inspect gear, run 1-click swaps, or apply saved loadouts."
            : companionPresentation?.notice}
        </p>

        {effectiveSubject === "carl" ? (
          <PaperDollFigure
            anatomy="humanoid"
            slots={paperDollSlots}
            selectedSlotId={slot}
            onSelectSlot={(slotId) => {
              setSlot(slotId as EquipmentSlot);
              setSelectedCandidateId(null);
            }}
            ariaLabel="Carl equipment paper doll"
          />
        ) : (
          companionPresentation && (
            <PaperDollFigure
              anatomy={companionPresentation.anatomy}
              slots={companionPresentation.slots}
              selectedSlotId={companionPresentation.activeSlotId}
              onSelectSlot={(slotId) => setCompanionSlotId(slotId)}
              ariaLabel={`${companionPresentation.title} equipment paper doll`}
            />
          )
        )}

        <div className="flex flex-wrap gap-4 font-mono text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="text-primary" aria-hidden="true">●</span> Occupied
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true">○</span> Empty Slot
          </span>
          {effectiveSubject === "carl" && (
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true">📡</span> Observed Slot
            </span>
          )}
        </div>

        {effectiveSubject === "carl" && (
          <section
            className="grid gap-3 border-t border-border pt-3"
            aria-label="Equipment loadout presets"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="m-0 inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-muted-foreground">
                <Layers className="size-3.5 text-primary" aria-hidden="true" />
                LOADOUT PRESETS
              </h3>
              <span className="font-mono text-[0.6875rem] text-muted-foreground">
                {isLive ? "Live endpoint mutations" : "Replay read-only"}
              </span>
            </div>

            <form className="flex flex-wrap gap-2" onSubmit={handleSavePreset}>
              <input
                type="text"
                aria-label="Loadout preset name"
                placeholder="Preset name (e.g. Ring Swap)..."
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                className="min-h-11 min-w-0 flex-1 rounded border border-border bg-muted px-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
              <Button type="submit" variant="outline" disabled={!presetName.trim()}>
                <BookmarkPlus className="size-3.5" aria-hidden="true" />
                SAVE CURRENT
              </Button>
            </form>

            <div className="grid gap-2">
              {evaluatedPresets.map((preset) => (
                <article
                  key={preset.id}
                  className={cn(
                    "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded border bg-muted p-2.5",
                    preset.isActive ? "border-primary bg-[var(--color-accent-surface)]" : "border-border",
                  )}
                >
                  <div className="grid min-w-0 gap-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-foreground">{preset.name}</span>
                      {preset.isActive && <Badge variant="default">ACTIVE</Badge>}
                      {!preset.builtIn && <Badge variant="outline">SAVED</Badge>}
                    </div>
                    <p className="m-0 font-mono text-[0.6875rem] text-muted-foreground">
                      {preset.occupiedCount} slot{preset.occupiedCount === 1 ? "" : "s"} ·{" "}
                      {preset.statDeltaSummary}
                      {preset.missingCount > 0 ? ` · ${preset.missingCount} unavailable` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant={preset.canApply ? "default" : "outline"}
                      size="sm"
                      disabled={!preset.canApply || !actions.applyLoadout}
                      onClick={() => actions.applyLoadout?.(preset.slots, preset.name)}
                    >
                      APPLY
                    </Button>
                    {!preset.builtIn && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete loadout ${preset.name}`}
                        onClick={() => handleDeletePreset(preset.id)}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </Panel>

      <div className="grid min-w-0 gap-6">
        {effectiveSubject === "carl" ? (
          <>
            <Panel title={`SLOT INSPECTOR · ${slot}`}>
              {slotObservation && (
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-primary">
                  <span>SLOT OBSERVATION: {slotObservation.itemInstanceId || "EMPTY"}</span>
                  <TelemetryBadge
                    observation={slotObservation}
                    selectedSequence={selectedSequence}
                    onClick={() => onInspectObservation?.(slotObservation)}
                  />
                </div>
              )}

              {equippedItem ? (
                <div className="grid gap-2 border-b border-border pb-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="eyebrow">CURRENTLY EQUIPPED IN {slot}</p>
                      <h2 className="m-0 text-base font-semibold text-foreground">
                        {equippedItem.name.toUpperCase()}
                      </h2>
                    </div>
                    <button
                      type="button"
                      className="tone-btn shrink-0"
                      data-tone="danger"
                      disabled={!canUnequipEquipped}
                      onClick={() =>
                        canUnequipEquipped && actions.unequipItem(equippedItem.instanceId)
                      }
                    >
                      UNEQUIP ✕
                    </button>
                  </div>
                  <p className="rarity m-0">{equippedItem.rarity}</p>
                  <p className="m-0 text-sm leading-relaxed text-muted-foreground">
                    {equippedItem.description}
                  </p>
                  {equippedItem.durability && (
                    <p className="m-0 font-mono text-xs tabular-nums text-[var(--color-warning)]">
                      DURABILITY: {equippedItem.durability.current} / {equippedItem.durability.max}
                    </p>
                  )}
                </div>
              ) : (
                <p className="m-0 text-sm text-muted-foreground/80">
                  No gear currently equipped in {slot} slot.
                </p>
              )}

              <p className="eyebrow">
                CANDIDATE GEAR IN INVENTORY ({slotCandidates.length})
              </p>

              {slotCandidates.length > 0 ? (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-2">
                  {slotCandidates.map((candidate) => {
                    const isSelected = activeCandidate?.instanceId === candidate.instanceId;
                    const isCurrentlyEquipped = candidate.instanceId === equippedItem?.instanceId;
                    const canQuickEquip = Boolean(quickEquipEligibleById[candidate.instanceId]);
                    const rarityBorder = RARITY_BORDER[candidate.rarity] ?? "border-border";

                    return (
                      <div
                        key={candidate.instanceId}
                        className={cn(
                          "grid min-w-0 grid-rows-[1fr_auto] gap-1.5 rounded border bg-muted p-2 transition-colors",
                          isSelected
                            ? "border-primary bg-[var(--color-accent-surface)] shadow-[inset_0_0_0_1px_var(--hud-text-author)]"
                            : rarityBorder,
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedCandidateId(candidate.instanceId)}
                          className="grid min-h-16 content-start gap-1 border-0 bg-transparent p-0 text-start text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <i className="text-lg not-italic" aria-hidden="true">
                            {candidate.icon}
                          </i>
                          <span className="break-words text-xs font-semibold leading-snug text-foreground">
                            {candidate.name}
                          </span>
                          <b className="font-mono text-[0.6875rem] uppercase text-muted-foreground">
                            {candidate.isEquipped
                              ? "EQUIPPED"
                              : candidate.isLocked
                                ? "🔒 LOCKED"
                                : candidate.rarity.toUpperCase()}
                          </b>
                        </button>
                        {!isCurrentlyEquipped && (
                          <button
                            type="button"
                            aria-label={`Quick equip ${candidate.name}`}
                            disabled={!canQuickEquip}
                            onClick={() =>
                              canQuickEquip && actions.equipItem(candidate.instanceId, slot)
                            }
                            className="min-h-11 w-full rounded border border-primary/50 bg-primary/15 px-2 py-1 font-mono text-[0.6875rem] font-semibold tracking-wider text-foreground transition-colors hover:bg-primary/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45"
                          >
                            SWAP
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="m-0 text-sm text-muted-foreground/80">
                  No alternative gear in inventory compatible with {slot} slot.
                </p>
              )}
            </Panel>

            {activeCandidate && (
              <Panel title="GEAR STAT COMPARISON & DELTAS">
                <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-2 @max-[680px]/workspace:grid-cols-1">
                  <div className="grid content-start gap-1.5 rounded border border-border bg-muted p-3">
                    <p className="eyebrow">EQUIPPED ({equippedItem ? slot : "NONE"})</p>
                    <h2 className="m-0 text-sm font-semibold text-foreground">
                      {equippedItem ? equippedItem.name : "EMPTY"}
                    </h2>
                    <p className="m-0 text-xs leading-relaxed text-muted-foreground">
                      {equippedItem ? equippedItem.description : "No item equipped"}
                    </p>
                  </div>
                  <b
                    className="grid place-items-center text-base text-primary @max-[680px]/workspace:rotate-90"
                    aria-hidden="true"
                  >
                    ➔
                  </b>
                  <div className="grid content-start gap-1.5 rounded border border-border bg-muted p-3">
                    <p className="eyebrow">CANDIDATE</p>
                    <h2 className="m-0 text-sm font-semibold text-foreground">
                      {activeCandidate.name}
                    </h2>
                    <p className="m-0 text-xs leading-relaxed text-muted-foreground">
                      {activeCandidate.description}
                    </p>
                  </div>
                </div>

                <div className="grid gap-2 rounded border border-border bg-muted p-3">
                  <p className="eyebrow">STAT DELTA BREAKDOWN</p>
                  {statDeltas.length > 0 ? (
                    <div className="grid gap-1.5">
                      {statDeltas.map((delta) => {
                        const tone: PresentationTone = deriveStatDeltaTone(delta.delta);
                        return (
                          <div
                            key={delta.statName}
                            data-tone={tone}
                            className="flex items-center justify-between gap-2 rounded-sm border-s-[3px] border-s-[var(--tone-border)] bg-card px-2.5 py-1.5 text-xs"
                          >
                            <span className="text-foreground">{delta.statName}</span>
                            <span className="font-mono tabular-nums text-muted-foreground">
                              {delta.equippedValue} ➔ {delta.candidateValue}{" "}
                              <strong className="tone-text" data-tone={tone}>
                                ({delta.delta >= 0 ? `+${delta.delta}` : delta.delta})
                              </strong>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="m-0 text-sm text-muted-foreground/80">
                      No direct stat modifiers recorded on either item.
                    </p>
                  )}
                </div>

                <div className="text-xs leading-relaxed">
                  {requirements.met ? (
                    <p className="tone-text m-0" data-tone="positive">
                      ✓ ITEM REQUIREMENTS MET
                    </p>
                  ) : (
                    <div className="tone-text" data-tone="danger">
                      <p className="m-0">❌ REQUIREMENTS UNMET:</p>
                      {formatUnmetRequirementLines(requirements).map((line) => (
                        <span key={line} className="ms-2 block">
                          {line}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="actions">
                  {activeCandidate.instanceId !== equippedItem?.instanceId && (
                    <button
                      type="button"
                      className="tone-btn"
                      data-tone="positive"
                      disabled={!candidateActions.canEquip}
                      onClick={() =>
                        candidateActions.canEquip &&
                        actions.equipItem(activeCandidate.instanceId, slot)
                      }
                    >
                      EQUIP GEAR ⚔
                    </button>
                  )}
                  {activeCandidate.durability &&
                    activeCandidate.durability.current < activeCandidate.durability.max && (
                      <button
                        type="button"
                        className="tone-btn"
                        data-tone="warning"
                        disabled={!candidateActions.canRepair}
                        onClick={() =>
                          candidateActions.canRepair &&
                          actions.repairItem(activeCandidate.instanceId)
                        }
                      >
                        REPAIR 🛠
                      </button>
                    )}
                  <button
                    type="button"
                    className="tone-btn"
                    data-tone="info"
                    disabled={!candidateActions.canToggleLock}
                    onClick={() =>
                      candidateActions.canToggleLock &&
                      actions.toggleItemLock(activeCandidate.instanceId)
                    }
                  >
                    {activeCandidate.isLocked ? "UNLOCK 🔒" : "LOCK 🔓"}
                  </button>
                  <button
                    type="button"
                    className="tone-btn"
                    data-tone="neutral"
                    onClick={() => onOpenProvenance(activeCandidate)}
                  >
                    PROVENANCE 🔍
                  </button>
                  {!activeCandidate.isEquipped && (
                    <button
                      type="button"
                      className="tone-btn"
                      data-tone="danger"
                      disabled={!candidateActions.canDiscard}
                      onClick={() =>
                        candidateActions.canDiscard &&
                        actions.discardItem(activeCandidate.instanceId)
                      }
                    >
                      DISCARD 🗑️
                    </button>
                  )}
                </div>
              </Panel>
            )}
          </>
        ) : (
          companionPresentation && (
            <Panel title={`SLOT INSPECTOR · ${activeSubjectSlot}`}>
              <div className="grid gap-1 border-b border-border pb-3">
                <h2 className="m-0 text-base font-semibold text-foreground">
                  {companionPresentation.title}
                </h2>
                <p className="m-0 font-mono text-xs text-muted-foreground">
                  {companionPresentation.subtitle}
                </p>
              </div>

              {companionPresentation.entriesForSelectedSlot.length > 0 ? (
                <div className="grid gap-2">
                  {companionPresentation.entriesForSelectedSlot.map((entry) => (
                    <article
                      key={entry.key}
                      className="grid gap-2 rounded border border-border bg-muted p-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="m-0 text-sm font-semibold text-foreground">
                            {entry.name}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge variant="outline">{entry.slotLabel}</Badge>
                            {entry.equippedAtSequence !== undefined &&
                              onNavigateToSequence && (
                                <Button
                                  variant="link"
                                  size="sm"
                                  onClick={() =>
                                    onNavigateToSequence(entry.equippedAtSequence!)
                                  }
                                  aria-label={`SEQ #${entry.equippedAtSequence}, jump to sequence`}
                                  className="tabular-nums"
                                >
                                  SEQ #{entry.equippedAtSequence}
                                </Button>
                              )}
                          </div>
                        </div>
                        {entry.inventoryItem && (
                          <button
                            type="button"
                            className="tone-btn shrink-0"
                            data-tone="neutral"
                            onClick={() => onOpenProvenance(entry.inventoryItem!)}
                          >
                            PROVENANCE 🔍
                          </button>
                        )}
                      </div>
                      {entry.note && (
                        <p className="m-0 text-xs text-muted-foreground">{entry.note}</p>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="m-0 text-sm text-muted-foreground">
                  No sourced gear recorded for {companionPresentation.title}&rsquo;s{" "}
                  {activeSubjectSlot} slot at this sequence.
                </p>
              )}
            </Panel>
          )
        )}
      </div>
    </div>
  );
}
