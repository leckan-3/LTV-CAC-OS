"use client";

import React from "react";
import { useCalculator } from "./CalculatorContext";
import { BENCHMARKS } from "@/lib/calc";

export function RecommendationsSection() {
  const { inputs, metrics, recommendations, simResults } = useCalculator();

  if (!metrics || !simResults) return null;

  const b = BENCHMARKS[inputs.industry] ?? BENCHMARKS.other;
  const items = [
    {
      label: "LTV:CAC Ratio",
      value: metrics.ratio.toFixed(2) + ":1",
      target: "≥ " + b.targetRatio + ":1",
      pass: metrics.ratio >= b.targetRatio,
    },
    {
      label: "Payback Period",
      value: metrics.paybackMonths === Infinity ? "∞" : metrics.paybackMonths.toFixed(1) + " mo",
      target: "≤ " + b.targetPayback + " mo",
      pass: metrics.paybackMonths <= b.targetPayback,
    },
    {
      label: "Monthly Churn",
      value: (inputs.churnRate * 100).toFixed(1) + "%",
      target: "≤ " + b.avgChurn + "%",
      pass: inputs.churnRate * 100 <= b.avgChurn,
    },
    {
      label: "Gross Margin",
      value: (inputs.grossMargin * 100).toFixed(0) + "%",
      target: "≥ " + b.avgMargin + "%",
      pass: inputs.grossMargin * 100 >= b.avgMargin,
    },
    {
      label: "Simulation ≥ 3:1",
      value: simResults.pctAbove3.toFixed(0) + "%",
      target: "≥ 70%",
      pass: simResults.pctAbove3 >= 70,
    },
  ];
  const passCount = items.filter((i) => i.pass).length;
  const grade = passCount >= 5 ? "A" : passCount >= 4 ? "B" : passCount >= 3 ? "C" : passCount >= 2 ? "D" : "F";
  const gradeColor = passCount >= 4 ? "var(--green)" : passCount >= 3 ? "var(--yellow)" : "var(--red)";

  return (
    <section id="recommendations" className="py-12">
      <div className="max-w-[1400px] mx-auto px-6">
        <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--accent-glow)] text-[var(--accent2)]">💡</span>
          Recommendations
        </h2>
        <p className="text-[var(--text2)] mb-7 text-[0.95rem]">
          Actionable insights based on your metrics and industry benchmarks.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="space-y-3">
              {recommendations.map((r, i) => (
                <div
                  key={i}
                  className={`bg-[var(--surface2)] rounded-[var(--radius)] p-5 border-l-4 transition hover:bg-[var(--surface3)] ${
                    r.priority === "high"
                      ? "border-[var(--red)]"
                      : r.priority === "medium"
                        ? "border-[var(--yellow)]"
                        : "border-[var(--green)]"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xl">{r.icon}</span>
                    <span className="font-semibold text-[0.95rem]">{r.title}</span>
                    <span
                      className={`ml-auto px-2.5 py-0.5 rounded-full text-[0.72rem] font-semibold uppercase tracking-wider ${
                        r.priority === "high"
                          ? "bg-[var(--red-bg)] text-[var(--red)]"
                          : r.priority === "medium"
                            ? "bg-[var(--yellow-bg)] text-[var(--yellow)]"
                            : "bg-[var(--green-bg)] text-[var(--green)]"
                      }`}
                    >
                      {r.priority}
                    </span>
                  </div>
                  <div className="text-[var(--text2)] text-[0.88rem] leading-relaxed">{r.body}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              Your Scorecard
            </div>
            <div className="text-center my-5">
              <div
                className="text-5xl font-extrabold font-[JetBrains_Mono]"
                style={{ color: gradeColor }}
              >
                {grade}
              </div>
              <div className="text-[var(--text3)] text-[0.85rem] mt-1">
                {passCount}/5 benchmarks met • {b.label} standards
              </div>
            </div>
            <div className="mt-4 space-y-0">
              {items.map((it) => (
                <div
                  key={it.label}
                  className="flex items-center py-2.5 border-b border-[var(--border)] last:border-0"
                >
                  <span className="text-lg mr-2">{it.pass ? "✅" : "❌"}</span>
                  <span className="flex-1 text-[0.88rem] text-[var(--text2)]">{it.label}</span>
                  <span
                    className="font-[JetBrains_Mono] text-[0.85rem] font-semibold mr-3"
                    style={{ color: it.pass ? "var(--green)" : "var(--red)" }}
                  >
                    {it.value}
                  </span>
                  <span className="text-[0.75rem] text-[var(--text3)]">{it.target}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
