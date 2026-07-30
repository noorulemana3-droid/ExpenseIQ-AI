/**
 * Budget alert thresholds and recovery suggestions.
 */

export const BUDGET_WARN_PERCENT = 80;

export type BudgetAlertLevel = "ok" | "warning" | "over";

export function budgetAlertLevel(
  spent: number,
  monthlyLimit: number,
): BudgetAlertLevel {
  if (monthlyLimit <= 0) return "ok";
  if (spent > monthlyLimit) return "over";
  const percent = (spent / monthlyLimit) * 100;
  if (percent >= BUDGET_WARN_PERCENT) return "warning";
  return "ok";
}

const SUGGESTIONS: Record<string, string[]> = {
  Food: [
    "Cook 2–3 meals at home this week instead of ordering out.",
    "Set a weekly grocery list and skip impulse snacks.",
    "Use leftovers for one lunch to cut Food spend.",
  ],
  Transport: [
    "Batch errands into one trip to save fuel/rides.",
    "Prefer public transit or walking for short trips.",
    "Compare ride-share vs bus for the next commute.",
  ],
  Shopping: [
    "Pause non-essential purchases for 7 days.",
    "Remove saved carts / wishlist items you don’t need.",
    "Wait 24 hours before buying anything over $20.",
  ],
  Bills: [
    "Review subscriptions and cancel unused ones.",
    "Check if a cheaper plan is available this month.",
    "Move due dates if cashflow is tight mid-month.",
  ],
  Entertainment: [
    "Pick one free/low-cost activity this weekend.",
    "Share streaming logins or pause a subscription.",
    "Set a weekly entertainment cash limit.",
  ],
  Health: [
    "Use generic pharmacy options when safe to do so.",
    "Bundle appointments to reduce transport add-ons.",
    "Track only necessary health spends this week.",
  ],
  Travel: [
    "Delay non-urgent trips until next month.",
    "Look for refundable bookings or cheaper dates.",
    "Cut add-on travel fees (bags, upgrades).",
  ],
  Education: [
    "Use free courses/library resources where possible.",
    "Split large purchases across pay periods.",
    "Prioritize one learning goal this month.",
  ],
  Other: [
    "Move discretionary “Other” spends to next month.",
    "Label each Other expense so leaks are visible.",
    "Cap Other at a weekly allowance until month end.",
  ],
};

export function suggestionsForCategory(
  category: string,
  overBy: number,
): string[] {
  const tips = SUGGESTIONS[category] ?? SUGGESTIONS.Other;
  const moneyTip =
    overBy > 0
      ? `You’re about $${overBy.toFixed(0)} over — aim to cut that much from ${category} before month end.`
      : `Keep ${category} under the remaining budget for the rest of the month.`;
  return [moneyTip, ...tips.slice(0, 2)];
}

export function approachingAlertMessage(
  category: string,
  percentUsed: number,
  remaining: number,
): string {
  return `${category} is at ${percentUsed}% of its monthly limit — only $${Math.max(remaining, 0).toFixed(2)} left.`;
}

export function overBudgetAlertMessage(
  category: string,
  spent: number,
  monthlyLimit: number,
): string {
  const overBy = spent - monthlyLimit;
  return `${category} crossed its $${monthlyLimit.toFixed(2)} limit (spent $${spent.toFixed(2)}, over by $${overBy.toFixed(2)}).`;
}
