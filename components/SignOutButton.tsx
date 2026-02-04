"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--text2)] text-sm font-medium hover:bg-[var(--surface3)] transition"
    >
      Sign out
    </button>
  );
}
