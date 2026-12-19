import { z } from "zod";
import type { ApprovalRequest } from "@/types/wassel";

export const TOOL_SCHEMAS = {
  create_task: z.object({
    title: z.string().min(1).max(200),
    category: z.string().default("General"),
    dueDate: z.string().optional(),
    dueTime: z.string().optional(),
    priority: z.enum(["emergency", "important", "normal", "information"]).default("normal"),
    relatedPersonOrPet: z.string().optional(),
  }),
  update_task: z.object({
    taskId: z.string().min(1),
    status: z.enum(["pending", "in_progress", "completed", "postponed", "cancelled"]).optional(),
    dueDate: z.string().optional(),
    dueTime: z.string().optional(),
  }),
  create_event: z.object({
    title: z.string().min(1).max(200),
    startAt: z.string().min(1),
    endAt: z.string().min(1),
    category: z.string().default("Personal"),
    location: z.string().optional(),
  }),
  check_availability: z.object({
    date: z.string().min(1),
  }),
  create_reminder: z.object({
    title: z.string().min(1).max(200),
    dueDate: z.string().min(1),
    dueTime: z.string().default("09:00"),
    recurrence: z.enum(["once", "daily", "weekly", "monthly", "annual"]).default("once"),
    relatedPersonOrPet: z.string().optional(),
  }),
  record_expense: z.object({
    amount: z.number().positive(),
    currency: z.string().min(3).max(5),
    category: z.string().min(1),
    description: z.string().min(1).max(240),
    date: z.string().min(1),
  }),
  record_income: z.object({
    amount: z.number().positive(),
    currency: z.string().min(3).max(5),
    category: z.string().min(1),
    description: z.string().min(1).max(240),
    date: z.string().min(1),
  }),
  create_family_event: z.object({
    title: z.string().min(1).max(200),
    personName: z.string().min(1),
    date: z.string().min(1),
  }),
  create_pet_reminder: z.object({
    petName: z.string().min(1),
    title: z.string().min(1).max(200),
    dueDate: z.string().min(1),
    dueTime: z.string().default("13:00"),
  }),
  search_documents: z.object({
    query: z.string().min(1).max(120),
  }),
  summarize_document: z.object({
    documentId: z.string().min(1),
  }),
  search_weather: z.object({
    city: z.string().min(1),
  }),
  search_transport: z.object({
    origin: z.string().min(1),
    destination: z.string().min(1),
    mode: z.enum(["flight", "train", "bus", "ferry", "all"]).default("flight"),
  }),
  search_places: z.object({
    query: z.string().min(1),
    city: z.string().min(1),
  }),
  draft_message: z.object({
    recipient: z.string().min(1),
    channel: z.enum(["whatsapp", "sms", "telegram"]),
    body: z.string().min(1).max(1000),
  }),
  draft_email: z.object({
    recipient: z.string().min(1),
    subject: z.string().min(1).max(200),
    body: z.string().min(1).max(2000),
  }),
  create_follow_up: z.object({
    title: z.string().min(1).max(200),
    relatedEntity: z.string().min(1),
    dueDate: z.string().min(1),
  }),
  generate_report: z.object({
    scope: z.enum(["daily", "weekly", "monthly", "finance"]),
  }),
  retrieve_user_preferences: z.object({
    section: z.enum(["all", "assistant", "accessibility", "modules"]).default("all"),
  }),
} as const;

export type AllowlistedToolName = keyof typeof TOOL_SCHEMAS;

export interface ToolMetadata {
  name: AllowlistedToolName;
  sensitive: boolean;
  riskCategory: ApprovalRequest["riskCategory"];
  description: string;
}

export const TOOL_REGISTRY: Record<AllowlistedToolName, ToolMetadata> = {
  create_task: {
    name: "create_task",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Create a structured personal task",
  },
  update_task: {
    name: "update_task",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Update an existing task status or schedule",
  },
  create_event: {
    name: "create_event",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Schedule a calendar event",
  },
  check_availability: {
    name: "check_availability",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Check calendar availability and conflicts",
  },
  create_reminder: {
    name: "create_reminder",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Create a timed or recurring reminder",
  },
  record_expense: {
    name: "record_expense",
    sensitive: true,
    riskCategory: "financial_transaction",
    description: "Record an expense entry in personal finance",
  },
  record_income: {
    name: "record_income",
    sensitive: true,
    riskCategory: "financial_transaction",
    description: "Record an income entry in personal finance",
  },
  create_family_event: {
    name: "create_family_event",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Add a family event or milestone",
  },
  create_pet_reminder: {
    name: "create_pet_reminder",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Add a care or feeding reminder for a named pet",
  },
  search_documents: {
    name: "search_documents",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Search user-owned documents",
  },
  summarize_document: {
    name: "summarize_document",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Summarize a stored document safely",
  },
  search_weather: {
    name: "search_weather",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Retrieve weather forecast with Smart Trust metadata",
  },
  search_transport: {
    name: "search_transport",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Search transport options without fabricating bookings",
  },
  search_places: {
    name: "search_places",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Search nearby places or pharmacies",
  },
  draft_message: {
    name: "draft_message",
    sensitive: true,
    riskCategory: "sensitive_message",
    description: "Prepare a message draft for explicit user approval",
  },
  draft_email: {
    name: "draft_email",
    sensitive: true,
    riskCategory: "sensitive_message",
    description: "Prepare an email draft for explicit user approval",
  },
  create_follow_up: {
    name: "create_follow_up",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Create a follow-up tracker item",
  },
  generate_report: {
    name: "generate_report",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Generate a daily, weekly, monthly, or financial summary",
  },
  retrieve_user_preferences: {
    name: "retrieve_user_preferences",
    sensitive: false,
    riskCategory: "standard_action",
    description: "Inspect authorized user preferences",
  },
};

export function validateToolInvocation(
  toolName: string,
  args: unknown
):
  | { ok: true; tool: AllowlistedToolName; data: Record<string, unknown>; meta: ToolMetadata }
  | { ok: false; error: string } {
  if (!(toolName in TOOL_SCHEMAS)) {
    return { ok: false, error: `Tool "${toolName}" is not in the allowlisted registry.` };
  }
  const typedName = toolName as AllowlistedToolName;
  const schema = TOOL_SCHEMAS[typedName];
  const parsed = schema.safeParse(args);
  if (!parsed.success) {
    return {
      ok: false,
      error: `Invalid arguments for "${toolName}": ${parsed.error.issues
        .map((i) => i.message)
        .join("; ")}`,
    };
  }
  return {
    ok: true,
    tool: typedName,
    data: parsed.data as Record<string, unknown>,
    meta: TOOL_REGISTRY[typedName],
  };
}
