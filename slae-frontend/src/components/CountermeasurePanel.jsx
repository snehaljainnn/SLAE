import React, { useState } from "react";
import { Quote, ShieldCheck, Check, Plus, ChevronDown, ChevronUp } from "lucide-react";

function formatInr(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return "₹0";
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}

export default function CountermeasurePanel({
  threat,
  technicalReason = "",
  matchedCountermeasures = [],
  translatedCountermeasuresMap = {},
  selectedIds = [],
  onToggleCountermeasure,
  simulating = false,
}) {
  const [quoteOpen, setQuoteOpen] = useState(false);

  return (
    <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
      {/* Collapsible Exact Policy Text & Rule Explanation */}
      {(threat.verbatimQuote || technicalReason) && (
        <div
          style={{
            background: "#F9F8F2",
            border: "1px solid #DCE2D5",
            borderRadius: "10px",
            padding: "8px 12px",
          }}
        >
          <button
            type="button"
            onClick={() => setQuoteOpen((v) => !v)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              background: "transparent",
              border: "none",
              padding: 0,
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: 600,
              color: "#4B5D4E",
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Quote size={14} />
              See exact wording in your policy (Page {threat.pageNumber || "—"})
            </span>
            {quoteOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {quoteOpen && (
            <div style={{ marginTop: "8px" }}>
              {threat.verbatimQuote && (
                <blockquote
                  style={{
                    margin: "0 0 8px",
                    paddingLeft: "10px",
                    borderLeft: "3px solid #70866C",
                    fontSize: "12.5px",
                    fontStyle: "italic",
                    color: "#3A483C",
                    lineHeight: 1.5,
                  }}
                >
                  “{threat.verbatimQuote}”
                </blockquote>
              )}
              {technicalReason && (
                <div style={{ fontSize: "11.5px", color: "#5E6E60", lineHeight: 1.45 }}>
                  <strong>Rule summary:</strong> {technicalReason}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Consumer-Friendly Ways to Fix / Reduce This Risk */}
      {matchedCountermeasures.length > 0 && (
        <div
          style={{
            background: "#F3F7F1",
            border: "1px solid #C8D9C3",
            borderRadius: "12px",
            padding: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "12px",
              fontWeight: 700,
              color: "#2F5237",
              marginBottom: "8px",
              textTransform: "uppercase",
              letterSpacing: "0.03em",
            }}
          >
            <ShieldCheck size={15} />
            <span>Smart Ways to Protect Yourself</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {matchedCountermeasures.map((cm) => {
              const selectionKey = `${threat.id}::${cm.id}`;
              const isSelected = selectedIds.includes(selectionKey);
              const localized = translatedCountermeasuresMap[cm.id] || cm;

              return (
                <div
                  key={cm.id}
                  style={{
                    background: isSelected ? "#E4F0E1" : "#FFFFFF",
                    border: isSelected ? "1.5px solid #477653" : "1px solid #D5E0D1",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    transition: "all 0.2s ease",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <div style={{ fontWeight: 700, fontSize: "13.5px", color: "#263629" }}>
                        {localized.title}
                      </div>
                      <div style={{ fontSize: "12.5px", color: "#4D5D50", marginTop: "3px", lineHeight: 1.45 }}>
                        {localized.description}
                      </div>
                      <div style={{ fontSize: "12px", color: "#2F5237", marginTop: "5px" }}>
                        <strong>How to do it:</strong> {localized.executionStep}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={simulating}
                      onClick={() => onToggleCountermeasure(selectionKey)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        padding: "6px 12px",
                        borderRadius: "8px",
                        border: isSelected ? "1px solid #355E3F" : "1px solid #70866C",
                        background: isSelected ? "#3D6B48" : "#F6F9F4",
                        color: isSelected ? "#FFFFFF" : "#2D4733",
                        fontWeight: 600,
                        fontSize: "12px",
                        cursor: simulating ? "wait" : "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {isSelected ? <Check size={14} /> : <Plus size={14} />}
                      <span>{isSelected ? "Applied" : "Try This Fix"}</span>
                    </button>
                  </div>

                  {/* Plain-English Benefit & Cost Tags */}
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "8px",
                      marginTop: "8px",
                      fontSize: "11.5px",
                    }}
                  >
                    <span
                      style={{
                        background: "#E7F3E5",
                        color: "#2E603A",
                        padding: "3px 8px",
                        borderRadius: "6px",
                        fontWeight: 700,
                      }}
                    >
                      +{cm.deltaTevPoints} Safety Score · Protects ~{formatInr(cm.expectedSalvageGainInr)} / claim
                    </span>
                    <span
                      style={{
                        background: "#F2F3EE",
                        color: "#4E5C50",
                        padding: "3px 8px",
                        borderRadius: "6px",
                      }}
                    >
                      Cost: {cm.estimatedAnnualCostInr === 0 ? "Free (Your IRDAI Right)" : `~${formatInr(cm.estimatedAnnualCostInr)}/yr`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}