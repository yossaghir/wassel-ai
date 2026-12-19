"use client";

import React from "react";
import { Check, ShieldAlert, ShieldCheck, Clock, Database } from "lucide-react";
import type { TrustMetadata } from "@/types/wassel";

export function EmeraldCard({
  children,
  className = "",
  selected = false,
}: {
  children: React.ReactNode;
  className?: string;
  selected?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 transition-colors ${
        selected
          ? "border-[#48E5B4]/60 bg-[var(--bg-selected)]"
          : "border-[var(--border-default)] bg-[var(--bg-card)]"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Official Selection & Completion Pattern:
 * - Selected/completed: green circular checkmark, subtle emerald background (#103C32), crisp text.
 * - Unselected: neutral circular outline, dark card background (#162229).
 * - NEVER strikes through text.
 */
export function EmeraldSelectableRow({
  selected,
  onToggle,
  title,
  subtitle,
  stateLabel,
  badge,
  rightSlot,
}: {
  selected: boolean;
  onToggle: () => void;
  title: string;
  subtitle?: string;
  stateLabel?: string;
  badge?: React.ReactNode;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div
      className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 transition-colors ${
        selected
          ? "border-[#48E5B4]/60 bg-[var(--bg-selected)]"
          : "border-[var(--border-default)] bg-[var(--bg-card)]"
      }`}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={selected}
        aria-label={`${title} — ${stateLabel ?? (selected ? "Selected" : "Not selected")}`}
        onClick={onToggle}
        className="touch-target flex shrink-0 items-center justify-center rounded-xl focus-visible:outline-2"
      >
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-colors ${
            selected
              ? "border-[#48E5B4] bg-[#48E5B4] text-[#090F14]"
              : "border-[#304047] bg-transparent text-transparent"
          }`}
        >
          <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="no-strikethrough text-sm font-semibold text-[var(--text-primary)] break-words">
            {title}
          </span>
          {stateLabel && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                selected
                  ? "bg-[#48E5B4]/20 text-[#48E5B4]"
                  : "bg-[#304047]/40 text-[var(--text-secondary)]"
              }`}
            >
              {stateLabel}
            </span>
          )}
          {badge}
        </div>
        {subtitle && (
          <p className="no-strikethrough mt-1 text-xs text-[var(--text-secondary)] break-words">
            {subtitle}
          </p>
        )}
      </div>

      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

export function TrustBadge({ trust }: { trust: TrustMetadata }) {
  const styles: Record<TrustMetadata["status"], string> = {
    verified: "border-[#48E5B4]/40 bg-[#103C32] text-[#48E5B4]",
    requires_confirmation: "border-[#FBBF24]/50 bg-[#FBBF24]/10 text-[#FBBF24]",
    estimated: "border-[#FBBF24]/40 bg-[#FBBF24]/10 text-[#FBBF24]",
    cached: "border-[#304047] bg-[#162229] text-[#91A1AB]",
    unavailable: "border-[#EF4444]/50 bg-[#EF4444]/10 text-[#EF4444]",
  };

  const Icon =
    trust.status === "verified"
      ? ShieldCheck
      : trust.status === "cached"
      ? Database
      : trust.status === "unavailable"
      ? ShieldAlert
      : Clock;

  return (
    <div
      className={`mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] ${styles[trust.status]}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="font-semibold uppercase tracking-wide">
        {trust.status.replace("_", " ")}
      </span>
      <span>• {trust.source}</span>
      <span className="opacity-80">
        ({new Date(trust.retrievedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})
      </span>
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
  className = "",
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  className?: string;
  ariaLabel?: string;
}) {
  const styles = {
    primary: "bg-[#48E5B4] text-[#090F14] hover:bg-[#3ad3a4] font-semibold",
    secondary:
      "border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[#48E5B4]/60 font-medium",
    danger: "border border-[#EF4444]/60 bg-[#EF4444]/15 text-[#EF4444] hover:bg-[#EF4444]/25 font-semibold",
    ghost: "text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`touch-target inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm transition-colors disabled:opacity-50 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
