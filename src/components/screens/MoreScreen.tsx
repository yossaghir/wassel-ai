"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  ChevronRight,
  Sliders,
  Shield,
  CreditCard,
  Activity,
  HelpCircle,
  Lock,
  CheckSquare,
} from "lucide-react";
import { useWassel, type SubScreen } from "@/components/providers/WasselProvider";
import {
  MODULE_REGISTRY,
  searchModulesNaturalLanguage,
  type ModuleCategory,
} from "@/lib/modules/registry";
import type { InterfaceMode } from "@/types/wassel";
import { EmeraldCard } from "@/components/ui/EmeraldPrimitives";

const CATEGORIES: ModuleCategory[] = [
  "Core & Organization",
  "Family, Health & Home",
  "Finance & Documents",
  "Mobility, Travel & Environment",
  "Lifestyle, Learning & Culture",
];

export function MoreScreen() {
  const { workspace, enabledModuleSet, updatePreferences, setSubScreen } = useWassel();
  const [query, setQuery] = useState("");

  const filteredModules = useMemo(() => {
    const matched = searchModulesNaturalLanguage(query);
    return matched.filter((m) => enabledModuleSet.has(m.id));
  }, [enabledModuleSet, query]);

  if (!workspace) return null;

  const quickTools: { label: string; sub: string; screen: SubScreen; icon: React.ElementType }[] = [
    {
      label: "Smart Action Center",
      sub: "Tasks, reminders & approvals",
      screen: "action-center",
      icon: CheckSquare,
    },
    {
      label: "Module Manager",
      sub: `${enabledModuleSet.size} of ${MODULE_REGISTRY.length} enabled`,
      screen: "modules",
      icon: Sliders,
    },
    {
      label: "Privacy & Data Export",
      sub: "Audit logs, export JSON, delete account",
      screen: "privacy",
      icon: Shield,
    },
    {
      label: "Subscription ($2 / month)",
      sub: "Transparent plan & usage telemetry",
      screen: "subscription",
      icon: CreditCard,
    },
    {
      label: "System Health & Providers",
      sub: "Offline queue, reliability & APIs",
      screen: "system-health",
      icon: Activity,
    },
    {
      label: "Admin Center (Operator View)",
      sub: "Metrics, AI cost per user & flags",
      screen: "admin",
      icon: Lock,
    },
    {
      label: "Help & Support",
      sub: "Accessibility guide & country packs",
      screen: "help",
      icon: HelpCircle,
    },
  ];

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <h1 className="text-xl font-bold">Life OS Modules & Control</h1>

        {/* Interface Mode Switcher */}
        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Interface mode">
          {(["simple", "intelligent", "expert"] as InterfaceMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => updatePreferences({ interfaceMode: mode })}
              className={`rounded-xl border py-2 text-xs font-semibold capitalize ${
                workspace.preferences.interfaceMode === mode
                  ? "border-[#48E5B4] bg-[#103C32] text-[#48E5B4]"
                  : "border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Natural language module search */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search modules (e.g. car, budget, simba, vaccine)..."
            aria-label="Search enabled modules"
            className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] pl-10 pr-3.5 py-2.5 text-sm"
          />
        </div>
      </header>

      {/* Categorized Enabled Modules */}
      <div className="space-y-4">
        {CATEGORIES.map((category) => {
          const mods = filteredModules.filter((m) => m.category === category);
          if (mods.length === 0) return null;
          return (
            <section key={category} className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {category}
              </h2>
              <div className="space-y-2">
                {mods.map((mod) => (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSubScreen(mod.routeKey as SubScreen)}
                    className="touch-target flex w-full items-center justify-between rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-3 text-left transition-colors hover:border-[#48E5B4]/60"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-sm font-semibold">{mod.name}</p>
                      {workspace.preferences.interfaceMode !== "simple" && (
                        <p className="truncate text-xs text-[var(--text-secondary)]">
                          {mod.description}
                        </p>
                      )}
                    </div>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[#48E5B4]"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* System & Account Tools */}
      <section className="space-y-2 pt-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Platform & Account
        </h2>
        <div className="space-y-2">
          {quickTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <EmeraldCard key={tool.label} className="p-0">
                <button
                  type="button"
                  onClick={() => setSubScreen(tool.screen)}
                  className="touch-target flex w-full items-center justify-between px-4 py-3 text-left"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold">{tool.label}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{tool.sub}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                </button>
              </EmeraldCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}
