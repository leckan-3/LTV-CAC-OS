"use client";

import React from "react";
import { useCalculator } from "./CalculatorContext";
import { fmt, BENCHMARKS } from "@/lib/calc";

export function ExportSection() {
  const { inputs, metrics, simResults } = useCalculator();

  const exportReport = () => {
    if (!metrics || !simResults) {
      alert("Please calculate metrics first.");
      return;
    }
    const b = BENCHMARKS[inputs.industry] ?? BENCHMARKS.other;
    const lines = [
      "═══════════════════════════════════════════════════════════",
      "  THE LTV:CAC OPERATING SYSTEM — Report",
      "  Generated: " + new Date().toLocaleString(),
      "═══════════════════════════════════════════════════════════",
      "",
      "── INPUTS ──────────────────────────────────────────────────",
      "  Monthly Marketing Spend:    " + fmt(inputs.marketingSpend),
      "  Sales Team Cost/Month:      " + fmt(inputs.salesCost),
      "  Onboarding Cost/Customer:   " + fmt(inputs.onboardingCost),
      "  New Customers/Month:        " + inputs.newCustomers,
      "  ARPU:                       " + fmt(inputs.arpu) + "/month",
      "  Monthly Churn Rate:         " + (inputs.churnRate * 100).toFixed(1) + "%",
      "  Gross Margin:               " + (inputs.grossMargin * 100).toFixed(0) + "%",
      "  Industry:                   " + b.label,
      "",
      "── CORE METRICS ────────────────────────────────────────────",
      "  CAC:                        " + fmt(metrics.cac),
      "  LTV:                        " + fmt(metrics.ltv),
      "  LTV:CAC Ratio:              " + metrics.ratio.toFixed(2) + ":1" + (metrics.ratio >= b.targetRatio ? " ✓" : " ✗ (target: " + b.targetRatio + ":1)"),
      "  Payback Period:             " + (metrics.paybackMonths === Infinity ? "∞" : metrics.paybackMonths.toFixed(1) + " months") + (metrics.paybackMonths <= b.targetPayback ? " ✓" : " ✗ (target: ≤" + b.targetPayback + " mo)"),
      "  MRR:                        " + fmt(metrics.mrr),
      "  ARR:                        " + fmt(metrics.arr),
      "  Avg Customer Lifetime:      " + metrics.avgLifetimeMonths.toFixed(1) + " months",
      "  Total Monthly Acq. Cost:    " + fmt(metrics.totalAcqCost),
      "",
      "── SIMULATION RESULTS (1,000 runs) ────────────────────────",
      "  Mean LTV:CAC:               " + simResults.mean.toFixed(2) + "x",
      "  Median LTV:CAC:             " + simResults.median.toFixed(2) + "x",
      "  10th Percentile:            " + simResults.p10.toFixed(2) + "x",
      "  90th Percentile:             " + simResults.p90.toFixed(2) + "x",
      "  % Runs ≥ 3:1:              " + simResults.pctAbove3.toFixed(1) + "%",
      "  % Runs < 1:1:              " + simResults.pctBelow1.toFixed(1) + "%",
      "",
      "── HEALTH ASSESSMENT ───────────────────────────────────────",
      "  Overall:  " + (metrics.ratio >= 3 ? "✓ HEALTHY" : metrics.ratio >= 1 ? "⚠ NEEDS IMPROVEMENT" : "✗ CRITICAL"),
      "",
      "═══════════════════════════════════════════════════════════",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ltv-cac-report-" + new Date().toISOString().slice(0, 10) + ".txt";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const exportCSV = () => {
    if (!metrics || !simResults) {
      alert("Please calculate metrics first.");
      return;
    }
    const rows = [
      ["Metric", "Value"],
      ["Marketing Spend", inputs.marketingSpend],
      ["Sales Cost", inputs.salesCost],
      ["Onboarding Cost", inputs.onboardingCost],
      ["New Customers/Month", inputs.newCustomers],
      ["ARPU", inputs.arpu],
      ["Churn Rate", (inputs.churnRate * 100).toFixed(1) + "%"],
      ["Gross Margin", (inputs.grossMargin * 100).toFixed(0) + "%"],
      ["CAC", metrics.cac.toFixed(2)],
      ["LTV", metrics.ltv.toFixed(2)],
      ["LTV:CAC Ratio", metrics.ratio.toFixed(2)],
      ["Payback (months)", metrics.paybackMonths === Infinity ? "Infinity" : metrics.paybackMonths.toFixed(1)],
      ["MRR", metrics.mrr.toFixed(2)],
      ["ARR", metrics.arr.toFixed(2)],
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ltv-cac-data-" + new Date().toISOString().slice(0, 10) + ".csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section id="export" className="py-12 bg-[var(--surface)]">
      <div className="max-w-[1400px] mx-auto px-6">
        <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--accent-glow)] text-[var(--accent2)]">📤</span>
          Export & Share
        </h2>
        <p className="text-[var(--text2)] mb-7 text-[0.95rem]">
          Download a summary report of your unit economics analysis.
        </p>

        <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-7 text-center shadow-lg">
          <p className="text-[var(--text2)] mb-5">
            Generate a comprehensive plain-text report with all your metrics, simulation results, and recommendations.
          </p>
          <div className="flex gap-3 flex-wrap justify-center">
            <button
              type="button"
              onClick={exportReport}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-sm)] bg-[var(--accent)] text-white font-semibold text-[0.9rem] hover:bg-[var(--accent2)] hover:-translate-y-0.5 hover:shadow-lg transition"
            >
              Export as Text Report
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-sm)] bg-[var(--surface3)] text-[var(--text)] border border-[var(--border)] font-semibold text-[0.9rem] hover:border-[var(--accent)] hover:text-[var(--accent2)] transition"
            >
              Print Summary
            </button>
            <button
              type="button"
              onClick={exportCSV}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-sm)] bg-[var(--surface3)] text-[var(--text)] border border-[var(--border)] font-semibold text-[0.9rem] hover:border-[var(--accent)] transition"
            >
              Export CSV
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
