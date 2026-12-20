"use client";
import { useCallback, useMemo, useState } from "react";
import { LocalDeviceStorageAdapter } from "../app/domain/persistence";
import type { ActionResult } from "./application/crawler-action-contracts";
import { CrawlerWorkspace } from "./shell/adapters/CrawlerWorkspace";
import { useCrawlerSession } from "./shell/adapters/useCrawlerSession";

/** Bootstrap one production session with local device persistence. */
export default function CrawlerApp() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const onActionResult = useCallback((result: ActionResult) => {
    if (!result.ok) setToastMessage(`⚠️ ${result.error}`);
    else if (result.message) setToastMessage(`⚡ ${result.message}`);
  }, []);
  const storageAdapter = useMemo(() => new LocalDeviceStorageAdapter(), []);
  const session = useCrawlerSession({ storageAdapter, onActionResult });
  return (
    <CrawlerWorkspace
      session={session}
      toastMessage={toastMessage}
      setToastMessage={setToastMessage}
    />
  );
}
