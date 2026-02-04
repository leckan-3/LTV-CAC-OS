import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { getScenarioLimit } from "@/lib/limits";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [user, sub, scenarioCount] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { email: true, name: true },
    }),
    prisma.subscription.findUnique({
      where: { userId: session.user.id },
      select: { planId: true, status: true, currentPeriodEnd: true },
    }),
    prisma.scenario.count({ where: { userId: session.user.id, teamId: null } }),
  ]);

  const planId = sub?.planId ?? "free";
  const limit = getScenarioLimit(planId);
  const canCreateScenario = scenarioCount < limit;

  return NextResponse.json({
    user: { email: user?.email, name: user?.name },
    planId,
    status: sub?.status ?? "active",
    currentPeriodEnd: sub?.currentPeriodEnd?.toISOString() ?? null,
    scenarioCount,
    scenarioLimit: limit,
    canCreateScenario,
  });
}
