"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Download,
  Trash2,
  Shield,
  CreditCard,
  Activity,
  Lock,
  HelpCircle,
  RefreshCw,
  LogOut,
  Check,
} from "lucide-react";
import { useWassel, type SubScreen } from "@/components/providers/WasselProvider";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { getCountryPack } from "@/lib/country-packs";
import { MODULE_REGISTRY, searchModulesNaturalLanguage } from "@/lib/modules/registry";
import { getProviderRegistry } from "@/lib/providers";
import { runNotificationReliabilityMonitor } from "@/lib/engines/notification-engine";
import {
  EmeraldCard,
  EmeraldSelectableRow,
  PrimaryButton,
} from "@/components/ui/EmeraldPrimitives";

export function GlobalSearchScreen() {
  const { workspace, setSubScreen } = useWassel();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    if (!workspace || !query.trim()) return null;
    const q = query.trim().toLowerCase();
    return {
      modules: searchModulesNaturalLanguage(q),
      tasks: workspace.tasks.filter((t) => t.title.toLowerCase().includes(q)),
      events: workspace.calendarEvents.filter((e) => e.title.toLowerCase().includes(q)),
      transactions: workspace.transactions.filter(
        (tx) =>
          tx.description.toLowerCase().includes(q) || tx.category.toLowerCase().includes(q)
      ),
      family: workspace.familyMembers.filter((f) => f.name.toLowerCase().includes(q)),
      pets: workspace.pets.filter((p) => p.name.toLowerCase().includes(q)),
      documents: workspace.documents.filter((d) => d.title.toLowerCase().includes(q)),
    };
  }, [query, workspace]);

  if (!workspace) return null;

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <h1 className="text-xl font-bold">Universal Search</h1>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across tasks, modules, family, pets, finances..."
            className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] pl-10 pr-3.5 py-2.5 text-sm"
          />
        </div>
      </header>

      {!results ? (
        <EmeraldCard>
          <p className="text-xs text-[var(--text-secondary)]">
            Try searching for a name (Sara, Lina, Simba), a module (garage, travel), or a task.
          </p>
        </EmeraldCard>
      ) : (
        <div className="space-y-3">
          {results.modules.length > 0 && (
            <EmeraldCard className="space-y-2">
              <h2 className="text-xs font-bold uppercase text-[#48E5B4]">Modules</h2>
              {results.modules.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSubScreen(m.routeKey as SubScreen)}
                  className="block w-full rounded-xl bg-[var(--bg-primary)]/60 px-3 py-2 text-left text-xs font-semibold"
                >
                  {m.name}
                </button>
              ))}
            </EmeraldCard>
          )}
          {results.tasks.length > 0 && (
            <EmeraldCard className="space-y-1.5">
              <h2 className="text-xs font-bold uppercase text-[#48E5B4]">Tasks</h2>
              {results.tasks.map((t) => (
                <p key={t.id} className="text-xs">
                  • {t.title} ({t.status})
                </p>
              ))}
            </EmeraldCard>
          )}
          {results.transactions.length > 0 && (
            <EmeraldCard className="space-y-1.5">
              <h2 className="text-xs font-bold uppercase text-[#48E5B4]">Finances</h2>
              {results.transactions.map((tx) => (
                <p key={tx.id} className="text-xs">
                  • {tx.description} — {tx.amount} {tx.currency}
                </p>
              ))}
            </EmeraldCard>
          )}
          {results.family.length + results.pets.length > 0 && (
            <EmeraldCard className="space-y-1.5">
              <h2 className="text-xs font-bold uppercase text-[#48E5B4]">Family & Pets</h2>
              {results.family.map((f) => (
                <p key={f.id} className="text-xs">
                  • {f.name} ({f.relation})
                </p>
              ))}
              {results.pets.map((p) => (
                <p key={p.id} className="text-xs">
                  • {p.name} ({p.species})
                </p>
              ))}
            </EmeraldCard>
          )}
        </div>
      )}
    </div>
  );
}

export function ModuleManagerScreen() {
  const { workspace, toggleModule, setAllModules } = useWassel();
  if (!workspace) return null;

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <h1 className="text-xl font-bold">Module Manager</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Disabled modules never consume background sync, alerts, or API resources.
        </p>
        <div className="flex flex-wrap gap-2">
          <PrimaryButton
            variant="secondary"
            className="px-3 py-2 text-xs"
            onClick={() => setAllModules("recommended")}
          >
            Recommended
          </PrimaryButton>
          <PrimaryButton
            variant="secondary"
            className="px-3 py-2 text-xs"
            onClick={() => setAllModules("all")}
          >
            Select all
          </PrimaryButton>
          <PrimaryButton
            variant="secondary"
            className="px-3 py-2 text-xs"
            onClick={() => setAllModules("none")}
          >
            Deselect all
          </PrimaryButton>
        </div>
      </header>

      <div className="space-y-2">
        {MODULE_REGISTRY.map((mod) => {
          const cfg = workspace.modules.find((m) => m.moduleId === mod.id);
          const enabled = cfg?.enabled ?? false;
          return (
            <EmeraldSelectableRow
              key={mod.id}
              selected={enabled}
              onToggle={() => toggleModule(mod.id, !enabled)}
              title={`${mod.code}. ${mod.name}`}
              subtitle={mod.description}
              stateLabel={enabled ? "Enabled" : "Disabled"}
            />
          );
        })}
      </div>
    </div>
  );
}

