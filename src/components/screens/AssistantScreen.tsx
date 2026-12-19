"use client";

import React, { useState } from "react";
import {
  Mic,
  Send,
  Volume2,
  PauseCircle,
  PlayCircle,
  Check,
  X,
  Brain,
  Plus,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import type { AutonomyLevel } from "@/types/wassel";
import {
  EmeraldCard,
  PrimaryButton,
  TrustBadge,
} from "@/components/ui/EmeraldPrimitives";

const QUICK_PROMPTS = [
  "Remind me to call my mother tomorrow at 10",
  "I spent 150 dirhams on medication",
  "My car is at the mechanic until Friday",
  "My daughter's birthday is next week",
  "Find flights from Tangier to Madrid",
  "What have I forgotten today?",
];

export function AssistantScreen() {
  const {
    workspace,
    sendAssistantPrompt,
    resolveApproval,
    updatePreferences,
    addMemory,
    deleteMemory,
    announce,
  } = useWassel();

  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [showMemories, setShowMemories] = useState(false);
  const [memKey, setMemKey] = useState("");
  const [memVal, setMemVal] = useState("");

  if (!workspace) return null;

  const { assistant, preferences, assistantMessages, approvals, memories } = workspace;
  const pendingApprovals = approvals.filter((a) => a.status === "pending");

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;
    const text = input.trim();
    setInput("");
    await sendAssistantPrompt(text);
  };

  const handleVoiceCapture = () => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Recognition) {
      announce(
        "Browser speech recognition is unavailable in this browser. Please type your request below."
      );
      return;
    }

    const rec = new Recognition();
    rec.lang = preferences.language === "fr" ? "fr-FR" : preferences.language === "ar" ? "ar-MA" : "en-US";
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInput(transcript);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      announce("Text-to-speech is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = assistant.voiceSpeed || 1;
    window.speechSynthesis.speak(utter);
  };

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memKey.trim() || !memVal.trim()) return;
    await addMemory({
      key: memKey.trim(),
      value: memVal.trim(),
      category: "preference",
      editable: true,
    });
    setMemKey("");
    setMemVal("");
  };

  return (
    <div className="space-y-4">
      {/* Assistant Header & Autonomy Controls */}
      <EmeraldCard className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold">{assistant.name}</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Allowlisted tool planner • {assistant.communicationStyle} style
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowMemories((s) => !s)}
              aria-label="Personal memory"
              className="touch-target flex items-center gap-1.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 text-xs font-medium"
            >
              <Brain className="h-4 w-4 text-[#48E5B4]" aria-hidden="true" />
              Memory ({memories.length})
            </button>
            <button
              type="button"
              onClick={() =>
                updatePreferences({ automationPaused: !preferences.automationPaused })
              }
              aria-label={
                preferences.automationPaused ? "Resume automation" : "Pause automation"
              }
              className={`touch-target flex items-center gap-1 rounded-xl border px-3 text-xs font-semibold ${
                preferences.automationPaused
                  ? "border-[#EF4444]/60 bg-[#EF4444]/15 text-[#EF4444]"
                  : "border-[#48E5B4]/40 bg-[#103C32] text-[#48E5B4]"
              }`}
            >
              {preferences.automationPaused ? (
                <>
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  Paused
                </>
              ) : (
                <>
                  <PauseCircle className="h-4 w-4" aria-hidden="true" />
                  Active
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: "manual", label: "Manual" },
              { id: "assisted", label: "Assisted" },
              { id: "controlled_automatic", label: "Controlled Auto" },
            ] as { id: AutonomyLevel; label: string }[]
          ).map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => updatePreferences({ autonomyLevel: lvl.id })}
              className={`rounded-xl border py-2 text-[11px] font-semibold transition-colors ${
                preferences.autonomyLevel === lvl.id
                  ? "border-[#48E5B4] bg-[#103C32] text-[#48E5B4]"
                  : "border-[var(--border-default)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
              }`}
            >
              {lvl.label}
            </button>
          ))}
        </div>
      </EmeraldCard>

      {/* Editable Personal Memory */}
      {showMemories && (
        <EmeraldCard className="space-y-3 border-[#48E5B4]/50">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#48E5B4]">
            Configurable Personal Memory
          </h2>
          <form onSubmit={handleAddMemory} className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Key (e.g. Allergy)"
              value={memKey}
              onChange={(e) => setMemKey(e.target.value)}
              className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="Value"
                value={memVal}
                onChange={(e) => setMemVal(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                aria-label="Add memory"
                className="rounded-xl bg-[#48E5B4] px-2.5 text-[#090F14]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
          <div className="space-y-1.5">
            {memories.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl bg-[var(--bg-primary)]/60 px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-semibold">{m.key}: </span>
                  <span className="text-[var(--text-secondary)]">{m.value}</span>
                </div>
                <button
                  type="button"
                  aria-label={`Delete memory ${m.key}`}
                  onClick={() => deleteMemory(m.id)}
                  className="text-[#EF4444] p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </EmeraldCard>
      )}

      {/* Pending Approvals Queue */}
      {pendingApprovals.length > 0 && (
        <section aria-label="Pending approvals" className="space-y-2">
          <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Requires Your Confirmation ({pendingApprovals.length})
          </h2>
          {pendingApprovals.map((app) => (
            <EmeraldCard key={app.id} className="space-y-2 border-[#FBBF24]/50">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold capitalize">{app.title}</p>
                <span className="rounded-full bg-[#FBBF24]/15 px-2 py-0.5 text-[10px] font-semibold text-[#FBBF24]">
                  {app.riskCategory.replace("_", " ")}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{app.reason}</p>
              <pre className="overflow-x-auto rounded-xl bg-[var(--bg-primary)] p-2 text-[11px] text-[#48E5B4]">
                {JSON.stringify(app.args, null, 2)}
              </pre>
              <div className="flex gap-2">
                <PrimaryButton
                  onClick={() => resolveApproval(app.id, true)}
                  className="flex-1 py-2 text-xs"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Approve & Execute
                </PrimaryButton>
                <PrimaryButton
                  variant="danger"
                  onClick={() => resolveApproval(app.id, false)}
                  className="flex-1 py-2 text-xs"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Reject
                </PrimaryButton>
              </div>
            </EmeraldCard>
          ))}
        </section>
      )}

      {/* Quick Prompts */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendAssistantPrompt(q)}
            className="shrink-0 rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[#48E5B4]/60 hover:text-[var(--text-primary)]"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation Feed */}
      <div className="space-y-3">
        {assistantMessages.map((msg) => (
          <EmeraldCard
            key={msg.id}
            selected={msg.role === "user"}
            className="space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#48E5B4]">
                {msg.role === "user" ? "You" : assistant.name}
              </span>
              {msg.role === "assistant" && (
                <button
                  type="button"
                  onClick={() => speakText(msg.content)}
                  aria-label="Read message aloud"
                  className="rounded-lg p-1 text-[var(--text-secondary)] hover:text-[#48E5B4]"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="text-sm leading-relaxed">{msg.content}</p>
            {msg.planSteps && msg.planSteps.length > 0 && (
              <ul className="space-y-0.5 rounded-xl bg-[var(--bg-primary)]/50 p-2.5 text-[11px] text-[var(--text-secondary)]">
                {msg.planSteps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
            {msg.trust && <TrustBadge trust={msg.trust} />}
          </EmeraldCard>
        ))}
      </div>

      {/* Input Composer */}
      <form onSubmit={handleSend} className="flex items-center gap-2 pt-2">
        <button
          type="button"
          onClick={handleVoiceCapture}
          aria-label={listening ? "Listening..." : "Voice input"}
          className={`touch-target flex shrink-0 items-center justify-center rounded-xl border ${
            listening
              ? "border-[#48E5B4] bg-[#48E5B4] text-[#090F14]"
              : "border-[var(--border-default)] bg-[var(--bg-card)] text-[#48E5B4]"
          }`}
        >
          <Mic className="h-5 w-5" aria-hidden="true" />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask ${assistant.name} anything...`}
          aria-label={`Message ${assistant.name}`}
          className="touch-target min-w-0 flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
        />
        <PrimaryButton type="submit" ariaLabel="Send message">
          <Send className="h-4 w-4" aria-hidden="true" />
        </PrimaryButton>
      </form>
    </div>
  );
}
