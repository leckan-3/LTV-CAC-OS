"use client";

import React from "react";
import { useCalculator } from "./CalculatorContext";
import { fmt, ratioColor, BENCHMARKS } from "@/lib/calc";
import { MetricsBreakdownChart, GaugeChart, CostPieChart } from "./Charts";

export function DashboardSection() {
  const { inputs, metrics } = useCalculator();
  if (!metrics) return null;

  const b = BENCHMARKS[inputs.industry] ?? BENCHMARKS.other;
  const healthColor = ratioColor(metrics.ratio);
  const healthText =
    metrics.ratio >= 3
      ? "✓ Healthy — Your unit economics are strong"
      : metrics.ratio >= 1
        ? "⚠ Warning — LTV:CAC needs improvement"
        : "✗ Critical — You are losing money on each customer";

  const paybackColor =
    metrics.paybackMonths <= 12 ? "green" : metrics.paybackMonths <= 18 ? "yellow" : "red";

  const benchmarkItems = [
    {
      label: "LTV:CAC Ratio",
      yours: metrics.ratio,
      target: b.targetRatio,
      unit: "x",
      max: 6,
      good: (v: number) => v >= b.targetRatio,
    },
    {
      label: "Payback Period",
      yours: metrics.paybackMonths,
      target: b.targetPayback,
      unit: " mo",
      max: 36,
      good: (v: number) => v <= b.targetPayback,
      invert: true,
    },
    {
      label: "Monthly Churn",
      yours: inputs.churnRate * 100,
      target: b.avgChurn,
      unit: "%",
      max: 20,
      good: (v: number) => v <= b.avgChurn,
      invert: true,
    },
    {
      label: "Gross Margin",
      yours: inputs.grossMargin * 100,
      target: b.avgMargin,
      unit: "%",
      max: 100,
      good: (v: number) => v >= b.avgMargin,
    },
  ];

  return (
    <section id="dashboard" className="py-12 bg-[var(--surface)]">
      <div className="max-w-[1400px] mx-auto px-6">
        <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--accent-glow)] text-[var(--accent2)]">⚡</span>
          Core Metrics Dashboard
        </h2>
        <p className="text-[var(--text2)] mb-7 text-[0.95rem]">Your unit economics at a glance.</p>

        <div
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[0.95rem] font-semibold border mb-6 ${
            healthColor === "green"
              ? "bg-[var(--green-bg)] text-[var(--green)] border-green-500/25"
              : healthColor === "yellow"
                ? "bg-[var(--yellow-bg)] text-[var(--yellow)] border-yellow-500/25"
                : "bg-[var(--red-bg)] text-[var(--red)] border-red-500/25"
          }`}
        >
          <span
            className={`w-2.5 h-2.5 rounded-full animate-pulse ${
              healthColor === "green" ? "bg-[var(--green)]" : healthColor === "yellow" ? "bg-[var(--yellow)]" : "bg-[var(--red)]"
            }`}
          />
          {healthText}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <MetricCard label="CAC" value={fmt(metrics.cac)} sub="Customer Acquisition Cost" color="accent" />
          <MetricCard label="LTV" value={fmt(metrics.ltv)} sub="Customer Lifetime Value" color="cyan" />
          <MetricCard
            label="LTV:CAC"
            value={metrics.ratio.toFixed(2) + ":1"}
            sub="Target: > 3:1"
            color={healthColor}
          />
          <MetricCard
            label="Payback Period"
            value={metrics.paybackMonths === Infinity ? "∞" : metrics.paybackMonths.toFixed(1) + " mo"}
            sub="Target: < 12 months"
            color={paybackColor}
          />
          <MetricCard label="MRR" value={fmt(metrics.mrr)} sub="Monthly Recurring Revenue" color="cyan" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-7">
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              Metrics Breakdown
            </div>
            <MetricsBreakdownChart m={metrics} />
          </div>
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              LTV:CAC Gauge
            </div>
            <GaugeChart m={metrics} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              Cost Breakdown
            </div>
            <CostPieChart m={metrics} inputs={inputs} />
          </div>
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              Industry Benchmarks
            </div>
            <div className="space-y-0">
              {benchmarkItems.map((it) => {
                const pct = Math.min(100, (it.yours / it.max) * 100);
                const tPct = Math.min(100, (it.target / it.max) * 100);
                const ok = it.good(it.yours);
                const col = ok ? "var(--green)" : "var(--red)";
                const val =
                  (it.yours === Infinity ? "∞" : it.yours.toFixed(1)) + it.unit;
                return (
                  <div
                    key={it.label}
                    className="flex items-center gap-4 py-3.5 border-b border-[var(--border)] last:border-0"
                  >
                    <span className="text-[0.88rem] text-[var(--text2)] flex-1">{it.label}</span>
                    <div className="flex-2 h-2 bg-[var(--surface3)] rounded overflow-hidden relative">
                      <div
                        className="h-full rounded transition-all duration-500"
                        style={{ width: pct + "%", background: col }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-white/40"
                        style={{ left: tPct + "%" }}
                        title={`Industry avg: ${it.target}${it.unit}`}
                      />
                    </div>
                    <span className="text-[0.85rem] font-semibold font-[JetBrains_Mono] w-20 text-right" style={{ color: col }}>
                      {val}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricCard({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  const borderColor =
    color === "green"
      ? "var(--green)"
      : color === "yellow"
        ? "var(--yellow)"
        : color === "red"
          ? "var(--red)"
          : color === "accent"
            ? "var(--accent)"
            : "var(--cyan)";
  const valueColor =
    color === "green"
      ? "var(--green)"
      : color === "yellow"
        ? "var(--yellow)"
        : color === "red"
          ? "var(--red)"
          : color === "accent"
            ? "var(--accent2)"
            : "var(--cyan)";
  return (
    <div
      className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-5 relative overflow-hidden hover:border-[var(--border2)] hover:-translate-y-0.5 transition"
      style={{ borderTopWidth: 3, borderTopColor: borderColor }}
    >
      <div className="text-[0.78rem] font-semibold text-[var(--text3)] uppercase tracking-wider mb-2">
        {label}
      </div>
      <div className="text-xl font-bold font-[JetBrains_Mono] leading-tight" style={{ color: valueColor }}>
        {value}
      </div>
      <div className="text-[0.8rem] text-[var(--text3)] mt-1">{sub}</div>
    </div>
  );
}
