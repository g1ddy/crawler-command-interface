import type { CanonCapabilities } from "../../application/capabilities";
import { resolveRootView } from "./capabilities.ts";
import { ROOT_VIEW_ORDER, type RootView } from "./navigation-model.ts";

export const TAB_QUERY_PARAM = "tab";
export const DEFAULT_ROOT_VIEW: RootView = "crawler";

const ROOT_VIEW_SET: ReadonlySet<string> = new Set(ROOT_VIEW_ORDER);

export interface UrlLocationLike {
  pathname: string;
  search: string;
  hash: string;
}

export interface ResolvedTabUrl {
  view: RootView;
  shouldReplaceUrl: boolean;
}

export function isRootView(value: string): value is RootView {
  return ROOT_VIEW_SET.has(value);
}

export function parseTabFromSearch(search: string): RootView | null {
  const params = new URLSearchParams(search);
  const raw = params.get(TAB_QUERY_PARAM);
  if (raw === null || !isRootView(raw)) {
    return null;
  }
  return raw;
}

export function resolveTabFromSearch(
  search: string,
  capabilities: CanonCapabilities,
): ResolvedTabUrl {
  const params = new URLSearchParams(search);
  if (!params.has(TAB_QUERY_PARAM)) {
    return { view: DEFAULT_ROOT_VIEW, shouldReplaceUrl: false };
  }

  const allTabValues = params.getAll(TAB_QUERY_PARAM);
  const rawTab = allTabValues[0] ?? null;
  if (rawTab === null || !isRootView(rawTab)) {
    return { view: DEFAULT_ROOT_VIEW, shouldReplaceUrl: true };
  }

  const resolved = resolveRootView(rawTab, capabilities);
  if (resolved === DEFAULT_ROOT_VIEW) {
    return { view: DEFAULT_ROOT_VIEW, shouldReplaceUrl: true };
  }

  return {
    view: resolved,
    shouldReplaceUrl: allTabValues.length > 1,
  };
}

export function buildTabUrl(location: UrlLocationLike, view: RootView): string {
  const params = new URLSearchParams(location.search);
  if (view === DEFAULT_ROOT_VIEW) {
    if (!params.has(TAB_QUERY_PARAM)) {
      return `${location.pathname}${location.search}${location.hash}`;
    }
    params.delete(TAB_QUERY_PARAM);
  } else {
    const existing = params.getAll(TAB_QUERY_PARAM);
    if (existing.length === 1 && existing[0] === view) {
      return `${location.pathname}${location.search}${location.hash}`;
    }
    params.set(TAB_QUERY_PARAM, view);
  }

  const nextSearch = params.toString();
  return `${location.pathname}${nextSearch ? `?${nextSearch}` : ""}${location.hash}`;
}

const tabUrlListeners = new Set<() => void>();

function notifyTabUrlListeners(): void {
  for (const listener of tabUrlListeners) {
    listener();
  }
}

export function getCurrentLocationSearch(): string {
  return typeof window === "undefined" ? "" : window.location.search;
}

export function getServerLocationSearch(): string {
  return "";
}

export function subscribeTabUrl(listener: () => void): () => void {
  tabUrlListeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      tabUrlListeners.delete(listener);
    };
  }

  window.addEventListener("popstate", listener);
  return () => {
    tabUrlListeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

export function pushTabUrl(view: RootView): void {
  if (typeof window === "undefined") return;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  const nextUrl = buildTabUrl(window.location, view);
  if (nextUrl === currentUrl) return;
  window.history.pushState(null, "", nextUrl);
  notifyTabUrlListeners();
}

export function replaceTabUrl(view: RootView): void {
  if (typeof window === "undefined") return;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  const nextUrl = buildTabUrl(window.location, view);
  if (nextUrl === currentUrl) return;
  window.history.replaceState(window.history.state, "", nextUrl);
  notifyTabUrlListeners();
}
