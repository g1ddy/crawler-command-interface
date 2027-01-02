import type { EquipmentSlot } from "../../application/crawler-action-contracts.ts";
import { Panel } from "../../shared/ui/Panel.tsx";
import { PaperDollSilhouette } from "../../shared/ui/PaperDollFigure.tsx";
import type { PaperDollSlotNode } from "../../shared/ui/paper-doll-types.ts";
import type { EquippedGearSummaryItem } from "./inventory-presentation.ts";

export function EquippedGearSummary({
  slots,
  equippedSummary,
  setFilter,
  setSlot,
}: {
  slots?: readonly PaperDollSlotNode[];
  equippedSummary: EquippedGearSummaryItem[];
  setFilter: (filter: string) => void;
  setSlot?: (slot: EquipmentSlot) => void;
}) {
  return (
    <Panel title="EQUIPPED GEAR · PAPER DOLL" ariaLabel="EQUIPPED GEAR · PAPER DOLL">
      <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3">
        {slots && slots.length > 0 && (
          <div className="h-[9.5rem] w-20 shrink-0 self-start">
            <PaperDollSilhouette anatomy="humanoid" slots={slots} />
          </div>
        )}
        <div className="grid min-w-0 content-start gap-1.5 font-mono text-xs text-muted-foreground">
          {equippedSummary.length > 0 ? (
            equippedSummary.map(({ slot, itemName }) => (
              <button
                key={slot}
                type="button"
                onClick={() => {
                  setSlot?.(slot);
                  setFilter("EQUIPMENT");
                }}
                className="flex min-h-11 w-full min-w-0 flex-col justify-center gap-0.5 rounded border border-border bg-muted px-2 py-1 text-start transition-colors hover:border-primary hover:bg-[var(--color-accent-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="text-[0.6875rem] tracking-wider text-primary">{slot}</span>
                <span className="truncate font-sans text-xs text-foreground">{itemName}</span>
              </button>
            ))
          ) : (
            <span>No equipped gear is sourced at this sequence.</span>
          )}
        </div>
      </div>
      <button type="button" className="link" onClick={() => setFilter("EQUIPMENT")}>
        Open paper-doll &amp; loadouts →
      </button>
    </Panel>
  );
}
