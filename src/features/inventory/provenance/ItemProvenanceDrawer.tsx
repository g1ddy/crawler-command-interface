"use client";
import { useMemo } from "react";
import type { CrawlerEvent, InventoryItem } from "../../../../app/domain/types";
import { ModalBoundary } from "../../../shared/ui/ModalBoundary";
import { deriveItemProvenancePresentation } from "./provenance-presentation";

interface ItemProvenanceDrawerProps {
  item: InventoryItem;
  events: CrawlerEvent[];
  onClose: () => void;
  onNavigateToSequence?: (seq: number) => void;
}

export function ItemProvenanceDrawer({ item, events, onClose, onNavigateToSequence }: ItemProvenanceDrawerProps) {
  const presentation = useMemo(
    () => deriveItemProvenancePresentation(item, events),
    [item, events],
  );

  return <ModalBoundary label="Item provenance" onClose={onClose}><div className="modal-backdrop" onClick={onClose}><aside className="item-provenance-drawer modal-content" onClick={event => event.stopPropagation()}>
    <div className="drawer-header"><div><p className="eyebrow">ITEM PROVENANCE & LIFECYCLE</p><h2>{presentation.titleUpper}</h2></div><button className="close-btn" onClick={onClose}>✕</button></div>
    <div className="item-provenance-meta">
      <p><strong>INSTANCE ID:</strong> {item.instanceId}</p>
      <p><strong>ITEM ID:</strong> {item.itemId}</p>
      <p><strong>CATEGORY / SLOT:</strong> {presentation.categorySlotLabel}</p>
      <p><strong>ACQUISITION SOURCE:</strong> {presentation.sourceLabel}</p>
      {presentation.durabilityLabel && <p><strong>DURABILITY:</strong> {presentation.durabilityLabel}</p>}
      <p><strong>STATUS:</strong> {presentation.statusLabel}</p>
      {presentation.statsSummary && <p><strong>STATS:</strong> {presentation.statsSummary}</p>}
    </div>
    <div className="provenance-timeline"><h3>PERSONAL ITEM TIMELINE</h3>{presentation.entries.length > 0 ? <div className="timeline-list">{presentation.entries.map((event) => <div key={event.sequence} className="timeline-entry" onClick={() => onNavigateToSequence?.(event.sequence)}><div className="entry-header"><span className="seq">SEQ #{event.sequence}</span><span className="time">{event.occurredAt}</span><span className="type-badge">{event.eventType}</span></div><p>{event.description}</p></div>)}</div> : <p className="empty-notice">{presentation.emptyMessage}</p>}</div>
    <button className="outline full-width" onClick={onClose}>CLOSE DRAWER</button>
  </aside></div></ModalBoundary>;
}
