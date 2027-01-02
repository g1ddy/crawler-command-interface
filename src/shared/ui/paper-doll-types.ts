export type PaperDollAnatomy = "humanoid" | "raptor" | "feline";
export type PaperDollSide = "left" | "right";
export type PaperDollRarityTone =
  | "common"
  | "uncommon"
  | "rare"
  | "silver"
  | "gold"
  | "epic"
  | "legendary"
  | "unknown";

export interface PaperDollSlotNode {
  id: string;
  codeLabel: string;
  partLabel: string;
  itemName?: string;
  extraCount?: number;
  rarity?: PaperDollRarityTone;
  isOccupied: boolean;
  isObserved?: boolean;
  side: PaperDollSide;
  anchor: { x: number; y: number };
}
