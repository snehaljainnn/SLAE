import React from "react";
import { SlidersHorizontal } from "lucide-react";

export default function PolicyContextBar({ policyContext, setPolicyContext }) {
  const updateField = (field, value) => {
    setPolicyContext((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div
      style={{
        background: "#FAF8F3",
        border: "1px solid #DCE3D5",
        borderRadius: "14px",
        padding: "14px 16px",
        marginBottom: "16px",
        textAlign: "left",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontSize: "13px",
          fontWeight: 600,
          color: "#3A4D3E",
          marginBottom: "10px",
          letterSpacing: "0.02em",
        }}
      >
        <SlidersHorizontal size={15} />
        <span>YOUR COVERAGE DETAILS (OPTIONAL)</span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
          gap: "10px",
          alignItems: "center",
        }}
      >
        <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", color: "#58685A" }}>
          <span>Sum Insured (₹)</span>
          <select
            value={policyContext.sumInsured}
            onChange={(e) => updateField("sumInsured", Number(e.target.value))}
            style={{
              padding: "7px 10px",
              borderRadius: "8px",
              border: "1px solid #CBD5C3",
              background: "#FFFFFF",
              color: "#29352B",
              fontSize: "13px",
            }}
          >
            <option value={300000}>₹3,00,000</option>
            <option value={500000}>₹5,00,000</option>
            <option value={1000000}>₹10,00,000</option>
            <option value={2500000}>₹25,00,000</option>
            <option value={5000000}>₹50,00,000</option>
          </select>
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", color: "#58685A" }}>
          <span>Policy Tenure</span>
          <select
            value={policyContext.policyTenureYears || 5}
            onChange={(e) => updateField("policyTenureYears", Number(e.target.value))}
            style={{
              padding: "7px 10px",
              borderRadius: "8px",
              border: "1px solid #CBD5C3",
              background: "#FFFFFF",
              color: "#29352B",
              fontSize: "13px",
            }}
          >
            <option value={1}>1 Year</option>
            <option value={3}>3 Years</option>
            <option value={5}>5 Years</option>
            <option value={10}>10 Years</option>
            <option value={20}>20 Years</option>
          </select>
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", color: "#58685A" }}>
          <span>Insured Age (Yrs)</span>
          <input
            type="number"
            min={18}
            max={90}
            value={policyContext.policyAgeYears}
            onChange={(e) => updateField("policyAgeYears", Number(e.target.value) || 35)}
            style={{
              padding: "7px 10px",
              borderRadius: "8px",
              border: "1px solid #CBD5C3",
              background: "#FFFFFF",
              color: "#29352B",
              fontSize: "13px",
            }}
          />
        </label>

        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "13px",
            color: "#2F3E32",
            paddingTop: "16px",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={policyContext.hasPed}
            onChange={(e) => updateField("hasPed", e.target.checked)}
            style={{ accentColor: "#477653", width: "16px", height: "16px" }}
          />
          <span>Pre-existing condition</span>
        </label>
      </div>
    </div>
  );
}