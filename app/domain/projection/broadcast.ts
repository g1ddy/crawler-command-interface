import type { CrawlerState, LeaderboardEntry } from '../types.ts';

export function applyBroadcastUpdated(state: CrawlerState, event: Record<string, unknown>): void {
  state.broadcast = {
    viewers: Number(event.viewers ?? state.broadcast.viewers),
    viewerDelta: String(event.viewerDelta ?? state.broadcast.viewerDelta),
    followers: Number(event.followers ?? state.broadcast.followers),
    fameRank: String(event.fameRank ?? state.broadcast.fameRank),
    sponsorInterest: Boolean(event.sponsorInterest ?? state.broadcast.sponsorInterest),
  };
}

export function applyLeaderboardPublished(
  state: CrawlerState,
  event: Record<string, unknown>,
  sequence: number,
): void {
  const entries = Array.isArray(event.entries) ? (event.entries as LeaderboardEntry[]) : [];
  if (entries.length === 0) return;

  const status = event.status === 'draft' ? 'draft' : 'official';
  const label = typeof event.label === 'string' && event.label.trim() ? event.label.trim() : 'Top-10 Leaderboard';
  const note = typeof event.note === 'string' && event.note.trim() ? event.note.trim() : undefined;

  state.leaderboard = {
    status,
    label,
    entries: entries.map((entry) => ({ ...entry })),
    publishedAtSequence: sequence,
    ...(note ? { note } : {}),
  };
}
