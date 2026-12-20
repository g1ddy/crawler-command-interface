import { useState } from "react";
import type { ProjectedObservationValue } from "../../../app/domain/types.ts";
import { PlayerStats } from "./stats/PlayerStats.tsx";
import { HealthConditions } from "./health/HealthConditions.tsx";
import type { CrawlerActions } from "../../application/crawler-action-contracts.ts";
import type { DerivedCrawlerPresentation } from "./crawler-presentation.ts";
import styles from "./CrawlerView.module.css";

export function CrawlerView(props: {
  presentation: DerivedCrawlerPresentation;
  isLive?: boolean;
  onInspectStat: (s: string) => void;
  onInspectObservation: (o: ProjectedObservationValue) => void;
  actions: CrawlerActions;
}) {
  const [mode, setMode] = useState<"stats" | "health">("stats");

  return (
    <section className={styles.viewContent}>
      <div className={styles.subnav}>
        <button type="button" className={mode === "stats" ? styles.on : ""} onClick={() => setMode("stats")}>
          STATS
        </button>
        <button type="button" className={mode === "health" ? styles.on : ""} onClick={() => setMode("health")}>
          HEALTH / CONDITIONS
        </button>
      </div>
      {mode === "stats" ? (
        <PlayerStats
          presentation={props.presentation}
          isLive={props.isLive}
          onInspectStat={props.onInspectStat}
          onInspectObservation={props.onInspectObservation}
          actions={props.actions}
        />
      ) : (
        <HealthConditions presentation={props.presentation} onInspectObservation={props.onInspectObservation} />
      )}
    </section>
  );
}
