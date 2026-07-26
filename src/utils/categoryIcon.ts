/** Category emoji icons for ExpenseIQ UI. */

const CATEGORY_ICONS: Record<string, string> = {
  Food: "🍔",
  Transport: "🚗",
  Shopping: "🛒",
  Bills: "💡",
  Health: "❤️",
  Entertainment: "🎮",
  Travel: "✈️",
  Education: "📚",
  Other: "📦",
};

export function categoryIcon(category: string): string {
  return CATEGORY_ICONS[category] ?? "📦";
}
