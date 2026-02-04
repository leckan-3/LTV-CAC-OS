import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { stripe, STRIPE_PRO_PRICE_ID } from "@/lib/stripe";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!stripe || !STRIPE_PRO_PRICE_ID) {
    return NextResponse.json({ error: "Billing not configured" }, { status: 503 });
  }

  const { successUrl, cancelUrl } = (await request.json().catch(() => ({}))) as {
    successUrl?: string;
    cancelUrl?: string;
  };
  const base = process.env.NEXTAUTH_URL ?? request.headers.get("origin") ?? "http://localhost:3000";
  const success = successUrl ?? `${base}/dashboard?upgraded=1`;
  const cancel = cancelUrl ?? `${base}/dashboard`;

  const sub = await prisma.subscription.findUnique({
    where: { userId: session.user.id },
  });

  let customerId = sub?.stripeCustomerId;
  if (!customerId) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { email: true, name: true },
    });
    const customer = await stripe.customers.create({
      email: user?.email ?? undefined,
      name: user?.name ?? undefined,
      metadata: { userId: session.user.id },
    });
    customerId = customer.id;
    await prisma.subscription.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        stripeCustomerId: customerId,
        planId: "free",
        status: "active",
      },
      update: { stripeCustomerId: customerId },
    });
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    line_items: [{ price: STRIPE_PRO_PRICE_ID, quantity: 1 }],
    success_url: success,
    cancel_url: cancel,
    metadata: { userId: session.user.id },
    subscription_data: { metadata: { userId: session.user.id } },
  });

  return NextResponse.json({ url: checkoutSession.url });
}
