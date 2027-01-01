"use client";
import { useMemo } from "react";
import type { CrawlerEvent, InventoryItem } from "../../../../app/domain/types";
import { deriveItemProvenancePresentation } from "./provenance-presentation";

interface ItemProvenanceDrawerProps {
  item: InventoryItem;
  events: CrawlerEvent[];
  selectedSequence?: number;
  onClose: () => void;
  onNavigateToSequence?: (seq: number) => void;
}

export function ItemProvenanceDrawer({
  item,
  events,
  selectedSequence,
  onClose,
  onNavigateToSequence,
}: ItemProvenanceDrawerProps) {
  const presentation = useMemo(
    () => deriveItemProvenancePresentation(item, events, { selectedSequence }),
    [item, events, selectedSequence],
  );

  return (
    <aside className="item-provenance-drawer modal-content">
      <div className="drawer-header">
        <div>
          <p className="eyebrow">ITEM PROVENANCE &amp; LIFECYCLE</p>
          <h1>{presentation.titleUpper}</h1>
        </div>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close item provenance"
        >
          ✕
        </button>
      </div>
      <div className="item-provenance-meta">
        <p>
          <strong>INSTANCE ID:</strong> {item.instanceId}
        </p>
        <p>
          <strong>ITEM ID:</strong> {item.itemId}
        </p>
        <p>
          <strong>CATEGORY / SLOT:</strong> {presentation.categorySlotLabel}
        </p>
        <p>
          <strong>ACQUISITION SOURCE:</strong> {presentation.sourceLabel}
        </p>
        {presentation.durabilityLabel && (
          <p>
            <strong>DURABILITY:</strong> {presentation.durabilityLabel}
          </p>
        )}
        <p>
          <strong>STATUS:</strong> {presentation.statusLabel}
        </p>
        {presentation.statsSummary && (
          <p>
            <strong>STATS:</strong> {presentation.statsSummary}
          </p>
        )}
        {presentation.crafting?.workstation && (
          <p>
            <strong>WORKSTATION:</strong> {presentation.crafting.workstation}
          </p>
        )}
        {presentation.crafting?.recipeSource && (
          <p>
            <strong>RECIPE SOURCE:</strong> {presentation.crafting.recipeSource}
          </p>
        )}
        {presentation.crafting?.inputsLabel && (
          <p>
            <strong>CRAFTING INPUTS:</strong> {presentation.crafting.inputsLabel}
          </p>
        )}
      </div>
      <div className="provenance-timeline">
        <h2>PERSONAL ITEM TIMELINE</h2>
        {presentation.entries.length > 0 ? (
          <div className="timeline-list">
            {presentation.entries.map((event) => (
              <button
                key={event.sequence}
                type="button"
                className="timeline-entry"
                onClick={() => onNavigateToSequence?.(event.sequence)}
              >
                <div className="entry-header">
                  <span className="seq">SEQ #{event.sequence}</span>
                  <span className="time">{event.occurredAt}</span>
                  <span className="type-badge">{event.eventType}</span>
                </div>
                <span>{event.description}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="empty-notice">{presentation.emptyMessage}</p>
        )}
      </div>
      <div className="modal-footer">
        <button type="button" className="outline full-width" onClick={onClose}>
          CLOSE DRAWER
        </button>
      </div>
    </aside>
  );
}
