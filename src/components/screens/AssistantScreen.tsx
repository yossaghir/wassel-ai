"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Mic,
  Square,
  Send,
  Volume2,
  PauseCircle,
  PlayCircle,
  Check,
  X,
  Bookmark,
  Plus,
  Trash2,
  ShieldCheck,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import { t } from "@/lib/i18n";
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
  "What have I forgotten today?",
  "Find flights from Tangier to Madrid",
];

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: { results: ArrayLike<{ isFinal?: boolean } & ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function AssistantScreen() {
  const {
    workspace,
    sendAssistantPrompt,
    resolveApproval,
    updatePreferences,
    addMemory,
    deleteMemory,
    announce,
    voiceTriggerNonce,
  } = useWassel();

  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [showMemories, setShowMemories] = useState(false);
  const [expandedDetailsId, setExpandedDetailsId] = useState<string | null>(null);
  const [memKey, setMemKey] = useState("");
  const [memVal, setMemVal] = useState("");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastHandledNonceRef = useRef(0);

  const stopVoiceCapture = useCallback(() => {
    setListening(false);
    setAudioLevel(0);

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopVoiceCapture();
    };
  }, [stopVoiceCapture]);

  const startVoiceCapture = useCallback(async () => {
    if (!workspace) return;
    if (listening) {
      stopVoiceCapture();
      return;
    }

    setVoiceError(null);
    setVoiceStatus(null);
    if (recordedAudioUrl) {
      URL.revokeObjectURL(recordedAudioUrl);
      setRecordedAudioUrl(null);
    }

    if (typeof window === "undefined") return;
    if (!window.isSecureContext) {
      setVoiceError("Microphone requires HTTPS or localhost.");
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };

    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    // 1. Request live microphone stream via MediaDevices so we can meter audio + record clip
    let hasMicStream = false;
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        hasMicStream = true;
        await updatePreferences({
          permissionsGranted: {
            ...workspace.preferences.permissionsGranted,
            microphone: true,
          },
        });

        // Live audio meter via Web Audio API
        const AudioCtx = win.AudioContext || win.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          const tick = () => {
            analyser.getByteFrequencyData(dataArray);
            const avg =
              dataArray.reduce((sum, v) => sum + v, 0) / Math.max(1, dataArray.length);
            setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
            rafRef.current = requestAnimationFrame(tick);
          };
          tick();
        }

        // MediaRecorder fallback clip so user always gets real audio capture even without STT
        if (typeof MediaRecorder !== "undefined") {
          const chunks: BlobPart[] = [];
          const recorder = new MediaRecorder(stream);
          mediaRecorderRef.current = recorder;
          recorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) chunks.push(ev.data);
          };
          recorder.onstop = () => {
            if (chunks.length > 0 && !Recognition) {
              const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
              setRecordedAudioUrl(URL.createObjectURL(blob));
            }
          };
          recorder.start();
        }
      } catch (err) {
        const name = err instanceof Error ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setVoiceError(
            "Microphone access was blocked. Allow microphone permission in your browser's site settings and tap again."
          );
          return;
        }
        if (name === "NotFoundError") {
          setVoiceError("No microphone device was detected on this device.");
          return;
        }
      }
    }

    // 2. Start live SpeechRecognition when supported by the browser
    if (Recognition) {
      try {
        const rec = new Recognition();
        const langMap: Record<string, string> = {
          fr: "fr-FR",
          ar: "ar-MA",
          "ary-arab": "ar-MA",
          "ary-latn": "fr-FR",
          es: "es-ES",
          en: "en-US",
        };
        rec.lang = langMap[workspace.preferences.language] ?? "en-US";
        rec.interimResults = true;
        rec.continuous = false;
        recognitionRef.current = rec;
        setListening(true);
        setVoiceStatus("Listening — speak now...");

        rec.onresult = (ev) => {
          let transcript = "";
          for (let i = 0; i < ev.results.length; i += 1) {
            transcript += ev.results[i]?.[0]?.transcript ?? "";
          }
          if (transcript.trim()) {
            setInput(transcript.trim());
          }
        };

        rec.onerror = (ev) => {
          const code = ev.error || "unknown";
          if (code === "not-allowed" || code === "service-not-allowed") {
            setVoiceError(
              "Speech permission denied by browser. Enable microphone access in your browser bar."
            );
          } else if (code === "no-speech") {
            setVoiceError("No speech detected. Tap the microphone and speak clearly.");
          } else if (code === "network") {
            setVoiceError(
              "Browser live speech-to-text requires internet in this browser. You can still type your message."
            );
          } else {
            setVoiceError(`Voice recognition stopped (${code}).`);
          }
          stopVoiceCapture();
        };

        rec.onend = () => {
          stopVoiceCapture();
          setVoiceStatus(null);
        };

        rec.start();
        return;
      } catch {
        // Fall through to MediaRecorder-only mode
      }
    }

    if (hasMicStream) {
      setListening(true);
      setVoiceStatus(
        "Recording audio... Live speech-to-text is not supported by this browser; tap Stop when done."
      );
    } else {
      setVoiceError(
        "Microphone capture is unavailable in this browser or context. Please type your message below."
      );
    }
  }, [listening, recordedAudioUrl, stopVoiceCapture, updatePreferences, workspace]);

  // Trigger voice capture when user taps the central bottom-nav mic button
  useEffect(() => {
    if (voiceTriggerNonce > lastHandledNonceRef.current) {
      lastHandledNonceRef.current = voiceTriggerNonce;
      startVoiceCapture();
    }
  }, [startVoiceCapture, voiceTriggerNonce]);

  if (!workspace) return null;
  const { assistant, preferences, assistantMessages, approvals, memories } = workspace;
  const dict = t(preferences.language);
  const pendingApprovals = approvals.filter((a) => a.status === "pending");

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;
    if (listening) stopVoiceCapture();
    const text = input.trim();
    setInput("");
    await sendAssistantPrompt(text);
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
      {/* Header & Controls */}
      <EmeraldCard className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold">{assistant.name}</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Personal Concierge • {assistant.communicationStyle}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowMemories((s) => !s)}
              aria-label="Saved notes and memory"
              className="touch-target flex items-center gap-1.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 text-xs font-medium"
            >
              <Bookmark className="h-4 w-4 text-[#48E5B4]" aria-hidden="true" />
              Notes ({memories.length})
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

        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Approval mode">
          {(
            [
              { id: "manual", label: "Manual" },
              { id: "assisted", label: "Assisted" },
              { id: "controlled_automatic", label: "Auto (Safe)" },
            ] as { id: AutonomyLevel; label: string }[]
          ).map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => updatePreferences({ autonomyLevel: lvl.id })}
              className={`rounded-xl border py-2 text-xs font-semibold transition-colors ${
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

      {/* Live Microphone Status / Error / Audio Fallback */}
      {(listening || voiceStatus || voiceError || recordedAudioUrl) && (
        <EmeraldCard
          className={`space-y-2.5 ${
            voiceError ? "border-[#EF4444]/60 bg-[#EF4444]/10" : "border-[#48E5B4]/60"
          }`}
        >
          {voiceError && (
            <div className="flex items-start gap-2 text-xs text-[#EF4444]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{voiceError}</p>
            </div>
          )}

          {listening && (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="h-3 w-3 animate-pulse rounded-full bg-[#48E5B4]" />
                <span className="text-xs font-semibold text-[#48E5B4]">
                  {voiceStatus || dict.listeningNow}
                </span>
              </div>
              {/* Live 5-bar mic volume meter */}
              <div className="flex items-end gap-1 h-5" aria-hidden="true">
                {[20, 40, 60, 80, 95].map((threshold, idx) => (
                  <span
                    key={idx}
                    className={`w-1 rounded-full transition-all ${
                      audioLevel >= threshold ? "bg-[#48E5B4]" : "bg-[#304047]"
                    }`}
                    style={{
                      height: audioLevel >= threshold ? `${10 + idx * 3}px` : "6px",
                    }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={stopVoiceCapture}
                className="rounded-lg bg-[#EF4444]/20 px-2.5 py-1 text-xs font-semibold text-[#EF4444]"
              >
                {dict.tapToStop}
              </button>
            </div>
          )}

          {recordedAudioUrl && (
            <div className="space-y-1.5">
              <p className="text-xs text-[var(--text-secondary)]">
                Audio clip captured (browser lacks built-in speech-to-text):
              </p>
              <audio controls src={recordedAudioUrl} className="w-full h-9" />
            </div>
          )}
        </EmeraldCard>
      )}

      {/* Editable Personal Notes */}
      {showMemories && (
        <EmeraldCard className="space-y-3 border-[#48E5B4]/50">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#48E5B4]">
            Personal Notes & Context
          </h2>
          <form onSubmit={handleAddMemory} className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Label (e.g. Allergy)"
              value={memKey}
              onChange={(e) => setMemKey(e.target.value)}
              className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="Detail"
                value={memVal}
                onChange={(e) => setMemVal(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                aria-label="Save note"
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
                  aria-label={`Delete ${m.key}`}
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
        <section aria-label="Pending confirmations" className="space-y-2">
          <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Confirm Action ({pendingApprovals.length})
          </h2>
          {pendingApprovals.map((app) => (
            <EmeraldCard key={app.id} className="space-y-2.5 border-[#FBBF24]/50">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold capitalize">{app.title}</p>
                <span className="rounded-md bg-[#FBBF24]/15 px-2 py-0.5 text-[11px] font-semibold text-[#FBBF24]">
                  {app.riskCategory.replace("_", " ")}
                </span>
              </div>
              <div className="rounded-xl bg-[var(--bg-primary)]/60 p-2.5 text-xs space-y-1">
                {Object.entries(app.args).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2">
                    <span className="capitalize text-[var(--text-secondary)]">{k}:</span>
                    <span className="font-medium text-[var(--text-primary)]">{String(v)}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <PrimaryButton
                  onClick={() => resolveApproval(app.id, true)}
                  className="flex-1 py-2 text-xs"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {dict.approveBtn}
                </PrimaryButton>
                <PrimaryButton
                  variant="danger"
                  onClick={() => resolveApproval(app.id, false)}
                  className="flex-1 py-2 text-xs"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  {dict.rejectBtn}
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
            className="shrink-0 rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] px-3.5 py-2 text-xs text-[var(--text-secondary)] hover:border-[#48E5B4]/60 hover:text-[var(--text-primary)]"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Modern Chat Bubbles */}
      <div className="space-y-3">
        {assistantMessages.map((msg) => {
          const isUser = msg.role === "user";
          const isExpanded = expandedDetailsId === msg.id;
          return (
            <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[88%] rounded-2xl border p-3.5 ${
                  isUser
                    ? "border-[#48E5B4]/40 bg-[var(--bg-selected)] text-[var(--text-primary)]"
                    : "border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#48E5B4]">
                    {isUser ? "You" : assistant.name}
                  </span>
                  {!isUser && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speakText(msg.content)}
                        aria-label="Read message aloud"
                        className="rounded-lg p-1 text-[var(--text-secondary)] hover:text-[#48E5B4]"
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {msg.planSteps && msg.planSteps.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedDetailsId(isExpanded ? null : msg.id)
                          }
                          aria-label="Toggle action details"
                          className="rounded-lg p-1 text-[var(--text-secondary)] hover:text-[#48E5B4]"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <p className="text-sm leading-relaxed">{msg.content}</p>

                {isExpanded && msg.planSteps && (
                  <ul className="mt-2 space-y-1 rounded-xl bg-[var(--bg-primary)]/60 p-2.5 text-xs text-[var(--text-secondary)]">
                    {msg.planSteps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                )}

                {msg.trust && msg.trust.status !== "verified" && (
                  <TrustBadge trust={msg.trust} />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Input Composer */}
      <form onSubmit={handleSend} className="flex items-center gap-2 pt-2">
        <button
          type="button"
          onClick={startVoiceCapture}
          aria-label={listening ? dict.tapToStop : dict.tapToSpeak}
          className={`touch-target flex shrink-0 items-center justify-center rounded-xl border transition-colors ${
            listening
              ? "border-[#EF4444] bg-[#EF4444]/20 text-[#EF4444]"
              : "border-[var(--border-default)] bg-[var(--bg-card)] text-[#48E5B4]"
          }`}
        >
          {listening ? (
            <Square className="h-4 w-4 fill-current" aria-hidden="true" />
          ) : (
            <Mic className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={dict.askAssistantPlaceholder}
          aria-label={`Message ${assistant.name}`}
          className="touch-target min-w-0 flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
        />
        <PrimaryButton type="submit" ariaLabel="Send">
          <Send className="h-4 w-4" aria-hidden="true" />
        </PrimaryButton>
      </form>
    </div>
  );
}
