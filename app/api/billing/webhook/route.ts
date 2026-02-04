import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";

export async function POST(request: Request) {
  if (!stripe) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }
  const body = await request.text();
  const headersList = await headers();
  const sig = headersList.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !webhookSecret) {
    return NextResponse.json({ error: "Missing signature or secret" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Webhook signature verification failed: ${message}` }, { status: 400 });
  }

  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.created") {
    const sub = event.data.object as Stripe.Subscription & { current_period_end?: number };
    const userId = sub.metadata?.userId;
    if (!userId) return NextResponse.json({ ok: true });

    const status = sub.status === "active" ? "active" : sub.status === "past_due" ? "past_due" : "canceled";
    const planId = sub.items?.data?.[0]?.price?.lookup_key === "pro" || sub.items?.data?.[0]?.price?.id ? "pro" : "free";
    const periodEnd = "current_period_end" in sub ? sub.current_period_end : undefined;
    const currentPeriodEnd = periodEnd ? new Date(periodEnd * 1000) : null;

    await prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        stripeCustomerId: sub.customer as string,
        stripeSubscriptionId: sub.id,
        planId,
        status,
        currentPeriodEnd,
      },
      update: {
        stripeSubscriptionId: sub.id,
        planId,
        status,
        currentPeriodEnd,
      },
    });
  } else if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const userId = sub.metadata?.userId;
    if (!userId) return NextResponse.json({ ok: true });

    await prisma.subscription.updateMany({
      where: { userId, stripeSubscriptionId: sub.id },
      data: { planId: "free", status: "canceled", stripeSubscriptionId: null, currentPeriodEnd: null },
    });
  }

  return NextResponse.json({ received: true });
}
