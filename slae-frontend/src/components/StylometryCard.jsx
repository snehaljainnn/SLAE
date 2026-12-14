import React from "react";
import { Scale, Sparkles } from "lucide-react";

function formatInr(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return "—";
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}

export default function StylometryCard({ stylometry, baselineMetrics, bundleState, selectedCount }) {
  if (!stylometry && !baselineMetrics) return null;

  const activeTev =
    selectedCount > 0 && bundleState ? bundleState.mitigatedTevScore : null;
  const salvageGain =
    selectedCount > 0 && bundleState ? bundleState.expectedSalvageGainInr : 0;

  return (
    <div style={{ marginTop: "18px", display: "flex", flexDirection: "column", gap: "12px" }}>
      {selectedCount > 0 && bundleState && (
        <div
          style={{
            background: "#E8F2E6",
            border: "1px solid #9EC09B",
            borderRadius: "12px",
            padding: "12px 14px",
            color: "#294730",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 700, fontSize: "13px" }}>
            <Sparkles size={16} />
            <span>
              COUNTERMEASURE RESCUE ACTIVE ({selectedCount} SELECTED)
            </span>
          </div>
          <div style={{ fontSize: "13px", marginTop: "6px", lineHeight: 1.45 }}>
            Mitigated Score: <strong>{activeTev}/100</strong> (+{bundleState.deltaTevPoints} pts) · Expected Salvage Gain:{" "}
            <strong>+{formatInr(salvageGain)}</strong> / claim
          </div>
        </div>
      )}

      {baselineMetrics && (
        <div
          style={{
            background: "#F7F6F0",
            border: "1px solid #DCE2D5",
            borderRadius: "12px",
            padding: "12px 14px",
            fontSize: "13px",
            color: "#364438",
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: "8px", color: "#2A382C" }}>
            Actuarial Salvage Calibration (Sum Insured: {formatInr(baselineMetrics.sumInsured)})
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            <div>
              <div style={{ fontSize: "11px", color: "#687669" }}>Expected Claim Payout</div>
              <strong style={{ fontSize: "14px" }}>{formatInr(baselineMetrics.expectedSalvageInr)}</strong>
              <span style={{ fontSize: "11px", color: "#687669" }}> ({baselineMetrics.meanSalvageRatio}%)</span>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#687669" }}>Worst-5% Shortfall (CVaR₉₅)</div>
              <strong style={{ fontSize: "14px", color: "#A64F3C" }}>{formatInr(baselineMetrics.cvar95Inr)}</strong>
            </div>
          </div>
        </div>
      )}

      {stylometry && (
        <div
          style={{
            background: "#F7F6F0",
            border: "1px solid #DCE2D5",
            borderRadius: "12px",
            padding: "12px 14px",
            fontSize: "13px",
            color: "#364438",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 700, marginBottom: "6px" }}>
            <Scale size={15} />
            <span>Linguistic Obfuscation Index: {stylometry.obfuscationIndex}</span>
          </div>
          <div style={{ fontSize: "12px", color: "#5C6B5E", lineHeight: 1.45 }}>
            Tier: <strong>{stylometry.readabilityTier}</strong> · Reading Grade (FKGL):{" "}
            <strong>{stylometry.fkglGrade}</strong> · Conditional Cue Density:{" "}
            <strong>{stylometry.conditionalDensity}%</strong>
          </div>
        </div>
      )}
    </div>
  );
}