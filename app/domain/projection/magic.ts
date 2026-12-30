import type { CrawlerState } from '../types.ts';

export function applySkillGranted(state: CrawlerState, event: Record<string, unknown>): void {
  const skillId = String(event.skillId);
  const owner = (event.owner as 'carl' | 'donut') || undefined;
  const category = event.category as 'combat' | 'utility' | 'passive' | undefined;
  const existing = state.skills.find((s) => s.skillId === skillId && s.owner === owner);

  if (existing) {
    if (typeof event.rank === 'string') existing.rank = event.rank;
    if (typeof event.description === 'string') existing.description = event.description;
    if (typeof event.cooldown === 'string') existing.cooldown = event.cooldown;
    if (category) existing.category = category;
    if (typeof event.cost === 'string') existing.cost = event.cost;
    if (Array.isArray(event.synergies)) existing.synergies = [...(event.synergies as string[])];
    if (typeof event.modifier === 'string') existing.modifier = event.modifier;
    if (typeof event.levelsGained === 'number') existing.levelsGained = Number(event.levelsGained);
    return;
  }

  state.skills.push({
    skillId,
    name: String(event.name || ''),
    owner,
    icon: typeof event.icon === 'string' ? event.icon : undefined,
    rank: typeof event.rank === 'string' ? event.rank : undefined,
    description: typeof event.description === 'string' ? event.description : undefined,
    cooldown: typeof event.cooldown === 'string' ? event.cooldown : undefined,
    category: category || undefined,
    cost: typeof event.cost === 'string' ? event.cost : undefined,
    synergies: Array.isArray(event.synergies) ? [...(event.synergies as string[])] : undefined,
    modifier: typeof event.modifier === 'string' ? event.modifier : undefined,
    levelsGained: typeof event.levelsGained === 'number' ? Number(event.levelsGained) : undefined,
  });
}

export function applySpellGranted(state: CrawlerState, event: Record<string, unknown>): void {
  const spell = event.spell as CrawlerState['spells'][number] | undefined;
  if (!spell) return;

  const existing = state.spells.find(
    (candidate) => candidate.spellId === spell.spellId && candidate.owner === spell.owner,
  );
  if (existing) {
    if (typeof spell.level === 'number') existing.level = spell.level;
    if (typeof spell.manaCost === 'string') existing.manaCost = spell.manaCost;
    if (typeof spell.castDelay === 'string') existing.castDelay = spell.castDelay;
    if (typeof spell.cooldown === 'string') existing.cooldown = spell.cooldown;
    if (typeof spell.duration === 'string') existing.duration = spell.duration;
    if (typeof spell.target === 'string') existing.target = spell.target;
    if (typeof spell.description === 'string') existing.description = spell.description;
    return;
  }

  state.spells.push({ ...spell, acquisitionSource: { ...spell.acquisitionSource } });
}

export function applyHotlistUpdated(state: CrawlerState, event: Record<string, unknown>): void {
  if (Array.isArray(event.hotlist)) {
    state.hotlist = (event.hotlist as string[]).slice(0, 10);
  } else if (typeof event.index === 'number' && typeof event.skillId === 'string') {
    const newHotlist = Array.from({ length: 10 }, (_, index) => state.hotlist[index] ?? '');
    newHotlist[event.index] = event.skillId;
    state.hotlist = newHotlist;
  }
}
