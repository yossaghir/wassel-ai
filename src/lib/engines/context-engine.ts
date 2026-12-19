import type {
  CalendarEvent,
  ContextRecommendation,
  FamilyMember,
  MedicationRecord,
  ModuleDomainId,
  TripRecord,
  VehicleRecord,
} from "@/types/wassel";
import { detectCalendarConflicts } from "./notification-engine";

export interface ContextInput {
  enabledModules: Set<ModuleDomainId>;
  trips: TripRecord[];
  familyMembers: FamilyMember[];
  vehicles: VehicleRecord[];
  medications: MedicationRecord[];
  calendarEvents: CalendarEvent[];
  weatherCondition?: "clear" | "rain" | "storm" | "heat";
}

/**
 * Smart Context Engine (Section 12):
 * Connects enabled modules through shared rules and explains WHY each
 * recommendation was generated. Disabled modules never generate suggestions.
 */
export function evaluateSmartContext(input: ContextInput): ContextRecommendation[] {
  const recommendations: ContextRecommendation[] = [];
  const now = new Date();

  // 1. Trip scheduled
  if (input.enabledModules.has("travel_tourism")) {
    for (const trip of input.trips) {
      if (trip.deletedAt) continue;
      const pendingChecklist = trip.checklist.filter((c) => !c.done).length;
      const conflicts = detectCalendarConflicts(input.calendarEvents).length;
      recommendations.push({
        id: `ctx_trip_${trip.id}`,
        title: `Prepare for ${trip.destination} (${trip.startDate})`,
        why: `Generated because trip "${trip.title}" is scheduled (${pendingChecklist} checklist items remaining${
          conflicts > 0 ? `, ${conflicts} calendar overlap(s) detected` : ""
        }).`,
        moduleId: "travel_tourism",
        priority: "important",
        suggestedActionLabel: "Open Travel Checklist",
        suggestedActionPayload: { route: "travel", tripId: trip.id },
      });
    }
  }

  // 2. Rain forecast
  if (input.enabledModules.has("weather_safety") && input.weatherCondition === "rain") {
    recommendations.push({
      id: "ctx_weather_rain",
      title: "Rain expected — secure home & outdoor plans",
      why: "Generated because Weather & Safety is enabled and rain is forecast for your city.",
      moduleId: "weather_safety",
      priority: "important",
      suggestedActionLabel: "Review Home & Outdoor Checklist",
      suggestedActionPayload: { route: "home-safety" },
    });
  }

  // 3. Child birthday approaching (within 14 days)
  if (input.enabledModules.has("family_social")) {
    for (const member of input.familyMembers) {
      if (member.deletedAt || !member.birthDate) continue;
      const [, mStr, dStr] = member.birthDate.split("-");
      if (!mStr || !dStr) continue;
      const birthdayThisYear = new Date(now.getFullYear(), Number(mStr) - 1, Number(dStr));
      const diffDays = Math.ceil(
        (birthdayThisYear.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays >= 0 && diffDays <= 14) {
        recommendations.push({
          id: `ctx_bday_${member.id}`,
          title: `${member.name}'s birthday in ${diffDays} day(s)`,
          why: `Generated because ${member.name}'s birth date is within 14 days — plan gifts, budget, and calendar availability.`,
          moduleId: "family_social",
          priority: "important",
          suggestedActionLabel: "Plan Gift & Budget",
          suggestedActionPayload: { route: "family", memberId: member.id },
        });
      }
    }
  }

  // 4. Vehicle at mechanic
  if (input.enabledModules.has("mobility_garage")) {
    for (const vehicle of input.vehicles) {
      if (vehicle.deletedAt || vehicle.repairStatus !== "at_mechanic") continue;
      recommendations.push({
        id: `ctx_mech_${vehicle.id}`,
        title: `${vehicle.name} at ${vehicle.mechanicName || "mechanic"}`,
        why: `Generated because ${vehicle.name} is marked at mechanic${
          vehicle.expectedPickupDate ? ` with pickup expected on ${vehicle.expectedPickupDate}` : ""
        }.`,
        moduleId: "mobility_garage",
        priority: "normal",
        suggestedActionLabel: "Track Repair & Follow-up",
        suggestedActionPayload: { route: "garage", vehicleId: vehicle.id },
      });
    }
  }

  // 5. Low medication stock (never alters prescription)
  if (input.enabledModules.has("health_prevention")) {
    for (const med of input.medications) {
      if (med.deletedAt) continue;
      if (med.stockUnits <= med.lowStockThreshold) {
        recommendations.push({
          id: `ctx_med_low_${med.id}`,
          title: `Low stock: ${med.name} (${med.stockUnits} left)`,
          why: `Generated because ${med.name} stock (${med.stockUnits}) reached your low-stock threshold (${med.lowStockThreshold}). Contact your pharmacy or prescriber; dosage is never altered automatically.`,
          moduleId: "health_prevention",
          priority: "important",
          suggestedActionLabel: "View Medications",
          suggestedActionPayload: { route: "medications", medicationId: med.id },
        });
      }
    }
  }

  return recommendations;
}
