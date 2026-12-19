import type {
  CalendarEvent,
  NotificationPriority,
  ReminderItem,
  UserPreferences,
} from "@/types/wassel";

export interface CalendarConflict {
  eventA: CalendarEvent;
  eventB: CalendarEvent;
  reason: string;
}

export interface ReliabilityIssue {
  id: string;
  severity: "warning" | "info";
  title: string;
  detail: string;
}

/**
 * Official Friday prayer availability rule (Section 11.S):
 * Blocks the calendar from 30 minutes before the actual Friday prayer begins
 * until 90 minutes after its beginning, if enabled.
 * Never substitutes Dhuhr time automatically.
 */
export function buildFridayPrayerBlockWindow(
  fridayDateYmd: string,
  fridayPrayerTimeHHmm: string
): { startAt: string; endAt: string } {
  const [hoursStr, minsStr] = fridayPrayerTimeHHmm.split(":");
  const hours = Number(hoursStr);
  const mins = Number(minsStr);
  const base = new Date(`${fridayDateYmd}T00:00:00`);
  base.setHours(hours, mins, 0, 0);

  const start = new Date(base.getTime() - 30 * 60_000);
  const end = new Date(base.getTime() + 90 * 60_000);

  const toLocalIso = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}:00`;
  };

  return {
    startAt: toLocalIso(start),
    endAt: toLocalIso(end),
  };
}

export function detectCalendarConflicts(
  events: CalendarEvent[],
  preferences?: Pick<UserPreferences, "religionEnabled" | "fridayPrayerEnabled" | "fridayPrayerTime">
): CalendarConflict[] {
  const active = events
    .filter((e) => !e.deletedAt)
    .slice()
    .sort((a, b) => a.startAt.localeCompare(b.startAt));

  const conflicts: CalendarConflict[] = [];

  for (let i = 0; i < active.length; i += 1) {
    for (let j = i + 1; j < active.length; j += 1) {
      const a = active[i];
      const b = active[j];
      if (b.startAt < a.endAt && a.startAt < b.endAt) {
        conflicts.push({
          eventA: a,
          eventB: b,
          reason: `Overlap between "${a.title}" and "${b.title}"`,
        });
      }
    }
  }

  if (preferences?.religionEnabled && preferences.fridayPrayerEnabled && preferences.fridayPrayerTime) {
    for (const evt of active) {
      if (evt.isFridayPrayerBlock) continue;
      const dateObj = new Date(evt.startAt);
      if (dateObj.getDay() === 5) {
        const ymd = evt.startAt.slice(0, 10);
        const block = buildFridayPrayerBlockWindow(ymd, preferences.fridayPrayerTime);
        if (evt.startAt < block.endAt && block.startAt < evt.endAt) {
          const prayerBlockEvent: CalendarEvent = {
            id: `friday_block_${ymd}`,
            userId: evt.userId,
            title: "Friday Prayer Availability Block (30m before – 90m after)",
            startAt: block.startAt,
            endAt: block.endAt,
            category: "Cultural / Religion",
            moduleId: "religion_cultural",
            isFridayPrayerBlock: true,
            createdAt: evt.createdAt,
            updatedAt: evt.updatedAt,
          };
          conflicts.push({
            eventA: evt,
            eventB: prayerBlockEvent,
            reason: `"${evt.title}" overlaps your enabled Friday prayer protection window.`,
          });
        }
      }
    }
  }

  return conflicts;
}

export function isWithinQuietHours(
  timeHHmm: string,
  quietStart: string,
  quietEnd: string
): boolean {
  if (!quietStart || !quietEnd || quietStart === quietEnd) return false;
  if (quietStart < quietEnd) {
    return timeHHmm >= quietStart && timeHHmm < quietEnd;
  }
  // Overnight quiet hours e.g. 23:00 -> 07:00
  return timeHHmm >= quietStart || timeHHmm < quietEnd;
}

export function shouldDeliverNotification(
  priority: NotificationPriority,
  timeHHmm: string,
  preferences: Pick<UserPreferences, "quietHoursStart" | "quietHoursEnd">
): { deliver: boolean; reason: string } {
  if (priority === "emergency") {
    return { deliver: true, reason: "Emergency alerts bypass quiet hours." };
  }
  if (isWithinQuietHours(timeHHmm, preferences.quietHoursStart, preferences.quietHoursEnd)) {
    return { deliver: false, reason: "Suppressed during configured quiet hours." };
  }
  return { deliver: true, reason: "Active delivery window." };
}

export function deduplicateReminders(reminders: ReminderItem[]): ReminderItem[] {
  const seen = new Set<string>();
  const unique: ReminderItem[] = [];
  for (const r of reminders) {
    const key = `${r.title.trim().toLowerCase()}|${r.dueDate}|${r.dueTime}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(r);
    }
  }
  return unique;
}

export function runNotificationReliabilityMonitor(
  preferences: UserPreferences
): ReliabilityIssue[] {
  const issues: ReliabilityIssue[] = [];
  if (!preferences.permissionsGranted.notifications) {
    issues.push({
      id: "rel_notif_perm",
      severity: "warning",
      title: "Browser notification permission not granted",
      detail:
        "In-app reminders remain visible, while OS/browser push alerts require explicit notification permission.",
    });
  }
  if (preferences.automationPaused) {
    issues.push({
      id: "rel_auto_paused",
      severity: "info",
      title: "Global automation is paused",
      detail: "Proactive assistant executions are paused until you resume automation.",
    });
  }
  return issues;
}
