import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { scenarioInputsSchema } from "@/lib/validations";

async function getScenarioWithAccess(id: string, userId: string) {
  const scenario = await prisma.scenario.findFirst({
    where: {
      id,
      OR: [
        { userId, teamId: null },
        { team: { members: { some: { userId } } } },
      ],
    },
  });
  return scenario;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const scenario = await getScenarioWithAccess(id, session.user.id);
  if (!scenario) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(scenario);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const scenario = await getScenarioWithAccess(id, session.user.id);
  if (!scenario) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const body = await request.json();
    const updates: { name?: string; inputs?: object } = {};
    if (typeof body.name === "string" && body.name.trim().length > 0) {
      updates.name = body.name.trim();
    }
    if (body.inputs != null) {
      const parsed = scenarioInputsSchema.safeParse(body.inputs);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid inputs" }, { status: 400 });
      }
      updates.inputs = parsed.data as object;
    }
    const updated = await prisma.scenario.update({
      where: { id },
      data: updates,
    });
    return NextResponse.json(updated);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update scenario" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const scenario = await getScenarioWithAccess(id, session.user.id);
  if (!scenario) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await prisma.scenario.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
