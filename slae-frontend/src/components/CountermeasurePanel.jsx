import React, { useState } from "react";
import { Quote, ShieldCheck, Check, Plus, ChevronDown, ChevronUp } from "lucide-react";

function formatInr(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return "₹0";
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}

export default function CountermeasurePanel({
  threat,
  matchedCountermeasures = [],
  translatedCountermeasuresMap = {},
  selectedIds = [],
  onToggleCountermeasure,
  simulating = false,
}) {
  const [quoteOpen, setQuoteOpen] = useState(false);

  return (
    <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
      {/* Collapsible Verbatim PDF Citation */}
      {threat.verbatimQuote && (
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
              Verified Source Citation (Page {threat.pageNumber || "—"})
            </span>
            {quoteOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {quoteOpen && (
            <blockquote
              style={{
                margin: "8px 0 2px",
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
        </div>
      )}

      {/* Ranked Counterfactual Countermeasures for this Clause */}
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
            <span>Prescriptive Countermeasures (Ranked by Salvage Recovery)</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {matchedCountermeasures.map((cm) => {
              const isSelected = selectedIds.includes(cm.id);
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
                      <div style={{ fontSize: "12px", color: "#556658", marginTop: "3px", lineHeight: 1.45 }}>
                        {localized.description}
                      </div>
                      <div style={{ fontSize: "11.5px", color: "#3A543F", marginTop: "4px" }}>
                        <strong>Action:</strong> {localized.executionStep}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={simulating}
                      onClick={() => onToggleCountermeasure(cm.id)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        padding: "6px 11px",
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
                      <span>{isSelected ? "Applied" : "Simulate Fix"}</span>
                    </button>
                  </div>

                  {/* Quantitative Impact Badges */}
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
                        padding: "2px 8px",
                        borderRadius: "6px",
                        fontWeight: 700,
                      }}
                    >
                      +{cm.deltaTevPoints} TEV pts (+{formatInr(cm.expectedSalvageGainInr)} salvage)
                    </span>
                    <span
                      style={{
                        background: "#F2F3EE",
                        color: "#4E5C50",
                        padding: "2px 8px",
                        borderRadius: "6px",
                      }}
                    >
                      Est. Cost: {cm.estimatedAnnualCostInr === 0 ? "₹0 (Statutory Right)" : `${formatInr(cm.estimatedAnnualCostInr)}/yr`}
                    </span>
                    {cm.irdaiReference && (
                      <span
                        style={{
                          background: "#F5F2EA",
                          color: "#6B5E42",
                          padding: "2px 8px",
                          borderRadius: "6px",
                        }}
                      >
                        {cm.irdaiReference}
                      </span>
                    )}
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