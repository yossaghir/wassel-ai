import { describe, expect, it } from "vitest";
import { createBlankWorkspaceData, createDemoWorkspaceData } from "@/lib/db/demo-seed";
import {
  deleteUserAccountCompletely,
  exportUserDataJson,
  flushSyncQueue,
  getSyncQueue,
  loadWorkspaceSnapshot,
  putEntity,
  saveWorkspaceSnapshot,
} from "@/lib/db/indexed-db";

describe("IndexedDB Persistence, Isolation & Sync Queue", () => {
  it("persists demo account separately from blank personal accounts", async () => {
    const demo = createDemoWorkspaceData();
    await saveWorkspaceSnapshot(demo);

    const personal = createBlankWorkspaceData({
      name: "Alice",
      email: "alice@example.com",
    });
    await saveWorkspaceSnapshot(personal);

    const loadedDemo = await loadWorkspaceSnapshot(demo.user.id);
    const loadedPersonal = await loadWorkspaceSnapshot(personal.user.id);

    expect(loadedDemo?.assistant.name).toBe("Nour");
    expect(loadedDemo?.user.city).toBe("Tangier");
    expect(loadedDemo?.user.currency).toBe("MAD");
    expect(loadedDemo?.familyMembers.map((f) => f.name).sort()).toEqual(["Lina", "Sara"]);
    expect(loadedDemo?.pets[0]?.name).toBe("Simba");

    // Personal account must NEVER be populated with fictional demo personal records
    expect(loadedPersonal?.user.isDemo).toBe(false);
    expect(loadedPersonal?.familyMembers).toHaveLength(0);
    expect(loadedPersonal?.pets).toHaveLength(0);
    expect(loadedPersonal?.tasks).toHaveLength(0);
  });

  it("queues offline mutations and flushes sync queue with idempotency keys", async () => {
    const user = createBlankWorkspaceData({ name: "SyncUser" });
    await saveWorkspaceSnapshot(user);

    await putEntity("tasks", {
      id: "task_sync_1",
      userId: user.user.id,
      title: "Offline task",
      category: "Work",
      moduleId: "personal_org",
      status: "pending",
      priority: "normal",
      source: "Test",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const queueBefore = await getSyncQueue(user.user.id);
    expect(queueBefore.length).toBe(1);
    expect(queueBefore[0].status).toBe("queued");
    expect(queueBefore[0].idempotencyKey).toContain("tasks:task_sync_1:upsert");

    const res = await flushSyncQueue(user.user.id);
    expect(res.syncedCount).toBe(1);

    const queueAfter = await getSyncQueue(user.user.id);
    expect(queueAfter[0].status).toBe("synced");
  });

  it("exports user data as JSON and supports permanent account deletion", async () => {
    const user = createBlankWorkspaceData({ name: "DeleteMe" });
    await saveWorkspaceSnapshot(user);

    const exported = await exportUserDataJson(user.user.id);
    const parsed = JSON.parse(exported);
    expect(parsed.userId).toBe(user.user.id);
    expect(parsed.snapshot.user.name).toBe("DeleteMe");

    await deleteUserAccountCompletely(user.user.id);
    const afterDelete = await loadWorkspaceSnapshot(user.user.id);
    expect(afterDelete).toBeNull();
  });
});
