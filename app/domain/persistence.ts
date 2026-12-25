import type { CrawlerTimelineDocument } from './types.ts';
import { validateCrawlerTimeline } from './validation.ts';

export interface TimelinePersistenceAdapter {
  readonly name: string;
  loadTimeline(): Promise<CrawlerTimelineDocument | null> | CrawlerTimelineDocument | null;
  saveTimeline(doc: CrawlerTimelineDocument): Promise<void> | void;
  clearTimeline(): Promise<void> | void;
}

export const DEFAULT_STORAGE_KEY = 'crawler_timeline_doc_v2';
export const STORAGE_ENVELOPE_FORMAT = 'crawler-timeline-cache/v1';

export interface LocalStorageAdapterOptions {
  /** Revision hash of the shipped canonical timeline. When set, stale cached canonical copies are auto-cleared. */
  expectedBaselineRevision?: string;
  /** Timeline ID of the shipped canonical timeline so user-imported custom timelines are preserved across deploys. */
  canonicalTimelineId?: string;
}

interface PersistedTimelineEnvelope {
  storageFormat: typeof STORAGE_ENVELOPE_FORMAT;
  baselineRevision?: string;
  document: CrawlerTimelineDocument;
}

/**
 * Computes a fast, deterministic, browser-safe revision fingerprint for a compiled timeline
 * (ignoring volatile createdAt/updatedAt metadata timestamps).
 */
export function computeTimelineRevision(doc: CrawlerTimelineDocument): string {
  const canonicalPayload = JSON.stringify({
    schemaVersion: doc.schemaVersion,
    timelineId: doc.timeline?.id,
    floors: doc.floors ?? [],
    initialState: doc.initialState ?? {},
    events: doc.events ?? [],
    observations: doc.observations ?? [],
    countdowns: doc.countdowns ?? [],
  });

  // Dual 32-bit FNV-1a hashes to produce a compact 16-hex-char fingerprint without Node crypto.
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < canonicalPayload.length; i++) {
    const code = canonicalPayload.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + (i & 0xff);
    h2 = Math.imul(h2, 0x01000193);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

function isEnvelope(value: unknown): value is PersistedTimelineEnvelope {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as Record<string, unknown>).storageFormat === STORAGE_ENVELOPE_FORMAT &&
    typeof (value as Record<string, unknown>).document === 'object' &&
    (value as Record<string, unknown>).document !== null
  );
}

export class LocalDeviceStorageAdapter implements TimelinePersistenceAdapter {
  readonly name = 'local-device-storage';
  private storageKey: string;
  private storage: Storage | null;
  private expectedBaselineRevision?: string;
  private canonicalTimelineId?: string;

  constructor(
    storageKey: string = DEFAULT_STORAGE_KEY,
    customStorage?: Storage | null,
    options: LocalStorageAdapterOptions = {},
  ) {
    this.storageKey = storageKey;
    this.expectedBaselineRevision = options.expectedBaselineRevision;
    this.canonicalTimelineId = options.canonicalTimelineId;
    if (customStorage !== undefined) {
      this.storage = customStorage;
    } else if (typeof window !== 'undefined' && window.localStorage) {
      this.storage = window.localStorage;
    } else {
      this.storage = null;
    }
  }

  loadTimeline(): CrawlerTimelineDocument | null {
    if (!this.storage) return null;
    try {
      const raw = this.storage.getItem(this.storageKey);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);

      let doc: CrawlerTimelineDocument;
      let savedBaselineRevision: string | undefined;

      if (isEnvelope(parsed)) {
        doc = parsed.document;
        savedBaselineRevision = parsed.baselineRevision;
      } else {
        doc = parsed as CrawlerTimelineDocument;
        savedBaselineRevision = undefined;
      }

      const validation = validateCrawlerTimeline(doc);
      if (!validation.valid) {
        console.warn('[LocalDeviceStorageAdapter] Persisted timeline failed validation:', validation.errors);
        return null;
      }

      if (this.expectedBaselineRevision) {
        const isCanonicalCopy =
          !this.canonicalTimelineId || doc.timeline?.id === this.canonicalTimelineId;
        if (isCanonicalCopy && savedBaselineRevision !== this.expectedBaselineRevision) {
          this.clearTimeline();
          return null;
        }
      }

      return doc;
    } catch (err) {
      console.warn('[LocalDeviceStorageAdapter] Failed to load persisted timeline:', err);
      return null;
    }
  }

  saveTimeline(doc: CrawlerTimelineDocument): void {
    if (!this.storage) return;
    try {
      const validation = validateCrawlerTimeline(doc);
      if (!validation.valid) {
        console.warn('[LocalDeviceStorageAdapter] Refusing to save invalid timeline document:', validation.errors);
        return;
      }
      const payload = this.expectedBaselineRevision
        ? ({
            storageFormat: STORAGE_ENVELOPE_FORMAT,
            baselineRevision: this.expectedBaselineRevision,
            document: doc,
          } satisfies PersistedTimelineEnvelope)
        : doc;
      this.storage.setItem(this.storageKey, JSON.stringify(payload));
    } catch (err) {
      console.warn('[LocalDeviceStorageAdapter] Failed to save timeline document:', err);
    }
  }

  clearTimeline(): void {
    if (!this.storage) return;
    try {
      this.storage.removeItem(this.storageKey);
    } catch (err) {
      console.warn('[LocalDeviceStorageAdapter] Failed to clear timeline storage:', err);
    }
  }
}

