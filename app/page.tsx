import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-[var(--background)]">
      <div className="max-w-2xl text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 bg-gradient-to-br from-[#e2e8f0] to-[#818cf8] bg-clip-text text-transparent">
          The LTV:CAC Operating System
        </h1>
        <p className="text-[var(--text2)] text-lg mb-10">
          Calculate, simulate, and optimize your unit economics. Make confident decisions about growth spend.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[var(--accent)] text-white font-semibold hover:bg-[var(--accent2)] transition"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[var(--surface2)] border border-[var(--border)] text-[var(--text)] font-semibold hover:border-[var(--accent)] hover:text-[var(--accent2)] transition"
          >
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
