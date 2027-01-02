import { useMemo } from "react";
import type { CrawlerNotification } from "../../app/domain/notifications";
import type { CrawlerEvent, CrawlerState, InventoryItem, ProjectedEquipmentObservation, ProjectedItemObservation, ProjectedObservationsState, ProjectedObservationValue, TimelineSource } from "../../app/domain/types";
import { deriveNotificationsPresentation } from "../features/notifications/public.ts";
import { NotificationsView } from "../features/notifications/public.tsx";
import { deriveRatingsPresentation } from "../features/ratings/public.ts";
import { RatingsView } from "../features/ratings/public.tsx";
import { deriveCrawlerPresentation } from "../features/crawler/public.ts";
import { CrawlerView } from "../features/crawler/public.tsx";
import { deriveAwardHistory } from "../features/inventory/public.ts";
import { InventoryView } from "../features/inventory/public.tsx";
import { derivePartyPresentation } from "../features/party/public.ts";
import { PartyView } from "../features/party/public.tsx";
import { derivePetPresentation } from "../features/pet/public.ts";
import { PetView } from "../features/pet/public.tsx";
import { QuestsView } from "../features/quests/public.tsx";
import { MagicView } from "../features/magic/public.tsx";
import { SkillsView } from "../features/skills/public.tsx";
import { MessagesView } from "../features/messages/public.tsx";
import { deriveWorkshopPresentation } from "../features/workshop/public.ts";
import { WorkshopView } from "../features/workshop/public.tsx";
import { CookbookView } from "../features/cookbook/public.tsx";
import { MapView } from "../features/map/public.tsx";
import type { RootView } from "./navigation/public";
import type { CapabilityUnlockBoundary } from "../application/capabilities";
import type { ApplicationActions, EquipmentSlot } from "../application/crawler-action-contracts";
import { LockedTabPlaceholder } from "./LockedTabPlaceholder";

export function ActiveFeatureView({ view, state, observations, projectedNotifications, events, sequence, isLive, isLocked = false, unlockBoundary = null, onSelectView, provenanceItem, setProvenanceItem, inventoryFilter, setInventoryFilter, equipmentSlot, setEquipmentSlot, onNavigateToSequence, actions, onInspectObservation, onInspectStat }: {
  view: RootView;
  state: CrawlerState;
  liveState: CrawlerState;
  observations: ProjectedObservationsState;
  projectedNotifications: CrawlerNotification[];
  sources: TimelineSource[];
  events: CrawlerEvent[];
  sequence: number;
  isLive: boolean;
  isLocked?: boolean;
  unlockBoundary?: CapabilityUnlockBoundary | null;
  onSelectView?: (view: RootView) => void;
  provenanceItem: InventoryItem | null;
  setProvenanceItem: (item: InventoryItem | null) => void;
  inventoryFilter: string;
  setInventoryFilter: (filter: string) => void;
  equipmentSlot: EquipmentSlot;
  setEquipmentSlot: (slot: EquipmentSlot) => void;
  onNavigateToSequence: (sequence: number) => void;
  actions: ApplicationActions;
  onInspectObservation: (observation: ProjectedObservationValue | ProjectedItemObservation | ProjectedEquipmentObservation) => void;
  onInspectStat: (stat: string) => void;
}) {
  const crawler = useMemo(
    () => deriveCrawlerPresentation(state, observations),
    [state, observations],
  );
  const awards = useMemo(
    () => deriveAwardHistory(events, sequence, state.inventory),
    [events, sequence, state.inventory],
  );
  const ratings = useMemo(
    () => deriveRatingsPresentation({
      observations: observations.broadcast,
      leaderboard: state.leaderboard,
      sponsorships: state.sponsorships,
      party: state.party,
      isLive,
      sequence,
    }),
    [observations.broadcast, state.leaderboard, state.sponsorships, state.party, isLive, sequence],
  );
  const party = useMemo(() => derivePartyPresentation({ party: state.party }), [state.party]);
  const pet = useMemo(
    () => derivePetPresentation({ pets: state.pets, party: state.party }),
    [state.pets, state.party],
  );
  const notifications = useMemo(
    () => deriveNotificationsPresentation({ notifications: projectedNotifications, sequence }),
    [projectedNotifications, sequence],
  );
  const workshop = useMemo(
    () => deriveWorkshopPresentation({ events, inventory: state.inventory, skills: state.skills, sequence }),
    [events, state.inventory, state.skills, sequence],
  );

  if (isLocked && onSelectView) {
    return (
      <LockedTabPlaceholder
        view={view}
        sequence={sequence}
        unlock={unlockBoundary}
        onNavigateToSequence={onNavigateToSequence}
        onSelectView={onSelectView}
      />
    );
  }

  switch (view) {
    case "crawler": return <CrawlerView presentation={crawler} isLive={isLive} onInspectStat={onInspectStat} onInspectObservation={onInspectObservation} actions={actions.crawler} />;
    case "ratings": return <RatingsView presentation={ratings} selectedSequence={sequence} onInspectObservation={onInspectObservation} />;
    case "party": return <PartyView presentation={party} />;
    case "pet": return <PetView presentation={pet} />;
    case "messages": return <MessagesView messages={state.messages} sequence={sequence} onNavigateToSequence={onNavigateToSequence} />;
    case "notifications": return <NotificationsView presentation={notifications} onNavigateToSequence={onNavigateToSequence} />;
    case "workshop": return <WorkshopView presentation={workshop} onNavigateToSequence={onNavigateToSequence} />;
    case "cookbook": return <CookbookView events={events} sequence={sequence} onNavigateToSequence={onNavigateToSequence} />;
    case "inventory": return (
      <InventoryView
        inventory={state.inventory}
        equippedSlots={state.equippedSlots}
        observations={{
          inventory: observations.inventory,
          equipment: observations.equipment,
        }}
        awards={awards}
        events={events}
        pets={state.pets}
        party={state.party}
        selectedSequence={sequence}
        isLive={isLive}
        crawler={state.crawler}
        provenanceItem={provenanceItem}
        setProvenanceItem={setProvenanceItem}
        filter={inventoryFilter}
        setFilter={setInventoryFilter}
        slot={equipmentSlot}
        setSlot={setEquipmentSlot}
        onNavigateToSequence={onNavigateToSequence}
        actions={actions.inventory}
        onInspectObservation={onInspectObservation}
      />
    );
    case "skills": return <SkillsView skills={state.skills} />;
    case "magic": return <MagicView spells={state.spells} events={events} selectedSequence={sequence} />;
    case "quests": return <QuestsView quests={state.quests} />;
    case "map": return <MapView events={events} sequence={sequence} onNavigateToSequence={onNavigateToSequence} />;
  }
}