export class InMemoryStorageAdapter implements TimelinePersistenceAdapter {
  readonly name = 'in-memory-storage';
  private doc: CrawlerTimelineDocument | null = null;

  constructor(initialDoc?: CrawlerTimelineDocument) {
    if (initialDoc) {
      const validation = validateCrawlerTimeline(initialDoc);
      if (validation.valid) {
        this.doc = initialDoc;
      }
    }
  }

  loadTimeline(): CrawlerTimelineDocument | null {
    return this.doc ? JSON.parse(JSON.stringify(this.doc)) : null;
  }

  saveTimeline(doc: CrawlerTimelineDocument): void {
    const validation = validateCrawlerTimeline(doc);
    if (validation.valid) {
      this.doc = JSON.parse(JSON.stringify(doc));
    } else {
      console.warn('[InMemoryStorageAdapter] Refusing to save invalid timeline document:', validation.errors);
    }
  }

  clearTimeline(): void {
    this.doc = null;
  }
}

export interface RemotePersistenceConfig {
  endpoint?: string;
  fetchFn?: typeof fetch;
  headers?: Record<string, string>;
}

export class OptionalRemoteStorageAdapter implements TimelinePersistenceAdapter {
  readonly name = 'optional-remote-storage';
  private localAdapter: TimelinePersistenceAdapter;
  private config: RemotePersistenceConfig;

  constructor(
    config: RemotePersistenceConfig = {},
    localAdapter: TimelinePersistenceAdapter = new LocalDeviceStorageAdapter()
  ) {
    this.config = config;
    this.localAdapter = localAdapter;
  }

  async loadTimeline(): Promise<CrawlerTimelineDocument | null> {
    if (this.config.endpoint) {
      try {
        const fetcher = this.config.fetchFn || (typeof window !== 'undefined' ? window.fetch : undefined);
        if (fetcher) {
          const res = await fetcher(this.config.endpoint, {
            method: 'GET',
            headers: this.config.headers,
          });
          if (res.ok) {
            const data = (await res.json()) as CrawlerTimelineDocument;
            const validation = validateCrawlerTimeline(data);
            if (validation.valid) {
              await this.localAdapter.saveTimeline(data);
              return data;
            }
          }
        }
      } catch (err) {
        console.warn('[OptionalRemoteStorageAdapter] Remote load failed, falling back to local storage:', err);
      }
    }
    return this.localAdapter.loadTimeline();
  }

  async saveTimeline(doc: CrawlerTimelineDocument): Promise<void> {
    await this.localAdapter.saveTimeline(doc);

    if (this.config.endpoint) {
      try {
        const fetcher = this.config.fetchFn || (typeof window !== 'undefined' ? window.fetch : undefined);
        if (fetcher) {
          await fetcher(this.config.endpoint, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              ...this.config.headers,
            },
            body: JSON.stringify(doc),
          });
        }
      } catch (err) {
        console.warn('[OptionalRemoteStorageAdapter] Remote save failed:', err);
      }
    }
  }

  async clearTimeline(): Promise<void> {
    await this.localAdapter.clearTimeline();

    if (this.config.endpoint) {
      try {
        const fetcher = this.config.fetchFn || (typeof window !== 'undefined' ? window.fetch : undefined);
        if (fetcher) {
          await fetcher(this.config.endpoint, {
            method: 'DELETE',
            headers: this.config.headers,
          });
        }
      } catch (err) {
        console.warn('[OptionalRemoteStorageAdapter] Remote clear failed:', err);
      }
    }
  }
}
