import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type {
  AccessibilityPreferences,
  ApprovalRequest,
  AssistantMemory,
  AssistantMessage,
  AssistantProfile,
  AuditLogEntry,
  CalendarEvent,
  DocumentRecord,
  FamilyMember,
  FinanceAccount,
  FinanceBudget,
  FinanceTransaction,
  MedicationRecord,
  MessageItem,
  PetProfile,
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
import { createId, nowIso } from "./id";
import type { WorkspaceSnapshot } from "./demo-seed";

export const DB_NAME = "wassel-ai-db";
export const DB_VERSION = 1;

export type StoreName =
  | "users"
  | "user_preferences"
  | "assistant_profiles"
  | "accessibility_preferences"
  | "user_modules"
  | "family_members"
  | "pets"
  | "tasks"
  | "reminders"
  | "calendar_events"
  | "accounts"
  | "transactions"
  | "budgets"
  | "medications"
  | "vehicles"
  | "trips"
  | "documents"
  | "reading_records"
  | "workouts"
  | "messages"
  | "assistant_messages"
  | "assistant_memories"
  | "approval_requests"
  | "audit_logs"
  | "usage_records"
  | "sync_queue"
  | "meta";

interface MetaRecord {
  id: string;
  value: string;
}

interface WasselSchema extends DBSchema {
  users: { key: string; value: UserProfile };
  user_preferences: { key: string; value: UserPreferences; indexes: { by_user: string } };
  assistant_profiles: { key: string; value: AssistantProfile; indexes: { by_user: string } };
  accessibility_preferences: { key: string; value: AccessibilityPreferences; indexes: { by_user: string } };
  user_modules: { key: string; value: UserModuleConfig; indexes: { by_user: string } };
  family_members: { key: string; value: FamilyMember; indexes: { by_user: string } };
  pets: { key: string; value: PetProfile; indexes: { by_user: string } };
  tasks: { key: string; value: TaskItem; indexes: { by_user: string } };
  reminders: { key: string; value: ReminderItem; indexes: { by_user: string } };
  calendar_events: { key: string; value: CalendarEvent; indexes: { by_user: string } };
  accounts: { key: string; value: FinanceAccount; indexes: { by_user: string } };
  transactions: { key: string; value: FinanceTransaction; indexes: { by_user: string } };
  budgets: { key: string; value: FinanceBudget; indexes: { by_user: string } };
  medications: { key: string; value: MedicationRecord; indexes: { by_user: string } };
  vehicles: { key: string; value: VehicleRecord; indexes: { by_user: string } };
  trips: { key: string; value: TripRecord; indexes: { by_user: string } };
  documents: { key: string; value: DocumentRecord; indexes: { by_user: string } };
  reading_records: { key: string; value: ReadingRecord; indexes: { by_user: string } };
  workouts: { key: string; value: WorkoutRecord; indexes: { by_user: string } };
  messages: { key: string; value: MessageItem; indexes: { by_user: string } };
  assistant_messages: { key: string; value: AssistantMessage; indexes: { by_user: string } };
  assistant_memories: { key: string; value: AssistantMemory; indexes: { by_user: string } };
  approval_requests: { key: string; value: ApprovalRequest; indexes: { by_user: string } };
  audit_logs: { key: string; value: AuditLogEntry; indexes: { by_user: string } };
  usage_records: { key: string; value: UsageRecord; indexes: { by_user: string } };
  sync_queue: { key: string; value: SyncQueueItem; indexes: { by_user: string } };
  meta: { key: string; value: MetaRecord };
}

const USER_INDEXED_STORES = [
  "user_preferences",
  "assistant_profiles",
  "accessibility_preferences",
  "user_modules",
  "family_members",
  "pets",
  "tasks",
  "reminders",
  "calendar_events",
  "accounts",
  "transactions",
  "budgets",
  "medications",
  "vehicles",
  "trips",
  "documents",
  "reading_records",
  "workouts",
  "messages",
  "assistant_messages",
  "assistant_memories",
  "approval_requests",
  "audit_logs",
  "usage_records",
  "sync_queue",
] as const;

let dbPromise: Promise<IDBPDatabase<WasselSchema>> | null = null;

export function getDb(): Promise<IDBPDatabase<WasselSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<WasselSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("users")) {
          db.createObjectStore("users", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("meta")) {
          db.createObjectStore("meta", { keyPath: "id" });
        }
        for (const storeName of USER_INDEXED_STORES) {
          if (!db.objectStoreNames.contains(storeName)) {
            const store = db.createObjectStore(storeName, { keyPath: "id" });
            store.createIndex("by_user", "userId", { unique: false });
          }
        }
      },
    });
  }
  return dbPromise;
}

