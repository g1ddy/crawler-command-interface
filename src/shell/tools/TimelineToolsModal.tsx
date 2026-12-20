import styles from "./TimelineToolsModal.module.css";

export function TimelineToolsModal({
  jsonText,
  importError,
  onJsonTextChange,
  onImport,
  onExport,
  onReset,
  onClose,
}: {
  jsonText: string;
  importError: string | null;
  onJsonTextChange: (value: string) => void;
  onImport: () => void;
  onExport: () => void;
  onReset: () => void;
  onClose: () => void;
}) {
  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modalContent} onClick={(event) => event.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <p className="eyebrow">PORTABLE CRAWLER TIMELINE (V1/V2)</p>
            <h2>IMPORT / EXPORT CRAWLER TIMELINE</h2>
          </div>
          <button className={styles.closeButton} onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        <p className={styles.description}>
          Export current versioned crawler-timeline JSON document or import a validated timeline envelope.
        </p>
        <div className={styles.actionRow}>
          <button className={styles.actionButton} onClick={onExport}>DOWNLOAD TIMELINE JSON</button>
          <button className={`${styles.actionButton} ${styles.dangerButton}`} onClick={onReset}>
            RESET TO DEFAULT FIXTURE 🔄
          </button>
        </div>

        {importError && (
          <div className={styles.errorBox}>
            <strong>VALIDATION FAILED:</strong>
            {"\n" + importError}
          </div>
        )}
        <textarea
          aria-label="Timeline JSON"
          rows={8}
          className={styles.jsonInput}
          placeholder="Paste crawler-timeline document JSON here to import..."
          value={jsonText}
          onChange={(event) => onJsonTextChange(event.target.value)}
        />
        <div className={styles.modalFooter}>
          <button className={styles.outlineButton} onClick={onImport}>
            IMPORT TIMELINE ENVELOPE
          </button>
          <button className={styles.outlineButton} onClick={onClose}>
            CANCEL
          </button>
        </div>
      </div>
    </div>
  );
}
