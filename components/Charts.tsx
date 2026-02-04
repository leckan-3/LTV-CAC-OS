"use client";

import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend,
  type ChartOptions,
} from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import type { Metrics } from "@/lib/calc";
import { fmt } from "@/lib/calc";
import type { CalculatorInputs } from "@/lib/calc";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend
);

const CHART_COLORS = {
  accent: "#6366f1",
  cyan: "#06b6d4",
  purple: "#a78bfa",
  green: "#22c55e",
  yellow: "#eab308",
  red: "#ef4444",
  grid: "#1e293b",
  text: "#64748b",
};

export function MetricsBreakdownChart({ m }: { m: Metrics }) {
  const data = {
    labels: ["CAC", "LTV", "Payback\n(months)", "Avg Lifetime\n(months)"],
    datasets: [
      {
        data: [
          m.cac,
          m.ltv,
          m.paybackMonths === Infinity ? 0 : m.paybackMonths,
          m.avgLifetimeMonths,
        ],
        backgroundColor: [CHART_COLORS.accent, CHART_COLORS.cyan, CHART_COLORS.purple, CHART_COLORS.accent],
        borderRadius: 6,
        borderSkipped: false,
        maxBarThickness: 60,
      },
    ],
  };
  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: CHART_COLORS.text, font: { size: 11 } } },
      y: {
        grid: { color: CHART_COLORS.grid },
        ticks: { color: CHART_COLORS.text, callback: (v) => (Number(v) >= 1000 ? Number(v) / 1000 + "K" : String(v)) },
      },
    },
  };
  return (
    <div className="h-[320px] w-full">
      <Bar data={data} options={options} />
    </div>
  );
}

export function GaugeChart({ m }: { m: Metrics }) {
  const maxR = 6;
  const val = Math.min(m.ratio, maxR);
  const color = m.ratio >= 3 ? CHART_COLORS.green : m.ratio >= 1 ? CHART_COLORS.yellow : CHART_COLORS.red;
  const data = {
    labels: ["LTV:CAC", "Remaining"],
    datasets: [
      {
        data: [val, maxR - val],
        backgroundColor: [color, CHART_COLORS.grid],
        borderWidth: 0,
      },
    ],
  };
  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "78%",
    circumference: 270,
    rotation: 225,
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
  };
  return (
    <div className="h-[320px] w-full relative">
      <Doughnut data={data} options={options} />
      <div
        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
        style={{ color }}
      >
        <span className="text-3xl font-bold font-[JetBrains_Mono]">{m.ratio.toFixed(1)}x</span>
        <span className="text-[13px] text-[var(--text2)] mt-2">LTV ÷ CAC</span>
        <span className="text-[13px] text-[var(--text2)]">Target: ≥ 3.0x</span>
      </div>
    </div>
  );
}

export function CostPieChart({ m, inputs }: { m: Metrics; inputs: CalculatorInputs }) {
  const data = {
    labels: ["Marketing", "Sales Team", "Onboarding"],
    datasets: [
      {
        data: [
          inputs.marketingSpend,
          inputs.salesCost,
          inputs.onboardingCost * inputs.newCustomers,
        ],
        backgroundColor: [CHART_COLORS.accent, CHART_COLORS.cyan, CHART_COLORS.purple],
        borderWidth: 2,
        borderColor: "#131927",
      },
    ],
  };
  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "55%",
    plugins: {
      legend: { position: "bottom", labels: { color: "#94a3b8", padding: 16, usePointStyle: true } },
      tooltip: {
        callbacks: { label: (ctx) => ctx.label + ": " + fmt(ctx.parsed) },
      },
    },
  };
  return (
    <div className="h-[320px] w-full">
      <Doughnut data={data} options={options} />
    </div>
  );
}

export function SensitivityLineChart({
  inputs,
  ratios,
}: {
  inputs: CalculatorInputs;
  ratios: number[];
}) {
  const labels = [];
  for (let c = 0.5; c <= 15; c += 0.5) labels.push(c + "%");
  const data = {
    labels,
    datasets: [
      {
        label: "LTV:CAC Ratio",
        data: ratios,
        borderColor: CHART_COLORS.accent,
        backgroundColor: "rgba(99,102,241,0.1)",
        fill: true,
        tension: 0.3,
        pointRadius: 0,
        borderWidth: 2.5,
      },
      {
        label: "Target (3:1)",
        data: labels.map(() => 3),
        borderColor: CHART_COLORS.green,
        borderDash: [6, 4],
        borderWidth: 1.5,
        pointRadius: 0,
      },
    ],
  };
  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { labels: { color: "#94a3b8", usePointStyle: true, padding: 16 } },
      tooltip: {
        callbacks: { label: (ctx) => ctx.dataset.label + ": " + (ctx.parsed as { y: number }).y.toFixed(2) + ":1" },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: CHART_COLORS.text, maxTicksLimit: 15, font: { size: 11 } },
        title: { display: true, text: "Monthly Churn Rate", color: CHART_COLORS.text },
      },
      y: {
        grid: { color: CHART_COLORS.grid },
        ticks: { color: CHART_COLORS.text },
        title: { display: true, text: "LTV:CAC Ratio", color: CHART_COLORS.text },
        min: 0,
      },
    },
  };
  return (
    <div className="h-[400px] w-full">
      <Line data={data} options={options} />
    </div>
  );
}

