"use client";

import React from "react";
import { useCalculator } from "./CalculatorContext";

const INDUSTRIES = [
  { value: "saas", label: "SaaS / Software" },
  { value: "ecommerce", label: "E-Commerce" },
  { value: "marketplace", label: "Marketplace" },
  { value: "fintech", label: "Fintech" },
  { value: "other", label: "Other" },
];

export function InputsForm() {
  const { inputs, setInputs, calculate, loadExample, resetInputs } = useCalculator();

  return (
    <section id="inputs" className="py-12">
      <div className="max-w-[1400px] mx-auto px-6">
        <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--accent-glow)] text-[var(--accent2)]">📊</span>
          Business Inputs
        </h2>
        <p className="text-[var(--text2)] mb-7 text-[0.95rem]">
          Enter your company&apos;s metrics. All calculations update in real time.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              Acquisition Metrics
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[0.82rem] font-medium text-[var(--text2)] mb-1.5">
                  Monthly Marketing Spend ($)
                </label>
                <input
                  type="number"
                  value={inputs.marketingSpend || ""}
                  onChange={(e) => setInputs({ marketingSpend: +e.target.value || 0 })}
                  min={0}
                  step={100}
                  className="w-full px-3.5 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface3)] text-[var(--text)] text-[0.95rem] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-glow)]"
                />
                <div className="text-[0.75rem] text-[var(--text3)] mt-1">Total paid ads, content, events, etc.</div>
              </div>
              <div>
                <label className="block text-[0.82rem] font-medium text-[var(--text2)] mb-1.5">
                  Sales Team Cost / Month ($)
                </label>
                <input
                  type="number"
                  value={inputs.salesCost || ""}
                  onChange={(e) => setInputs({ salesCost: +e.target.value || 0 })}
                  min={0}
                  step={100}
                  className="w-full px-3.5 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface3)] text-[var(--text)] text-[0.95rem] outline-none focus:border-[var(--accent)]"
                />
                <div className="text-[0.75rem] text-[var(--text3)] mt-1">Optional — SDRs, AEs, sales ops salaries</div>
              </div>
              <div>
                <label className="block text-[0.82rem] font-medium text-[var(--text2)] mb-1.5">
                  Onboarding Cost per Customer ($)
                </label>
                <input
                  type="number"
                  value={inputs.onboardingCost || ""}
                  onChange={(e) => setInputs({ onboardingCost: +e.target.value || 0 })}
                  min={0}
                  step={10}
                  className="w-full px-3.5 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface3)] text-[var(--text)] text-[0.95rem] outline-none focus:border-[var(--accent)]"
                />
                <div className="text-[0.75rem] text-[var(--text3)] mt-1">Optional — implementation, training, support</div>
              </div>
              <div>
                <label className="block text-[0.82rem] font-medium text-[var(--text2)] mb-1.5">
                  New Customers per Month
                </label>
                <input
                  type="number"
                  value={inputs.newCustomers || ""}
                  onChange={(e) => setInputs({ newCustomers: Math.max(1, +e.target.value || 1) })}
                  min={1}
                  step={1}
                  className="w-full px-3.5 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface3)] text-[var(--text)] text-[0.95rem] outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
          </div>

          <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-6 shadow-lg">
            <div className="text-xs font-semibold text-[var(--text2)] uppercase tracking-wider mb-4">
              Revenue & Retention
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[0.82rem] font-medium text-[var(--text2)] mb-1.5">
                  Average Revenue per User / Month ($)
                </label>
                <input
                  type="number"
                  value={inputs.arpu || ""}
                  onChange={(e) => setInputs({ arpu: +e.target.value || 1 })}
                  min={1}
                  step={5}
                  className="w-full px-3.5 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface3)] text-[var(--text)] text-[0.95rem] outline-none focus:border-[var(--accent)]"
                />
                <div className="text-[0.75rem] text-[var(--text3)] mt-1">Monthly subscription or recurring revenue per customer</div>
              </div>
              <div>
                <label className="block text-[0.82rem] font-medium text-[var(--text2)] mb-1.5">
                  Monthly Customer Churn Rate (%)
                </label>
                <input
                  type="number"
                  value={inputs.churnRate ? (inputs.churnRate * 100).toFixed(1) : ""}
                  onChange={(e) => setInputs({ churnRate: (+e.target.value || 0) / 100 })}
                  min={0.1}
                  max={100}
                  step={0.1}
                  className="w-full px-3.5 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface3)] text-[var(--text)] text-[0.95rem] outline-none focus:border-[var(--accent)]"
                />
                <div className="text-[0.75rem] text-[var(--text3)] mt-1">Percent of customers lost each month. SaaS avg: 3-7%</div>
              </div>
              <div>
                <label className="block text-[0.82rem] font-medium text-[var(--text2)] mb-1.5">
                  Gross Margin (%)
                </label>
                <input
                  type="number"
                  value={inputs.grossMargin ? (inputs.grossMargin * 100).toFixed(0) : ""}
                  onChange={(e) => setInputs({ grossMargin: (+e.target.value || 0) / 100 })}
                  min={1}
                  max={100}
                  step={1}
                  className="w-full px-3.5 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface3)] text-[var(--text)] text-[0.95rem] outline-none focus:border-[var(--accent)]"
                />
                <div className="text-[0.75rem] text-[var(--text3)] mt-1">Revenue minus cost of goods sold. SaaS avg: 70-85%</div>
              </div>
              <div>
                <label className="block text-[0.82rem] font-medium text-[var(--text2)] mb-1.5">
                  Industry
                </label>
                <select
                  value={inputs.industry}
                  onChange={(e) => setInputs({ industry: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface3)] text-[var(--text)] text-[0.95rem] outline-none focus:border-[var(--accent)]"
                >
                  {INDUSTRIES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 flex-wrap justify-center mt-6">
          <button
            type="button"
            onClick={calculate}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-sm)] bg-[var(--accent)] text-white font-semibold text-[0.9rem] hover:bg-[var(--accent2)] hover:-translate-y-0.5 hover:shadow-lg transition"
          >
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            Calculate Everything
          </button>
          <button
            type="button"
            onClick={loadExample}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-sm)] bg-[var(--surface3)] text-[var(--text)] border border-[var(--border)] font-semibold text-[0.9rem] hover:border-[var(--accent)] hover:text-[var(--accent2)] transition"
          >
            Load Example
          </button>
          <button
            type="button"
            onClick={resetInputs}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-sm)] bg-[var(--surface3)] text-[var(--text)] border border-[var(--border)] font-semibold text-[0.9rem] hover:border-[var(--accent)] transition"
          >
            ↺ Reset
          </button>
        </div>
      </div>
    </section>
  );
}
