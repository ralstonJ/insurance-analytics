export type ClaimState =
  | "Claim Open"
  | "Claim Inprogress"
  | "Claim Resolved"
  | "Payment Received";

export type Claim = {
  id: string;
  state: ClaimState;
  timestamp: string;
  /** Payout amount in USD. Only present on `Payment Received` events. */
  amount?: number;
};

const STATES: ClaimState[] = [
  "Claim Open",
  "Claim Inprogress",
  "Claim Resolved",
  "Payment Received",
];

// Fixed anchor so SSR and CSR produce identical output. Bump if you want the
// data window to slide forward.
const ANCHOR_MS = new Date("2026-06-01T12:00:00Z").getTime();
const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
// Wide enough that the previous calendar year has full coverage, enabling a
// meaningful year-over-year payout comparison.
const WINDOW_DAYS = 540;
const UNIQUE_CLAIMS = 240;

const ANCHOR_DATE = new Date(ANCHOR_MS);
export const COMPARISON_YEARS = {
  current: ANCHOR_DATE.getUTCFullYear(),
  previous: ANCHOR_DATE.getUTCFullYear() - 1,
};

function seeded(i: number): number {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function build(): Claim[] {
  const claims: Claim[] = [];

  for (let i = 0; i < UNIQUE_CLAIMS; i++) {
    const id = `CLM-${String(i + 1).padStart(4, "0")}`;

    const daysAgo = Math.floor(seeded(i + 1) * WINDOW_DAYS);
    const hour = Math.floor(seeded(i + 1001) * 24);
    const minute = Math.floor(seeded(i + 2001) * 60);
    const openTs =
      ANCHOR_MS - daysAgo * DAY_MS + hour * HOUR_MS + minute * 60_000;

    claims.push({
      id,
      state: "Claim Open",
      timestamp: new Date(openTs).toISOString(),
    });

    // ~85% move to Inprogress within 0–24h.
    if (seeded(i + 3001) < 0.85) {
      const inprogressOffset = Math.floor(seeded(i + 4001) * 24 * HOUR_MS);
      const inprogressTs = openTs + inprogressOffset;
      if (inprogressTs <= ANCHOR_MS) {
        claims.push({
          id,
          state: "Claim Inprogress",
          timestamp: new Date(inprogressTs).toISOString(),
        });

        // ~70% of those reach Resolved 1–10 days after Open.
        if (seeded(i + 5001) < 0.7) {
          const resolvedOffset = Math.floor(
            (1 + seeded(i + 6001) * 10) * DAY_MS
          );
          const resolvedTs = openTs + resolvedOffset;
          if (resolvedTs <= ANCHOR_MS) {
            claims.push({
              id,
              state: "Claim Resolved",
              timestamp: new Date(resolvedTs).toISOString(),
            });

            // ~80% of resolved claims see payment 1–5 days later.
            if (seeded(i + 7001) < 0.8) {
              const paidOffset = Math.floor(
                (1 + seeded(i + 8001) * 5) * DAY_MS
              );
              const paidTs = resolvedTs + paidOffset;
              if (paidTs <= ANCHOR_MS) {
                const amount = Math.round(500 + seeded(i + 9001) * 9500);
                claims.push({
                  id,
                  state: "Payment Received",
                  timestamp: new Date(paidTs).toISOString(),
                  amount,
                });
              }
            }
          }
        }
      }
    }
  }

  return claims;
}

export const mockClaims: Claim[] = build();
export const CLAIM_STATES = STATES;

export type ResolutionRow = {
  id: string;
  openedAt: string;
  resolvedAt: string;
  resolutionMs: number;
};

/**
 * For every claim that has both a "Claim Open" and a "Claim Resolved" event,
 * returns the time from first open to last resolve.
 */
export function resolutionRows(claims: Claim[]): ResolutionRow[] {
  const opens = new Map<string, number>();
  const resolves = new Map<string, number>();

  for (const c of claims) {
    const ts = new Date(c.timestamp).getTime();
    if (c.state === "Claim Open") {
      const prev = opens.get(c.id);
      if (prev === undefined || ts < prev) opens.set(c.id, ts);
    } else if (c.state === "Claim Resolved") {
      const prev = resolves.get(c.id);
      if (prev === undefined || ts > prev) resolves.set(c.id, ts);
    }
  }

  const rows: ResolutionRow[] = [];
  for (const [id, openTs] of opens) {
    const resolvedTs = resolves.get(id);
    if (resolvedTs !== undefined && resolvedTs >= openTs) {
      rows.push({
        id,
        openedAt: new Date(openTs).toISOString(),
        resolvedAt: new Date(resolvedTs).toISOString(),
        resolutionMs: resolvedTs - openTs,
      });
    }
  }
  return rows;
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "—";
  const days = Math.floor(ms / DAY_MS);
  const hours = Math.floor((ms % DAY_MS) / HOUR_MS);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) {
    const mins = Math.floor((ms % HOUR_MS) / 60_000);
    return `${hours}h ${mins}m`;
  }
  const mins = Math.floor(ms / 60_000);
  return `${mins}m`;
}

/**
 * Sum `Payment Received` amounts for a given calendar year, bucketed by month
 * (0–11) or quarter (0–3). Uses UTC to stay aligned with the deterministic
 * ISO timestamps in `mockClaims`.
 */
export function paymentsByPeriod(
  claims: Claim[],
  year: number,
  granularity: "monthly" | "quarterly"
): number[] {
  const buckets = new Array(granularity === "monthly" ? 12 : 4).fill(0);
  for (const c of claims) {
    if (c.state !== "Payment Received" || c.amount === undefined) continue;
    const d = new Date(c.timestamp);
    if (d.getUTCFullYear() !== year) continue;
    const idx =
      granularity === "monthly"
        ? d.getUTCMonth()
        : Math.floor(d.getUTCMonth() / 3);
    buckets[idx] += c.amount;
  }
  return buckets;
}
