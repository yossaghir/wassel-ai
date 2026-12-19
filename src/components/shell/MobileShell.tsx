"use client";

import React from "react";
import {
  Home,
  MessageSquare,
  Mic,
  Calendar,
  LayoutGrid,
  Search,
  Bell,
  Settings,
  WifiOff,
  RefreshCw,
  PauseCircle,
  ArrowLeft,
} from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import { t } from "@/lib/i18n";
import type { PrimaryTab } from "@/types/wassel";

export function MobileShell({ children }: { children: React.ReactNode }) {
  const {
    workspace,
    isOnline,
    syncQueue,
    activeTab,
    setActiveTab,
    subScreen,
    setSubScreen,
    triggerSyncNow,
  } = useWassel();

  if (!workspace) return null;
  const dict = t(workspace.preferences.language);
  const queuedCount = syncQueue.filter((q) => q.status !== "synced").length;
  const pendingCount =
    workspace.tasks.filter((task) => task.status === "pending" || task.status === "in_progress")
      .length +
    workspace.approvals.filter((a) => a.status === "pending").length;

  const navItems: { id: PrimaryTab; label: string; icon: React.ElementType }[] = [
    { id: "home", label: dict.navHome, icon: Home },
    { id: "messages", label: dict.navMessages, icon: MessageSquare },
    { id: "assistant", label: dict.navAssistant, icon: Mic },
    { id: "calendar", label: dict.navCalendar, icon: Calendar },
    { id: "more", label: dict.navMore, icon: LayoutGrid },
  ];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-2xl md:border-x md:border-[var(--border-default)]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-default)] bg-[var(--bg-primary)]/95 px-4 py-2.5 backdrop-blur safe-top">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {subScreen ? (
              <button
                type="button"
                onClick={() => setSubScreen(null)}
                aria-label="Back"
                className="touch-target flex items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] px-2.5"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#103C32] border border-[#48E5B4]/50">
                <span className="text-sm font-black text-[#48E5B4]">W</span>
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-bold tracking-tight">WASSEL AI</span>
                {workspace.user.isDemo && (
                  <span className="rounded-full bg-[#FBBF24]/20 px-2 py-0.5 text-[10px] font-bold text-[#FBBF24]">
                    {dict.demoBadge}
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] text-[var(--text-secondary)]">
                {workspace.assistant.name} • {workspace.user.city}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSubScreen("search")}
              aria-label="Global search"
              className="touch-target flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setSubScreen("action-center")}
              aria-label={`Smart Action Center (${pendingCount} pending)`}
              className="touch-target relative flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {pendingCount > 0 && (
                <span className="absolute right-2 top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#48E5B4] px-1 text-[10px] font-bold text-[#090F14]">
                  {pendingCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSubScreen("settings")}
              aria-label="Settings"
              className="touch-target flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
            >
              <Settings className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Status Bar: Offline / Sync / Automation Paused */}
        {(!isOnline || queuedCount > 0 || workspace.preferences.automationPaused) && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {!isOnline && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#FBBF24]/50 bg-[#FBBF24]/10 px-2.5 py-1 text-[11px] font-medium text-[#FBBF24]">
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.offlineBanner}
              </span>
            )}
            {isOnline && queuedCount > 0 && (
              <button
                type="button"
                onClick={triggerSyncNow}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#48E5B4]/40 bg-[#103C32] px-2.5 py-1 text-[11px] font-medium text-[#48E5B4]"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Sync {queuedCount} queued change(s)
              </button>
            )}
            {workspace.preferences.automationPaused && (
              <span className="inline-flex items-center gap-1 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-2.5 py-1 text-[11px] font-medium text-[#EF4444]">
                <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.automationPaused}
              </span>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 pb-28 pt-4">{children}</main>

      {/* Bottom 5-Tab Navigation */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-1/2 z-40 w-full max-w-[460px] -translate-x-1/2 border-t border-[var(--border-default)] bg-[var(--bg-primary)]/95 px-2 pb-2 pt-1.5 backdrop-blur safe-bottom"
      >
        <div className="grid grid-cols-5 items-end gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isSelected = !subScreen && activeTab === item.id;
            const isAssistant = item.id === "assistant";

            if (isAssistant) {
              return (
                <div key={item.id} className="flex flex-col items-center">
                  <button
                    type="button"
                    aria-label={`${item.label} (${workspace.assistant.name})`}
                    aria-current={isSelected ? "page" : undefined}
                    onClick={() => setActiveTab("assistant")}
                    className={`-mt-6 flex h-14 w-14 items-center justify-center rounded-full border-4 border-[var(--bg-primary)] shadow-lg transition-transform active:scale-95 ${
                      isSelected
                        ? "bg-[#48E5B4] text-[#090F14] ring-2 ring-[#48E5B4]/60"
                        : "bg-[#48E5B4] text-[#090F14]"
                    }`}
                  >
                    <Icon className="h-6 w-6 stroke-[2.4]" aria-hidden="true" />
                  </button>
                  <span
                    className={`mt-1 text-[11px] font-semibold ${
                      isSelected ? "text-[#48E5B4]" : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                aria-current={isSelected ? "page" : undefined}
                onClick={() => setActiveTab(item.id)}
                className={`touch-target flex flex-col items-center justify-center rounded-xl py-1.5 transition-colors ${
                  isSelected
                    ? "bg-[var(--bg-selected)] text-[#48E5B4]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="mt-1 text-[11px] font-medium truncate max-w-full px-1">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
