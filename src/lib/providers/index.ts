import type { TrustMetadata } from "@/types/wassel";
import { createTrustMetadata } from "@/lib/engines/trust-engine";

export interface ProviderDescriptor {
  id: string;
  name: string;
  domain: string;
  mode: "live" | "mock" | "browser_native";
  availability: "available" | "credentials_required" | "partial";
  costEstimate: string;
  rateLimit: string;
  cachePolicy: string;
  fallbackBehavior: string;
  permissionRequired?: string;
}

export function getProviderRegistry(): ProviderDescriptor[] {
  const hasServerAiKey =
    typeof process !== "undefined" &&
    Boolean(process.env?.OPENAI_API_KEY || process.env?.GEMINI_API_KEY);

  return [
    {
      id: "ai_models",
      name: "AI Reasoning & Intent Engine",
      domain: "Personal AI Agent",
      mode: hasServerAiKey ? "live" : "mock",
      availability: hasServerAiKey ? "available" : "credentials_required",
      costEstimate: "$0.00 local deterministic / tiered API when enabled",
      rateLimit: "60 req/min",
      cachePolicy: "No caching of private prompts",
      fallbackBehavior: "Deterministic local 14-step parser & Zod tool planner",
    },
    {
      id: "speech_stt_tts",
      name: "Speech Recognition & Text-to-Speech",
      domain: "Voice & Accessibility",
      mode: "browser_native",
      availability: "partial",
      costEstimate: "$0.00 (Web Speech API where supported)",
      rateLimit: "Browser managed",
      cachePolicy: "None",
      fallbackBehavior: "Accessible text input + visual captions when Web Speech is unavailable",
      permissionRequired: "microphone",
    },
    {
      id: "weather",
      name: "Weather & Environmental Alerts",
      domain: "Weather & Safety",
      mode: "mock",
      availability: "credentials_required",
      costEstimate: "Shared public cache (up to 30m)",
      rateLimit: "1000 req/day",
      cachePolicy: "30 minutes city-level cache (labeled Cached/Estimated)",
      fallbackBehavior: "Clearly labeled Mock Preview; never invents earthquake predictions",
      permissionRequired: "location",
    },
    {
      id: "travel_flights",
      name: "Flights, Trains & Accommodation",
      domain: "Travel & Tourism",
      mode: "mock",
      availability: "credentials_required",
      costEstimate: "Per search query",
      rateLimit: "30 req/min",
      cachePolicy: "5 minutes quote freshness",
      fallbackBehavior: "Official booking links only; never fabricates prices or tickets",
    },
    {
      id: "messaging_email",
      name: "Email & Messaging (Gmail / Outlook / WhatsApp)",
      domain: "Communication",
      mode: "mock",
      availability: "credentials_required",
      costEstimate: "OAuth API quotas",
      rateLimit: "User OAuth quota",
      cachePolicy: "Encrypted local cache",
      fallbackBehavior: "Demo simulation badge; never simulates access to real private messages",
    },
    {
      id: "payments_billing",
      name: "Subscription Billing ($2 USD / month)",
      domain: "Payments",
      mode: "mock",
      availability: "credentials_required",
      costEstimate: "Standard processor fee",
      rateLimit: "Idempotent webhooks",
      cachePolicy: "Server entitlement verification",
      fallbackBehavior: "Local trial entitlement preview; no raw card data stored",
    },
  ];
}

export interface WeatherForecastSnapshot {
  city: string;
  condition: "clear" | "rain" | "storm" | "heat";
  temperatureC: number;
  humidityPercent: number;
  windKmh: number;
  clothingAdvice: string;
  trust: TrustMetadata;
}

export function getWeatherPreview(city: string): WeatherForecastSnapshot {
  return {
    city: city || "Tangier",
    condition: "clear",
    temperatureC: 21,
    humidityPercent: 64,
    windKmh: 18,
    clothingAdvice: "Light jacket recommended for coastal breeze.",
    trust: createTrustMetadata(
      "Weather Provider Interface (Mock Preview)",
      "estimated",
      "Development mock preview — connect an authorized weather API for live telemetry.",
      30
    ),
  };
}
