import { Flag } from "lucide-react";
import { formatMonth } from "@/lib/dates";
import { formatEuro } from "@/lib/format";
import type { AllTimeTotals as Totals } from "./allTime";
import styles from "./AllTimeTotals.module.css";

/** "Sinds de start": total earned, total spent and the result, at the top of both Geld tabs. */
export function AllTimeTotals({ t }: { t: Totals }) {
  const max = Math.max(t.earnedCents, t.spentCents, 1);
  const pct = (cents: number) => `${Math.round((cents / max) * 1000) / 10}%`;
  const tone = t.resultCents > 0 ? "ok" : t.resultCents < 0 ? "danger" : undefined;

  return (
    <section className={`card ${styles.panel}`} aria-labelledby="h-all-time">
      <div className="card-head">
        <span className="icon-chip" aria-hidden="true">
          <Flag />
        </span>
        <h2 id="h-all-time" className="card-title">
          Sinds de start
        </h2>
        {t.since && <span className={styles.meta}>Vanaf {formatMonth(t.since)}</span>}
      </div>

      <dl className={styles.nums}>
        <div className={styles.num} data-kind="in">
          <dt>Totaal verdiend</dt>
          <dd className="num" data-count>
            {formatEuro(t.earnedCents)}
          </dd>
          <p>
            {t.clientCount === 0
              ? "Nog niets binnen"
              : `Van ${t.clientCount} ${t.clientCount === 1 ? "betalende klant" : "betalende klanten"}`}
            {t.openCents > 0 && ` · ${formatEuro(t.openCents)} nog open`}
          </p>
        </div>

        <div className={styles.num} data-kind="out">
          <dt>Totaal uitgegeven</dt>
          <dd className="num" data-count>
            {formatEuro(t.spentCents)}
          </dd>
          <p>
            {t.biggestCost
              ? `${t.costCount} ${t.costCount === 1 ? "kostenpost" : "kostenposten"} · meeste naar ${t.biggestCost.name}`
              : "Nog geen kosten"}
          </p>
        </div>

        <div className={styles.num} data-tone={tone}>
          <dt>Resultaat</dt>
          <dd className="num" data-count>
            {formatEuro(t.resultCents)}
          </dd>
          <p>
            {t.resultCents > 0
              ? "Meer verdiend dan uitgegeven"
              : t.resultCents < 0
                ? `Nog ${formatEuro(-t.resultCents)} tot quitte`
                : "Precies quitte"}
          </p>
        </div>
      </dl>

      <div className={styles.bars} aria-hidden="true">
        <span className={styles.bar} data-kind="in">
          <i style={{ width: pct(t.earnedCents) }} />
        </span>
        <span className={styles.bar} data-kind="out">
          <i style={{ width: pct(t.spentCents) }} />
        </span>
      </div>
    </section>
  );
}
