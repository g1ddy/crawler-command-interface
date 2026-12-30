import type { CrawlerState, PartyMember } from '../types.ts';

export function applyPartyFormed(state: CrawlerState, event: Record<string, unknown>): void {
  const party = event.party as CrawlerState['party'];
  if (party) {
    state.party = { ...party, members: party.members.map((member) => ({ ...member })) };
  }
}

export function applyPartyMemberJoined(state: CrawlerState, event: Record<string, unknown>): void {
  const member = event.member as PartyMember | undefined;
  if (!member?.crawlerId || !state.party) return;

  const promoteToLeader = event.promoteToLeader === true || member.role === 'leader';
  if (promoteToLeader) {
    for (const existing of state.party.members) {
      existing.role = 'member';
    }
  }

  const nextMember: PartyMember = {
    crawlerId: member.crawlerId,
    name: member.name,
    role: promoteToLeader ? 'leader' : member.role,
  };

  const idx = state.party.members.findIndex((m) => m.crawlerId === member.crawlerId);
  if (idx >= 0) {
    state.party.members[idx] = nextMember;
  } else {
    state.party.members.push(nextMember);
  }
}

export function applyPartyMemberLeft(state: CrawlerState, event: Record<string, unknown>): void {
  const crawlerId = typeof event.crawlerId === 'string' ? event.crawlerId : undefined;
  const newLeaderCrawlerId = typeof event.newLeaderCrawlerId === 'string' ? event.newLeaderCrawlerId : undefined;
  if (!crawlerId || !state.party) return;

  state.party.members = state.party.members.filter((m) => m.crawlerId !== crawlerId);

  if (newLeaderCrawlerId && state.party.members.some((m) => m.crawlerId === newLeaderCrawlerId)) {
    for (const member of state.party.members) {
      member.role = member.crawlerId === newLeaderCrawlerId ? 'leader' : 'member';
    }
  }
}
