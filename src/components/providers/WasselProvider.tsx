"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  AccessibilityPreferences,
  ActionStatus,
  ApprovalRequest,
  AssistantMemory,
  AssistantMessage,
  AssistantProfile,
  AuditLogEntry,
  CalendarEvent,
  DocumentRecord,
  FamilyMember,
  FinanceBudget,
  FinanceTransaction,
  MedicationRecord,
  ModuleDomainId,
  PetProfile,
  PrimaryTab,
  ReadingRecord,
  ReminderItem,
  SyncQueueItem,
  TaskItem,
  TripRecord,
  UsageRecord,
  UserModuleConfig,
  UserPreferences,
  UserProfile,
  VehicleRecord,
  WorkoutRecord,
} from "@/types/wassel";
import {
  createBlankWorkspaceData,
  createDemoWorkspaceData,
  type WorkspaceSnapshot,
} from "@/lib/db/demo-seed";
import {
  deleteUserAccountCompletely,
  exportUserDataJson,
  flushSyncQueue,
  getActiveUserId,
  getSyncQueue,
  listUsers,
  loadWorkspaceSnapshot,
  putEntity,
  saveWorkspaceSnapshot,
  setActiveUserId,
  softDeleteEntity,
} from "@/lib/db/indexed-db";
import { createId, nowIso, todayDateKey } from "@/lib/db/id";
import { getLanguageDir } from "@/lib/i18n";
import { runAgentPipeline } from "@/lib/engines/ai-agent";
import { calculateMonthlyFinanceSummary } from "@/lib/engines/finance-engine";
import { evaluateSmartContext } from "@/lib/engines/context-engine";
import type { ContextRecommendation } from "@/types/wassel";

export type SubScreen =
  | null
  | "action-center"
  | "tasks"
  | "reminders"
  | "finances"
  | "family"
  | "pets"
  | "medications"
  | "home-safety"
  | "documents"
  | "garage"
  | "travel"
  | "weather"
  | "reading"
  | "sport"
  | "news"
  | "search"
  | "modules"
  | "settings"
  | "privacy"
  | "system-health"
  | "subscription"
  | "admin"
  | "help";

interface WasselContextValue {
  ready: boolean;
  showSplash: boolean;
  dismissSplash: () => void;
  workspace: WorkspaceSnapshot | null;
  availableUsers: UserProfile[];
  isOnline: boolean;
  syncQueue: SyncQueueItem[];
  activeTab: PrimaryTab;
  setActiveTab: (tab: PrimaryTab) => void;
  subScreen: SubScreen;
  setSubScreen: (screen: SubScreen) => void;
  liveAnnouncement: string;
  announce: (text: string) => void;
  voiceTriggerNonce: number;
  triggerVoiceCapture: () => void;
  enabledModuleSet: Set<ModuleDomainId>;
  contextRecommendations: ContextRecommendation[];

  // Auth / Workspace lifecycle
  startDemoMode: () => Promise<void>;
  startFreshOnboarding: (initial?: { name?: string; email?: string }) => Promise<void>;
  switchUser: (userId: string) => Promise<void>;
  signOutToWelcome: () => Promise<void>;

  // Onboarding & Preferences updates
  updateUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  updateAssistantProfile: (patch: Partial<AssistantProfile>) => Promise<void>;
  updateAccessibility: (patch: Partial<AccessibilityPreferences>) => Promise<void>;
  toggleModule: (moduleId: ModuleDomainId, enabled: boolean) => Promise<void>;
  setAllModules: (mode: "all" | "none" | "recommended") => Promise<void>;
  updateModuleNotification: (
    moduleId: ModuleDomainId,
    notificationLevel: UserModuleConfig["notificationLevel"]
  ) => Promise<void>;

