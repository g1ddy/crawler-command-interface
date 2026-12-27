import type {
  InventoryItem,
  ProjectedEquipmentObservation,
  ProjectedItemObservation,
  ProjectedObservationValue,
} from "../../../app/domain/types.ts";
import { Panel } from "../../shared/ui/Panel.tsx";
import { TelemetryBadge } from "../timeline/public.tsx";
import type { InventoryActions } from "../../application/crawler-action-contracts.ts";
import {
  deriveItemInspectorPresentation,
  resolveItemDisplayIcon,
  type InventoryItemActionCapabilities,
} from "./inventory-presentation.ts";
import type { RequirementResult } from "../../../app/domain/stats.ts";
import styles from "./InventoryView.module.css";

export function ItemInspector({
  selectedItem,
  observation,
  selectedSequence,
  requirementResult,
  actionCapabilities,
  actions,
  onOpenProvenance,
  onInspectObservation,
}: {
  selectedItem: InventoryItem;
  observation?: ProjectedItemObservation;
  selectedSequence?: number;
  requirementResult: RequirementResult;
  actionCapabilities: InventoryItemActionCapabilities;
  actions: InventoryActions;
  onOpenProvenance: (item: InventoryItem) => void;
  onInspectObservation: (
    obs:
      | ProjectedObservationValue
      | ProjectedItemObservation
      | ProjectedEquipmentObservation,
  ) => void;
}) {
  const {
    isConsumable,
    isEquipment,
    observationDetails: selectedItemObservationDetails,
    valueLabel,
    stackLabel,
    unmetRequirementsSummary,
  } = deriveItemInspectorPresentation(selectedItem, observation, requirementResult);

  const rarityClass = styles[selectedItem.rarity as keyof typeof styles] ?? "";

  return (
    <Panel title="ITEM INSPECTOR">
      <div className={styles.inspectorHeader}>
        <div className={`${styles.largeIcon} ${rarityClass}`} aria-hidden="true">
          {resolveItemDisplayIcon(selectedItem)}
        </div>
        <div>
          <h2 className={styles.inspectorName}>{selectedItem.name.toUpperCase()}</h2>
          <p className="rarity">
            {selectedItem.rarity} {selectedItem.isEquipped ? "· EQUIPPED" : ""}
            {observation && (
              <TelemetryBadge
                observation={observation}
                selectedSequence={selectedSequence}
                onClick={() => onInspectObservation(observation)}
              />
            )}
          </p>
        </div>
      </div>
      <p className={styles.itemDesc}>{selectedItem.description}</p>
      {selectedItemObservationDetails.length > 0 && (
        <p className={styles.observedState}>
          OBSERVED INVENTORY STATE: {selectedItemObservationDetails.join(" · ")}
        </p>
      )}
      <dl>
        <div>
          <dt>VALUE</dt>
          <dd>{valueLabel}</dd>
        </div>
        <div>
          <dt>STACK</dt>
          <dd>{stackLabel}</dd>
        </div>
        <div>
          <dt>TYPE</dt>
          <dd>{selectedItem.category}</dd>
        </div>
        <div>
          <dt>ACQUIRED</dt>
          <dd>SEQ #{selectedItem.acquiredAtSequence}</dd>
        </div>
        {selectedItem.durability && (
          <div>
            <dt>DURABILITY</dt>
            <dd>
              {selectedItem.durability.current} / {selectedItem.durability.max}
            </dd>
          </div>
        )}
      </dl>
      {selectedItem.stats && Object.keys(selectedItem.stats).length > 0 && (
        <div className={styles.itemStats}>
          <strong>ITEM STATS:</strong>
          {Object.entries(selectedItem.stats).map(([key, value]) => (
            <p key={key}>
              {Number(value) >= 0 ? `+${String(value)}` : String(value)} {key}
            </p>
          ))}
        </div>
      )}
      <div className={styles.actions}>
        {isConsumable && (
          <button
            type="button"
            className="tone-btn"
            data-tone="positive"
            disabled={!actionCapabilities.canConsume}
            onClick={() =>
              actionCapabilities.canConsume && actions.consumeItem(selectedItem.instanceId)
            }
          >
            USE CONSUMABLE 🧪
          </button>
        )}
        {isEquipment && (
          <button
            type="button"
            className="tone-btn"
            data-tone={selectedItem.isEquipped ? "danger" : "positive"}
            disabled={
              selectedItem.isEquipped ? !actionCapabilities.canUnequip : !actionCapabilities.canEquip
            }
            onClick={() => {
              if (selectedItem.isEquipped) {
                if (actionCapabilities.canUnequip) actions.unequipItem(selectedItem.instanceId);
              } else {
                if (actionCapabilities.canEquip) actions.equipItem(selectedItem.instanceId);
              }
            }}
          >
            {selectedItem.isEquipped ? "UNEQUIP GEAR ✕" : "EQUIP GEAR ⚔"}
          </button>
        )}
        {unmetRequirementsSummary && (
          <p className={styles.unmetReqs}>{unmetRequirementsSummary}</p>
        )}
        <button
          type="button"
          className="tone-btn"
          data-tone="info"
          disabled={!actionCapabilities.canToggleLock}
          onClick={() =>
            actionCapabilities.canToggleLock && actions.toggleItemLock(selectedItem.instanceId)
          }
        >
          {selectedItem.isLocked ? "UNLOCK 🔒" : "LOCK 🔓"}
        </button>
        <button type="button" onClick={() => onOpenProvenance(selectedItem)}>
          PROVENANCE LIFECYCLE 🔍
        </button>
        {!selectedItem.isEquipped && (
          <button
            type="button"
            className="tone-btn"
            data-tone="danger"
            disabled={!actionCapabilities.canDiscard}
            onClick={() =>
              actionCapabilities.canDiscard && actions.discardItem(selectedItem.instanceId)
            }
          >
            DISCARD 🗑️
          </button>
        )}
      </div>
    </Panel>
  );
}
