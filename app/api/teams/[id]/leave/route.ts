import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id: teamId } = await params;
  const member = await prisma.teamMember.findUnique({
    where: { teamId_userId: { teamId, userId: session.user.id } },
  });
  if (!member) {
    return NextResponse.json({ error: "Not a member" }, { status: 404 });
  }
  if (member.role === "owner") {
    const count = await prisma.teamMember.count({ where: { teamId } });
    if (count > 1) {
      return NextResponse.json({ error: "Transfer ownership or remove other members first" }, { status: 400 });
    }
    await prisma.team.delete({ where: { id: teamId } });
  } else {
    await prisma.teamMember.delete({
      where: { teamId_userId: { teamId, userId: session.user.id } },
    });
  }
  return NextResponse.json({ ok: true });
}
