import {
  eachDayOfInterval,
  eachMonthOfInterval,
  eachQuarterOfInterval,
  endOfDay,
  endOfMonth,
  endOfQuarter,
  format,
  startOfDay,
  startOfMonth,
  startOfQuarter,
  subDays,
  subMonths,
  subQuarters,
} from "date-fns";

import { mockClaims } from "./mockClaims";
import { STATE_KEYS, type StateKey } from "./chartConfig";

export type Period = "7d" | "monthly" | "quarterly";

export const PERIOD_LABEL: Record<Period, string> = {
  "7d": "Last 7 days",
  monthly: "Last 12 months",
  quarterly: "Last 4 quarters",
};

export type Bucket = { label: string } & Record<StateKey, number>;

function latestClaimDate(): Date {
  let max = 0;
  for (const c of mockClaims) {
    const t = new Date(c.timestamp).getTime();
    if (t > max) max = t;
  }
  return new Date(max);
}

export function periodWindow(period: Period): { start: Date; end: Date } {
  const anchor = latestClaimDate();
  if (period === "7d") {
    return { start: startOfDay(subDays(anchor, 6)), end: endOfDay(anchor) };
  }
  if (period === "monthly") {
    return {
      start: startOfMonth(subMonths(anchor, 11)),
      end: endOfMonth(anchor),
    };
  }
  return {
    start: startOfQuarter(subQuarters(anchor, 3)),
    end: endOfQuarter(anchor),
  };
}

export function bucketsFor(period: Period): Bucket[] {
  const { start, end } = periodWindow(period);

  let ranges: Array<{ start: Date; end: Date; label: string }>;
  if (period === "7d") {
    ranges = eachDayOfInterval({ start, end }).map((d) => ({
      start: startOfDay(d),
      end: endOfDay(d),
      label: format(d, "MMM d"),
    }));
  } else if (period === "monthly") {
    ranges = eachMonthOfInterval({ start, end }).map((d) => ({
      start: startOfMonth(d),
      end: endOfMonth(d),
      label: format(d, "MMM yyyy"),
    }));
  } else {
    ranges = eachQuarterOfInterval({ start, end }).map((d) => ({
      start: startOfQuarter(d),
      end: endOfQuarter(d),
      label: `Q${format(d, "q yyyy")}`,
    }));
  }

  return ranges.map(({ start: s, end: e, label }) => {
    const bucket: Bucket = {
      label,
      open: 0,
      inprogress: 0,
      resolved: 0,
      paid: 0,
    };
    const sMs = s.getTime();
    const eMs = e.getTime();
    for (const claim of mockClaims) {
      const t = new Date(claim.timestamp).getTime();
      if (t >= sMs && t <= eMs) {
        bucket[STATE_KEYS[claim.state]] += 1;
      }
    }
    return bucket;
  });
}
