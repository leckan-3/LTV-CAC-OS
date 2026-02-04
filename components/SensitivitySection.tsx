"use client";

import React, { useMemo } from "react";
import { useCalculator } from "./CalculatorContext";
import { computeMetrics, fmt, fmtP, ratioColor, normalizeInputs } from "@/lib/calc";
import { SensitivityLineChart } from "./Charts";

const CHURNS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15];
const ARPUS = [50, 75, 100, 150, 200, 300, 500, 750, 1000];

export function SensitivitySection() {
  const { inputs, setInputs, metrics } = useCalculator();

  const sensitivityInputs = useMemo(
    () => normalizeInputs(inputs),
    [inputs]
  );
  const adjMetrics = useMemo(() => computeMetrics(sensitivityInputs), [sensitivityInputs]);

  const ratiosForChart = useMemo(() => {
    const out: number[] = [];
    for (let c = 0.5; c <= 15; c += 0.5) {
      const m = computeMetrics({ ...sensitivityInputs, churnRate: c / 100 });
      out.push(m.ratio);
    }
    return out;
  }, [sensitivityInputs]);

  const heatmap = useMemo(() => {
    const m = adjMetrics;
    return CHURNS.map((c) =>
      ARPUS.map((a) => {
        const r = (a * sensitivityInputs.grossMargin) / (c / 100) / m.cac;
        return r;
      })
    );
  }, [sensitivityInputs, adjMetrics.cac]);

  return (
    <section id="sensitivity" className="py-12">
      <div className="max-w-[1400px] mx-auto px-6">
        <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--accent-glow)] text-[var(--accent2)]">🎛️</span>
          Sensitivity Analysis
        </h2>
        <p className="text-[var(--text2)] mb-7 text-[0.95rem]">
          Drag the sliders to see how changes affect your unit economics in real time.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              Interactive Controls
            </div>
            <div className="space-y-5">
              <SliderRow
                label="Monthly Churn Rate"
                value={inputs.churnRate ? inputs.churnRate * 100 : 3}
                display={fmtP(inputs.churnRate ? inputs.churnRate * 100 : 3)}
                min={0.5}
                max={15}
                step={0.1}
                onChange={(v) => setInputs({ churnRate: v / 100 })}
              />
              <SliderRow
                label="ARPU ($/month)"
                value={inputs.arpu || 150}
                display={fmt(inputs.arpu || 150)}
                min={10}
                max={1000}
                step={5}
                onChange={(v) => setInputs({ arpu: v })}
              />
              <SliderRow
                label="Marketing Spend ($)"
                value={inputs.marketingSpend || 25000}
                display={fmt(inputs.marketingSpend || 25000)}
                min={1000}
                max={200000}
                step={500}
                onChange={(v) => setInputs({ marketingSpend: v })}
              />
              <SliderRow
                label="Gross Margin"
                value={inputs.grossMargin ? inputs.grossMargin * 100 : 75}
                display={(inputs.grossMargin ? inputs.grossMargin * 100 : 75).toFixed(0) + "%"}
                min={10}
                max={95}
                step={1}
                onChange={(v) => setInputs({ grossMargin: v / 100 })}
              />
              <SliderRow
                label="New Customers / Month"
                value={inputs.newCustomers || 50}
                display={String(inputs.newCustomers || 50)}
                min={1}
                max={500}
                step={1}
                onChange={(v) => setInputs({ newCustomers: v })}
              />
            </div>
            <div className="grid grid-cols-3 gap-4 mt-5">
              <MiniMetric label="Adj. CAC" value={fmt(adjMetrics.cac)} color="accent" />
              <MiniMetric label="Adj. LTV" value={fmt(adjMetrics.ltv)} color="cyan" />
              <MiniMetric
                label="Adj. Ratio"
                value={adjMetrics.ratio.toFixed(2) + ":1"}
                color={ratioColor(adjMetrics.ratio)}
              />
            </div>
          </div>
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              Sensitivity Chart
            </div>
            <SensitivityLineChart inputs={sensitivityInputs} ratios={ratiosForChart} />
          </div>
        </div>

        <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg mt-6">
          <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-2">
            LTV:CAC Heatmap — Churn Rate × ARPU
          </div>
          <p className="text-[var(--text3)] text-[0.85rem] mb-3">
            Shows LTV:CAC ratio for various churn rate / ARPU combinations using your current gross margin and CAC.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border-separate border-spacing-[3px]">
              <thead>
                <tr>
                  <th className="p-2 text-[0.75rem] font-semibold text-[var(--text3)] uppercase text-center"></th>
                  {ARPUS.map((a) => (
                    <th key={a} className="p-2 text-[0.75rem] font-semibold text-[var(--text3)] uppercase text-center">
                      ${a}
                    </th>
                  ))}
                </tr>
                <tr>
                  <th className="p-2"></th>
                  {ARPUS.map((_, i) => (
                    <th key={i} className="p-2 text-[0.65rem] text-[var(--text3)] font-normal text-center">
                      ARPU
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CHURNS.map((c, i) => (
                  <tr key={c}>
                    <td className="p-2 text-right bg-[var(--surface3)] text-[var(--text2)] font-medium">
                      {c}% churn
                    </td>
                    {heatmap[i]!.map((r, j) => {
                      const bg =
                        r >= 5
                          ? "rgba(34,197,94,0.35)"
                          : r >= 3
                            ? "rgba(34,197,94,0.2)"
                            : r >= 2
                              ? "rgba(234,179,8,0.2)"
                              : r >= 1
                                ? "rgba(234,179,8,0.12)"
                                : "rgba(239,68,68,0.2)";
                      const col = r >= 3 ? "#22c55e" : r >= 1 ? "#eab308" : "#ef4444";
                      return (
                        <td
                          key={j}
                          className="p-2 text-center rounded-md text-[0.82rem] font-semibold font-[JetBrains_Mono] transition hover:scale-105"
                          style={{ background: bg, color: col }}
                        >
                          {r.toFixed(1)}x
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

function SliderRow({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-[0.82rem] font-medium text-[var(--text2)]">{label}</span>
        <span className="text-[0.85rem] font-semibold text-[var(--accent2)] font-[JetBrains_Mono]">
          {display}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full bg-[var(--border)] outline-none appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--accent)] [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-[0_2px_8px_rgba(99,102,241,0.4)]"
      />
    </div>
  );
}

function MiniMetric({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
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
      className="bg-[var(--surface2)] rounded-[var(--radius)] p-4 relative overflow-hidden border-t-[3px]"
      style={{ borderTopColor: borderColor }}
    >
      <div className="text-[0.78rem] font-semibold text-[var(--text3)] uppercase tracking-wider mb-1">
        {label}
      </div>
      <div className="text-lg font-bold font-[JetBrains_Mono]" style={{ color: valueColor }}>
        {value}
      </div>
    </div>
  );
}
