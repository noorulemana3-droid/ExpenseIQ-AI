"use client";

import type { ReactNode } from "react";
import type { BudgetView } from "@/app/actions/budgets";
import type { MonthlyGoalView } from "@/app/actions/goals";
import { BudgetAlerts } from "@/components/budgets/BudgetAlerts";
import { MonthlyGoalCard } from "@/components/budgets/MonthlyGoalCard";
import { useProUnlocked } from "@/hooks/useProUnlocked";

type ProDashboardExtrasProps = {
  budgets: BudgetView[];
  monthlyGoal: MonthlyGoalView | null;
  stats: ReactNode;
  userId?: string | null;
};

/**
 * Budget pulse + monthly goal appear only after Upgrade Now (soft Pro unlock).
 * Core stats stay visible either way.
 */
export function ProDashboardExtras({
  budgets,
  monthlyGoal,
  stats,
  userId,
}: ProDashboardExtrasProps) {
  const unlocked = useProUnlocked(userId);

  if (!unlocked) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats}</div>
    );
  }

  return (
    <>
      <BudgetAlerts budgets={budgets} />
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <MonthlyGoalCard goal={monthlyGoal} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">{stats}</div>
      </div>
    </>
  );
}
