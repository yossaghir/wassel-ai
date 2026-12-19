"use client";

import React, { useState } from "react";
import { Wallet, ArrowLeftRight, Plus } from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import { currentMonthKey, todayDateKey } from "@/lib/db/id";
import { calculateMonthlyFinanceSummary, formatMoney } from "@/lib/engines/finance-engine";
import { EmeraldCard, PrimaryButton } from "@/components/ui/EmeraldPrimitives";

export function FinancesScreen() {
  const { workspace, addTransaction, upsertBudget } = useWassel();
  const [txType, setTxType] = useState<"expense" | "income" | "transfer">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Alimentation");
  const [description, setDescription] = useState("");
  const [budgetLimit, setBudgetLimit] = useState("");

  if (!workspace) return null;
  const { user, accounts, transactions, budgets } = workspace;
  const monthKey = currentMonthKey();
  const summary = calculateMonthlyFinanceSummary(
    transactions,
    budgets,
    accounts,
    monthKey,
    user.currency
  );

  const handleAddTx = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) return;
    await addTransaction({
      type: txType,
      amount: num,
      currency: user.currency,
      category: txType === "transfer" ? "Transfer" : category,
      description: description.trim() || `${txType} entry`,
      accountId: accounts[0]?.id ?? "acc_default",
      toAccountId: txType === "transfer" ? accounts[1]?.id : undefined,
      date: todayDateKey(),
    });
    setAmount("");
    setDescription("");
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(budgetLimit);
    if (!num || num <= 0) return;
    await upsertBudget({
      category: "Global",
      monthlyLimit: num,
      currency: user.currency,
      monthKey,
    });
    setBudgetLimit("");
  };

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-xl font-bold">Personal Finance</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Multi-currency tracking ({user.currency}). Internal transfers are tracked separately and
          never double-counted as income.
        </p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <EmeraldCard>
          <p className="text-xs text-[var(--text-secondary)]">Monthly Income</p>
          <p className="mt-1 text-lg font-bold text-[#48E5B4]">
            {formatMoney(summary.totalIncome, user.currency)}
          </p>
        </EmeraldCard>
        <EmeraldCard>
          <p className="text-xs text-[var(--text-secondary)]">Monthly Expenses</p>
          <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
            {formatMoney(summary.totalExpenses, user.currency)}
          </p>
        </EmeraldCard>
        <EmeraldCard>
          <p className="text-xs text-[var(--text-secondary)]">Monthly Budget</p>
          <p className="mt-1 text-lg font-bold">
            {formatMoney(summary.monthlyBudgetLimit, user.currency)}
          </p>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Remaining: {formatMoney(summary.remainingBudget, user.currency)}
          </p>
        </EmeraldCard>
        <EmeraldCard>
          <p className="text-xs text-[var(--text-secondary)]">Total Accounts</p>
          <p className="mt-1 text-lg font-bold">
            {formatMoney(summary.totalAccountBalance, user.currency)}
          </p>
          {summary.totalTransfers > 0 && (
            <p className="text-[11px] text-[var(--text-secondary)]">
              Transfers: {formatMoney(summary.totalTransfers, user.currency)}
            </p>
          )}
        </EmeraldCard>
      </div>

      {/* Add Transaction */}
      <EmeraldCard>
        <form onSubmit={handleAddTx} className="space-y-3">
          <div className="grid grid-cols-3 gap-1.5">
            {(["expense", "income", "transfer"] as const).map((tType) => (
              <button
                key={tType}
                type="button"
                onClick={() => setTxType(tType)}
                className={`rounded-xl border py-2 text-xs font-semibold capitalize ${
                  txType === tType
                    ? "border-[#48E5B4] bg-[#103C32] text-[#48E5B4]"
                    : "border-[var(--border-default)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                }`}
              >
                {tType}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              placeholder={`Amount (${user.currency})`}
              aria-label="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Category"
              aria-label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Description (e.g., Pharmacy)"
              aria-label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <PrimaryButton type="submit">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Save
            </PrimaryButton>
          </div>
        </form>
      </EmeraldCard>

      {/* Budget Setter */}
      <EmeraldCard>
        <form onSubmit={handleSaveBudget} className="flex items-center gap-2">
          <input
            type="number"
            min="1"
            placeholder={`Set ${monthKey} budget (${user.currency})`}
            aria-label="Monthly budget limit"
            value={budgetLimit}
            onChange={(e) => setBudgetLimit(e.target.value)}
            className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
          />
          <PrimaryButton type="submit" variant="secondary">
            Set Budget
          </PrimaryButton>
        </form>
      </EmeraldCard>

      {/* Ledger */}
      <section aria-label="Recent transactions" className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Transactions ({transactions.length})
        </h2>
        {transactions.map((tx) => (
          <EmeraldCard key={tx.id} className="flex items-center justify-between py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {tx.type === "transfer" ? (
                <ArrowLeftRight className="h-4 w-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
              ) : (
                <Wallet
                  className={`h-4 w-4 shrink-0 ${
                    tx.type === "income" ? "text-[#48E5B4]" : "text-[var(--text-secondary)]"
                  }`}
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{tx.description}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {tx.date} • {tx.category} ({tx.type})
                </p>
              </div>
            </div>
            <span
              className={`shrink-0 text-sm font-bold ${
                tx.type === "income"
                  ? "text-[#48E5B4]"
                  : tx.type === "transfer"
                  ? "text-[#FBBF24]"
                  : "text-[var(--text-primary)]"
              }`}
            >
              {tx.type === "income" ? "+" : tx.type === "expense" ? "-" : ""}
              {formatMoney(tx.amount, tx.currency)}
            </span>
          </EmeraldCard>
        ))}
      </section>
    </div>
  );
}
