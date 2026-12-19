import { NextResponse } from "next/server";
import { z } from "zod";

const processedWebhookIds = new Set<string>();

const BillingWebhookSchema = z.object({
  eventId: z.string().min(1),
  provider: z.enum(["google_play", "apple_iap", "stripe_web"]),
  eventType: z.enum(["subscription.activated", "subscription.renewed", "subscription.expired", "refund.issued"]),
  userId: z.string().min(1),
  amountUsd: z.literal(2).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = BillingWebhookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid billing webhook payload", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    if (processedWebhookIds.has(parsed.data.eventId)) {
      return NextResponse.json({
        status: "duplicate_ignored",
        eventId: parsed.data.eventId,
      });
    }

    processedWebhookIds.add(parsed.data.eventId);
    return NextResponse.json({
      status: "processed",
      eventId: parsed.data.eventId,
      entitlementPriceUsd: 2.0,
    });
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
}
