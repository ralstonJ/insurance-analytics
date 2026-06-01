"use client";

import { useMemo, useState } from "react";

import { CashPaidComparison } from "./CashPaidComparison";
import { ClaimsByStateChart } from "./ClaimsByStateChart";
import { KpiCards, type StateTotals } from "./KpiCards";
import { ResolutionTable } from "./ResolutionTable";
import {
  mockClaims,
  resolutionRows,
  type ResolutionRow,
} from "./mockClaims";
import { bucketsFor, periodWindow, type Period } from "./periods";

const ALL_RESOLUTIONS = resolutionRows(mockClaims);

export default function InsuranceAnalyticsClient() {
  const [period, setPeriod] = useState<Period>("7d");

  const data = useMemo(() => bucketsFor(period), [period]);

  const totals = useMemo<StateTotals>(() => {
    return data.reduce<StateTotals>(
      (acc, row) => {
        acc.open += row.open;
        acc.inprogress += row.inprogress;
        acc.resolved += row.resolved;
        acc.paid += row.paid;
        return acc;
      },
      { open: 0, inprogress: 0, resolved: 0, paid: 0 }
    );
  }, [data]);

  const resolutionsInPeriod = useMemo<ResolutionRow[]>(() => {
    const { start, end } = periodWindow(period);
    const s = start.getTime();
    const e = end.getTime();
    return ALL_RESOLUTIONS.filter((r) => {
      const t = new Date(r.resolvedAt).getTime();
      return t >= s && t <= e;
    }).sort(
      (a, b) =>
        new Date(b.resolvedAt).getTime() - new Date(a.resolvedAt).getTime()
    );
  }, [period]);

  const avgResolutionMs = useMemo(() => {
    if (resolutionsInPeriod.length === 0) return 0;
    const total = resolutionsInPeriod.reduce(
      (sum, r) => sum + r.resolutionMs,
      0
    );
    return total / resolutionsInPeriod.length;
  }, [resolutionsInPeriod]);

  return (
    <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Insurance Analytics
        </h1>
        <p className="text-muted-foreground text-sm">
          Track claim lifecycle volume and time-to-resolution across open,
          in-progress, resolved, and paid states.
        </p>
      </header>

      <KpiCards
        totals={totals}
        avgResolutionMs={avgResolutionMs}
        resolvedCount={resolutionsInPeriod.length}
      />

      <ClaimsByStateChart
        data={data}
        period={period}
        onPeriodChange={setPeriod}
      />

      <CashPaidComparison />

      <ResolutionTable rows={resolutionsInPeriod} period={period} />
    </div>
  );
}
