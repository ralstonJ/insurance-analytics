"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  COMPARISON_YEARS,
  mockClaims,
  paymentsByPeriod,
} from "./mockClaims";

type Granularity = "monthly" | "quarterly";

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const QUARTER_LABELS = ["Q1", "Q2", "Q3", "Q4"];

const comparisonConfig: ChartConfig = {
  current: {
    label: `${COMPARISON_YEARS.current}`,
    color: "var(--chart-1)",
  },
  previous: {
    label: `${COMPARISON_YEARS.previous}`,
    color: "var(--chart-3)",
  },
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function formatCurrency(n: number): string {
  return currencyFormatter.format(n);
}

function formatAxisCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return `$${value}`;
}

export function CashPaidComparison() {
  const [granularity, setGranularity] = useState<Granularity>("monthly");

  const data = useMemo(() => {
    const current = paymentsByPeriod(
      mockClaims,
      COMPARISON_YEARS.current,
      granularity
    );
    const previous = paymentsByPeriod(
      mockClaims,
      COMPARISON_YEARS.previous,
      granularity
    );
    const labels = granularity === "monthly" ? MONTH_LABELS : QUARTER_LABELS;
    return labels.map((label, i) => ({
      label,
      current: current[i],
      previous: previous[i],
    }));
  }, [granularity]);

  const totals = useMemo(() => {
    const current = data.reduce((s, r) => s + r.current, 0);
    const previous = data.reduce((s, r) => s + r.previous, 0);
    const delta = previous === 0 ? null : (current - previous) / previous;
    return { current, previous, delta };
  }, [data]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>
            Cash paid out: {COMPARISON_YEARS.current} vs{" "}
            {COMPARISON_YEARS.previous}
          </CardTitle>
          <CardDescription>
            {formatCurrency(totals.current)} this year ·{" "}
            {formatCurrency(totals.previous)} last year
            {totals.delta !== null && (
              <span
                className={
                  totals.delta >= 0
                    ? "text-emerald-600"
                    : "text-rose-600"
                }
              >
                {" "}
                ({totals.delta >= 0 ? "+" : ""}
                {(totals.delta * 100).toFixed(1)}%)
              </span>
            )}
          </CardDescription>
        </div>
        <Select
          value={granularity}
          onValueChange={(v) => setGranularity(v as Granularity)}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="monthly">Monthly</SelectItem>
            <SelectItem value="quarterly">Quarterly</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <ChartContainer config={comparisonConfig} className="h-[360px] w-full">
          <BarChart data={data} margin={{ left: 8, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(v: number) => formatAxisCurrency(v)}
              width={60}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  indicator="dot"
                  formatter={(value, name, item) => (
                    <>
                      <div
                        className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: item.color }}
                      />
                      <div className="flex flex-1 items-center justify-between gap-4 leading-none">
                        <span className="text-muted-foreground">
                          {name === "current"
                            ? `${COMPARISON_YEARS.current}`
                            : `${COMPARISON_YEARS.previous}`}
                        </span>
                        <span className="text-foreground font-mono font-medium tabular-nums">
                          {formatCurrency(Number(value))}
                        </span>
                      </div>
                    </>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              dataKey="current"
              fill="var(--color-current)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="previous"
              fill="var(--color-previous)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
