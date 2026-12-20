import type { ReactNode } from "react";
import styles from "./ShellFrame.module.css";

/** Layout only: no timeline, feature, controller, or persistence dependencies. */
export function ShellFrame({
  isLive,
  hud,
  navigation,
  replay,
  children,
  overlays,
  feedback,
}: {
  isLive: boolean;
  hud: ReactNode;
  navigation: ReactNode;
  replay: ReactNode;
  children: ReactNode;
  overlays: ReactNode;
  feedback: ReactNode;
}) {
  const mode = isLive ? "live" : "replay";
  return (
    <div className={styles.frame} data-mode={mode}>
      <a className={styles.skipLink} href="#crawler-workspace">
        Skip to active domain
      </a>
      {hud}
      {navigation}
      {feedback}
      <main
        id="crawler-workspace"
        className={styles.main}
        data-mode={mode}
        tabIndex={-1}
      >
        <div className={styles.workspace}>{children}</div>
      </main>
      {replay}
      {overlays}
    </div>
  );
}
