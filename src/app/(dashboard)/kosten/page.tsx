import { CalendarClock, Plus, Receipt, Scale, Wallet } from "lucide-react";
import type { Metadata } from "next";
import { getAllTimeTotals } from "@/features/money/allTime";
import { AllTimeTotals } from "@/features/money/AllTimeTotals";
import { MoneyTabs } from "@/features/money/MoneyTabs";
import Link from "next/link";
import { KpiCard } from "@/components/KpiCard";
import { CostList } from "@/features/costs/CostList";
import { getCostsOverview } from "@/features/costs/queries";
import { startingLaterText } from "@/features/money/queries";
import styles from "@/features/money/money.module.css";
import { todayISO } from "@/lib/dates";
import { formatDate, formatEuro } from "@/lib/format";
import overview from "../overview.module.css";
import { requireSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Kosten" };

export default async function CostsPage() {
  await requireSession(); // the real check (the proxy only redirects early)
  const [o, allTime] = await Promise.all([getCostsOverview(), getAllTimeTotals()]);
  const year = todayISO().slice(0, 4);

  return (
    <>
      <header className="page-head">
        <div>
          <h1 className="page-title">Geld</h1>
          <p className="page-sub">Wat FlitzWeb zelf betaalt: abonnementen, domeinen en software</p>
        </div>
        <div className="page-actions">
          <Link href="/kosten/nieuw" className="btn btn-primary">
            <Plus aria-hidden="true" />
            Nieuwe kosten
          </Link>
        </div>
      </header>

      <AllTimeTotals t={allTime} />

      <MoneyTabs active="/kosten" />

      <section className={overview.kpis} aria-label="Totalen">
        <KpiCard
          icon={<Receipt />}
          label="Per maand"
          value={formatEuro(o.perMonthCents)}
          hint={
            o.planned.length
              ? `Wordt ${formatEuro(o.perMonthCents + o.plannedPerMonthCents)} vanaf ${formatDate(o.planned[0].startDate)}`
              : `≈ ${formatEuro(o.perMonthCents * 12)} per jaar`
          }
        />
        <KpiCard
          icon={<CalendarClock />}
          label="Volgende betaling"
          value={o.upcoming ? formatEuro(o.upcoming.nextAmountCents) : null}
          hint={o.upcoming ? `${o.upcoming.name} · ${formatDate(o.upcoming.next!)}` : "Niets gepland"}
        />
        <KpiCard icon={<Wallet />} label={`Betaald in ${year}`} value={formatEuro(o.paidThisYearCents)} hint="Alle kosten samen" />
        <KpiCard
          icon={<Scale />}
          label="Netto per maand"
          value={formatEuro(o.netPerMonthCents)}
          tone={o.netPerMonthCents < 0 ? "danger" : undefined}
          hint={[`${formatEuro(o.mrrCents)} MRR min kosten`, startingLaterText(o.mrrStartingLater)].filter(Boolean).join(" · ")}
          href="/geld"
        />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2>Lopende kosten</h2>
        </div>
        <CostList costs={o.running} show="next" empty="Nog geen vaste kosten. Voeg bijvoorbeeld je Claude-abonnement of een domein toe." />
      </section>

      {o.planned.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2>Gepland</h2>
          </div>
          <CostList costs={o.planned} show="planned" empty="" />
        </section>
      )}

      {o.oneOff.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2>Eenmalige aankopen</h2>
          </div>
          <CostList costs={o.oneOff} show="bought" empty="" />
        </section>
      )}

      {o.stopped.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2>Opgezegd</h2>
          </div>
          <CostList costs={o.stopped} show="stopped" empty="" />
        </section>
      )}
    </>
  );
}
