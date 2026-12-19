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
  Users,
  Baby,
  PawPrint,
  Home,
  Pill,
  Dumbbell,
  Wallet,
  FileText,
  Car,
  Plane,
  CloudSun,
  Waves,
  BookOpen,
  Newspaper,
  Trophy,
  Briefcase,
  MessageSquare,
  MoonStar,
  Eye,
  Plus,
} from "lucide-react";
import { useWassel, type SubScreen } from "@/components/providers/WasselProvider";
import { t } from "@/lib/i18n";
import {
  MODULE_CATEGORIES_ORDER,
  MODULE_REGISTRY,
  getLocalizedModule,
  searchModulesNaturalLanguage,
} from "@/lib/modules/registry";
import type { InterfaceMode, ModuleDomainId } from "@/types/wassel";
import { EmeraldCard } from "@/components/ui/EmeraldPrimitives";

const MODULE_ICONS: Record<ModuleDomainId, React.ElementType> = {
  personal_org: CheckSquare,
  communication: MessageSquare,
  professional_life: Briefcase,
  family_social: Users,
  child_health: Baby,
  pet_care: PawPrint,
  home_everyday: Home,
  health_prevention: Pill,
  sport_nutrition: Dumbbell,
  personal_finance: Wallet,
  admin_documents: FileText,
  mobility_garage: Car,
  travel_tourism: Plane,
  weather_safety: CloudSun,
  marine_fishing: Waves,
  reading_education: BookOpen,
  news_tech: Newspaper,
  sports_live: Trophy,
  religion_cultural: MoonStar,
  accessibility_tools: Eye,
};

export function MoreScreen() {
  const { workspace, enabledModuleSet, toggleModule, updatePreferences, setSubScreen } =
    useWassel();
  const [query, setQuery] = useState("");

  const matchedModules = useMemo(() => searchModulesNaturalLanguage(query), [query]);
  const enabledModules = useMemo(
    () => matchedModules.filter((m) => enabledModuleSet.has(m.id)),
    [enabledModuleSet, matchedModules]
  );
  const disabledModules = useMemo(
    () => matchedModules.filter((m) => !enabledModuleSet.has(m.id)),
    [enabledModuleSet, matchedModules]
  );

  if (!workspace) return null;
  const lang = workspace.preferences.language;
  const dict = t(lang);

  const quickTools: { label: string; sub: string; screen: SubScreen; icon: React.ElementType }[] = [
    {
      label: dict.actionCenter,
      sub: "Tasks, reminders & approvals",
      screen: "action-center",
      icon: CheckSquare,
    },
    {
      label: "Module Manager",
      sub: `${enabledModuleSet.size} / ${MODULE_REGISTRY.length} active`,
      screen: "modules",
      icon: Sliders,
    },
    {
      label: "Privacy & Data Export",
      sub: "Audit logs, JSON export & delete account",
      screen: "privacy",
      icon: Shield,
    },
    {
      label: "Membership ($2 / month)",
      sub: "Plan details & usage summary",
      screen: "subscription",
      icon: CreditCard,
    },
    {
      label: "System Health & Sync",
      sub: "Offline queue & provider status",
      screen: "system-health",
      icon: Activity,
    },
    {
      label: "Admin Center",
      sub: "Usage metrics & billing flags",
      screen: "admin",
      icon: Lock,
    },
    {
      label: "Help & Country Guide",
      sub: "Emergency numbers & local rules",
      screen: "help",
      icon: HelpCircle,
    },
  ];

  return (
    <div className="space-y-5">
      <header className="space-y-3">
        <div>
          <h1 className="text-xl font-bold">{dict.moreTitle}</h1>
          <p className="text-xs text-[var(--text-secondary)]">{dict.moreSubtitle}</p>
        </div>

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

        {/* Search */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.searchPlaceholder}
            aria-label={dict.searchPlaceholder}
            className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] pl-10 pr-3.5 py-2.5 text-sm"
          />
        </div>
      </header>

      {/* Categorized Grid of Enabled Modules — clear, unclipped labels */}
      <div className="space-y-5">
        {MODULE_CATEGORIES_ORDER.map((category) => {
          const mods = enabledModules.filter((m) => m.category === category);
          if (mods.length === 0) return null;
          const localizedCat = getLocalizedModule(mods[0], lang).category;

          return (
            <section key={category} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#48E5B4]">
                  {localizedCat}
                </h2>
                <span className="text-xs text-[var(--text-secondary)]">{mods.length}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {mods.map((mod) => {
                  const Icon = MODULE_ICONS[mod.id] ?? LayoutGridFallback;
                  const loc = getLocalizedModule(mod, lang);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setSubScreen(mod.routeKey as SubScreen)}
                      className="touch-target flex flex-col justify-between rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-3.5 text-left transition-colors hover:border-[#48E5B4]/60 hover:bg-[var(--bg-card-hover)]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#103C32] text-[#48E5B4]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <ChevronRight
                          className="h-4 w-4 text-[var(--text-secondary)]"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-3">
                        <p className="text-sm font-semibold leading-snug text-[var(--text-primary)]">
                          {loc.name}
                        </p>
                        {workspace.preferences.interfaceMode !== "simple" && (
                          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {loc.description}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Inactive / Optional Modules visible clearly with 1-tap Enable */}
      {disabledModules.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            {dict.inactiveModulesLabel} ({disabledModules.length})
          </h2>
          <div className="space-y-2">
            {disabledModules.map((mod) => {
              const loc = getLocalizedModule(mod, lang);
              return (
                <EmeraldCard
                  key={mod.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{loc.name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{loc.category}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleModule(mod.id, true)}
                    className="touch-target inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#48E5B4]/40 bg-[#103C32] px-3 py-1.5 text-xs font-semibold text-[#48E5B4]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {dict.enableModuleBtn}
                  </button>
                </EmeraldCard>
              );
            })}
          </div>
        </section>
      )}

      {/* Account & System Tools */}
      <section className="space-y-2.5 pt-1">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          {dict.platformToolsLabel}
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
                    <Icon className="h-5 w-5 shrink-0 text-[#48E5B4]" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold">{tool.label}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{tool.sub}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
                </button>
              </EmeraldCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function LayoutGridFallback(props: { className?: string }) {
  return <Sliders {...props} />;
}
