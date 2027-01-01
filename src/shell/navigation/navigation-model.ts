export const ROOT_NAVIGATION = [
  { id: "crawler", label: "CRAWLER" },
  { id: "inventory", label: "INVENTORY" },
  { id: "workshop", label: "WORKSHOP" },
  { id: "cookbook", label: "COOKBOOK" },
  { id: "skills", label: "SKILLS" },
  { id: "magic", label: "MAGIC" },
  { id: "quests", label: "QUESTS" },
  { id: "map", label: "MAP" },
  { id: "ratings", label: "RATINGS" },
  { id: "party", label: "PARTY" },
  { id: "pet", label: "PET" },
  { id: "messages", label: "MESSAGES" },
  { id: "notifications", label: "NOTIFICATIONS" },
] as const;

export type RootNavigationItem = (typeof ROOT_NAVIGATION)[number];
export type RootView = RootNavigationItem["id"];
export const ROOT_VIEW_ORDER: RootView[] = ROOT_NAVIGATION.map((item) => item.id);
