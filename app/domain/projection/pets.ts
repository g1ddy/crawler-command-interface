import type {
  CrawlerState,
  Pet,
  PetBondState,
  PetClassification,
  PetHostility,
  PetOrigin,
  PetSpec,
} from '../types.ts';

export function applyPetAcquired(state: CrawlerState, event: Record<string, unknown>): void {
  const petSpec = event.pet as PetSpec | undefined;
  if (!petSpec || !petSpec.petId) return;

  if (!state.pets) {
    state.pets = [];
  }

  const existingIndex = state.pets.findIndex((p) => p.petId === petSpec.petId);
  const newPet: Pet = {
    petId: petSpec.petId,
    name: petSpec.name,
    species: petSpec.species,
    title: petSpec.title,
    origin: petSpec.origin as PetOrigin,
    classification: petSpec.classification as PetClassification,
    hostility: petSpec.hostility as PetHostility,
    bondState: petSpec.bondState as PetBondState,
    bondHolderCrawlerId: petSpec.bondHolderCrawlerId,
    acquiredAtSequence: typeof event.sequence === 'number' ? event.sequence : state.sequence,
  };

  if (existingIndex >= 0) {
    state.pets[existingIndex] = { ...state.pets[existingIndex], ...newPet };
  } else {
    state.pets.push(newPet);
  }
}

export function applyPetHostilityChanged(state: CrawlerState, event: Record<string, unknown>): void {
  const petId = event.petId as string | undefined;
  const hostility = event.hostility as PetHostility | undefined;
  if (!petId || !hostility || !state.pets) return;

  const pet = state.pets.find((p) => p.petId === petId);
  if (pet) {
    pet.hostility = hostility;
  }
}

export function applyPetBonded(state: CrawlerState, event: Record<string, unknown>): void {
  const petId = event.petId as string | undefined;
  const bondHolderCrawlerId = event.bondHolderCrawlerId as string | undefined;
  const name = event.name as string | undefined;
  const title = event.title as string | undefined;
  if (!petId || !bondHolderCrawlerId || !state.pets) return;

  const pet = state.pets.find((p) => p.petId === petId);
  if (pet) {
    pet.bondState = 'bonded';
    pet.bondHolderCrawlerId = bondHolderCrawlerId;
    if (name !== undefined) {
      pet.name = name;
    }
    if (title !== undefined) {
      pet.title = title;
    }
  }
}

export function applyPetClassificationChanged(state: CrawlerState, event: Record<string, unknown>): void {
  const petId = event.petId as string | undefined;
  const classification = event.classification as PetClassification | undefined;
  if (!petId || !classification || !state.pets) return;

  const pet = state.pets.find((p) => p.petId === petId);
  if (pet) {
    pet.classification = classification;
  }
}

export function applyPetItemEquipped(
  state: CrawlerState,
  event: Record<string, unknown>,
  sequence: number
): void {
  const petId = event.petId as string | undefined;
  const name = event.name as string | undefined;
  const itemInstanceId = typeof event.itemInstanceId === 'string' ? event.itemInstanceId : undefined;
  const slot = typeof event.slot === 'string' ? event.slot : undefined;
  if (!petId || !name || !state.pets) return;

  const pet = state.pets.find((p) => p.petId === petId);
  if (!pet) return;

  if (!pet.equippedItems) {
    pet.equippedItems = [];
  }

  const alreadyEquipped = pet.equippedItems.some(
    (entry) =>
      (itemInstanceId && entry.instanceId === itemInstanceId) ||
      entry.name.toLowerCase() === name.toLowerCase()
  );
  if (!alreadyEquipped) {
    pet.equippedItems.push({
      ...(itemInstanceId ? { instanceId: itemInstanceId } : {}),
      name,
      ...(slot ? { slot } : {}),
      equippedAtSequence: sequence,
    });
  }

  // Remove transferred item from crawler inventory once equipped on the pet
  if (itemInstanceId) {
    const idx = state.inventory.findIndex((item) => item.instanceId === itemInstanceId);
    if (idx !== -1) {
      state.inventory.splice(idx, 1);
    }
  }
}

export function applyPetUpdated(state: CrawlerState, event: Record<string, unknown>): void {
  const petId = typeof event.petId === 'string' ? event.petId : undefined;
  if (!petId || !state.pets) return;

  const pet = state.pets.find((p) => p.petId === petId);
  if (!pet) return;

  if (typeof event.level === 'number' && Number.isInteger(event.level) && event.level > 0) {
    pet.level = event.level;
  }
  if (
    event.deployment === 'active' ||
    event.deployment === 'contained' ||
    event.deployment === 'stored' ||
    event.deployment === 'unknown'
  ) {
    pet.deployment = event.deployment;
  }
  if (typeof event.conditionStatus === 'string') {
    pet.condition = { ...(pet.condition ?? {}), status: event.conditionStatus };
  }
  if (typeof event.title === 'string') {
    pet.title = event.title;
  }
}
