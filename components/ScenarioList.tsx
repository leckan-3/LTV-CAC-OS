"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface Scenario {
  id: string;
  name: string;
  inputs: unknown;
  createdAt: string;
  updatedAt: string;
  team?: { id: string; name: string } | null;
}

export function ScenarioList() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/scenarios")
      .then((res) => (res.ok ? res.json() : []))
      .then(setScenarios)
      .finally(() => setLoading(false));
  }, []);

  const deleteScenario = async (id: string) => {
    if (!confirm("Delete this scenario?")) return;
    const res = await fetch(`/api/scenarios/${id}`, { method: "DELETE" });
    if (res.ok) setScenarios((prev) => prev.filter((s) => s.id !== id));
  };

  if (loading) {
    return <p className="text-[var(--text2)]">Loading scenarios…</p>;
  }

  if (scenarios.length === 0) {
    return (
      <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-12 text-center">
        <p className="text-[var(--text2)] mb-6">You don&apos;t have any saved scenarios yet.</p>
        <Link
          href="/calculator"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white font-semibold text-sm hover:bg-[var(--accent2)] transition"
        >
          Create your first scenario
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {scenarios.map((s) => (
        <div
          key={s.id}
          className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-5 shadow-lg hover:border-[var(--border2)] transition"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <h2 className="font-semibold text-[var(--text)] truncate">{s.name}</h2>
            <div className="flex gap-2 shrink-0">
              <Link
                href={`/calculator?load=${s.id}`}
                className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-white text-sm font-medium hover:bg-[var(--accent2)] transition"
              >
                Open
              </Link>
              <button
                type="button"
                onClick={() => deleteScenario(s.id)}
                className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text2)] text-sm font-medium hover:bg-[var(--red-bg)] hover:text-[var(--red)] hover:border-[var(--red)] transition"
              >
                Delete
              </button>
            </div>
          </div>
          <p className="text-[0.8rem] text-[var(--text3)]">
            {s.team ? `Team: ${s.team.name} · ` : ""}
            Updated {new Date(s.updatedAt).toLocaleDateString()}
          </p>
        </div>
      ))}
    </div>
  );
}
