"use client";
import type { StatBreakdown } from "../../../../app/domain/stats";

export function StatInspectorModal({
  breakdown,
  onClose,
}: {
  breakdown: StatBreakdown;
  onClose: () => void;
}) {
  return (
    <div className="modal-content modal-content--narrow">
      <div className="modal-header">
        <div>
          <p className="eyebrow">STAT PROVENANCE &amp; CALCULATION INSPECTOR</p>
          <h1>WHY THIS VALUE? · {breakdown.statName.toUpperCase()}</h1>
        </div>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close stat inspector"
        >
          ✕
        </button>
      </div>
      <div className="total-stat-banner">
        <span>FINAL TOTAL VALUE</span>
        <b>{breakdown.totalValue}</b>
      </div>
      <div className="breakdown-list">
        <div className="breakdown-item">
          <span>Base Character Value</span>
          <b>{breakdown.baseValue >= 0 ? `+${breakdown.baseValue}` : breakdown.baseValue}</b>
        </div>
        {breakdown.permanentModifiers !== 0 && (
          <div className="breakdown-item">
            <span>Permanent Modifiers / Blessings</span>
            <b>
              {breakdown.permanentModifiers >= 0
                ? `+${breakdown.permanentModifiers}`
                : breakdown.permanentModifiers}
            </b>
          </div>
        )}
        {breakdown.gearContributions.length > 0 ? (
          <div className="breakdown-section">
            <h2>Equipped Gear Contributions</h2>
            {breakdown.gearContributions.map((gear, index) => (
              <div key={index} className="breakdown-item">
                <span>
                  [{gear.slot}] {gear.itemName}
                </span>
                <b>{gear.amount >= 0 ? `+${gear.amount}` : gear.amount}</b>
              </div>
            ))}
          </div>
        ) : (
          <div className="breakdown-item empty">
            <span>Equipped Gear Contributions</span>
            <small>None</small>
          </div>
        )}
        {breakdown.activeEffectContributions.length > 0 ? (
          <div className="breakdown-section">
            <h2>Active Status Effect Modifiers</h2>
            {breakdown.activeEffectContributions.map((effect, index) => (
              <div key={index} className="breakdown-item">
                <span>
                  <i aria-hidden="true">{effect.icon}</i> {effect.effectName}
                </span>
                <b>{effect.amount >= 0 ? `+${effect.amount}` : effect.amount}</b>
              </div>
            ))}
          </div>
        ) : (
          <div className="breakdown-item empty">
            <span>Active Status Effect Modifiers</span>
            <small>None</small>
          </div>
        )}
      </div>
      <div className="modal-footer">
        <button type="button" className="outline" onClick={onClose}>
          CLOSE INSPECTOR
        </button>
      </div>
    </div>
  );
}
