import { NextResponse } from "next/server";
import { z } from "zod";
import { runAgentPipeline } from "@/lib/engines/ai-agent";

const AgentRequestSchema = z.object({
  input: z.string().max(4000),
  userId: z.string().min(1),
  assistantName: z.string().min(1).default("Wassel"),
  language: z.string().default("en"),
  city: z.string().default("Tangier"),
  currency: z.string().default("USD"),
  autonomyLevel: z.enum(["manual", "assisted", "controlled_automatic"]).default("assisted"),
  automationPaused: z.boolean().default(false),
  pendingTasksCount: z.number().int().nonnegative().optional(),
  remainingBudget: z.number().optional(),
  todayEventsCount: z.number().int().nonnegative().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = AgentRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = runAgentPipeline(parsed.data.input, {
      userId: parsed.data.userId,
      assistantName: parsed.data.assistantName,
      language: parsed.data.language,
      city: parsed.data.city,
      currency: parsed.data.currency,
      autonomyLevel: parsed.data.autonomyLevel,
      automationPaused: parsed.data.automationPaused,
      pendingTasksCount: parsed.data.pendingTasksCount,
      remainingBudget: parsed.data.remainingBudget,
      todayEventsCount: parsed.data.todayEventsCount,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  }
}
