"use client";

import React, { useState } from "react";
import { Shield, Sparkles, UserPlus, Play, UserCheck } from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import { EmeraldCard, PrimaryButton } from "@/components/ui/EmeraldPrimitives";

export function WelcomeScreen() {
  const {
    availableUsers,
    startDemoMode,
    startFreshOnboarding,
    switchUser,
  } = useWassel();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [showAuthForm, setShowAuthForm] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await startFreshOnboarding({
      name: name.trim() || "User",
      email: email.trim(),
    });
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col justify-between px-5 py-8 safe-top safe-bottom">
      <div className="space-y-6">
        <header className="flex flex-col items-center text-center pt-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-[#48E5B4]/40 bg-[#103C32] shadow-lg">
            <Sparkles className="h-10 w-10 text-[#48E5B4]" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            WASSEL AI
          </h1>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#48E5B4]">
            ONE ASSISTANT. YOUR ENTIRE LIFE.
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
            Observe. Understand. Organize. Anticipate. Protect. Act. Learn. — A trusted,
            offline-capable personal life OS where you stay in control.
          </p>
        </header>

        <EmeraldCard className="space-y-3">
          <div className="flex items-start gap-3">
            <Shield className="mt-0.5 h-5 w-5 shrink-0 text-[#48E5B4]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Privacy-First & Accessible by Default
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Your data stays on your device in IndexedDB with explicit approvals, zero ads, and
                full accessibility included in the \$2/month plan.
              </p>
            </div>
          </div>
        </EmeraldCard>

        {availableUsers.length > 0 && (
          <section aria-label="Existing local accounts" className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Continue with local profile
            </h2>
            <div className="space-y-2">
              {availableUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => switchUser(u.id)}
                  className="touch-target flex w-full items-center justify-between rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-3 text-left transition-colors hover:border-[#48E5B4]/60"
                >
                  <div className="flex items-center gap-3">
                    <UserCheck className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{u.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {u.city}, {u.country} • {u.currency}
                      </p>
                    </div>
                  </div>
                  {u.isDemo && (
                    <span className="rounded-full bg-[#FBBF24]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FBBF24]">
                      DEMO
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {!showAuthForm ? (
          <div className="space-y-3">
            <PrimaryButton
              onClick={() => setShowAuthForm(true)}
              className="w-full"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Create Personal Space
            </PrimaryButton>

            <PrimaryButton
              variant="secondary"
              onClick={startDemoMode}
              className="w-full"
            >
              <Play className="h-4 w-4 text-[#48E5B4]" aria-hidden="true" />
              Explore Optional Demo Account (Nour)
            </PrimaryButton>
          </div>
        ) : (
          <EmeraldCard>
            <form onSubmit={handleCreate} className="space-y-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Create Your Personal Account
              </h2>
              <div>
                <label
                  htmlFor="welcome-name"
                  className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Your first name or display name
                </label>
                <input
                  id="welcome-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Karim, Sofia, Alex"
                  className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label
                  htmlFor="welcome-email"
                  className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Email (optional for local offline use)
                </label>
                <input
                  id="welcome-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="flex gap-2">
                <PrimaryButton
                  variant="secondary"
                  onClick={() => setShowAuthForm(false)}
                  className="flex-1"
                >
                  Back
                </PrimaryButton>
                <PrimaryButton type="submit" className="flex-1">
                  Continue Setup
                </PrimaryButton>
              </div>
            </form>
          </EmeraldCard>
        )}
      </div>

      <footer className="pt-8 text-center text-xs text-[var(--text-secondary)]">
        © 2026 WASSEL AI. All rights reserved.
      </footer>
    </main>
  );
}
