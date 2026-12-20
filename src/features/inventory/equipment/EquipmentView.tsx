import type {
  InventoryItem,
  ProjectedEquipmentObservation,
  ProjectedItemObservation,
  ProjectedObservationValue,
} from "../../../../app/domain/types.ts";
import { TelemetryBadge } from "../../timeline/public.tsx";
import { Panel } from "../../../shared/ui/Panel.tsx";
import type { EquipmentSlot, InventoryActions } from "../../../application/crawler-action-contracts.ts";
import {
  deriveStatDeltaTone,
  formatEquipmentSlotLabel,
  formatUnmetRequirementLines,
  type DerivedEquipmentPresentation,
} from "./equipment-presentation.ts";
import type { PresentationTone } from "../../../presentation/semantic/public.ts";
import styles from "./EquipmentView.module.css";

export function EquipmentView({
  presentation,
  selectedSequence,
  slot,
  setSlot,
  setSelectedCandidateId,
  actions,
  onOpenProvenance,
  onInspectObservation,
}: {
  presentation: DerivedEquipmentPresentation;
  selectedSequence?: number;
  slot: EquipmentSlot;
  setSlot: (v: EquipmentSlot) => void;
  setSelectedCandidateId: (id: string | null) => void;
  actions: InventoryActions;
  onOpenProvenance: (item: InventoryItem) => void;
  onInspectObservation?: (
    obs: ProjectedObservationValue | ProjectedItemObservation | ProjectedEquipmentObservation,
  ) => void;
}) {
  const {
    slots,
    equippedItem,
    slotObservation,
    slotCandidates,
    activeCandidate,
    requirements,
    statDeltas,
    candidateActions,
    canUnequipEquipped,
  } = presentation;

  return (
    <div className={styles.equipmentWorkspace}>
      <Panel title="ADAPTIVE LOADOUT · PRIMAL">
        <p className={styles.slotNote}>
          Click a body slot to inspect equipped gear, compare inventory candidates, and evaluate stat deltas.
        </p>
        <div className={styles.loadoutDiagram}>
          <div className={styles.bodyCore} aria-hidden="true">◉</div>
          {slots.map((s, index) => {
            const isSelected = slot === s.slot;
            const slotIndexClass = styles[`s${index}` as keyof typeof styles] ?? "";
            return (
              <button
                key={s.slot}
                type="button"
                className={`${styles.bodySlot} ${slotIndexClass} ${isSelected ? styles.selected : ""}`}
                onClick={() => {
                  setSlot(s.slot);
                  setSelectedCandidateId(null);
                }}
              >
                <i aria-hidden="true">{s.icon}</i>
                <span>
                  {s.slot}
                  {s.observation && (
                    <span className={styles.slotObservedMark} aria-label="observed">
                      {" "}📡
                    </span>
                  )}
                </span>
                <small>{formatEquipmentSlotLabel(s)}</small>
              </button>
            );
          })}
        </div>
        <div className={styles.slotLegend}>
          <span>◉ Occupied</span>
          <span>◇ Special</span>
          <span>— Empty Slot</span>
        </div>
      </Panel>

      <div className={styles.inspectorColumn}>
        <Panel title={`SLOT INSPECTOR · ${slot}`}>
          {slotObservation && (
            <div className={styles.observationRow}>
              <span>SLOT OBSERVATION: {slotObservation.itemInstanceId || "EMPTY"}</span>
              <TelemetryBadge
                observation={slotObservation}
                selectedSequence={selectedSequence}
                onClick={() => onInspectObservation?.(slotObservation)}
              />
            </div>
          )}

          {equippedItem ? (
            <div className={styles.equippedBlock}>
              <div className={styles.equippedHeader}>
                <div>
                  <p className="eyebrow">CURRENTLY EQUIPPED IN {slot}</p>
                  <h2>{equippedItem.name.toUpperCase()}</h2>
                </div>
                <button
                  type="button"
                  className="tone-btn"
                  data-tone="danger"
                  disabled={!canUnequipEquipped}
                  onClick={() => canUnequipEquipped && actions.unequipItem(equippedItem.instanceId)}
                >
                  UNEQUIP ✕
                </button>
              </div>
              <p className="rarity">{equippedItem.rarity}</p>
              <p className={styles.itemDesc}>{equippedItem.description}</p>
              {equippedItem.durability && (
                <p className={styles.durabilityText}>
                  DURABILITY: {equippedItem.durability.current} / {equippedItem.durability.max}
                </p>
              )}
            </div>
          ) : (
            <p className={styles.emptyText}>
              No gear currently equipped in {slot} slot.
            </p>
          )}

          <p className="eyebrow">
            CANDIDATE GEAR IN INVENTORY ({slotCandidates.length})
          </p>

          {slotCandidates.length > 0 ? (
            <div className={styles.candidateGrid}>
              {slotCandidates.map((candidate) => {
                const rarityClass = styles[candidate.rarity as keyof typeof styles] ?? "";
                return (
                  <button
                    key={candidate.instanceId}
                    type="button"
                    className={`${styles.candidate} ${rarityClass} ${
                      activeCandidate?.instanceId === candidate.instanceId ? styles.selected : ""
                    }`}
                    onClick={() => setSelectedCandidateId(candidate.instanceId)}
                  >
                    <i aria-hidden="true">{candidate.icon}</i>
                    <span>{candidate.name}</span>
                    <b>
                      {candidate.isEquipped
                        ? "EQUIPPED"
                        : candidate.isLocked
                          ? "🔒 LOCKED"
                          : candidate.rarity.toUpperCase()}
                    </b>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className={styles.emptyText}>
              No alternative gear in inventory compatible with {slot} slot.
            </p>
          )}
        </Panel>

        {activeCandidate && (
          <Panel title="GEAR STAT COMPARISON & DELTAS">
            <div className={styles.comparison}>
              <div className={styles.candidatePreview}>
                <p className="eyebrow">EQUIPPED ({equippedItem ? slot : "NONE"})</p>
                <h2>{equippedItem ? equippedItem.name : "EMPTY"}</h2>
                <p>{equippedItem ? equippedItem.description : "No item equipped"}</p>
              </div>
              <b aria-hidden="true">➔</b>
              <div className={styles.candidatePreview}>
                <p className="eyebrow">CANDIDATE</p>
                <h2>{activeCandidate.name}</h2>
                <p>{activeCandidate.description}</p>
              </div>
            </div>

            <div className={styles.deltaBox}>
              <p className="eyebrow">STAT DELTA BREAKDOWN</p>
              {statDeltas.length > 0 ? (
                <div className={styles.deltaList}>
                  {statDeltas.map((delta) => {
                    const tone: PresentationTone = deriveStatDeltaTone(delta.delta);
                    return (
                      <div key={delta.statName} className={styles.deltaRow} data-tone={tone}>
                        <span>{delta.statName}</span>
                        <span className={styles.deltaValue}>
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
                <p className={styles.emptyText}>
                  No direct stat modifiers recorded on either item.
                </p>
              )}
            </div>

            <div className={styles.requirementsBox}>
              {requirements.met ? (
                <p className="tone-text" data-tone="positive">
                  ✓ ITEM REQUIREMENTS MET
                </p>
              ) : (
                <div className="tone-text" data-tone="danger">
                  <p>❌ REQUIREMENTS UNMET:</p>
                  {formatUnmetRequirementLines(requirements).map((line) => (
                    <span key={line} className={styles.requirementLine}>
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
                    candidateActions.canEquip && actions.equipItem(activeCandidate.instanceId, slot)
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
                      candidateActions.canRepair && actions.repairItem(activeCandidate.instanceId)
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
                  candidateActions.canToggleLock && actions.toggleItemLock(activeCandidate.instanceId)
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
                    candidateActions.canDiscard && actions.discardItem(activeCandidate.instanceId)
                  }
                >
                  DISCARD 🗑️
                </button>
              )}
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
