import type { ReactNode } from "react";
import styles from "./ShellFrame.module.css";

/** Layout only: no timeline, feature, controller, or persistence dependencies. */
export function ShellFrame({ isLive, hud, navigation, replay, children, overlays, feedback }: {
  isLive: boolean;
  hud: ReactNode;
  navigation: ReactNode;
  replay: ReactNode;
  children: ReactNode;
  overlays: ReactNode;
  feedback: ReactNode;
}) {
  return (
    <div className={styles.frame}>
      <a className={styles.skipLink} href="#crawler-workspace">Skip to active domain</a>
      <main
        className={styles.main}
        data-mode={isLive ? "live" : "replay"}
      >
        {hud}
        {navigation}
        {feedback}
        <div className={styles.workspace}>
          <div id="crawler-workspace" className={styles.feature} tabIndex={-1}>
            {children}
          </div>
          {replay}
        </div>
        {overlays}
      </main>
    </div>
  );
}
