import React, { useState } from "react";
import { BookOpen, Sparkles, ChevronDown, ChevronUp, BarChart3, Wallet } from "lucide-react";

function formatInr(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return "—";
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}

function getReadabilitySummary(tier) {
  if (tier === "High Legal Friction") {
    return {
      label: "Hard to Read (Heavy Legal Jargon)",
      note: "This document uses long sentences and dense fine print that can hide key limits.",
      color: "#A64F3C",
    };
  }
  if (tier === "Clear / Accessible") {
    return {
      label: "Fairly Easy to Read",
      note: "Most terms are written clearly, though specific waiting periods still apply.",
      color: "#477653",
    };
  }
  return {
    label: "Moderately Complex",
    note: "Contains standard insurance fine print — review the highlighted clauses carefully.",
    color: "#946E2F",
  };
}

export default function StylometryCard({
  stylometry,
  baselineMetrics,
  bundleState,
  selectedCount,
  baseScore = 0,
}) {
  const [showTech, setShowTech] = useState(false);
  if (!stylometry && !baselineMetrics) return null;

  const sumInsured = Number(baselineMetrics?.sumInsured) || 500000;
  const activeScore =
    selectedCount > 0 && bundleState ? bundleState.mitigatedTevScore : baseScore;

  // TEV-based effective realizable payout across policy tenure from user's entered cover amount
  const baseEffectivePayout = Math.round((baseScore / 100) * sumInsured);
  const activeEffectivePayout = Math.round((activeScore / 100) * sumInsured);
  const potentialLossGap = Math.max(0, sumInsured - activeEffectivePayout);
  const moneySaved = selectedCount > 0 && bundleState ? bundleState.expectedSalvageGainInr : 0;

  const readability = stylometry ? getReadabilitySummary(stylometry.readabilityTier) : null;

  return (
    <div style={{ marginTop: "18px", display: "flex", flexDirection: "column", gap: "14px" }}>
      {/* Live Rescue Banner when user clicks "Try This Fix" */}
      {selectedCount > 0 && bundleState && (
        <div
          style={{
            background: "#E8F2E6",
            border: "1px solid #9EC09B",
            borderRadius: "14px",
            padding: "14px 16px",
            color: "#294730",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "7px", fontWeight: 700, fontSize: "14px" }}>
            <Sparkles size={17} />
            <span>
              Protection Plan Active ({selectedCount} {selectedCount === 1 ? "fix" : "fixes"} applied)
            </span>
          </div>
          <div style={{ fontSize: "13.5px", marginTop: "7px", lineHeight: 1.55 }}>
            New Safety Score: <strong>{activeScore}/100</strong> (+{bundleState.deltaTevPoints} pts)
            <br />
            Effective Cover Value: <strong>{formatInr(baseEffectivePayout)} → {formatInr(activeEffectivePayout)}</strong>
            <br />
            Extra Payout Protected: <strong>+{formatInr(moneySaved)}</strong> per avg claim
          </div>
        </div>
      )}

      {/* TEV-Based Expected Payout Card (Anchored to User's Entered Cover Amount) */}
      {baselineMetrics && (
        <div
          style={{
            background: "#F3F7F1",
            border: "1px solid #C8D9C3",
            borderRadius: "14px",
            padding: "15px 16px",
            color: "#2A382C",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "7px", fontWeight: 700, fontSize: "14px", color: "#294730" }}>
            <Wallet size={16} />
            <span>Estimated Real Payout Over Tenure</span>
          </div>

          <div style={{ marginTop: "10px", display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
            <strong style={{ fontSize: "24px", color: "#2F5237", letterSpacing: "-0.02em" }}>
              {formatInr(activeEffectivePayout)}
            </strong>
            <span style={{ fontSize: "13.5px", color: "#556658" }}>
              out of your <strong>{formatInr(sumInsured)}</strong> cover
            </span>
          </div>

          <p style={{ fontSize: "13px", color: "#4D5E50", margin: "8px 0 0", lineHeight: 1.5 }}>
            Calculated from your <strong>{activeScore}/100 TEV score</strong> — meaning roughly{" "}
            <strong style={{ color: "#A64F3C" }}>{formatInr(potentialLossGap)}</strong> could be lost
            to waiting periods, deductions, and fine print by the end of the policy tenure.
          </p>
        </div>
      )}

      {/* Single-Claim Breakdown Card */}
      {baselineMetrics && (
        <div
          style={{
            background: "#F7F6F0",
            border: "1px solid #DCE2D5",
            borderRadius: "14px",
            padding: "14px 16px",
            fontSize: "13.5px",
            color: "#364438",
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: "10px", fontSize: "14px", color: "#2A382C" }}>
            Typical Hospital / Claim Breakdown
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <div style={{ fontSize: "12.5px", color: "#687669" }}>Avg. Bill Covered</div>
              <strong style={{ fontSize: "16px", color: "#2F5237", display: "block", marginTop: "2px" }}>
                {Math.round(baselineMetrics.meanSalvageRatio)}% of bill
              </strong>
              <div style={{ fontSize: "12px", color: "#687669", marginTop: "2px" }}>
                (~{formatInr(baselineMetrics.expectedSalvageInr)} avg claim)
              </div>
            </div>
            <div>
              <div style={{ fontSize: "12.5px", color: "#687669" }}>Worst-Case Out-of-Pocket</div>
              <strong style={{ fontSize: "16px", color: "#A64F3C", display: "block", marginTop: "2px" }}>
                Up to {formatInr(baselineMetrics.cvar95Inr)}
              </strong>
              <div style={{ fontSize: "12px", color: "#687669", marginTop: "2px" }}>
                in severe / early claims
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Plain-English Readability Check */}
      {readability && (
        <div
          style={{
            background: "#F7F6F0",
            border: "1px solid #DCE2D5",
            borderRadius: "14px",
            padding: "14px 16px",
            color: "#364438",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "7px", fontWeight: 700, fontSize: "14px", color: readability.color }}>
            <BookOpen size={16} />
            <span>Language Clarity: {readability.label}</span>
          </div>
          <p style={{ fontSize: "13.5px", color: "#556557", margin: "6px 0 0", lineHeight: 1.5 }}>
            {readability.note}
          </p>
        </div>
      )}

      {/* Upgraded, Readably Sized Technical & Research Metrics */}
      <div
        style={{
          background: "#FAF9F5",
          border: "1px solid #CBD5C3",
          borderRadius: "14px",
          padding: "12px 14px",
        }}
      >
        <button
          type="button"
          onClick={() => setShowTech((v) => !v)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            background: "transparent",
            border: "none",
            padding: "2px 0",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: 700,
            color: "#2F4233",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <BarChart3 size={16} color="#477653" />
            View Technical & Research Metrics
          </span>
          {showTech ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {showTech && (
          <div
            style={{
              marginTop: "12px",
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "10px",
            }}
          >
            {stylometry && (
              <>
                <div
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #E2E7DC",
                    borderRadius: "10px",
                    padding: "10px 12px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#607062" }}>Obfuscation Index</div>
                  <div style={{ fontSize: "16px", fontWeight: 700, color: "#253128", marginTop: "2px" }}>
                    {stylometry.obfuscationIndex}
                  </div>
                </div>

                <div
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #E2E7DC",
                    borderRadius: "10px",
                    padding: "10px 12px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#607062" }}>Reading Grade (FKGL)</div>
                  <div style={{ fontSize: "16px", fontWeight: 700, color: "#253128", marginTop: "2px" }}>
                    {stylometry.fkglGrade}
                  </div>
                </div>

                <div
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #E2E7DC",
                    borderRadius: "10px",
                    padding: "10px 12px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#607062" }}>Conditional Density</div>
                  <div style={{ fontSize: "16px", fontWeight: 700, color: "#253128", marginTop: "2px" }}>
                    {stylometry.conditionalDensity}%
                  </div>
                </div>
              </>
            )}

            {baselineMetrics && (
              <>
                <div
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #E2E7DC",
                    borderRadius: "10px",
                    padding: "10px 12px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#607062" }}>Mean Salvage (SRR)</div>
                  <div style={{ fontSize: "16px", fontWeight: 700, color: "#2F5237", marginTop: "2px" }}>
                    {baselineMetrics.meanSalvageRatio}%
                  </div>
                </div>

                <div
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #E2E7DC",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    gridColumn: "1 / -1",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#607062" }}>
                    95% Conditional Value at Risk (CVaR₉₅)
                  </div>
                  <div style={{ fontSize: "16px", fontWeight: 700, color: "#A64F3C", marginTop: "2px" }}>
                    {formatInr(baselineMetrics.cvar95Inr)}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}