export function MonteCarloChart({ results }: { results: number[] }) {
  const bins = 30;
  const max = Math.min(results[results.length - 1] ?? 0, 20);
  const min = Math.max(results[0] ?? 0, 0);
  const step = (max - min) / bins || 1;
  const labels: string[] = [];
  const data: number[] = [];
  const colors: string[] = [];
  for (let i = 0; i < bins; i++) {
    const lo = min + i * step;
    const hi = lo + step;
    labels.push(lo.toFixed(1) + "x");
    data.push(results.filter((r) => r >= lo && r < hi).length);
    const mid = (lo + hi) / 2;
    colors.push(
      mid >= 3 ? "rgba(34,197,94,0.6)" : mid >= 1 ? "rgba(234,179,8,0.6)" : "rgba(239,68,68,0.6)"
    );
  }
  const chartData = {
    labels,
    datasets: [{ data, backgroundColor: colors, borderRadius: 4, borderSkipped: false }],
  };
  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx) => ctx.parsed.y + " simulations" } },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: CHART_COLORS.text, maxTicksLimit: 10, font: { size: 10 } },
        title: { display: true, text: "LTV:CAC Ratio", color: CHART_COLORS.text },
      },
      y: {
        grid: { color: CHART_COLORS.grid },
        ticks: { color: CHART_COLORS.text },
        title: { display: true, text: "Frequency", color: CHART_COLORS.text },
      },
    },
  };
  return (
    <div className="h-[400px] w-full">
      <Bar data={chartData} options={options} />
    </div>
  );
}

export function GrowthChart({
  labels,
  mrrData,
  customersData,
}: {
  labels: string[];
  mrrData: number[];
  customersData: number[];
}) {
  const data = {
    labels,
    datasets: [
      {
        label: "MRR ($)",
        data: mrrData,
        borderColor: CHART_COLORS.accent,
        backgroundColor: "rgba(99,102,241,0.08)",
        fill: true,
        tension: 0.3,
        yAxisID: "y",
        pointRadius: 0,
        borderWidth: 2.5,
      },
      {
        label: "Active Customers",
        data: customersData,
        borderColor: CHART_COLORS.cyan,
        borderDash: [5, 3],
        tension: 0.3,
        yAxisID: "y1",
        pointRadius: 0,
        borderWidth: 2,
      },
    ],
  };
  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { labels: { color: "#94a3b8", usePointStyle: true, padding: 16 } },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            ctx.dataset.label +
            ": " +
            (ctx.datasetIndex === 0 ? fmt(Number(ctx.parsed.y)) : Number(ctx.parsed.y).toLocaleString()),
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: CHART_COLORS.text, font: { size: 10 } } },
      y: {
        grid: { color: CHART_COLORS.grid },
        ticks: { color: CHART_COLORS.accent, callback: (v) => fmt(Number(v)) },
        title: { display: true, text: "MRR", color: CHART_COLORS.accent },
        position: "left",
      },
      y1: {
        grid: { display: false },
        ticks: { color: CHART_COLORS.cyan },
        title: { display: true, text: "Customers", color: CHART_COLORS.cyan },
        position: "right",
      },
    },
  };
  return (
    <div className="h-[400px] w-full">
      <Line data={data} options={options} />
    </div>
  );
}

export function BreakevenChart({
  labels,
  cumRevenueArr,
  cumCost,
}: {
  labels: string[];
  cumRevenueArr: number[];
  cumCost: number;
}) {
  const costArr = labels.map(() => cumCost);
  const data = {
    labels,
    datasets: [
      {
        label: "Cumulative Gross Profit",
        data: cumRevenueArr,
        borderColor: CHART_COLORS.green,
        backgroundColor: "rgba(34,197,94,0.08)",
        fill: true,
        tension: 0.3,
        pointRadius: 0,
        borderWidth: 2.5,
      },
      {
        label: "Total Acquisition Cost",
        data: costArr,
        borderColor: CHART_COLORS.red,
        borderDash: [6, 4],
        tension: 0,
        pointRadius: 0,
        borderWidth: 2,
      },
    ],
  };
  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { labels: { color: "#94a3b8", usePointStyle: true, padding: 16 } },
      tooltip: { callbacks: { label: (ctx) => ctx.dataset.label + ": " + fmt(Number(ctx.parsed.y)) } },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: CHART_COLORS.text, font: { size: 10 } } },
      y: { grid: { color: CHART_COLORS.grid }, ticks: { color: CHART_COLORS.text, callback: (v) => fmt(Number(v)) } },
    },
  };
  return (
    <div className="h-[400px] w-full">
      <Line data={data} options={options} />
    </div>
  );
}