export function SettingsScreen() {
  const {
    workspace,
    updatePreferences,
    updateAccessibility,
    updateAssistantProfile,
    signOutToWelcome,
  } = useWassel();

  if (!workspace) return null;
  const { preferences, accessibility, assistant, user } = workspace;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-xl font-bold">Settings & Accessibility</h1>
      </header>

      <EmeraldCard className="space-y-3">
        <h2 className="text-sm font-bold">Theme & Language</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => updatePreferences({ theme: "dark-emerald" })}
            className={`rounded-xl border py-2.5 text-xs font-semibold ${
              preferences.theme === "dark-emerald"
                ? "border-[#48E5B4] bg-[#103C32] text-[#48E5B4]"
                : "border-[var(--border-default)]"
            }`}
          >
            Dark Emerald
          </button>
          <button
            type="button"
            onClick={() => updatePreferences({ theme: "light" })}
            className={`rounded-xl border py-2.5 text-xs font-semibold ${
              preferences.theme === "light"
                ? "border-[#48E5B4] bg-[#103C32] text-[#48E5B4]"
                : "border-[var(--border-default)]"
            }`}
          >
            Light Theme
          </button>
        </div>

        <div>
          <label htmlFor="settings-lang" className="mb-1 block text-xs text-[var(--text-secondary)]">
            Language (RTL/LTR switches automatically)
          </label>
          <select
            id="settings-lang"
            value={preferences.language}
            onChange={(e) =>
              updatePreferences({ language: e.target.value as typeof preferences.language })
            }
            className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeLabel} ({l.label})
              </option>
            ))}
          </select>
        </div>
      </EmeraldCard>

      <EmeraldCard className="space-y-3">
        <h2 className="text-sm font-bold">Accessibility Controls (Included Free)</h2>
        <div>
          <label htmlFor="text-scale" className="mb-1 block text-xs text-[var(--text-secondary)]">
            Text size: {accessibility.largeTextScale}% (up to 200%)
          </label>
          <input
            id="text-scale"
            type="range"
            min={100}
            max={200}
            step={25}
            value={accessibility.largeTextScale}
            onChange={(e) =>
              updateAccessibility({ largeTextScale: Number(e.target.value) })
            }
            className="w-full accent-[#48E5B4]"
          />
        </div>
        <EmeraldSelectableRow
          selected={accessibility.highContrast}
          onToggle={() => updateAccessibility({ highContrast: !accessibility.highContrast })}
          title="High-Contrast Mode"
          stateLabel={accessibility.highContrast ? "Active" : "Off"}
        />
        <EmeraldSelectableRow
          selected={accessibility.reducedMotion}
          onToggle={() => updateAccessibility({ reducedMotion: !accessibility.reducedMotion })}
          title="Reduced Motion Mode"
          stateLabel={accessibility.reducedMotion ? "Active" : "Off"}
        />
        <EmeraldSelectableRow
          selected={accessibility.fullVoice}
          onToggle={() => updateAccessibility({ fullVoice: !accessibility.fullVoice })}
          title="Full Voice Mode"
          stateLabel={accessibility.fullVoice ? "Active" : "Off"}
        />
      </EmeraldCard>

      <EmeraldCard className="space-y-2.5">
        <h2 className="text-sm font-bold">Assistant Identity</h2>
        <input
          type="text"
          aria-label="Assistant name"
          value={assistant.name}
          onChange={(e) => updateAssistantProfile({ name: e.target.value || "Wassel" })}
          className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
        />
        <p className="text-xs text-[var(--text-secondary)]">
          Signed in as {user.name} ({user.city}, {user.country})
        </p>
      </EmeraldCard>

      <PrimaryButton variant="secondary" onClick={signOutToWelcome} className="w-full">
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Switch Profile / Welcome Screen
      </PrimaryButton>
    </div>
  );
}