export async function getActiveUserId(): Promise<string | null> {
  const db = await getDb();
  const rec = await db.get("meta", "active_user_id");
  return rec?.value ?? null;
}

export async function setActiveUserId(userId: string | null): Promise<void> {
  const db = await getDb();
  if (!userId) {
    await db.delete("meta", "active_user_id");
    return;
  }
  await db.put("meta", { id: "active_user_id", value: userId });
}

export async function listUsers(): Promise<UserProfile[]> {
  const db = await getDb();
  const all = await db.getAll("users");
  return all.filter((u) => !u.deletedAt);
}

export async function enqueueSync(
  userId: string,
  entityType: string,
  entityId: string,
  operation: "upsert" | "delete",
  payload: Record<string, unknown>
): Promise<SyncQueueItem> {
  const db = await getDb();
  const ts = nowIso();
  const item: SyncQueueItem = {
    id: createId("sync"),
    userId,
    idempotencyKey: `${entityType}:${entityId}:${operation}:${Date.now()}`,
    entityType,
    entityId,
    operation,
    payload,
    status: "queued",
    retryCount: 0,
    createdAt: ts,
    updatedAt: ts,
  };
  await db.put("sync_queue", item);
  return item;
}

export async function putEntity<K extends (typeof USER_INDEXED_STORES)[number]>(
  store: K,
  value: WasselSchema[K]["value"],
  queueSync = true
): Promise<void> {
  const db = await getDb();
  await db.put(store, value);
  if (queueSync && store !== "sync_queue") {
    await enqueueSync(
      value.userId,
      store,
      value.id,
      "upsert",
      value as unknown as Record<string, unknown>
    );
  }
}

export async function getUserEntities<K extends (typeof USER_INDEXED_STORES)[number]>(
  store: K,
  userId: string
): Promise<WasselSchema[K]["value"][]> {
  const db = await getDb();
  const items = await db.getAllFromIndex(store, "by_user", IDBKeyRange.only(userId));
  return items.filter((item) => !("deletedAt" in item && item.deletedAt));
}

export async function softDeleteEntity<K extends (typeof USER_INDEXED_STORES)[number]>(
  store: K,
  id: string,
  userId: string
): Promise<void> {
  const db = await getDb();
  const existing = await db.get(store, id);
  if (!existing || existing.userId !== userId) return;
  const updated = {
    ...existing,
    deletedAt: nowIso(),
    updatedAt: nowIso(),
  };
  await db.put(store, updated as WasselSchema[K]["value"]);
  await enqueueSync(userId, store, id, "delete", { id });
}

export async function saveWorkspaceSnapshot(snapshot: WorkspaceSnapshot): Promise<void> {
  const db = await getDb();
  await db.put("users", snapshot.user);
  await db.put("user_preferences", snapshot.preferences);
  await db.put("assistant_profiles", snapshot.assistant);
  await db.put("accessibility_preferences", snapshot.accessibility);
  await db.put("usage_records", snapshot.usage);

  for (const mod of snapshot.modules) await db.put("user_modules", mod);
  for (const fam of snapshot.familyMembers) await db.put("family_members", fam);
  for (const pet of snapshot.pets) await db.put("pets", pet);
  for (const task of snapshot.tasks) await db.put("tasks", task);
  for (const rem of snapshot.reminders) await db.put("reminders", rem);
  for (const evt of snapshot.calendarEvents) await db.put("calendar_events", evt);
  for (const acc of snapshot.accounts) await db.put("accounts", acc);
  for (const tx of snapshot.transactions) await db.put("transactions", tx);
  for (const bud of snapshot.budgets) await db.put("budgets", bud);
  for (const med of snapshot.medications) await db.put("medications", med);
  for (const veh of snapshot.vehicles) await db.put("vehicles", veh);
  for (const trip of snapshot.trips) await db.put("trips", trip);
  for (const doc of snapshot.documents) await db.put("documents", doc);
  for (const read of snapshot.readingRecords) await db.put("reading_records", read);
  for (const w of snapshot.workouts) await db.put("workouts", w);
  for (const msg of snapshot.messages) await db.put("messages", msg);
  for (const amsg of snapshot.assistantMessages) await db.put("assistant_messages", amsg);
  for (const mem of snapshot.memories) await db.put("assistant_memories", mem);
  for (const app of snapshot.approvals) await db.put("approval_requests", app);
  for (const aud of snapshot.auditLogs) await db.put("audit_logs", aud);

  await setActiveUserId(snapshot.user.id);
}

