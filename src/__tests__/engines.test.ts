import { describe, expect, it } from "vitest";
import { createDemoWorkspaceData } from "@/lib/db/demo-seed";
import { evaluateSmartContext } from "@/lib/engines/context-engine";
import {
  deduplicateReminders,
  shouldDeliverNotification,
} from "@/lib/engines/notification-engine";
import { getCountryPack } from "@/lib/country-packs";
import type { ModuleDomainId } from "@/types/wassel";

describe("Smart Context, Notifications & Country Packs", () => {
  it("generates cross-module explanations only for enabled modules", () => {
    const demo = createDemoWorkspaceData();
    const enabled = new Set<ModuleDomainId>([
      "travel_tourism",
      "mobility_garage",
      "health_prevention",
      "weather_safety",
    ]);

    const recs = evaluateSmartContext({
      enabledModules: enabled,
      trips: demo.trips,
      familyMembers: demo.familyMembers,
      vehicles: demo.vehicles,
      medications: demo.medications,
      calendarEvents: demo.calendarEvents,
      weatherCondition: "rain",
    });

    expect(recs.some((r) => r.moduleId === "travel_tourism")).toBe(true);
    expect(recs.some((r) => r.moduleId === "mobility_garage")).toBe(true);
    expect(recs.some((r) => r.moduleId === "health_prevention")).toBe(true);
    expect(recs.some((r) => r.moduleId === "weather_safety")).toBe(true);
    for (const rec of recs) {
      expect(rec.why.length).toBeGreaterThan(10);
    }

    // Disabled modules produce zero suggestions
    const emptyRecs = evaluateSmartContext({
      enabledModules: new Set<ModuleDomainId>(),
      trips: demo.trips,
      familyMembers: demo.familyMembers,
      vehicles: demo.vehicles,
      medications: demo.medications,
      calendarEvents: demo.calendarEvents,
      weatherCondition: "rain",
    });
    expect(emptyRecs).toHaveLength(0);
  });

  it("enforces quiet hours while letting emergency alerts through", () => {
    const normal = shouldDeliverNotification("normal", "23:30", {
      quietHoursStart: "23:00",
      quietHoursEnd: "07:00",
    });
    expect(normal.deliver).toBe(false);

    const emergency = shouldDeliverNotification("emergency", "23:30", {
      quietHoursStart: "23:00",
      quietHoursEnd: "07:00",
    });
    expect(emergency.deliver).toBe(true);
  });

  it("deduplicates identical reminders and resolves country packs", () => {
    const demo = createDemoWorkspaceData();
    const duped = [...demo.reminders, { ...demo.reminders[0], id: "rem_dup" }];
    expect(deduplicateReminders(duped).length).toBe(demo.reminders.length);

    expect(getCountryPack("France").currency).toBe("EUR");
    expect(getCountryPack("US").emergencyNumbers.police).toBe("911");
    expect(getCountryPack("Morocco").currency).toBe("MAD");
  });
});
