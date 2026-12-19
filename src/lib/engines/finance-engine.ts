import type { FinanceAccount, FinanceBudget, FinanceTransaction } from "@/types/wassel";

export interface MonthlyFinanceSummary {
  monthKey: string;
  currency: string;
  totalIncome: number;
  totalExpenses: number;
  totalTransfers: number;
  netCashFlow: number;
  monthlyBudgetLimit: number;
  remainingBudget: number;
  budgetUtilizationPercent: number;
  totalAccountBalance: number;
  byCategory: Record<string, number>;
}

/**
 * Computes financial summary for a given month.
 * Explicitly excludes `transfer` transactions from income and expense totals
 * so internal account transfers are never double-counted as income.
 */
export function calculateMonthlyFinanceSummary(
  transactions: FinanceTransaction[],
  budgets: FinanceBudget[],
  accounts: FinanceAccount[],
  monthKey: string,
  primaryCurrency: string
): MonthlyFinanceSummary {
  let totalIncome = 0;
  let totalExpenses = 0;
  let totalTransfers = 0;
  const byCategory: Record<string, number> = {};

  for (const tx of transactions) {
    if (tx.deletedAt) continue;
    if (!tx.date.startsWith(monthKey)) continue;

    if (tx.type === "transfer") {
      totalTransfers += tx.amount;
      continue;
    }
    if (tx.type === "income") {
      totalIncome += tx.amount;
    } else if (tx.type === "expense") {
      totalExpenses += tx.amount;
      byCategory[tx.category] = (byCategory[tx.category] ?? 0) + tx.amount;
    }
  }

  const globalBudget = budgets.find(
    (b) => !b.deletedAt && b.monthKey === monthKey && b.category.toLowerCase() === "global"
  );
  const categorySum = budgets
    .filter((b) => !b.deletedAt && b.monthKey === monthKey && b.category.toLowerCase() !== "global")
    .reduce((sum, b) => sum + b.monthlyLimit, 0);

  const monthlyBudgetLimit = globalBudget?.monthlyLimit ?? categorySum;
  const remainingBudget = Math.max(0, monthlyBudgetLimit - totalExpenses);
  const budgetUtilizationPercent =
    monthlyBudgetLimit > 0 ? Math.min(100, Math.round((totalExpenses / monthlyBudgetLimit) * 100)) : 0;

  const totalAccountBalance = accounts
    .filter((a) => !a.deletedAt)
    .reduce((sum, a) => sum + a.balance, 0);

  return {
    monthKey,
    currency: primaryCurrency,
    totalIncome,
    totalExpenses,
    totalTransfers,
    netCashFlow: totalIncome - totalExpenses,
    monthlyBudgetLimit,
    remainingBudget,
    budgetUtilizationPercent,
    totalAccountBalance,
    byCategory,
  };
}

export function formatMoney(amount: number, currency: string, locale = "en-US"): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString()} ${currency}`;
  }
}
