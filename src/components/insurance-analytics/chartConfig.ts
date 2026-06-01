import type { ChartConfig } from "@/components/ui/chart";
import type { ClaimState } from "./mockClaims";

export type StateKey = "open" | "inprogress" | "resolved" | "paid";

export const STATE_KEYS: Record<ClaimState, StateKey> = {
  "Claim Open": "open",
  "Claim Inprogress": "inprogress",
  "Claim Resolved": "resolved",
  "Payment Received": "paid",
};

// Global chart palette tokens defined in globals.css. Use these directly when
// rendering swatches outside the ChartContainer scope — the ChartContainer's
// own --color-<key> custom properties only exist inside the chart's subtree.
export const STATE_COLORS: Record<StateKey, string> = {
  open: "var(--chart-1)",
  inprogress: "var(--chart-2)",
  resolved: "var(--chart-3)",
  paid: "var(--chart-4)",
};

export const chartConfig: ChartConfig = {
  open: { label: "Claim Open", color: STATE_COLORS.open },
  inprogress: { label: "Claim Inprogress", color: STATE_COLORS.inprogress },
  resolved: { label: "Claim Resolved", color: STATE_COLORS.resolved },
  paid: { label: "Payment Received", color: STATE_COLORS.paid },
};
