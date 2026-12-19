import type { TrustMetadata, TrustStatus } from "@/types/wassel";
import { nowIso } from "@/lib/db/id";

export function createTrustMetadata(
  source: string,
  status: TrustStatus,
  limitations?: string,
  expiresInMinutes?: number
): TrustMetadata {
  const retrievedAt = nowIso();
  const expiresAt = expiresInMinutes
    ? new Date(Date.now() + expiresInMinutes * 60_000).toISOString()
    : undefined;

  return {
    source,
    retrievedAt,
    status,
    limitations,
    expiresAt,
  };
}

export function getTrustBadgeLabel(status: TrustStatus): string {
  switch (status) {
    case "verified":
      return "Verified";
    case "requires_confirmation":
      return "Requires confirmation";
    case "estimated":
      return "Estimated";
    case "cached":
      return "Cached";
    case "unavailable":
      return "Unavailable";
  }
}
