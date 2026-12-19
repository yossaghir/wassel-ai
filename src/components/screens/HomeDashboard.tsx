"use client";

import React, { useState } from "react";
import {
  Sun,
  Sunset,
  Moon,
  CloudSun,
  CalendarClock,
  Wallet,
  Pill,
  Plane,
  SlidersHorizontal,
  ArrowUp,
  ArrowDown,
  EyeOff,
  Eye,
  Sparkles,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import { t } from "@/lib/i18n";
import { currentMonthKey, todayDateKey } from "@/lib/db/id";
import { calculateMonthlyFinanceSummary, formatMoney } from "@/lib/engines/finance-engine";
import { getWeatherPreview } from "@/lib/providers";
import {
  EmeraldCard,
  EmeraldSelectableRow,
  PrimaryButton,
  TrustBadge,
} from "@/components/ui/EmeraldPrimitives";

function getTimePhase(hour: number): "morning" | "afternoon" | "evening" | "night" {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

export function HomeDashboard() {
  const {
    workspace,
    enabledModuleSet,
    contextRecommendations,
    updateTaskStatus,
    confirmMedicationDose,
    updatePreferences,
    setSubScreen,
    setActiveTab,
  } = useWassel();

  const [customizing, setCustomizing] = useState(false);

  if (!workspace) return null;
  const { user, preferences, assistant, tasks, calendarEvents, transactions, budgets, accounts, medications, trips } =
    workspace;

  const dict = t(preferences.language);
  const hour = new Date().getHours();
  const phase = getTimePhase(hour);
  const greetingText =
    phase === "morning"
      ? dict.greetingMorning
      : phase === "afternoon"
      ? dict.greetingAfternoon
      : phase === "evening"
      ? dict.greetingEvening
      : dict.greetingNight;

  const PhaseIcon =
    phase === "morning"
      ? Sun
      : phase === "afternoon"
      ? CloudSun
      : phase === "evening"
      ? Sunset
      : Moon;

  const displayName = assistant.userAddressName || user.name;
  const today = todayDateKey();
  const monthKey = currentMonthKey();
  const finance = calculateMonthlyFinanceSummary(
    transactions,
    budgets,
    accounts,
    monthKey,
    user.currency
  );
  const weather = getWeatherPreview(user.city);

  const todayEvents = calendarEvents
    .filter((e) => e.startAt.startsWith(today))
    .sort((a, b) => a.startAt.localeCompare(b.startAt));

  const visibleTasks = tasks.slice(0, 5);
  const hiddenSet = new Set(preferences.hiddenCards);

  const moveCard = async (cardId: string, dir: -1 | 1) => {
    const order = [...preferences.cardOrder];
    const idx = order.indexOf(cardId);
    if (idx < 0) return;
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= order.length) return;
    [order[idx], order[swapIdx]] = [order[swapIdx], order[idx]];
    await updatePreferences({ cardOrder: order });
  };

  const toggleHideCard = async (cardId: string) => {
    const nextHidden = hiddenSet.has(cardId)
      ? preferences.hiddenCards.filter((id) => id !== cardId)
      : [...preferences.hiddenCards, cardId];
    await updatePreferences({ hiddenCards: nextHidden });
  };

  const phaseFocusBanner: Record<typeof phase, { title: string; items: string[] }> = {
    morning: {
      title: "Morning Briefing",
      items: ["Weather & clothing check", "Today's agenda", "Medications & priorities"],
    },
    afternoon: {
      title: "Afternoon Focus",
      items: ["Remaining actions", "Hydration & lunch break", "Daily expenses"],
    },
    evening: {
      title: "Evening Review",
      items: ["Family commitments", "Daily financial summary", "Tomorrow's prep & reading"],
    },
    night: {
      title: "Night Safety & Wind-Down",
      items: ["Home safety checklist (gas, doors, windows)", "Phone charging & sleep prep"],
    },
  };

  const renderCard = (cardId: string) => {
    if (hiddenSet.has(cardId)) return null;

    switch (cardId) {
      case "greeting":
        return (
          <EmeraldCard key={cardId} selected className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#48E5B4]">
                  <PhaseIcon className="h-4 w-4" aria-hidden="true" />
                  <span>{phaseFocusBanner[phase].title}</span>
                </div>
                <h1 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                  {greetingText}, {displayName}
                </h1>
                <p className="text-xs text-[var(--text-secondary)]">
                  {new Date().toLocaleDateString(preferences.language, {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCustomizing((c) => !c)}
                aria-label="Customize dashboard cards"
                className="touch-target flex items-center justify-center rounded-xl border border-[#48E5B4]/40 bg-[var(--bg-primary)]/50 px-2.5 text-xs font-medium text-[#48E5B4]"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {phaseFocusBanner[phase].items.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[var(--bg-primary)]/60 px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </EmeraldCard>
        );

      case "weather":
        if (!enabledModuleSet.has("weather_safety")) return null;
        return (
          <EmeraldCard key={cardId}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Weather • {weather.city}
                </p>
                <p className="mt-1 text-2xl font-bold">{weather.temperatureC}°C</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {weather.clothingAdvice}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubScreen("weather")}
                className="touch-target rounded-xl border border-[var(--border-default)] px-3 text-xs font-medium text-[#48E5B4]"
              >
                Forecast
              </button>
            </div>
            <TrustBadge trust={weather.trust} />
          </EmeraldCard>
        );

      case "context":
        if (contextRecommendations.length === 0) return null;
        return (
          <section key={cardId} aria-label="Assistant recommendations" className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#48E5B4]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {assistant.name}&apos;s Proactive Context
              </h2>
            </div>
            {contextRecommendations.slice(0, 3).map((rec) => (
              <EmeraldCard key={rec.id} className="space-y-1.5">
                <p className="text-sm font-semibold">{rec.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">{rec.why}</p>
              </EmeraldCard>
            ))}
          </section>
        );

      case "actions":
        if (!enabledModuleSet.has("personal_org")) return null;
        return (
          <section key={cardId} aria-label={dict.actionCenter} className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">{dict.actionCenter}</h2>
              <button
                type="button"
                onClick={() => setSubScreen("action-center")}
                className="text-xs font-semibold text-[#48E5B4]"
              >
                View all ({tasks.length})
              </button>
            </div>
            {visibleTasks.length === 0 ? (
              <EmeraldCard>
                <p className="text-xs text-[var(--text-secondary)]">
                  No pending actions yet. Tap the emerald mic or open Tasks to add one.
                </p>
              </EmeraldCard>
            ) : (
              visibleTasks.map((task) => {
                const isDone = task.status === "completed";
                return (
                  <EmeraldSelectableRow
                    key={task.id}
                    selected={isDone}
                    onToggle={() =>
                      updateTaskStatus(task.id, isDone ? "pending" : "completed")
                    }
                    title={task.title}
                    subtitle={`${task.category}${task.dueTime ? ` • ${task.dueTime}` : ""}${
                      task.relatedPersonOrPet ? ` • ${task.relatedPersonOrPet}` : ""
                    }`}
                    stateLabel={isDone ? dict.completedLabel : task.status.replace("_", " ")}
                  />
                );
              })
            )}
          </section>
        );

      case "schedule":
        return (
          <EmeraldCard key={cardId} className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <CalendarClock className="h-4 w-4 text-[#48E5B4]" aria-hidden="true" />
                Today&apos;s Appointments
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("calendar")}
                className="text-xs font-semibold text-[#48E5B4]"
              >
                Calendar
              </button>
            </div>
            {todayEvents.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No events scheduled today.</p>
            ) : (
              <ul className="space-y-2">
                {todayEvents.map((evt) => (
                  <li
                    key={evt.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)]/50 px-3 py-2 text-xs"
                  >
                    <span className="font-medium">{evt.title}</span>
                    <span className="text-[var(--text-secondary)]">
                      {evt.startAt.slice(11, 16)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </EmeraldCard>
        );

      case "finance":
        if (!enabledModuleSet.has("personal_finance")) return null;
        return (
          <EmeraldCard key={cardId} className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <Wallet className="h-4 w-4 text-[#48E5B4]" aria-hidden="true" />
                Financial Overview
              </h2>
              <button
                type="button"
                onClick={() => setSubScreen("finances")}
                className="text-xs font-semibold text-[#48E5B4]"
              >
                Manage
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[var(--bg-primary)]/60 p-3">
                <p className="text-[var(--text-secondary)]">Spent this month</p>
                <p className="mt-1 text-base font-bold text-[var(--text-primary)]">
                  {formatMoney(finance.totalExpenses, user.currency)}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--bg-primary)]/60 p-3">
                <p className="text-[var(--text-secondary)]">Monthly budget</p>
                <p className="mt-1 text-base font-bold text-[#48E5B4]">
                  {formatMoney(finance.monthlyBudgetLimit, user.currency)}
                </p>
              </div>
            </div>
            {finance.monthlyBudgetLimit > 0 && (
              <div className="space-y-1">
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-primary)]">
                  <div
                    className="h-full rounded-full bg-[#48E5B4]"
                    style={{ width: `${finance.budgetUtilizationPercent}%` }}
                  />
                </div>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Remaining: {formatMoney(finance.remainingBudget, user.currency)} (
                  {finance.budgetUtilizationPercent}% used)
                </p>
              </div>
            )}
          </EmeraldCard>
        );

      case "medications":
        if (!enabledModuleSet.has("health_prevention") || medications.length === 0) return null;
        return (
          <EmeraldCard key={cardId} className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <Pill className="h-4 w-4 text-[#48E5B4]" aria-hidden="true" />
                Medication Reminders
              </h2>
              <button
                type="button"
                onClick={() => setSubScreen("medications")}
                className="text-xs font-semibold text-[#48E5B4]"
              >
                Open Health
              </button>
            </div>
            {medications.map((med) => (
              <div
                key={med.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)]/50 p-3"
              >
                <div>
                  <p className="text-xs font-semibold">{med.name}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {med.dosage} • {med.scheduleTimes.join(", ")} • Stock: {med.stockUnits}
                  </p>
                </div>
                <PrimaryButton
                  variant="secondary"
                  className="px-3 py-2 text-xs"
                  onClick={() => confirmMedicationDose(med.id)}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#48E5B4]" aria-hidden="true" />
                  Confirm
                </PrimaryButton>
              </div>
            ))}
          </EmeraldCard>
        );

      case "travel":
        if (!enabledModuleSet.has("travel_tourism") || trips.length === 0) return null;
        return (
          <EmeraldCard key={cardId} className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <Plane className="h-4 w-4 text-[#48E5B4]" aria-hidden="true" />
                Upcoming Trip
              </h2>
              <button
                type="button"
                onClick={() => setSubScreen("travel")}
                className="text-xs font-semibold text-[#48E5B4]"
              >
                Prepare
              </button>
            </div>
            <p className="text-xs font-semibold">
              {trips[0].origin} → {trips[0].destination} ({trips[0].startDate})
            </p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Checklist: {trips[0].checklist.filter((c) => c.done).length}/
              {trips[0].checklist.length} ready
            </p>
          </EmeraldCard>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {customizing && (
        <EmeraldCard className="space-y-2.5 border-[#48E5B4]/50">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#48E5B4]">
              Reorder or Hide Cards
            </h2>
            <button
              type="button"
              onClick={() => setCustomizing(false)}
              className="text-xs font-semibold text-[#48E5B4]"
            >
              Done
            </button>
          </div>
          {preferences.cardOrder.map((cid, idx) => {
            const isHidden = hiddenSet.has(cid);
            return (
              <div
                key={cid}
                className="flex items-center justify-between rounded-xl bg-[var(--bg-primary)]/60 px-3 py-2 text-xs"
              >
                <span className="capitalize font-medium">{cid}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Move ${cid} up`}
                    disabled={idx === 0}
                    onClick={() => moveCard(cid, -1)}
                    className="rounded-lg p-1.5 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${cid} down`}
                    disabled={idx === preferences.cardOrder.length - 1}
                    onClick={() => moveCard(cid, 1)}
                    className="rounded-lg p-1.5 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={isHidden ? `Show ${cid}` : `Hide ${cid}`}
                    onClick={() => toggleHideCard(cid)}
                    className="rounded-lg p-1.5 text-[#48E5B4]"
                  >
                    {isHidden ? (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </EmeraldCard>
      )}

      {/* Night-specific home safety shortcut */}
      {phase === "night" && enabledModuleSet.has("home_everyday") && (
        <EmeraldCard className="flex items-center justify-between border-[#FBBF24]/40">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-[#FBBF24]" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold">Evening Home Safety Check</p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Verify gas, doors, windows & appliances manually.
              </p>
            </div>
          </div>
          <PrimaryButton
            variant="secondary"
            className="px-3 py-1.5 text-xs"
            onClick={() => setSubScreen("home-safety")}
          >
            Checklist
          </PrimaryButton>
        </EmeraldCard>
      )}

      {preferences.cardOrder.map((cardId) => renderCard(cardId))}

      <footer className="pt-2 text-center text-[11px] text-[var(--text-secondary)]">
        {dict.copyright}
      </footer>
    </div>
  );
}