export function PrivacyCenterScreen() {
  const { workspace, exportAllData, deleteCurrentAccount } = useWassel();
  const [exportedPreview, setExportedPreview] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!workspace) return null;

  const handleExport = async () => {
    const json = await exportAllData();
    if (!json) return;
    setExportedPreview(json.slice(0, 600) + "\n...");
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wassel-ai-export-${workspace.user.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Shield className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Privacy & Control Center
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Zero sale of user data. Zero ads. Complete export and permanent deletion at your command.
        </p>
      </header>

      <EmeraldCard className="space-y-3">
        <h2 className="text-sm font-bold">Data Portability</h2>
        <PrimaryButton onClick={handleExport} className="w-full">
          <Download className="h-4 w-4" aria-hidden="true" />
          Export All My Data (JSON)
        </PrimaryButton>
        {exportedPreview && (
          <pre className="max-h-36 overflow-auto rounded-xl bg-[var(--bg-primary)] p-2.5 text-[11px] text-[#48E5B4]">
            {exportedPreview}
          </pre>
        )}
      </EmeraldCard>

      <EmeraldCard className="space-y-2">
        <h2 className="text-sm font-bold">Audit Trail ({workspace.auditLogs.length})</h2>
        <div className="max-h-48 space-y-1.5 overflow-y-auto">
          {workspace.auditLogs.slice(0, 10).map((log) => (
            <div
              key={log.id}
              className="rounded-xl bg-[var(--bg-primary)]/60 px-3 py-2 text-[11px]"
            >
              <span className="font-semibold text-[#48E5B4]">{log.action}</span> — {log.details}
            </div>
          ))}
        </div>
      </EmeraldCard>

      <EmeraldCard className="space-y-3 border-[#EF4444]/50">
        <h2 className="text-sm font-bold text-[#EF4444]">Permanent Account Deletion</h2>
        {!confirmDelete ? (
          <PrimaryButton
            variant="danger"
            onClick={() => setConfirmDelete(true)}
            className="w-full"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete Account & Local Data
          </PrimaryButton>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-[#EF4444]">
              This permanently removes your IndexedDB profile, tasks, finances, and memories.
            </p>
            <div className="flex gap-2">
              <PrimaryButton
                variant="secondary"
                onClick={() => setConfirmDelete(false)}
                className="flex-1"
              >
                Cancel
              </PrimaryButton>
              <PrimaryButton
                variant="danger"
                onClick={deleteCurrentAccount}
                className="flex-1"
              >
                Confirm Delete
              </PrimaryButton>
            </div>
          </div>
        )}
      </EmeraldCard>
    </div>
  );
}

export function SystemHealthScreen() {
  const { workspace, isOnline, syncQueue, triggerSyncNow } = useWassel();
  const [syncMsg, setSyncMsg] = useState("");
  if (!workspace) return null;

  const providers = getProviderRegistry();
  const reliability = runNotificationReliabilityMonitor(workspace.preferences);
  const queued = syncQueue.filter((q) => q.status !== "synced").length;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Activity className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          System Health & Sync
        </h1>
      </header>

      <EmeraldCard className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">
            Network: {isOnline ? "Online" : "Offline"}
          </span>
          <span className="text-xs text-[#48E5B4]">{queued} queued operation(s)</span>
        </div>
        <PrimaryButton
          variant="secondary"
          disabled={!isOnline || queued === 0}
          onClick={async () => {
            const count = await triggerSyncNow();
            setSyncMsg(`Synchronized ${count} queued operation(s).`);
          }}
          className="w-full"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Flush Synchronization Queue
        </PrimaryButton>
        {syncMsg && <p className="text-xs text-[#48E5B4]">{syncMsg}</p>}
      </EmeraldCard>

      <EmeraldCard className="space-y-2">
        <h2 className="text-sm font-bold">Notification Reliability Monitor</h2>
        {reliability.length === 0 ? (
          <p className="text-xs text-[#48E5B4]">All notification checks healthy.</p>
        ) : (
          reliability.map((issue) => (
            <div key={issue.id} className="rounded-xl bg-[var(--bg-primary)]/60 p-2.5 text-xs">
              <p className="font-semibold text-[#FBBF24]">{issue.title}</p>
              <p className="mt-0.5 text-[var(--text-secondary)]">{issue.detail}</p>
            </div>
          ))
        )}
      </EmeraldCard>

      <section className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          External Provider Interfaces
        </h2>
        {providers.map((p) => (
          <EmeraldCard key={p.id} className="space-y-1 py-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">{p.name}</span>
              <span className="rounded-full bg-[#103C32] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#48E5B4]">
                {p.mode} • {p.availability.replace("_", " ")}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">{p.fallbackBehavior}</p>
          </EmeraldCard>
        ))}
      </section>
    </div>
  );
}

