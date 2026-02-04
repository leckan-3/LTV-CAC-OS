import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/db";
import { z } from "zod";

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1).optional(),
});

const DB_NOT_CONFIGURED =
  "Database is not configured. Add DATABASE_URL to .env.local (see .env.example) and run: npx prisma migrate dev";

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: DB_NOT_CONFIGURED, code: "NO_DATABASE" },
      { status: 503 }
    );
  }
  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { email, password, name } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }
    const passwordHash = await hash(password, 12);
    const user = await prisma.user.create({
      data: { email, passwordHash, name: name ?? null },
    });
    await prisma.subscription.create({
      data: { userId: user.id, planId: "free", status: "active" },
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    const message =
      e && typeof e === "object" && "message" in e && typeof (e as Error).message === "string"
        ? (e as Error).message
        : "";
    if (message.includes("DATABASE_URL") || message.includes("Environment variable not found")) {
      return NextResponse.json(
        { error: DB_NOT_CONFIGURED, code: "NO_DATABASE" },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
