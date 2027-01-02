import { useState } from "react";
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
} from "../../../app/domain/types.ts";
import type { EquipmentSlot, InventoryActions } from "../../application/crawler-action-contracts.ts";
import type { AwardHistoryEntry } from "./awardHistory.ts";
import { EquipmentView } from "./equipment/EquipmentView.tsx";
import { InventoryCategories } from "./InventoryCategories.tsx";
import { InventoryAwardsView } from "./InventoryAwardsView.tsx";
import { InventoryItemBrowser } from "./InventoryItemBrowser.tsx";
import { EquippedGearSummary } from "./EquippedGearSummary.tsx";
import { ItemInspector } from "./ItemInspector.tsx";
import type { InventorySortOrder } from "./inventoryItemBrowserModel.ts";
import {
  deriveInventoryPresentation,
  type InventoryOwnerFilter,
} from "./inventory-presentation.ts";
import { deriveEquipmentPresentation } from "./equipment/equipment-presentation.ts";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
import styles from "./InventoryView.module.css";

export function InventoryView({
  inventory,
  equippedSlots,
  observations,
  awards,
  events,
  pets,
  party,
  selectedSequence,
  isLive = true,
  crawler,
  setProvenanceItem,
  filter,
  setFilter,
  slot,
  setSlot,
  onNavigateToSequence,
  actions,
  onInspectObservation,
}: {
  inventory: InventoryItem[];
  equippedSlots: EquippedSlotMap | Record<string, string | null | undefined>;
  observations: {
    inventory: Record<string, ProjectedItemObservation | undefined>;
    equipment: Record<EquipmentSlot, ProjectedEquipmentObservation | undefined>;
  };
  awards: AwardHistoryEntry[];
  events?: CrawlerEvent[];
  pets?: Pet[];
  party?: Party;
  selectedSequence?: number;
  isLive?: boolean;
  crawler: { attributes?: Partial<Record<AttributeName, number>>; level?: number | null; class?: string; race?: string };
  provenanceItem: InventoryItem | null;
  setProvenanceItem: (item: InventoryItem | null) => void;
  filter: string;
  setFilter: (f: string) => void;
  slot: EquipmentSlot;
  setSlot: (s: EquipmentSlot) => void;
  onNavigateToSequence: (seq: number) => void;
  actions: InventoryActions;
  onInspectObservation: (
    obs:
      | ProjectedObservationValue
      | ProjectedItemObservation
      | ProjectedEquipmentObservation,
  ) => void;
}) {
  const [ownerFilter, setOwnerFilter] = useState<InventoryOwnerFilter>("carl");
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<InventorySortOrder>("newest");
  const [search, setSearch] = useState("");

  const inventoryPresentation = deriveInventoryPresentation({
    inventory,
    equippedSlots,
    observations: observations.inventory,
    crawler,
    filter,
    search,
    sortOrder,
    selectedInstanceId,
    awards,
    isLive,
    ownerFilter,
  });

  const carlEquipmentInventory = inventory.filter(
    (item) => item.owner !== "donut" && item.owner !== "party",
  );

  const equipmentPresentation = deriveEquipmentPresentation({
    inventory: carlEquipmentInventory,
    equippedSlots,
    observations: observations.equipment,
    crawler,
    selectedSlot: slot,
    selectedCandidateId,
    isLive,
  });

  const ownerFilterOptions = inventoryPresentation.ownerTabs
    .filter((tab) => tab.visible)
    .map((tab) => ({
      id: tab.id,
      label: tab.label,
      active: inventoryPresentation.effectiveOwnerFilter === tab.id,
      onSelect: () => setOwnerFilter(tab.id),
    }));

  const selectedItem = inventoryPresentation.selectedItem;

  return (
    <section className={styles.viewContent}>
      <FeatureHeader
        eyebrow="STORAGE SYSTEM"
        title="INVENTORY"
        filters={ownerFilterOptions}
        filtersLabel="Filter inventory by owner"
        trailing={
          <b className={styles.titleCount}>
            {inventoryPresentation.itemCount} ITEM{inventoryPresentation.itemCount === 1 ? "" : "S"}
          </b>
        }
      />
      <div className={styles.inventoryGrid}>
        <InventoryCategories
          categories={inventoryPresentation.categories}
          filter={filter}
          setFilter={setFilter}
        />

        {filter === "AWARDS / BOXES" ? (
          <InventoryAwardsView awards={inventoryPresentation.awards} />
        ) : filter !== "EQUIPMENT" ? (
          <>
            <InventoryItemBrowser
              visibleItems={inventoryPresentation.visibleItems}
              observations={observations.inventory}
              filter={filter}
              search={search}
              setSearch={setSearch}
              sortOrder={sortOrder}
              setSortOrder={setSortOrder}
              selectedInstanceId={selectedItem?.instanceId ?? null}
              setSelectedInstanceId={setSelectedInstanceId}
            />
            <div className={styles.rightCol}>
              <EquippedGearSummary
                slots={equipmentPresentation.paperDollSlots}
                equippedSummary={inventoryPresentation.equippedSummary}
                setFilter={setFilter}
                setSlot={(nextSlot) => {
                  setSlot(nextSlot);
                  setSelectedCandidateId(null);
                }}
              />

              {selectedItem && (
                <ItemInspector
                  selectedItem={selectedItem}
                  observation={inventoryPresentation.selectedItemObservation}
                  selectedSequence={selectedSequence}
                  requirementResult={inventoryPresentation.selectedItemRequirements}
                  actionCapabilities={inventoryPresentation.selectedItemActions}
                  actions={actions}
                  onOpenProvenance={(item) => setProvenanceItem(item)}
                  onInspectObservation={onInspectObservation}
                />
              )}
            </div>
          </>
        ) : (
          <EquipmentView
            presentation={equipmentPresentation}
            inventory={inventory}
            equippedSlots={equippedSlots}
            crawler={crawler}
            isLive={isLive}
            pets={pets}
            party={party}
            events={events}
            selectedSequence={selectedSequence}
            slot={slot}
            setSlot={setSlot}
            setSelectedCandidateId={setSelectedCandidateId}
            actions={actions}
            onOpenProvenance={(item) => setProvenanceItem(item)}
            onInspectObservation={onInspectObservation}
            onNavigateToSequence={onNavigateToSequence}
          />
        )}
      </div>
    </section>
  );
}
