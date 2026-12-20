export type NavigationSurfaceCategory =
  | "system_identity"
  | "primary_navigation"
  | "contextual_navigation"
  | "temporal_controls"
  | "contextual_status"
  | "feature_local"
  | "overlay_on_demand";

export interface NavigationSurfaceInventoryItem {
  surfaceId: string;
  label: string;
  currentOwner: string;
  purpose: string;
  scope: "system" | "context" | "feature" | "peripheral" | "on_demand";
  category: NavigationSurfaceCategory;
  disposition: "established" | "provisional" | "remove";
  reason: string;
}

/**
 * Surface inventory mapping for the 4-level navigation and system chrome hierarchy.
 * Research and audit artifact: not emitted in the runtime SystemChromeContract.
 * Provisional HUD layout choices from #197 remain distinguished from established navigation/capability decisions.
 */
export const NAVIGATION_SURFACE_INVENTORY: readonly NavigationSurfaceInventoryItem[] = [
  {
    surfaceId: "masthead_identity",
    label: "Crawler Identity & Class",
    currentOwner: "src/features/crawler/",
    purpose: "Persistent indication of active crawler context and system identity",
    scope: "system",
    category: "system_identity",
    disposition: "remove",
    reason: "Crawler identity is feature-owned by src/features/crawler/ (PlayerStats); persistent shell chrome exposes cross-cutting system context",
  },
  {
    surfaceId: "primary_navigation_tabs",
    label: "Root Navigation Tabs",
    currentOwner: "RootNavigation",
    purpose: "Application-level root domain switcher, capability-filtered",
    scope: "system",
    category: "primary_navigation",
    disposition: "established",
    reason: "Established primary navigation contract for root views (Crawler, Inventory, etc.)",
  },
  {
    surfaceId: "system_tools_trigger",
    label: "System Tools Button",
    currentOwner: "RootNavigation -> WorkspaceOverlays -> TimelineToolsModal",
    purpose: "Access peripheral application tools (import/export/reset)",
    scope: "peripheral",
    category: "temporal_controls",
    disposition: "established",
    reason: "Peripheral application utility with single clear modal owner",
  },
  {
    surfaceId: "replay_transport_controls",
    label: "Replay Transport & Scrubber",
    currentOwner: "ReplayControls / ReplaySurface",
    purpose: "Global story timeline scrubbing across Floors 1-3 with authoritative Live right edge",
    scope: "peripheral",
    category: "temporal_controls",
    disposition: "established",
    reason: "Persistent global sequence scrubber; simplified dock without secondary panel clutter",
  },
  {
    surfaceId: "timeline_utility_trigger",
    label: "Timeline Utility Button",
    currentOwner: "RootNavigation -> WorkspaceOverlays -> TimelineControls",
    purpose: "Access secondary timeline controls (floor navigation, stepping, diagnostics/history/evidence)",
    scope: "peripheral",
    category: "temporal_controls",
    disposition: "established",
    reason: "Shell navigation utility trigger positioned after NOTIFICATIONS and before SYSTEM TOOLS",
  },
  {
    surfaceId: "floor_navigator",
    label: "Floor Scope Navigator",
    currentOwner: "TimelineControls",
    purpose: "Select floor scope and jump to floor endpoints",
    scope: "peripheral",
    category: "contextual_navigation",
    disposition: "established",
    reason: "Relocated to TIMELINE navigation utility panel",
  },
  {
    surfaceId: "replay_inspection_tools",
    label: "Replay Inspection Triggers",
    currentOwner: "TimelineControls",
    purpose: "Launch Floor Rules, History, Telemetry, and Clock Evidence overlays",
    scope: "on_demand",
    category: "overlay_on_demand",
    disposition: "established",
    reason: "Relocated to TIMELINE navigation utility panel"
  },
  {
    surfaceId: "level_collapse_clock",
    label: "Level Collapse Urgency Clock",
    currentOwner: "PersistentHud / deriveHudComposition",
    purpose: "Displays floor collapse countdown and lifecycle status",
    scope: "context",
    category: "contextual_status",
    disposition: "provisional",
    reason: "Critical urgency status; persistent placement in masthead is provisional",
  },
  {
    surfaceId: "broadcast_audience_context",
    label: "Audience / Broadcast Reading",
    currentOwner: "PersistentHud / deriveHudComposition",
    purpose: "Displays source-backed viewer telemetry",
    scope: "context",
    category: "contextual_status",
    disposition: "provisional",
    reason: "Source-backed audience status; placement in masthead is provisional",
  },
  {
    surfaceId: "telemetry_vitals_readings",
    label: "Vitals Readings (Health, Mana, Level)",
    currentOwner: "src/features/crawler/",
    purpose: "Core crawler vitals telemetry",
    scope: "context",
    category: "contextual_status",
    disposition: "remove",
    reason: "Vitals readings are feature-local Crawler readings owned by HealthConditions and PlayerStats in src/features/crawler/",
  },
  {
    surfaceId: "attention_summary_badge",
    label: "Attention Summary & Alert Indicator",
    currentOwner: "PersistentHud / deriveHudComposition",
    purpose: "Expresses active alert and notification counts",
    scope: "system",
    category: "contextual_status",
    disposition: "provisional",
    reason: "System attention summary status; masthead indicator layout is provisional",
  },
  {
    surfaceId: "hotlist_action_bar",
    label: "Skill Hotlist Bar",
    currentOwner: "PersistentHud / Hotlist",
    purpose: "Quick visibility and assignment bar for active hotlist skills",
    scope: "feature",
    category: "feature_local",
    disposition: "provisional",
    reason: "Contextual skill bar present in HUD area; placement relative to navigation is provisional",
  },
  {
    surfaceId: "duplicate_concept_hud_return_to_live",
    label: "Retired concept HUD Return to Live Button",
    currentOwner: "Retired concept HUD (removed in #171)",
    purpose: "Embedded Return to Live capability control inside HUD header",
    scope: "system",
    category: "temporal_controls",
    disposition: "remove",
    reason: "Violates capability separation: Return to Live is an application capability, not semantic HUD state; duplicated ReplayControls button",
  },
  {
    surfaceId: "feature_local_tabs",
    label: "Feature-Local Category & Filter Controls",
    currentOwner: "Feature Views (InventoryView, EquipmentView, SkillsView, etc.)",
    purpose: "Local domain filtering, inspectors, and sub-view controls",
    scope: "feature",
    category: "feature_local",
    disposition: "established",
    reason: "Domain-specific local controls that must remain within feature views",
  },
  {
    surfaceId: "modal_overlay_stack",
    label: "Modal & Provenance Overlays",
    currentOwner: "WorkspaceOverlays / ModalBoundary",
    purpose: "On-demand detail, provenance, floor rules, history, system tools",
    scope: "on_demand",
    category: "overlay_on_demand",
    disposition: "established",
    reason: "Deterministic overlay stack using ModalBoundary focus trap and Escape handling",
  },
] as const;
