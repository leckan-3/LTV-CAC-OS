"use client";

import React, { useEffect, useState } from "react";

interface Team {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  members: { userId: string; role: string; user: { email: string; name: string | null } }[];
}

export function TeamsSection() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchTeams = () => {
    fetch("/api/teams")
      .then((res) => (res.ok ? res.json() : []))
      .then(setTeams)
      .catch(() => setTeams([]));
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim() }),
      });
      if (res.ok) {
        setNewName("");
        setShowCreate(false);
        fetchTeams();
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error ?? "Failed to create team");
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-5">
      <h3 className="text-sm font-semibold text-[var(--text2)] uppercase tracking-wider mb-3">
        Teams
      </h3>
      {teams.length === 0 && !showCreate && (
        <p className="text-[var(--text2)] text-sm mb-3">No teams yet. Create one to share scenarios.</p>
      )}
      <ul className="space-y-2 mb-3">
        {teams.map((t) => (
          <li key={t.id} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
            <span className="font-medium text-[var(--text)]">{t.name}</span>
            <span className="text-[0.8rem] text-[var(--text3)]">{t.members.length} member(s)</span>
          </li>
        ))}
      </ul>
      {showCreate ? (
        <form onSubmit={handleCreate} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Team name"
            className="flex-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface3)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={creating || !newName.trim()}
            className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent2)] disabled:opacity-50"
          >
            {creating ? "…" : "Create"}
          </button>
          <button
            type="button"
            onClick={() => setShowCreate(false)}
            className="px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--text2)] text-sm hover:bg-[var(--surface3)]"
          >
            Cancel
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--text2)] text-sm font-medium hover:bg-[var(--surface3)] hover:text-[var(--text)]"
        >
          Create team
        </button>
      )}
    </div>
  );
}
