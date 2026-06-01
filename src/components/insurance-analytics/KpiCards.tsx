"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { STATE_COLORS, STATE_KEYS, type StateKey } from "./chartConfig";
import { CLAIM_STATES, formatDuration } from "./mockClaims";

export type StateTotals = Record<StateKey, number>;

type Props = {
  totals: StateTotals;
  avgResolutionMs: number;
  resolvedCount: number;
};

export function KpiCards({ totals, avgResolutionMs, resolvedCount }: Props) {
  const totalClaims =
    totals.open + totals.inprogress + totals.resolved + totals.paid;

  return (
    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
      <Card>
        <CardHeader>
          <CardDescription>Total claims</CardDescription>
          <CardTitle className="text-3xl font-semibold tabular-nums">
            {totalClaims.toLocaleString()}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className="h-1.5 w-full rounded-full"
            style={{ backgroundColor: "var(--primary)" }}
          />
        </CardContent>
      </Card>
      {CLAIM_STATES.map((state) => {
        const key = STATE_KEYS[state];
        return (
          <Card key={state}>
            <CardHeader>
              <CardDescription>{state}</CardDescription>
              <CardTitle className="text-3xl font-semibold tabular-nums">
                {totals[key].toLocaleString()}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="h-1.5 w-full rounded-full"
                style={{ backgroundColor: STATE_COLORS[key] }}
              />
            </CardContent>
          </Card>
        );
      })}
      <Card>
        <CardHeader>
          <CardDescription>Avg resolution time</CardDescription>
          <CardTitle className="text-3xl font-semibold tabular-nums">
            {resolvedCount > 0 ? formatDuration(avgResolutionMs) : "—"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">
            {resolvedCount} resolved in period
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