export function SubscriptionScreen() {
  const { workspace } = useWassel();
  if (!workspace) return null;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <CreditCard className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          WASSEL AI Membership
        </h1>
      </header>

      <EmeraldCard selected className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold">Standard Plan</h2>
          <span className="text-2xl font-black text-[#48E5B4]">$2 / mo</span>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Official transparent price: \$2.00 USD per month (annual plan undecided). No ads, no
          data resale, and every accessibility mode is always included.
        </p>
        <ul className="space-y-1.5 text-xs">
          {[
            "Full offline-first organizer, calendar & finance",
            "All 5 accessibility modes & voice support included",
            "Deterministic local AI workflows with zero surprise usage charges",
          ].map((feat) => (
            <li key={feat} className="flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0 text-[#48E5B4]" aria-hidden="true" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
        <p className="rounded-xl bg-[var(--bg-primary)]/60 p-2.5 text-[11px] text-[#FBBF24]">
          Billing checkout requires live Google Play, Apple IAP, or Stripe merchant credentials
          before production charge activation.
        </p>
      </EmeraldCard>

      <EmeraldCard className="space-y-1.5">
        <h2 className="text-sm font-bold">Your Cost & Usage Telemetry</h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Deterministic local executions: {workspace.usage.deterministicRequests} ($0.00)
        </p>
        <p className="text-xs text-[var(--text-secondary)]">
          Cloud AI tokens used this month: {workspace.usage.tokensUsed} ($
          {workspace.usage.estimatedCostUsd.toFixed(4)})
        </p>
      </EmeraldCard>
    </div>
  );
}

export function AdminCenterScreen() {
  const { workspace, availableUsers } = useWassel();
  if (!workspace) return null;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Lock className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Admin Center (Least-Privilege Metrics)
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Aggregate operational metrics only. Private conversations and sensitive user documents are
          never exposed to administrators.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <EmeraldCard>
          <p className="text-xs text-[var(--text-secondary)]">Local Profiles</p>
          <p className="mt-1 text-xl font-bold">{availableUsers.length}</p>
        </EmeraldCard>
        <EmeraldCard>
          <p className="text-xs text-[var(--text-secondary)]">Official Plan Price</p>
          <p className="mt-1 text-xl font-bold text-[#48E5B4]">$2.00 / mo</p>
        </EmeraldCard>
        <EmeraldCard>
          <p className="text-xs text-[var(--text-secondary)]">Active Modules</p>
          <p className="mt-1 text-xl font-bold">
            {workspace.modules.filter((m) => m.enabled).length} / {MODULE_REGISTRY.length}
          </p>
        </EmeraldCard>
        <EmeraldCard>
          <p className="text-xs text-[var(--text-secondary)]">AI Cost / Active User</p>
          <p className="mt-1 text-xl font-bold text-[#48E5B4]">
            ${workspace.usage.estimatedCostUsd.toFixed(4)}
          </p>
        </EmeraldCard>
      </div>

      <EmeraldCard className="space-y-1.5">
        <h2 className="text-sm font-bold">Billing & Feature Flags</h2>
        <p className="text-xs text-[var(--text-secondary)]">
          • Idempotent Webhook Endpoint: <code>/api/billing/webhook</code> (
          {process.env.NEXT_PUBLIC_STATIC_HOST === "true"
            ? "requires server runtime; disabled on static GitHub Pages"
            : "active"}
          )
        </p>
        <p className="text-xs text-[var(--text-secondary)]">
          • Deterministic Local AI Routing: Enabled (reduces per-user LLM cost)
        </p>
        <p className="text-xs text-[var(--text-secondary)]">
          • Raw Card Storage: Disabled (compliant)
        </p>
      </EmeraldCard>
    </div>
  );
}

export function HelpAndCountryScreen() {
  const { workspace } = useWassel();
  if (!workspace) return null;
  const pack = getCountryPack(workspace.user.country);

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <HelpCircle className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Help & Country Pack ({pack.name})
        </h1>
      </header>

      <EmeraldCard className="space-y-2">
        <h2 className="text-sm font-bold">Emergency Numbers ({pack.name})</h2>
        <p className="text-xs">
          Police: <strong>{pack.emergencyNumbers.police}</strong> • Ambulance:{" "}
          <strong>{pack.emergencyNumbers.ambulance}</strong> • Fire:{" "}
          <strong>{pack.emergencyNumbers.fire}</strong>
        </p>
        <p className="text-xs text-[var(--text-secondary)]">
          Administrative Documents: {pack.administrativeDocuments.join(", ")}
        </p>
        <p className="text-xs text-[var(--text-secondary)]">Health System: {pack.healthSystemInfo}</p>
        <p className="text-[11px] text-[#48E5B4]">
          Official sources: {pack.officialSources.join(", ")} (Verified {pack.sourceVerifiedAt})
        </p>
      </EmeraldCard>

      <EmeraldCard className="space-y-1.5">
        <h2 className="text-sm font-bold">Accessibility Note</h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Camera and visual AI assistance are helpful aids and never replace professional mobility
          aids. All accessibility modes are included at no extra cost.
        </p>
      </EmeraldCard>
    </div>
  );
}