export async function loadWorkspaceSnapshot(userId: string): Promise<WorkspaceSnapshot | null> {
  const db = await getDb();
  const user = await db.get("users", userId);
  if (!user || user.deletedAt) return null;

  const [
    prefsList,
    asstList,
    a11yList,
    modules,
    familyMembers,
    pets,
    tasks,
    reminders,
    calendarEvents,
    accounts,
    transactions,
    budgets,
    medications,
    vehicles,
    trips,
    documents,
    readingRecords,
    workouts,
    messages,
    assistantMessages,
    memories,
    approvals,
    auditLogs,
    usageList,
  ] = await Promise.all([
    getUserEntities("user_preferences", userId),
    getUserEntities("assistant_profiles", userId),
    getUserEntities("accessibility_preferences", userId),
    getUserEntities("user_modules", userId),
    getUserEntities("family_members", userId),
    getUserEntities("pets", userId),
    getUserEntities("tasks", userId),
    getUserEntities("reminders", userId),
    getUserEntities("calendar_events", userId),
    getUserEntities("accounts", userId),
    getUserEntities("transactions", userId),
    getUserEntities("budgets", userId),
    getUserEntities("medications", userId),
    getUserEntities("vehicles", userId),
    getUserEntities("trips", userId),
    getUserEntities("documents", userId),
    getUserEntities("reading_records", userId),
    getUserEntities("workouts", userId),
    getUserEntities("messages", userId),
    getUserEntities("assistant_messages", userId),
    getUserEntities("assistant_memories", userId),
    getUserEntities("approval_requests", userId),
    getUserEntities("audit_logs", userId),
    getUserEntities("usage_records", userId),
  ]);

  if (!prefsList[0] || !asstList[0] || !a11yList[0]) return null;

  const usage: UsageRecord = usageList[0] ?? {
    id: `usage_${userId}`,
    userId,
    monthKey: nowIso().slice(0, 7),
    aiRequests: 0,
    deterministicRequests: 0,
    tokensUsed: 0,
    estimatedCostUsd: 0,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  return {
    user,
    preferences: prefsList[0],
    assistant: asstList[0],
    accessibility: a11yList[0],
    modules,
    familyMembers,
    pets,
    tasks,
    reminders,
    calendarEvents,
    accounts,
    transactions,
    budgets,
    medications,
    vehicles,
    trips,
    documents,
    readingRecords,
    workouts,
    messages,
    assistantMessages,
    memories,
    approvals,
    auditLogs,
    usage,
  };
}

export async function getSyncQueue(userId: string): Promise<SyncQueueItem[]> {
  return getUserEntities("sync_queue", userId);
}

export async function flushSyncQueue(userId: string): Promise<{ syncedCount: number }> {
  const db = await getDb();
  const queue = await getUserEntities("sync_queue", userId);
  let syncedCount = 0;
  for (const item of queue) {
    if (item.status === "queued" || item.status === "failed") {
      await db.put("sync_queue", {
        ...item,
        status: "synced",
        updatedAt: nowIso(),
      });
      syncedCount += 1;
    }
  }
  return { syncedCount };
}

export async function exportUserDataJson(userId: string): Promise<string> {
  const snapshot = await loadWorkspaceSnapshot(userId);
  const syncQueue = await getSyncQueue(userId);
  return JSON.stringify(
    {
      exportedAt: nowIso(),
      app: "WASSEL AI",
      version: "0.1.0",
      userId,
      snapshot,
      syncQueue,
    },
    null,
    2
  );
}

export async function deleteUserAccountCompletely(userId: string): Promise<void> {
  const db = await getDb();
  await db.delete("users", userId);
  for (const storeName of USER_INDEXED_STORES) {
    const items = await db.getAllFromIndex(storeName, "by_user", IDBKeyRange.only(userId));
    for (const item of items) {
      await db.delete(storeName, item.id);
    }
  }
  const active = await getActiveUserId();
  if (active === userId) {
    await setActiveUserId(null);
  }
}
