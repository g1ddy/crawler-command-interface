import type {
  CrawlerState,
  LeaderboardEntry,
  SponsorshipRecipient,
  SponsorshipStatus,
} from '../types.ts';

export function applyBroadcastUpdated(state: CrawlerState, event: Record<string, unknown>): void {
  const nextSponsorInterest =
    typeof event.sponsorInterest === 'boolean'
      ? event.sponsorInterest
      : state.broadcast.sponsorInterest;

  state.broadcast = {
    viewers: Number(event.viewers ?? state.broadcast.viewers),
    viewerDelta: String(event.viewerDelta ?? state.broadcast.viewerDelta),
    followers: Number(event.followers ?? state.broadcast.followers),
    fameRank: String(event.fameRank ?? state.broadcast.fameRank),
    ...(typeof nextSponsorInterest === 'boolean' ? { sponsorInterest: nextSponsorInterest } : {}),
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

export function applySponsorshipUpdated(
  state: CrawlerState,
  event: Record<string, unknown>,
  sequence: number,
): void {
  const sponsorshipId = typeof event.sponsorshipId === 'string' ? event.sponsorshipId.trim() : '';
  const recipient = event.recipient as SponsorshipRecipient | undefined;
  const slot = Number(event.slot);
  const sponsorName = typeof event.sponsorName === 'string' ? event.sponsorName.trim() : '';
  const status = event.status as SponsorshipStatus | undefined;

  if (
    !sponsorshipId ||
    (recipient !== 'carl' && recipient !== 'donut' && recipient !== 'katia') ||
    (slot !== 1 && slot !== 2 && slot !== 3) ||
    !sponsorName ||
    (status !== 'active' && status !== 'voided' && status !== 'ended')
  ) {
    return;
  }

  const organization =
    typeof event.organization === 'string' && event.organization.trim()
      ? event.organization.trim()
      : undefined;
  const benefits =
    typeof event.benefits === 'string' && event.benefits.trim() ? event.benefits.trim() : undefined;
  const obligations =
    typeof event.obligations === 'string' && event.obligations.trim()
      ? event.obligations.trim()
      : undefined;
  const note = typeof event.note === 'string' && event.note.trim() ? event.note.trim() : undefined;

  const existing = state.sponsorships.find((s) => s.sponsorshipId === sponsorshipId);
  if (existing) {
    existing.sponsorName = sponsorName;
    existing.status = status;
    existing.updatedAtSequence = sequence;
    if (organization !== undefined) existing.organization = organization;
    if (benefits !== undefined) existing.benefits = benefits;
    if (obligations !== undefined) existing.obligations = obligations;
    if (note !== undefined) existing.note = note;
    return;
  }

  state.sponsorships.push({
    sponsorshipId,
    recipient,
    slot,
    sponsorName,
    status,
    updatedAtSequence: sequence,
    ...(organization ? { organization } : {}),
    ...(benefits ? { benefits } : {}),
    ...(obligations ? { obligations } : {}),
    ...(note ? { note } : {}),
  });
}
