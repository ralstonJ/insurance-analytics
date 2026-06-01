"use client";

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
} from "@/components/ui/chart";

import { chartConfig } from "./chartConfig";
import { PeriodSelect } from "./PeriodSelect";
import { PERIOD_LABEL, type Bucket, type Period } from "./periods";

type Props = {
  data: Bucket[];
  period: Period;
  onPeriodChange: (next: Period) => void;
};

export function ClaimsByStateChart({ data, period, onPeriodChange }: Props) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>Claims by state</CardTitle>
          <CardDescription>{PERIOD_LABEL[period]}</CardDescription>
        </div>
        <PeriodSelect value={period} onChange={onPeriodChange} />
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[360px] w-full">
          <BarChart data={data} margin={{ left: 8, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="open" stackId="claims" fill="var(--color-open)" />
            <Bar
              dataKey="inprogress"
              stackId="claims"
              fill="var(--color-inprogress)"
            />
            <Bar
              dataKey="resolved"
              stackId="claims"
              fill="var(--color-resolved)"
            />
            <Bar
              dataKey="paid"
              stackId="claims"
              fill="var(--color-paid)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
