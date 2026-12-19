"use client";

import React, { useState } from "react";
import { Calendar as CalendarIcon, AlertTriangle, Plus, Trash2, Clock } from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import { todayDateKey } from "@/lib/db/id";
import {
  buildFridayPrayerBlockWindow,
  detectCalendarConflicts,
} from "@/lib/engines/notification-engine";
import {
  EmeraldCard,
  EmeraldSelectableRow,
  PrimaryButton,
} from "@/components/ui/EmeraldPrimitives";

export function CalendarScreen() {
  const {
    workspace,
    addCalendarEvent,
    removeCalendarEvent,
    updatePreferences,
  } = useWassel();

  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayDateKey());
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("15:00");
  const [location, setLocation] = useState("");

  if (!workspace) return null;
  const { calendarEvents, preferences } = workspace;

  const sortedEvents = [...calendarEvents].sort((a, b) =>
    a.startAt.localeCompare(b.startAt)
  );
  const conflicts = detectCalendarConflicts(sortedEvents, preferences);

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addCalendarEvent({
      title: title.trim(),
      startAt: `${date}T${startTime}:00`,
      endAt: `${date}T${endTime}:00`,
      category: "Personal",
      moduleId: "personal_org",
      location: location.trim() || undefined,
    });
    setTitle("");
    setLocation("");
  };

  // Show Friday prayer block preview if enabled
  const fridayPreview =
    preferences.religionEnabled && preferences.fridayPrayerEnabled
      ? buildFridayPrayerBlockWindow(date, preferences.fridayPrayerTime)
      : null;

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-xl font-bold">Intelligent Calendar</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Schedule events with automatic conflict detection and optional cultural availability rules.
        </p>
      </header>

      {conflicts.length > 0 && (
        <EmeraldCard className="space-y-1.5 border-[#FBBF24]/60 bg-[#FBBF24]/10">
          <div className="flex items-center gap-2 text-xs font-bold text-[#FBBF24]">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            {conflicts.length} Schedule Conflict(s) Detected
          </div>
          {conflicts.map((c, idx) => (
            <p key={idx} className="text-xs text-[var(--text-primary)]">
              • {c.reason}
            </p>
          ))}
        </EmeraldCard>
      )}

      {/* Optional Religion / Friday Prayer Rule */}
      <EmeraldCard className="space-y-2.5">
        <EmeraldSelectableRow
          selected={preferences.religionEnabled && preferences.fridayPrayerEnabled}
          onToggle={() =>
            updatePreferences({
              religionEnabled: !preferences.religionEnabled,
              fridayPrayerEnabled: !preferences.fridayPrayerEnabled,
            })
          }
          title="Friday Prayer Availability Rule (Optional)"
          subtitle="Blocks calendar from 30 min before actual Friday prayer time until 90 min after (never substitutes Dhuhr)."
          stateLabel={
            preferences.religionEnabled && preferences.fridayPrayerEnabled
              ? "Enabled"
              : "Optional"
          }
        />
        {preferences.religionEnabled && preferences.fridayPrayerEnabled && (
          <div className="flex items-center justify-between gap-2 pt-1 text-xs">
            <label htmlFor="friday-time" className="text-[var(--text-secondary)]">
              Actual Friday prayer time:
            </label>
            <input
              id="friday-time"
              type="time"
              value={preferences.fridayPrayerTime}
              onChange={(e) => updatePreferences({ fridayPrayerTime: e.target.value })}
              className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs"
            />
          </div>
        )}
        {fridayPreview && (
          <p className="text-[11px] text-[#48E5B4]">
            Protected window on Fridays: {fridayPreview.startAt.slice(11, 16)} –{" "}
            {fridayPreview.endAt.slice(11, 16)}
          </p>
        )}
      </EmeraldCard>

      {/* Add Event Form */}
      <EmeraldCard>
        <form onSubmit={handleAddEvent} className="space-y-3">
          <h2 className="text-sm font-bold">New Calendar Event</h2>
          <input
            type="text"
            required
            placeholder="Event title (e.g., Dentist appointment)"
            aria-label="Event title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="date"
              aria-label="Event date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-2.5 py-2 text-xs"
            />
            <input
              type="time"
              aria-label="Start time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-2.5 py-2 text-xs"
            />
            <input
              type="time"
              aria-label="End time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-2.5 py-2 text-xs"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Location (optional)"
              aria-label="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <PrimaryButton type="submit">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </PrimaryButton>
          </div>
        </form>
      </EmeraldCard>

      {/* Upcoming Events List */}
      <section aria-label="Scheduled events" className="space-y-2.5">
        <h2 className="text-sm font-bold">Upcoming Events ({sortedEvents.length})</h2>
        {sortedEvents.length === 0 ? (
          <EmeraldCard>
            <p className="text-xs text-[var(--text-secondary)]">No events scheduled yet.</p>
          </EmeraldCard>
        ) : (
          sortedEvents.map((evt) => (
            <EmeraldCard key={evt.id} className="flex items-center justify-between gap-2 py-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4 shrink-0 text-[#48E5B4]" aria-hidden="true" />
                  <p className="truncate text-sm font-semibold">{evt.title}</p>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {evt.startAt.slice(0, 10)} • {evt.startAt.slice(11, 16)}–{evt.endAt.slice(11, 16)}
                  {evt.location ? ` • ${evt.location}` : ""}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Delete ${evt.title}`}
                onClick={() => removeCalendarEvent(evt.id)}
                className="touch-target flex items-center justify-center rounded-xl text-[#EF4444]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </EmeraldCard>
          ))
        )}
      </section>
    </div>
  );
}
