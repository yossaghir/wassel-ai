"use client";

import React, { useState } from "react";
import { Plus, RotateCcw, Clock, XCircle } from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import { todayDateKey } from "@/lib/db/id";
import type { ActionStatus, NotificationPriority } from "@/types/wassel";
import {
  EmeraldCard,
  EmeraldSelectableRow,
  PrimaryButton,
} from "@/components/ui/EmeraldPrimitives";

export function ActionCenterScreen() {
  const {
    workspace,
    addTask,
    updateTaskStatus,
    addReminder,
    updateReminderStatus,
  } = useWassel();

  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Personal");
  const [newDate, setNewDate] = useState(todayDateKey());
  const [newTime, setNewTime] = useState("09:00");
  const [newPriority, setNewPriority] = useState<NotificationPriority>("normal");
  const [isReminder, setIsReminder] = useState(false);

  if (!workspace) return null;
  const { tasks, reminders } = workspace;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    if (isReminder) {
      await addReminder({
        title: newTitle.trim(),
        moduleId: "personal_org",
        dueDate: newDate,
        dueTime: newTime,
        recurrence: "once",
        priority: newPriority,
        status: "pending",
        source: "Smart Action Center",
      });
    } else {
      await addTask({
        title: newTitle.trim(),
        category: newCategory,
        moduleId: "personal_org",
        status: "pending",
        priority: newPriority,
        dueDate: newDate,
        dueTime: newTime,
        source: "Smart Action Center",
      });
    }
    setNewTitle("");
  };

  const postponeByOneDay = (dateStr?: string) => {
    const base = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date();
    base.setDate(base.getDate() + 1);
    return todayDateKey(base);
  };

  const filterCheck = (status: ActionStatus) => {
    if (filter === "pending") return status === "pending" || status === "in_progress" || status === "postponed";
    if (filter === "completed") return status === "completed";
    return true;
  };

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <h1 className="text-xl font-bold">Smart Action Center</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          All tasks & reminders across enabled modules. Reading an alert never marks an action done;
          completed items remain cleanly readable without strikethrough.
        </p>

        <div className="flex gap-2">
          {(["all", "pending", "completed"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${
                filter === f
                  ? "border-[#48E5B4] bg-[#103C32] text-[#48E5B4]"
                  : "border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </header>

      {/* Add Task / Reminder Form */}
      <EmeraldCard>
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Quick Action Capture</h2>
            <button
              type="button"
              onClick={() => setIsReminder((r) => !r)}
              className="rounded-full border border-[#48E5B4]/40 bg-[#103C32] px-2.5 py-1 text-[11px] font-semibold text-[#48E5B4]"
            >
              {isReminder ? "Type: Reminder" : "Type: Task"}
            </button>
          </div>
          <input
            type="text"
            required
            placeholder="Action title..."
            aria-label="Action title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="date"
              aria-label="Due date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-2 py-2 text-xs"
            />
            <input
              type="time"
              aria-label="Due time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-2 py-2 text-xs"
            />
            <select
              aria-label="Priority"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as NotificationPriority)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-2 py-2 text-xs"
            >
              <option value="emergency">Emergency</option>
              <option value="important">Important</option>
              <option value="normal">Normal</option>
              <option value="information">Info</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Category"
              aria-label="Category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
            />
            <PrimaryButton type="submit">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </PrimaryButton>
          </div>
        </form>
      </EmeraldCard>

      {/* Tasks */}
      <section aria-label="Tasks" className="space-y-2.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Tasks ({tasks.filter((t) => filterCheck(t.status)).length})
        </h2>
        {tasks
          .filter((t) => filterCheck(t.status))
          .map((task) => {
            const isDone = task.status === "completed";
            return (
              <div key={task.id} className="space-y-1.5">
                <EmeraldSelectableRow
                  selected={isDone}
                  onToggle={() =>
                    updateTaskStatus(task.id, isDone ? "pending" : "completed")
                  }
                  title={task.title}
                  subtitle={`${task.category} • ${task.priority} • ${task.dueDate ?? "Anytime"} ${
                    task.dueTime ?? ""
                  } • Source: ${task.source}`}
                  stateLabel={isDone ? "Completed" : task.status.replace("_", " ")}
                />
                <div className="flex flex-wrap gap-1.5 pl-2">
                  {isDone ? (
                    <button
                      type="button"
                      onClick={() => updateTaskStatus(task.id, "pending")}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] text-[#48E5B4]"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      Undo
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          updateTaskStatus(task.id, "postponed", postponeByOneDay(task.dueDate))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"
                      >
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        Postpone +1d
                      </button>
                      <button
                        type="button"
                        onClick={() => updateTaskStatus(task.id, "cancelled")}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] text-[#EF4444]"
                      >
                        <XCircle className="h-3 w-3" aria-hidden="true" />
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
      </section>

      {/* Reminders */}
      <section aria-label="Reminders" className="space-y-2.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Reminders ({reminders.filter((r) => filterCheck(r.status)).length})
        </h2>
        {reminders
          .filter((r) => filterCheck(r.status))
          .map((rem) => {
            const isDone = rem.status === "completed";
            return (
              <EmeraldSelectableRow
                key={rem.id}
                selected={isDone}
                onToggle={() =>
                  updateReminderStatus(rem.id, isDone ? "pending" : "completed")
                }
                title={rem.title}
                subtitle={`${rem.dueDate} at ${rem.dueTime} (${rem.recurrence}) • ${
                  rem.relatedPersonOrPet ? `${rem.relatedPersonOrPet} • ` : ""
                }${rem.priority}`}
                stateLabel={isDone ? "Completed" : rem.status}
              />
            );
          })}
      </section>
    </div>
  );
}
