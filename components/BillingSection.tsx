"use client";

import React, { useEffect, useState } from "react";

interface Me {
  planId: string;
  scenarioCount: number;
  scenarioLimit: number;
  canCreateScenario: boolean;
}

export function BillingSection() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/me")
      .then((res) => (res.ok ? res.json() : null))
      .then(setMe)
      .catch(() => setMe(null));
  }, []);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert(data.error ?? "Failed to start checkout");
    } finally {
      setLoading(false);
    }
  };

  const handlePortal = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/billing/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert(data.error ?? "Failed to open billing");
    } finally {
      setLoading(false);
    }
  };

  if (!me) return null;

  return (
    <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-5 mb-6">
      <h3 className="text-sm font-semibold text-[var(--text2)] uppercase tracking-wider mb-3">
        Plan & Billing
      </h3>
      <p className="text-[var(--text)] text-sm mb-2">
        Plan: <strong className="capitalize">{me.planId}</strong> · Scenarios: {me.scenarioCount} / {me.scenarioLimit}
      </p>
      <div className="flex gap-2">
        {me.planId === "free" ? (
          <button
            type="button"
            onClick={handleUpgrade}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent2)] disabled:opacity-50"
          >
            {loading ? "…" : "Upgrade to Pro"}
          </button>
        ) : (
          <button
            type="button"
            onClick={handlePortal}
            disabled={loading}
            className="px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--text2)] text-sm font-medium hover:bg-[var(--surface3)] disabled:opacity-50"
          >
            {loading ? "…" : "Manage subscription"}
          </button>
        )}
      </div>
    </div>
  );
}
