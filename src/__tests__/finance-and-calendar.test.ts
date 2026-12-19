import { describe, expect, it } from "vitest";
import { createDemoWorkspaceData } from "@/lib/db/demo-seed";
import { calculateMonthlyFinanceSummary } from "@/lib/engines/finance-engine";
import {
  buildFridayPrayerBlockWindow,
  detectCalendarConflicts,
} from "@/lib/engines/notification-engine";
import type { CalendarEvent, FinanceTransaction } from "@/types/wassel";

describe("Personal Finance & Calendar Engines", () => {
  it("computes demo monthly budget (6,500 MAD) and expenses (375 MAD)", () => {
    const demo = createDemoWorkspaceData();
    const monthKey = demo.budgets[0].monthKey;
    const summary = calculateMonthlyFinanceSummary(
      demo.transactions,
      demo.budgets,
      demo.accounts,
      monthKey,
      demo.user.currency
    );

    expect(summary.monthlyBudgetLimit).toBe(6500);
    expect(summary.totalExpenses).toBe(375);
    expect(summary.remainingBudget).toBe(6125);
  });

  it("excludes internal transfers from income totals to avoid double-counting", () => {
    const month = "2026-12";
    const txs: FinanceTransaction[] = [
      {
        id: "t1",
        userId: "u1",
        type: "income",
        amount: 5000,
        currency: "MAD",
        category: "Salary",
        description: "Salary",
        accountId: "a1",
        date: "2026-12-01",
        createdAt: "",
        updatedAt: "",
      },
      {
        id: "t2",
        userId: "u1",
        type: "transfer",
        amount: 2000,
        currency: "MAD",
        category: "Transfer",
        description: "Bank to Savings",
        accountId: "a1",
        toAccountId: "a2",
        date: "2026-12-02",
        createdAt: "",
        updatedAt: "",
      },
      {
        id: "t3",
        userId: "u1",
        type: "expense",
        amount: 400,
        currency: "MAD",
        category: "Food",
        description: "Groceries",
        accountId: "a1",
        date: "2026-12-03",
        createdAt: "",
        updatedAt: "",
      },
    ];

    const summary = calculateMonthlyFinanceSummary(txs, [], [], month, "MAD");
    expect(summary.totalIncome).toBe(5000);
    expect(summary.totalExpenses).toBe(400);
    expect(summary.totalTransfers).toBe(2000);
    expect(summary.netCashFlow).toBe(4600);
  });

  it("blocks Friday prayer 30 minutes before to 90 minutes after actual prayer time", () => {
    const window = buildFridayPrayerBlockWindow("2026-12-18", "13:20");
    expect(window.startAt).toBe("2026-12-18T12:50:00");
    expect(window.endAt).toBe("2026-12-18T14:50:00");

    // 2026-12-18 is a Friday
    const fridayMeeting: CalendarEvent = {
      id: "e1",
      userId: "u1",
      title: "Client Sync",
      startAt: "2026-12-18T13:30:00",
      endAt: "2026-12-18T14:00:00",
      category: "Work",
      moduleId: "personal_org",
      createdAt: "",
      updatedAt: "",
    };

    const conflicts = detectCalendarConflicts([fridayMeeting], {
      religionEnabled: true,
      fridayPrayerEnabled: true,
      fridayPrayerTime: "13:20",
    });

    expect(conflicts.length).toBe(1);
    expect(conflicts[0].reason).toContain("Friday prayer");
  });
});
