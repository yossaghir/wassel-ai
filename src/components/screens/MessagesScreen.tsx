"use client";

import React, { useState } from "react";
import { Mail, ShieldAlert, Check, Plus, Info } from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import { todayDateKey } from "@/lib/db/id";
import { EmeraldCard, PrimaryButton } from "@/components/ui/EmeraldPrimitives";

export function MessagesScreen() {
  const { workspace, addTask, announce } = useWassel();
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  if (!workspace) return null;
  const { messages } = workspace;

  const handleCreateCommitmentTask = async (title: string) => {
    await addTask({
      title,
      category: "Communication",
      moduleId: "communication",
      status: "pending",
      priority: "important",
      dueDate: todayDateKey(),
      source: "Detected Commitment",
    });
    announce(`Added commitment "${title}" to Smart Action Center.`);
  };

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-xl font-bold">Universal Inbox</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Official APIs & permitted integrations only. Draft replies always require your approval
          before sending.
        </p>
      </header>

      {messages.length === 0 ? (
        <EmeraldCard className="space-y-2">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#48E5B4]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">No Connected Messaging Accounts</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                WASSEL AI never simulates access to private messages. Connect authorized Gmail,
                Outlook, or WhatsApp Business API credentials in System Health when ready.
              </p>
            </div>
          </div>
        </EmeraldCard>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <EmeraldCard key={msg.id} className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#48E5B4]" aria-hidden="true" />
                  <span className="text-sm font-bold">{msg.sender}</span>
                  <span className="rounded-full bg-[var(--bg-primary)] px-2 py-0.5 text-[10px] uppercase text-[var(--text-secondary)]">
                    {msg.channel}
                  </span>
                </div>
                {msg.isDemoSimulated && (
                  <span className="rounded-full bg-[#FBBF24]/15 px-2 py-0.5 text-[10px] font-bold text-[#FBBF24]">
                    DEMO SIMULATED
                  </span>
                )}
              </div>

              {msg.subject && <p className="text-xs font-semibold">{msg.subject}</p>}
              <p className="text-xs text-[var(--text-secondary)]">{msg.preview}</p>

              {msg.summary && (
                <div className="rounded-xl bg-[var(--bg-primary)]/60 p-2.5 text-xs">
                  <span className="font-semibold text-[#48E5B4]">Summary: </span>
                  {msg.summary}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="inline-flex items-center gap-1 text-[11px] text-[#48E5B4]">
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  Scam check: {msg.scamRisk}
                </span>
                <div className="flex gap-2">
                  {msg.detectedCommitment && (
                    <PrimaryButton
                      variant="secondary"
                      className="px-3 py-1.5 text-xs"
                      onClick={() => handleCreateCommitmentTask(msg.detectedCommitment!)}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add Task
                    </PrimaryButton>
                  )}
                  <PrimaryButton
                    variant="secondary"
                    className="px-3 py-1.5 text-xs"
                    onClick={() => {
                      setSelectedDraftId(msg.id);
                      setDraftText(msg.draftReply || "");
                      setSavedNotice("");
                    }}
                  >
                    Draft Reply
                  </PrimaryButton>
                </div>
              </div>

              {selectedDraftId === msg.id && (
                <div className="space-y-2 border-t border-[var(--border-default)] pt-2.5">
                  <textarea
                    rows={2}
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    aria-label="Draft reply text"
                    className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] p-2.5 text-xs"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      Saved locally — external send requires OAuth provider
                    </span>
                    <PrimaryButton
                      className="px-3 py-1.5 text-xs"
                      onClick={() => {
                        setSavedNotice("Draft saved for explicit send confirmation.");
                        announce("Draft reply saved locally.");
                      }}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Save Draft
                    </PrimaryButton>
                  </div>
                  {savedNotice && <p className="text-[11px] text-[#48E5B4]">{savedNotice}</p>}
                </div>
              )}
            </EmeraldCard>
          ))}
        </div>
      )}
    </div>
  );
}
