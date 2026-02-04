import { redirect } from "next/navigation";
import { auth } from "@/auth";
import Link from "next/link";
import { ScenarioList } from "@/components/ScenarioList";
import { SignOutButton } from "@/components/SignOutButton";
import { BillingSection } from "@/components/BillingSection";
import { TeamsSection } from "@/components/TeamsSection";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen">
      <header className="bg-[var(--surface)] border-b border-[var(--border)] py-6 px-6">
        <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">My Scenarios</h1>
          <div className="flex items-center gap-4">
            <span className="text-[var(--text2)] text-sm">{session.user.email}</span>
            <Link
              href="/calculator"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white font-semibold text-sm hover:bg-[var(--accent2)] transition"
            >
              New scenario
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ScenarioList />
          </div>
          <div className="space-y-6">
            <BillingSection />
            <TeamsSection />
          </div>
        </div>
      </main>
    </div>
  );
}
