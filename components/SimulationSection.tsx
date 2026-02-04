"use client";

import React, { useMemo } from "react";
import { useCalculator } from "./CalculatorContext";
import { getGrowthProjection, getBreakevenData, fmt } from "@/lib/calc";
import { MonteCarloChart, GrowthChart, BreakevenChart } from "./Charts";

export function SimulationSection() {
  const { inputs, metrics, simResults, simResultsRaw } = useCalculator();
  const results = simResultsRaw;

  const growthData = useMemo(
    () => (inputs ? getGrowthProjection(inputs, 24) : { labels: [], mrrData: [], customersData: [] }),
    [inputs]
  );

  const breakevenData = useMemo(() => {
    if (!inputs || !metrics) return { labels: [] as string[], cumRevenueArr: [] as number[], breakevenMonth: null as number | null };
    return getBreakevenData(inputs, metrics.totalAcqCost, 36);
  }, [inputs, metrics]);

  if (!metrics || !simResults) return null;

  return (
    <section id="simulation" className="py-12 bg-[var(--surface)]">
      <div className="max-w-[1400px] mx-auto px-6">
        <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--accent-glow)] text-[var(--accent2)]">🎲</span>
          Simulation Engine
        </h2>
        <p className="text-[var(--text2)] mb-7 text-[0.95rem]">
          Monte Carlo simulations and growth projections to stress-test your model.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              Monte Carlo — LTV:CAC Distribution (1,000 runs)
            </div>
            <MonteCarloChart results={results} />
          </div>
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              Simulation Statistics
            </div>
            <div className="space-y-0">
              {[
                ["Mean LTV:CAC", simResults.mean.toFixed(2) + "x", ""],
                ["Median LTV:CAC", simResults.median.toFixed(2) + "x", ""],
                ["10th Percentile", simResults.p10.toFixed(2) + "x", ""],
                ["25th Percentile", simResults.p25.toFixed(2) + "x", ""],
                ["75th Percentile", simResults.p75.toFixed(2) + "x", ""],
                ["90th Percentile", simResults.p90.toFixed(2) + "x", ""],
                ["Min", simResults.min.toFixed(2) + "x", ""],
                ["Max", simResults.max.toFixed(2) + "x", ""],
                ["% Runs ≥ 3:1", simResults.pctAbove3.toFixed(1) + "%", "var(--green)"],
                ["% Runs < 1:1", simResults.pctBelow1.toFixed(1) + "%", "var(--red)"],
              ].map(([k, v, col]) => (
                <div
                  key={String(k)}
                  className="flex justify-between py-2.5 border-b border-[var(--border)] last:border-0"
                >
                  <span className="text-[var(--text2)] text-[0.88rem]">{k}</span>
                  <span
                    className="font-semibold font-[JetBrains_Mono] text-[0.88rem]"
                    style={col ? { color: col } : undefined}
                  >
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              24-Month Growth Projection
            </div>
            <GrowthChart
              labels={growthData.labels}
              mrrData={growthData.mrrData}
              customersData={growthData.customersData}
            />
          </div>
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              Cumulative Revenue vs. Acquisition Cost
            </div>
            <BreakevenChart
              labels={breakevenData.labels}
              cumRevenueArr={breakevenData.cumRevenueArr}
              cumCost={metrics.totalAcqCost}
            />
            <div className="mt-3 text-[0.85rem] text-[var(--text2)]">
              {breakevenData.breakevenMonth ? (
                <p>
                  <strong>Break-even at month {breakevenData.breakevenMonth}</strong> — your cohort&apos;s cumulative gross profit surpasses total acquisition cost.
                </p>
              ) : (
                <p>
                  <strong>No break-even within 36 months</strong> — your acquisition costs may not be recoverable at current metrics.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
