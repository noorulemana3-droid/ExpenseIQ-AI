/** Category pill colors for ExpenseIQ dashboard table. */

export function categoryPillClass(category: string): string {
  const map: Record<string, string> = {
    Food: "bg-orange-500/15 text-orange-300",
    Transport: "bg-cyan-500/15 text-cyan-300",
    Shopping: "bg-violet-500/15 text-violet-300",
    Bills: "bg-amber-500/15 text-amber-300",
    Health: "bg-rose-500/15 text-rose-300",
    Entertainment: "bg-fuchsia-500/15 text-fuchsia-300",
    Travel: "bg-sky-500/15 text-sky-300",
    Education: "bg-indigo-500/15 text-indigo-300",
    Other: "bg-slate-500/15 text-slate-300",
  };
  return map[category] ?? map.Other;
}
