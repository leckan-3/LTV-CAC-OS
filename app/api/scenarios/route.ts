import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { scenarioInputsSchema } from "@/lib/validations";
import { getScenarioLimit } from "@/lib/limits";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const scenarios = await prisma.scenario.findMany({
    where: {
      OR: [
        { userId: session.user.id, teamId: null },
        { teamId: { not: null }, team: { members: { some: { userId: session.user.id } } } },
      ],
    },
    orderBy: { updatedAt: "desc" },
    include: { team: { select: { id: true, name: true } } },
  });
  return NextResponse.json(scenarios);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const { name, inputs, teamId } = body as { name: string; inputs: unknown; teamId?: string };
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    const parsed = scenarioInputsSchema.safeParse(inputs);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid inputs" }, { status: 400 });
    }

    if (!teamId) {
      let sub = await prisma.subscription.findUnique({
        where: { userId: session.user.id },
      });
      if (!sub) {
        sub = await prisma.subscription.create({
          data: { userId: session.user.id, planId: "free", status: "active" },
        });
      }
      const planId = sub.planId;
      const limit = getScenarioLimit(planId);
      const count = await prisma.scenario.count({
        where: { userId: session.user.id, teamId: null },
      });
      if (count >= limit) {
        return NextResponse.json(
          { error: "Scenario limit reached. Upgrade to Pro for more.", code: "SCENARIO_LIMIT" },
          { status: 402 }
        );
      }
    } else {
      const member = await prisma.teamMember.findFirst({
        where: { teamId, userId: session.user.id },
      });
      if (!member) {
        return NextResponse.json({ error: "Not a team member" }, { status: 403 });
      }
    }

    const scenario = await prisma.scenario.create({
      data: {
        userId: session.user.id,
        teamId: teamId ?? null,
        name: name.trim(),
        inputs: parsed.data as object,
      },
    });
    return NextResponse.json(scenario);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create scenario" }, { status: 500 });
  }
}
