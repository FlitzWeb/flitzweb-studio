import "server-only";
import { costs, db } from "@/db";
import { todayISO } from "@/lib/dates";
import { paidBetween } from "../costs/schedule";
import { getMoneyItems } from "./queries";

/**
 * The big picture since FlitzWeb started: everything clients paid, everything
 * FlitzWeb paid for itself, and the difference. Only money that actually
 * moved counts: paid invoices and charges, cost payments up to today.
 */
export async function getAllTimeTotals() {
  const today = todayISO();
  const [items, costRows] = await Promise.all([getMoneyItems(), db.select().from(costs)]);

  const paid = items.filter((i) => i.paidDate);
  const earnedCents = paid.reduce((t, i) => t + i.amountCents, 0);
  const openCents = items.filter((i) => !i.paidDate).reduce((t, i) => t + i.amountCents, 0);
  const clientCount = new Set(paid.map((i) => i.clientId)).size;

  const spent = costRows
    .map((c) => ({ name: c.name, startDate: c.startDate, cents: paidBetween(c, c.startDate, today) }))
    .filter((c) => c.cents > 0);
  const spentCents = spent.reduce((t, c) => t + c.cents, 0);
  // By name, so a plan you stopped and took again later counts as one.
  const byName = new Map<string, number>();
  for (const c of spent) byName.set(c.name, (byName.get(c.name) ?? 0) + c.cents);
  const [biggestName, biggestCents] = [...byName].sort((a, b) => b[1] - a[1])[0] ?? [];

  // The first euro in or out.
  const since = [...paid.map((i) => i.paidDate!), ...spent.map((c) => c.startDate)].sort()[0] ?? null;

  return {
    earnedCents,
    openCents,
    clientCount,
    spentCents,
    costCount: byName.size,
    biggestCost: biggestName ? { name: biggestName, cents: biggestCents! } : null,
    resultCents: earnedCents - spentCents,
    since,
  };
}

export type AllTimeTotals = Awaited<ReturnType<typeof getAllTimeTotals>>;
