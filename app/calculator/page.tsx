"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { CalculatorInputs } from "@/lib/calc";
import { useCalculator } from "@/components/CalculatorContext";
import { InputsForm } from "@/components/InputsForm";
import { DashboardSection } from "@/components/DashboardSection";
import { SensitivitySection } from "@/components/SensitivitySection";
import { SimulationSection } from "@/components/SimulationSection";
import { RecommendationsSection } from "@/components/RecommendationsSection";
import { ExportSection } from "@/components/ExportSection";

export default function CalculatorPage() {
  const searchParams = useSearchParams();
  const loadId = searchParams.get("load");
  const { calculate, inputs, loadAndCalculate, metrics } = useCalculator();
  const [saveOpen, setSaveOpen] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);
  const [scenarioName, setScenarioName] = useState("");
  const [scenarios, setScenarios] = useState<{ id: string; name: string; inputs: unknown; updatedAt: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading] = useState(false);

  useEffect(() => {
    calculate();
  }, []);

  useEffect(() => {
    if (!loadId) return;
    fetch(`/api/scenarios/${loadId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((s) => {
        if (s?.inputs) {
          const i = s.inputs as Record<string, unknown>;
          const loaded: CalculatorInputs = {
            marketingSpend: Number(i.marketingSpend) ?? 25000,
            salesCost: Number(i.salesCost) ?? 15000,
            onboardingCost: Number(i.onboardingCost) ?? 200,
            newCustomers: Number(i.newCustomers) ?? 50,
            arpu: Number(i.arpu) ?? 150,
            churnRate: Number(i.churnRate) ?? 0.03,
            grossMargin: Number(i.grossMargin) ?? 0.75,
            industry: String(i.industry ?? "saas"),
          };
          loadAndCalculate(loaded);
        }
      })
      .catch(() => {});
  }, [loadId, loadAndCalculate]);

  const fetchScenarios = async () => {
    const res = await fetch("/api/scenarios");
    if (res.ok) {
      const data = await res.json();
      setScenarios(data);
    }
  };

  const openLoad = () => {
    setLoadOpen(true);
    fetchScenarios();
  };

  const handleSave = async () => {
    if (!scenarioName.trim() || !metrics) return;
    setSaving(true);
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: scenarioName.trim(),
          inputs: {
            marketingSpend: inputs.marketingSpend,
            salesCost: inputs.salesCost,
            onboardingCost: inputs.onboardingCost,
            newCustomers: inputs.newCustomers,
            arpu: inputs.arpu,
            churnRate: inputs.churnRate,
            grossMargin: inputs.grossMargin,
            industry: inputs.industry,
          },
        }),
      });
      if (res.ok) {
        setSaveOpen(false);
        setScenarioName("");
      } else {
        const err = await res.json().catch(() => ({}));
        if (res.status === 402 && err.code === "SCENARIO_LIMIT") {
          window.location.href = "/dashboard?upgrade=1";
          return;
        }
        alert(err.error || "Failed to save");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLoad = (s: { id: string; name: string; inputs: unknown }) => {
    const i = s.inputs as Record<string, unknown>;
    const loaded = {
      marketingSpend: Number(i.marketingSpend) ?? 25000,
      salesCost: Number(i.salesCost) ?? 15000,
      onboardingCost: Number(i.onboardingCost) ?? 200,
      newCustomers: Number(i.newCustomers) ?? 50,
      arpu: Number(i.arpu) ?? 150,
      churnRate: Number(i.churnRate) ?? 0.03,
      grossMargin: Number(i.grossMargin) ?? 0.75,
      industry: String(i.industry ?? "saas"),
    };
    loadAndCalculate(loaded);
    setLoadOpen(false);
  };

  return (
    <div className="min-h-screen">
      <header className="bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0f172a] border-b border-[var(--border)] py-12 px-6 text-center relative overflow-hidden">
        <div className="relative z-10 max-w-[1400px] mx-auto">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-br from-[#e2e8f0] to-[#818cf8] bg-clip-text text-transparent">
            The LTV:CAC Operating System
          </h1>
          <p className="text-[var(--text2)] text-lg max-w-xl mx-auto mb-6">
            Calculate, simulate, and optimize your unit economics. Make confident decisions about growth spend.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--surface2)] border border-[var(--border)] text-[var(--text2)] text-sm font-medium hover:bg-[var(--accent-glow)] hover:text-[var(--accent2)] transition"
            >
              ← My Scenarios
            </Link>
            <button
              type="button"
              onClick={() => setSaveOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--surface2)] border border-[var(--border)] text-[var(--text2)] text-sm font-medium hover:bg-[var(--accent-glow)] hover:text-[var(--accent2)] transition"
            >
              Save scenario
            </button>
            <button
              type="button"
              onClick={openLoad}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--surface2)] border border-[var(--border)] text-[var(--text2)] text-sm font-medium hover:bg-[var(--accent-glow)] hover:text-[var(--accent2)] transition"
            >
              Load scenario
            </button>
          </div>
        </div>
      </header>

      <nav className="sticky top-0 z-50 bg-[var(--surface)] border-b border-[var(--border)] backdrop-blur-xl">
        <div className="max-w-[1400px] mx-auto px-6 py-2 flex gap-1 overflow-x-auto">
          <a href="#inputs" className="px-4 py-2.5 rounded-lg text-[var(--text2)] text-sm font-medium whitespace-nowrap hover:bg-[var(--accent-glow)] hover:text-[var(--accent2)] transition">
            Inputs
          </a>
          <a href="#dashboard" className="px-4 py-2.5 rounded-lg text-[var(--text2)] text-sm font-medium whitespace-nowrap hover:bg-[var(--accent-glow)] hover:text-[var(--accent2)] transition">
            Dashboard
          </a>
          <a href="#sensitivity" className="px-4 py-2.5 rounded-lg text-[var(--text2)] text-sm font-medium whitespace-nowrap hover:bg-[var(--accent-glow)] hover:text-[var(--accent2)] transition">
            Sensitivity
          </a>
          <a href="#simulation" className="px-4 py-2.5 rounded-lg text-[var(--text2)] text-sm font-medium whitespace-nowrap hover:bg-[var(--accent-glow)] hover:text-[var(--accent2)] transition">
            Simulation
          </a>
          <a href="#recommendations" className="px-4 py-2.5 rounded-lg text-[var(--text2)] text-sm font-medium whitespace-nowrap hover:bg-[var(--accent-glow)] hover:text-[var(--accent2)] transition">
            Recommendations
          </a>
          <a href="#export" className="px-4 py-2.5 rounded-lg text-[var(--text2)] text-sm font-medium whitespace-nowrap hover:bg-[var(--accent-glow)] hover:text-[var(--accent2)] transition">
            Export
          </a>
        </div>
      </nav>

      <InputsForm />
      <DashboardSection />
      <SensitivitySection />
      <SimulationSection />
      <RecommendationsSection />
      <ExportSection />

      <footer className="bg-[var(--surface)] border-t border-[var(--border)] py-8 text-center text-[var(--text3)] text-sm">
        <div className="max-w-[1400px] mx-auto px-6">
          The LTV:CAC Operating System — Built for founders, operators, and growth teams.
        </div>
      </footer>

      {saveOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100]" onClick={() => setSaveOpen(false)}>
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 max-w-md w-full mx-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-4">Save scenario</h3>
            <input
              type="text"
              placeholder="Scenario name"
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface3)] text-[var(--text)] outline-none focus:border-[var(--accent)] mb-4"
            />
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => setSaveOpen(false)} className="px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--text2)] hover:bg-[var(--surface3)]">
                Cancel
              </button>
              <button type="button" onClick={handleSave} disabled={saving || !scenarioName.trim()} className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white font-semibold hover:bg-[var(--accent2)] disabled:opacity-50">
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {loadOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100]" onClick={() => setLoadOpen(false)}>
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 max-w-md w-full mx-4 max-h-[80vh] overflow-auto shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-4">Load scenario</h3>
            {scenarios.length === 0 ? (
              <p className="text-[var(--text2)] text-sm">No saved scenarios yet. Save one from the calculator.</p>
            ) : (
              <ul className="space-y-2">
                {scenarios.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => handleLoad(s)}
                      className="w-full text-left px-4 py-3 rounded-lg bg-[var(--surface3)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)] transition"
                    >
                      <span className="font-medium">{s.name}</span>
                      <span className="block text-[0.8rem] text-[var(--text3)]">
                        {new Date(s.updatedAt).toLocaleDateString()}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button type="button" onClick={() => setLoadOpen(false)} className="mt-4 w-full px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--text2)] hover:bg-[var(--surface3)]">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