  // Family & Pets
  addFamilyMember: (member: Omit<FamilyMember, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  removeFamilyMember: (id: string) => Promise<void>;
  addPet: (pet: Omit<PetProfile, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  removePet: (id: string) => Promise<void>;

  // Tasks & Reminders (Action Center)
  addTask: (task: Omit<TaskItem, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<TaskItem | null>;
  updateTaskStatus: (taskId: string, status: ActionStatus, dueDate?: string) => Promise<void>;
  addReminder: (rem: Omit<ReminderItem, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  updateReminderStatus: (remId: string, status: ActionStatus, snoozedUntil?: string) => Promise<void>;

  // Calendar
  addCalendarEvent: (evt: Omit<CalendarEvent, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  removeCalendarEvent: (id: string) => Promise<void>;

  // Finances
  addTransaction: (tx: Omit<FinanceTransaction, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  upsertBudget: (budget: Omit<FinanceBudget, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;

  // Daily Life Modules
  addMedication: (med: Omit<MedicationRecord, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  confirmMedicationDose: (medId: string) => Promise<void>;
  addVehicle: (veh: Omit<VehicleRecord, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  addTrip: (trip: Omit<TripRecord, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  toggleTripChecklistItem: (tripId: string, itemId: string) => Promise<void>;
  addDocument: (doc: Omit<DocumentRecord, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  addReadingRecord: (rec: Omit<ReadingRecord, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  updateReadingProgress: (id: string, currentPage: number) => Promise<void>;
  addWorkout: (w: Omit<WorkoutRecord, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  logHydration: (id: string, deltaLiters: number) => Promise<void>;

  // AI Agent & Approvals & Memory
  sendAssistantPrompt: (input: string) => Promise<void>;
  resolveApproval: (approvalId: string, approved: boolean) => Promise<void>;
  addMemory: (memory: Omit<AssistantMemory, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>;
  deleteMemory: (id: string) => Promise<void>;

  // Sync, Export & Delete
  triggerSyncNow: () => Promise<number>;
  exportAllData: () => Promise<string | null>;
  deleteCurrentAccount: () => Promise<void>;
}

const WasselContext = createContext<WasselContextValue | null>(null);

export function WasselProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [workspace, setWorkspace] = useState<WorkspaceSnapshot | null>(null);
  const [availableUsers, setAvailableUsers] = useState<UserProfile[]>([]);
  const [isOnline, setIsOnline] = useState(true);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);
  const [activeTab, setActiveTabState] = useState<PrimaryTab>("home");
  const [subScreen, setSubScreen] = useState<SubScreen>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [voiceTriggerNonce, setVoiceTriggerNonce] = useState(0);

  const announce = useCallback((text: string) => {
    setLiveAnnouncement(text);
  }, []);

  const setActiveTab = useCallback((tab: PrimaryTab) => {
    setActiveTabState(tab);
    setSubScreen(null);
  }, []);

  const triggerVoiceCapture = useCallback(() => {
    setActiveTabState("assistant");
    setSubScreen(null);
    setVoiceTriggerNonce((n) => n + 1);
  }, []);

  const refreshQueue = useCallback(async (userId: string) => {
    const q = await getSyncQueue(userId);
    setSyncQueue(q);
  }, []);

  // Register Service Worker & online/offline listeners
  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOnline(navigator.onLine);
    const onOnline = () => {
      setIsOnline(true);
      announce("Back online.");
    };
    const onOffline = () => {
      setIsOnline(false);
      announce("Offline mode active. Local changes will queue for synchronization.");
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if ("serviceWorker" in navigator) {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
      navigator.serviceWorker.register(`${basePath}/sw.js`).catch(() => undefined);
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [announce]);

  // Brief splash auto-dismissal
  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 900);
    return () => clearTimeout(timer);
  }, []);

  // Hydrate active workspace from IndexedDB
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const users = await listUsers();
        const activeId = await getActiveUserId();
        let loaded: WorkspaceSnapshot | null = null;
        if (activeId) {
          loaded = await loadWorkspaceSnapshot(activeId);
        }
        if (!cancelled) {
          setAvailableUsers(users);
          setWorkspace(loaded);
          if (loaded) {
            const q = await getSyncQueue(loaded.user.id);
            setSyncQueue(q);
          }
          setReady(true);
        }
      } catch {
        if (!cancelled) setReady(true);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  // Apply theme, RTL/LTR, high-contrast, reduced-motion, and font scale to <html>
  useEffect(() => {
    if (typeof document === "undefined") return;
    const html = document.documentElement;
    if (!workspace) {
      html.dir = "ltr";
      html.lang = "en";
      html.setAttribute("data-theme", "dark-emerald");
      html.setAttribute("data-high-contrast", "false");
      html.setAttribute("data-reduced-motion", "false");
      html.style.setProperty("--font-scale", "1");
      return;
    }
    const lang = workspace.preferences.language;
    html.lang = lang;
    html.dir = getLanguageDir(lang);
    html.setAttribute("data-theme", workspace.preferences.theme);
    html.setAttribute("data-high-contrast", String(workspace.accessibility.highContrast));
    html.setAttribute("data-reduced-motion", String(workspace.accessibility.reducedMotion));
    html.style.setProperty("--font-scale", String((workspace.accessibility.largeTextScale || 100) / 100));
  }, [workspace]);

  const appendAudit = useCallback(
    async (userId: string, actor: AuditLogEntry["actor"], action: string, details: string) => {
      const ts = nowIso();
      const entry: AuditLogEntry = {
        id: createId("aud"),
        userId,
        actor,
        action,
        details,
        status: "success",
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("audit_logs", entry, false);
      setWorkspace((prev) =>
        prev ? { ...prev, auditLogs: [entry, ...prev.auditLogs].slice(0, 100) } : prev
      );
    },
    []
  );

  const startDemoMode = useCallback(async () => {
    const demo = createDemoWorkspaceData();
    await saveWorkspaceSnapshot(demo);
    setWorkspace(demo);
    setAvailableUsers(await listUsers());
    await refreshQueue(demo.user.id);
    setActiveTab("home");
    announce("Demo workspace loaded with assistant Nour in Tangier.");
  }, [announce, refreshQueue, setActiveTab]);

  const startFreshOnboarding = useCallback(
    async (initial?: { name?: string; email?: string }) => {
      const blank = createBlankWorkspaceData(initial);
      await saveWorkspaceSnapshot(blank);
      setWorkspace(blank);
      setAvailableUsers(await listUsers());
      await refreshQueue(blank.user.id);
      setActiveTab("home");
      announce("Personal workspace created. Starting accessible onboarding.");
    },
    [announce, refreshQueue, setActiveTab]
  );

  const switchUser = useCallback(
    async (userId: string) => {
      const loaded = await loadWorkspaceSnapshot(userId);
      if (loaded) {
        await setActiveUserId(userId);
        setWorkspace(loaded);
        await refreshQueue(userId);
        setActiveTab("home");
        announce(`Switched to ${loaded.user.name}`);
      }
    },
    [announce, refreshQueue, setActiveTab]
  );

  const signOutToWelcome = useCallback(async () => {
    await setActiveUserId(null);
    setWorkspace(null);
    setSubScreen(null);
    announce("Signed out to welcome screen.");
  }, [announce]);

  const updateUserProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!workspace) return;
      const updated: UserProfile = {
        ...workspace.user,
        ...patch,
        updatedAt: nowIso(),
      };
      const snapshot = { ...workspace, user: updated };
      await saveWorkspaceSnapshot(snapshot);
      setWorkspace(snapshot);
      setAvailableUsers(await listUsers());
    },
    [workspace]
  );

  const updatePreferences = useCallback(
    async (patch: Partial<UserPreferences>) => {
      if (!workspace) return;
      const updated: UserPreferences = {
        ...workspace.preferences,
        ...patch,
        updatedAt: nowIso(),
      };
      await putEntity("user_preferences", updated);
      setWorkspace((prev) => (prev ? { ...prev, preferences: updated } : prev));
      await refreshQueue(workspace.user.id);
    },
    [refreshQueue, workspace]
  );

  const updateAssistantProfile = useCallback(
    async (patch: Partial<AssistantProfile>) => {
      if (!workspace) return;
      const updated: AssistantProfile = {
        ...workspace.assistant,
        ...patch,
        updatedAt: nowIso(),
      };
      await putEntity("assistant_profiles", updated);
      setWorkspace((prev) => (prev ? { ...prev, assistant: updated } : prev));
      await refreshQueue(workspace.user.id);
    },
    [refreshQueue, workspace]
  );

  const updateAccessibility = useCallback(
    async (patch: Partial<AccessibilityPreferences>) => {
      if (!workspace) return;
      const updated: AccessibilityPreferences = {
        ...workspace.accessibility,
        ...patch,
        updatedAt: nowIso(),
      };
      await putEntity("accessibility_preferences", updated);
      setWorkspace((prev) => (prev ? { ...prev, accessibility: updated } : prev));
      await refreshQueue(workspace.user.id);
    },
    [refreshQueue, workspace]
  );

  const toggleModule = useCallback(
    async (moduleId: ModuleDomainId, enabled: boolean) => {
      if (!workspace) return;
      const ts = nowIso();
      const updatedModules = workspace.modules.map((m) =>
        m.moduleId === moduleId ? { ...m, enabled, updatedAt: ts } : m
      );
      const target = updatedModules.find((m) => m.moduleId === moduleId);
      if (target) await putEntity("user_modules", target);
      setWorkspace((prev) => (prev ? { ...prev, modules: updatedModules } : prev));
      await refreshQueue(workspace.user.id);
    },
    [refreshQueue, workspace]
  );

  const setAllModules = useCallback(
    async (mode: "all" | "none" | "recommended") => {
      if (!workspace) return;
      const ts = nowIso();
      const { MODULE_REGISTRY } = await import("@/lib/modules/registry");
      const recMap = new Map(MODULE_REGISTRY.map((r) => [r.id, r.recommended]));
      const updatedModules = workspace.modules.map((m) => {
        const enabled =
          mode === "all" ? true : mode === "none" ? false : Boolean(recMap.get(m.moduleId));
        return { ...m, enabled, updatedAt: ts };
      });
      for (const m of updatedModules) {
        await putEntity("user_modules", m, false);
      }
      setWorkspace((prev) => (prev ? { ...prev, modules: updatedModules } : prev));
      announce(`Modules updated: ${mode}.`);
    },
    [announce, workspace]
  );

  const updateModuleNotification = useCallback(
    async (
      moduleId: ModuleDomainId,
      notificationLevel: UserModuleConfig["notificationLevel"]
    ) => {
      if (!workspace) return;
      const ts = nowIso();
      const updatedModules = workspace.modules.map((m) =>
        m.moduleId === moduleId ? { ...m, notificationLevel, updatedAt: ts } : m
      );
      const target = updatedModules.find((m) => m.moduleId === moduleId);
      if (target) await putEntity("user_modules", target);
      setWorkspace((prev) => (prev ? { ...prev, modules: updatedModules } : prev));
    },
    [workspace]
  );

  const addFamilyMember = useCallback(
    async (member: Omit<FamilyMember, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const record: FamilyMember = {
        ...member,
        id: createId("fam"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("family_members", record);
      setWorkspace((prev) =>
        prev ? { ...prev, familyMembers: [...prev.familyMembers, record] } : prev
      );
      await refreshQueue(workspace.user.id);
      announce(`Added family member ${record.name}.`);
    },
    [announce, refreshQueue, workspace]
  );

  const removeFamilyMember = useCallback(
    async (id: string) => {
      if (!workspace) return;
      await softDeleteEntity("family_members", id, workspace.user.id);
      setWorkspace((prev) =>
        prev ? { ...prev, familyMembers: prev.familyMembers.filter((f) => f.id !== id) } : prev
      );
    },
    [workspace]
  );

  const addPet = useCallback(
    async (pet: Omit<PetProfile, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace || !pet.name.trim()) return;
      const ts = nowIso();
      const record: PetProfile = {
        ...pet,
        name: pet.name.trim(),
        id: createId("pet"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("pets", record);
      setWorkspace((prev) => (prev ? { ...prev, pets: [...prev.pets, record] } : prev));
      await refreshQueue(workspace.user.id);
      announce(`Added pet ${record.name}.`);
    },
    [announce, refreshQueue, workspace]
  );

  const removePet = useCallback(
    async (id: string) => {
      if (!workspace) return;
      await softDeleteEntity("pets", id, workspace.user.id);
      setWorkspace((prev) =>
        prev ? { ...prev, pets: prev.pets.filter((p) => p.id !== id) } : prev
      );
    },
    [workspace]
  );

  const addTask = useCallback(
    async (task: Omit<TaskItem, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return null;
      const ts = nowIso();
      const record: TaskItem = {
        ...task,
        id: createId("task"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("tasks", record);
      setWorkspace((prev) => (prev ? { ...prev, tasks: [record, ...prev.tasks] } : prev));
      await refreshQueue(workspace.user.id);
      announce(`Task created: ${record.title}`);
      return record;
    },
    [announce, refreshQueue, workspace]
  );

  const updateTaskStatus = useCallback(
    async (taskId: string, status: ActionStatus, dueDate?: string) => {
      if (!workspace) return;
      const existing = workspace.tasks.find((t) => t.id === taskId);
      if (!existing) return;
      const updated: TaskItem = {
        ...existing,
        status,
        dueDate: dueDate ?? existing.dueDate,
        updatedAt: nowIso(),
      };
      await putEntity("tasks", updated);
      setWorkspace((prev) =>
        prev ? { ...prev, tasks: prev.tasks.map((t) => (t.id === taskId ? updated : t)) } : prev
      );
      await refreshQueue(workspace.user.id);
      announce(`Task "${updated.title}" marked ${status.replace("_", " ")}.`);
    },
    [announce, refreshQueue, workspace]
  );

  const addReminder = useCallback(
    async (rem: Omit<ReminderItem, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const record: ReminderItem = {
        ...rem,
        id: createId("rem"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("reminders", record);
      setWorkspace((prev) =>
        prev ? { ...prev, reminders: [record, ...prev.reminders] } : prev
      );
      await refreshQueue(workspace.user.id);
      announce(`Reminder scheduled: ${record.title}`);
    },
    [announce, refreshQueue, workspace]
  );

  const updateReminderStatus = useCallback(
    async (remId: string, status: ActionStatus, snoozedUntil?: string) => {
      if (!workspace) return;
      const existing = workspace.reminders.find((r) => r.id === remId);
      if (!existing) return;
      const updated: ReminderItem = {
        ...existing,
        status,
        snoozedUntil: snoozedUntil ?? existing.snoozedUntil,
        updatedAt: nowIso(),
      };
      await putEntity("reminders", updated);
      setWorkspace((prev) =>
        prev
          ? { ...prev, reminders: prev.reminders.map((r) => (r.id === remId ? updated : r)) }
          : prev
      );
      await refreshQueue(workspace.user.id);
      announce(`Reminder "${updated.title}" updated to ${status}.`);
    },
    [announce, refreshQueue, workspace]
  );

  const addCalendarEvent = useCallback(
    async (evt: Omit<CalendarEvent, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const record: CalendarEvent = {
        ...evt,
        id: createId("evt"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("calendar_events", record);
      setWorkspace((prev) =>
        prev ? { ...prev, calendarEvents: [...prev.calendarEvents, record] } : prev
      );
      await refreshQueue(workspace.user.id);
      announce(`Event scheduled: ${record.title}`);
    },
    [announce, refreshQueue, workspace]
  );

  const removeCalendarEvent = useCallback(
    async (id: string) => {
      if (!workspace) return;
      await softDeleteEntity("calendar_events", id, workspace.user.id);
      setWorkspace((prev) =>
        prev
          ? { ...prev, calendarEvents: prev.calendarEvents.filter((e) => e.id !== id) }
          : prev
      );
    },
    [workspace]
  );

  const addTransaction = useCallback(
    async (tx: Omit<FinanceTransaction, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const record: FinanceTransaction = {
        ...tx,
        id: createId("tx"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("transactions", record);

      // Update account balances safely
      const updatedAccounts = workspace.accounts.map((acc) => {
        if (record.type === "income" && acc.id === record.accountId) {
          return { ...acc, balance: acc.balance + record.amount, updatedAt: ts };
        }
        if (record.type === "expense" && acc.id === record.accountId) {
          return { ...acc, balance: acc.balance - record.amount, updatedAt: ts };
        }
        if (record.type === "transfer") {
          if (acc.id === record.accountId) {
            return { ...acc, balance: acc.balance - record.amount, updatedAt: ts };
          }
          if (record.toAccountId && acc.id === record.toAccountId) {
            return { ...acc, balance: acc.balance + record.amount, updatedAt: ts };
          }
        }
        return acc;
      });
      for (const acc of updatedAccounts) {
        await putEntity("accounts", acc, false);
      }

      setWorkspace((prev) =>
        prev
          ? {
              ...prev,
              transactions: [record, ...prev.transactions],
              accounts: updatedAccounts,
            }
          : prev
      );
      await refreshQueue(workspace.user.id);
      announce(`Recorded ${record.type}: ${record.amount} ${record.currency}.`);
    },
    [announce, refreshQueue, workspace]
  );

  const upsertBudget = useCallback(
    async (budget: Omit<FinanceBudget, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const existing = workspace.budgets.find(
        (b) => b.monthKey === budget.monthKey && b.category === budget.category
      );
      const record: FinanceBudget = existing
        ? { ...existing, monthlyLimit: budget.monthlyLimit, updatedAt: ts }
        : {
            ...budget,
            id: createId("bud"),
            userId: workspace.user.id,
            createdAt: ts,
            updatedAt: ts,
          };
      await putEntity("budgets", record);
      setWorkspace((prev) => {
        if (!prev) return prev;
        const exists = prev.budgets.some((b) => b.id === record.id);
        return {
          ...prev,
          budgets: exists
            ? prev.budgets.map((b) => (b.id === record.id ? record : b))
            : [...prev.budgets, record],
        };
      });
    },
    [workspace]
  );

  const addMedication = useCallback(
    async (med: Omit<MedicationRecord, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const record: MedicationRecord = {
        ...med,
        id: createId("med"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("medications", record);
      setWorkspace((prev) =>
        prev ? { ...prev, medications: [...prev.medications, record] } : prev
      );
    },
    [workspace]
  );

  const confirmMedicationDose = useCallback(
    async (medId: string) => {
      if (!workspace) return;
      const med = workspace.medications.find((m) => m.id === medId);
      if (!med) return;
      const updated: MedicationRecord = {
        ...med,
        stockUnits: Math.max(0, med.stockUnits - 1),
        lastConfirmedAt: nowIso(),
        updatedAt: nowIso(),
      };
      await putEntity("medications", updated);
      setWorkspace((prev) =>
        prev
          ? {
              ...prev,
              medications: prev.medications.map((m) => (m.id === medId ? updated : m)),
            }
          : prev
      );
      announce(`Confirmed medication dose for ${med.name}.`);
    },
    [announce, workspace]
  );

  const addVehicle = useCallback(
    async (veh: Omit<VehicleRecord, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const record: VehicleRecord = {
        ...veh,
        id: createId("veh"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("vehicles", record);
      setWorkspace((prev) => (prev ? { ...prev, vehicles: [...prev.vehicles, record] } : prev));
    },
    [workspace]
  );

  const addTrip = useCallback(
    async (trip: Omit<TripRecord, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const record: TripRecord = {
        ...trip,
        id: createId("trip"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("trips", record);
      setWorkspace((prev) => (prev ? { ...prev, trips: [...prev.trips, record] } : prev));
    },
    [workspace]
  );

  const toggleTripChecklistItem = useCallback(
    async (tripId: string, itemId: string) => {
      if (!workspace) return;
      const trip = workspace.trips.find((t) => t.id === tripId);
      if (!trip) return;
      const updated: TripRecord = {
        ...trip,
        checklist: trip.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)),
        updatedAt: nowIso(),
      };
      await putEntity("trips", updated);
      setWorkspace((prev) =>
        prev
          ? { ...prev, trips: prev.trips.map((t) => (t.id === tripId ? updated : t)) }
          : prev
      );
    },
    [workspace]
  );

  const addDocument = useCallback(
    async (doc: Omit<DocumentRecord, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const record: DocumentRecord = {
        ...doc,
        id: createId("doc"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("documents", record);
      setWorkspace((prev) =>
        prev ? { ...prev, documents: [record, ...prev.documents] } : prev
      );
    },
    [workspace]
  );

  const addReadingRecord = useCallback(
    async (rec: Omit<ReadingRecord, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const record: ReadingRecord = {
        ...rec,
        id: createId("read"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("reading_records", record);
      setWorkspace((prev) =>
        prev ? { ...prev, readingRecords: [record, ...prev.readingRecords] } : prev
      );
    },
    [workspace]
  );

  const updateReadingProgress = useCallback(
    async (id: string, currentPage: number) => {
      if (!workspace) return;
      const rec = workspace.readingRecords.find((r) => r.id === id);
      if (!rec) return;
      const updated: ReadingRecord = {
        ...rec,
        currentPage: Math.min(rec.totalPages, Math.max(0, currentPage)),
        updatedAt: nowIso(),
      };
      await putEntity("reading_records", updated);
      setWorkspace((prev) =>
        prev
          ? {
              ...prev,
              readingRecords: prev.readingRecords.map((r) => (r.id === id ? updated : r)),
            }
          : prev
      );
    },
    [workspace]
  );

  const addWorkout = useCallback(
    async (w: Omit<WorkoutRecord, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const record: WorkoutRecord = {
        ...w,
        id: createId("work"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("workouts", record);
      setWorkspace((prev) => (prev ? { ...prev, workouts: [record, ...prev.workouts] } : prev));
    },
    [workspace]
  );

  const logHydration = useCallback(
    async (id: string, deltaLiters: number) => {
      if (!workspace) return;
      const w = workspace.workouts.find((item) => item.id === id);
      if (!w) return;
      const updated: WorkoutRecord = {
        ...w,
        hydrationLitersToday: Math.max(0, Number((w.hydrationLitersToday + deltaLiters).toFixed(2))),
        updatedAt: nowIso(),
      };
      await putEntity("workouts", updated);
      setWorkspace((prev) =>
        prev
          ? { ...prev, workouts: prev.workouts.map((item) => (item.id === id ? updated : item)) }
          : prev
      );
    },
    [workspace]
  );

  const executeToolRecord = useCallback(
    async (toolName: string, args: Record<string, unknown>) => {
      if (!workspace) return "No active workspace.";
      if (toolName === "create_task") {
        await addTask({
          title: String(args.title || "Untitled Task"),
          category: String(args.category || "General"),
          moduleId: "personal_org",
          status: "pending",
          priority: (args.priority as TaskItem["priority"]) || "normal",
          dueDate: args.dueDate ? String(args.dueDate) : todayDateKey(),
          dueTime: args.dueTime ? String(args.dueTime) : undefined,
          relatedPersonOrPet: args.relatedPersonOrPet ? String(args.relatedPersonOrPet) : undefined,
          source: "AI Assistant",
        });
        return `Created task: ${args.title}`;
      }
      if (toolName === "create_reminder" || toolName === "create_pet_reminder") {
        const title =
          toolName === "create_pet_reminder"
            ? `${args.petName}: ${args.title}`
            : String(args.title || "Reminder");
        await addReminder({
          title,
          moduleId: toolName === "create_pet_reminder" ? "pet_care" : "personal_org",
          dueDate: String(args.dueDate || todayDateKey()),
          dueTime: String(args.dueTime || "09:00"),
          recurrence: (args.recurrence as ReminderItem["recurrence"]) || "once",
          priority: "normal",
          status: "pending",
          relatedPersonOrPet: args.petName ? String(args.petName) : undefined,
          source: "AI Assistant",
        });
        return `Scheduled reminder: ${title}`;
      }
      if (toolName === "record_expense" || toolName === "record_income") {
        const accountId = workspace.accounts[0]?.id ?? "acc_default";
        await addTransaction({
          type: toolName === "record_expense" ? "expense" : "income",
          amount: Number(args.amount || 0),
          currency: String(args.currency || workspace.user.currency),
          category: String(args.category || "General"),
          description: String(args.description || "Assistant entry"),
          accountId,
          date: String(args.date || todayDateKey()),
        });
        return `Recorded ${toolName === "record_expense" ? "expense" : "income"} of ${args.amount} ${args.currency}`;
      }
      if (toolName === "create_family_event") {
        const date = String(args.date || todayDateKey());
        await addCalendarEvent({
          title: String(args.title || "Family Event"),
          startAt: `${date}T10:00:00`,
          endAt: `${date}T11:00:00`,
          category: "Family",
          moduleId: "family_social",
          relatedPersonOrPet: String(args.personName || "Family"),
        });
        return `Added family event on ${date}`;
      }
      if (toolName === "create_follow_up") {
        await addTask({
          title: String(args.title || "Follow up"),
          category: "Follow-up",
          moduleId: "mobility_garage",
          status: "pending",
          priority: "important",
          dueDate: String(args.dueDate || todayDateKey()),
          relatedPersonOrPet: String(args.relatedEntity || ""),
          source: "AI Assistant Follow-up",
        });
        return `Created follow-up task for ${args.dueDate}`;
      }
      return `Verified tool plan (${toolName}) — no automatic external write required.`;
    },
    [addCalendarEvent, addReminder, addTask, addTransaction, workspace]
  );

  const sendAssistantPrompt = useCallback(
    async (input: string) => {
      if (!workspace) return;
      const ts = nowIso();
      const userMsg: AssistantMessage = {
        id: createId("amsg"),
        userId: workspace.user.id,
        role: "user",
        content: input,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("assistant_messages", userMsg, false);

      const monthKey = todayDateKey().slice(0, 7);
      const finance = calculateMonthlyFinanceSummary(
        workspace.transactions,
        workspace.budgets,
        workspace.accounts,
        monthKey,
        workspace.user.currency
      );
      const pendingTasksCount = workspace.tasks.filter(
        (t) => t.status === "pending" || t.status === "in_progress"
      ).length;

      const result = runAgentPipeline(input, {
        userId: workspace.user.id,
        assistantName: workspace.assistant.name,
        language: workspace.preferences.language,
        city: workspace.user.city,
        currency: workspace.user.currency,
        autonomyLevel: workspace.preferences.autonomyLevel,
        automationPaused: workspace.preferences.automationPaused,
        pendingTasksCount,
        remainingBudget: finance.remainingBudget,
        todayEventsCount: workspace.calendarEvents.filter((e) =>
          e.startAt.startsWith(todayDateKey())
        ).length,
      });

      const newApprovals: ApprovalRequest[] = [];
      const toolCallsSummary: NonNullable<AssistantMessage["toolCalls"]> = [];

      for (const action of result.plannedActions) {
        const callId = createId("tcall");
        if (action.executionMode === "auto_execute") {
          const outcome = await executeToolRecord(action.tool, action.args);
          toolCallsSummary.push({
            id: callId,
            tool: action.tool,
            args: action.args,
            requiresConfirmation: false,
            status: "executed",
            resultSummary: outcome,
          });
        } else if (action.executionMode === "await_approval") {
          const approval: ApprovalRequest = {
            id: createId("appr"),
            userId: workspace.user.id,
            title: `${action.tool.replaceAll("_", " ")}`,
            reason: `Autonomy mode (${workspace.preferences.autonomyLevel}) or sensitivity requires explicit confirmation.`,
            toolName: action.tool,
            args: action.args,
            riskCategory: action.riskCategory as ApprovalRequest["riskCategory"],
            status: "pending",
            createdAt: nowIso(),
            updatedAt: nowIso(),
          };
          await putEntity("approval_requests", approval, false);
          newApprovals.push(approval);
          toolCallsSummary.push({
            id: callId,
            tool: action.tool,
            args: action.args,
            requiresConfirmation: true,
            status: "pending_approval",
          });
        } else {
          toolCallsSummary.push({
            id: callId,
            tool: action.tool,
            args: action.args,
            requiresConfirmation: true,
            status: "suggested_only",
          });
        }
      }

      const assistantMsg: AssistantMessage = {
        id: createId("amsg"),
        userId: workspace.user.id,
        role: "assistant",
        content: result.reply,
        languageDetected: result.languageDetected,
        intent: result.intent,
        planSteps: result.planSteps,
        toolCalls: toolCallsSummary,
        trust: result.trust,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      await putEntity("assistant_messages", assistantMsg, false);

      const updatedUsage: UsageRecord = {
        ...workspace.usage,
        deterministicRequests: workspace.usage.deterministicRequests + 1,
        updatedAt: nowIso(),
      };
      await putEntity("usage_records", updatedUsage, false);

      await appendAudit(
        workspace.user.id,
        "assistant",
        result.blocked ? "AGENT_BLOCKED_INPUT" : "AGENT_PROCESSED_REQUEST",
        result.auditSummary
      );

      setWorkspace((prev) =>
        prev
          ? {
              ...prev,
              assistantMessages: [...prev.assistantMessages, userMsg, assistantMsg],
              approvals: [...newApprovals, ...prev.approvals],
              usage: updatedUsage,
            }
          : prev
      );
      announce(result.reply);
    },
    [announce, appendAudit, executeToolRecord, workspace]
  );

  const resolveApproval = useCallback(
    async (approvalId: string, approved: boolean) => {
      if (!workspace) return;
      const approval = workspace.approvals.find((a) => a.id === approvalId);
      if (!approval || approval.status !== "pending") return;

      const updated: ApprovalRequest = {
        ...approval,
        status: approved ? "approved" : "rejected",
        updatedAt: nowIso(),
      };
      await putEntity("approval_requests", updated, false);

      if (approved) {
        await executeToolRecord(approval.toolName, approval.args);
      }

      await appendAudit(
        workspace.user.id,
        "user",
        approved ? "APPROVAL_GRANTED" : "APPROVAL_REJECTED",
        `${approval.toolName} (${approvalId})`
      );

      setWorkspace((prev) =>
        prev
          ? {
              ...prev,
              approvals: prev.approvals.map((a) => (a.id === approvalId ? updated : a)),
            }
          : prev
      );
      announce(approved ? `Approved ${approval.title}` : `Rejected ${approval.title}`);
    },
    [announce, appendAudit, executeToolRecord, workspace]
  );

  const addMemory = useCallback(
    async (memory: Omit<AssistantMemory, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!workspace) return;
      const ts = nowIso();
      const record: AssistantMemory = {
        ...memory,
        id: createId("mem"),
        userId: workspace.user.id,
        createdAt: ts,
        updatedAt: ts,
      };
      await putEntity("assistant_memories", record);
      setWorkspace((prev) =>
        prev ? { ...prev, memories: [record, ...prev.memories] } : prev
      );
    },
    [workspace]
  );

  const deleteMemory = useCallback(
    async (id: string) => {
      if (!workspace) return;
      await softDeleteEntity("assistant_memories", id, workspace.user.id);
      setWorkspace((prev) =>
        prev ? { ...prev, memories: prev.memories.filter((m) => m.id !== id) } : prev
      );
    },
    [workspace]
  );

  const triggerSyncNow = useCallback(async () => {
    if (!workspace || !isOnline) return 0;
    const { syncedCount } = await flushSyncQueue(workspace.user.id);
    await refreshQueue(workspace.user.id);
    announce(`Synchronized ${syncedCount} queued operation(s).`);
    return syncedCount;
  }, [announce, isOnline, refreshQueue, workspace]);

  const exportAllData = useCallback(async () => {
    if (!workspace) return null;
    return exportUserDataJson(workspace.user.id);
  }, [workspace]);

  const deleteCurrentAccount = useCallback(async () => {
    if (!workspace) return;
    const uid = workspace.user.id;
    await deleteUserAccountCompletely(uid);
    setAvailableUsers(await listUsers());
    setWorkspace(null);
    setSubScreen(null);
    announce("Account and all associated local records permanently deleted.");
  }, [announce, workspace]);

  const enabledModuleSet = useMemo(() => {
    const set = new Set<ModuleDomainId>();
    if (!workspace) return set;
    for (const m of workspace.modules) {
      if (m.enabled) set.add(m.moduleId);
    }
    return set;
  }, [workspace]);

  const contextRecommendations = useMemo(() => {
    if (!workspace) return [];
    return evaluateSmartContext({
      enabledModules: enabledModuleSet,
      trips: workspace.trips,
      familyMembers: workspace.familyMembers,
      vehicles: workspace.vehicles,
      medications: workspace.medications,
      calendarEvents: workspace.calendarEvents,
      weatherCondition: "clear",
    });
  }, [enabledModuleSet, workspace]);

  const value: WasselContextValue = {
    ready,
    showSplash,
    dismissSplash: () => setShowSplash(false),
    workspace,
    availableUsers,
    isOnline,
    syncQueue,
    activeTab,
    setActiveTab,
    subScreen,
    setSubScreen,
    liveAnnouncement,
    announce,
    voiceTriggerNonce,
    triggerVoiceCapture,
    enabledModuleSet,
    contextRecommendations,
    startDemoMode,
    startFreshOnboarding,
    switchUser,
    signOutToWelcome,
    updateUserProfile,
    updatePreferences,
    updateAssistantProfile,
    updateAccessibility,
    toggleModule,
    setAllModules,
    updateModuleNotification,
    addFamilyMember,
    removeFamilyMember,
    addPet,
    removePet,
    addTask,
    updateTaskStatus,
    addReminder,
    updateReminderStatus,
    addCalendarEvent,
    removeCalendarEvent,
    addTransaction,
    upsertBudget,
    addMedication,
    confirmMedicationDose,
    addVehicle,
    addTrip,
    toggleTripChecklistItem,
    addDocument,
    addReadingRecord,
    updateReadingProgress,
    addWorkout,
    logHydration,
    sendAssistantPrompt,
    resolveApproval,
    addMemory,
    deleteMemory,
    triggerSyncNow,
    exportAllData,
    deleteCurrentAccount,
  };

  return (
    <WasselContext.Provider value={value}>
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
    </WasselContext.Provider>
  );
}

export function useWassel() {
  const ctx = useContext(WasselContext);
  if (!ctx) throw new Error("useWassel must be used within WasselProvider");
  return ctx;
}
