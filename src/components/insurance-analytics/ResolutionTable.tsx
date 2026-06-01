"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { formatDuration, type ResolutionRow } from "./mockClaims";
import { PERIOD_LABEL, type Period } from "./periods";

const PAGE_SIZE = 10;

type Props = {
  rows: ResolutionRow[];
  period: Period;
};

export function ResolutionTable({ rows, period }: Props) {
  const [page, setPage] = useState(1);

  // Reset to page 1 when the filtered row set changes (e.g. period switch).
  useEffect(() => {
    setPage(1);
  }, [rows]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, rows.length);
  const visible = rows.slice(start, end);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resolution time per claim</CardTitle>
        <CardDescription>
          Claims resolved in {PERIOD_LABEL[period].toLowerCase()} — time from
          open to resolved.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="text-muted-foreground py-2 pr-4 font-medium">
                  Claim
                </th>
                <th className="text-muted-foreground py-2 pr-4 font-medium">
                  Opened
                </th>
                <th className="text-muted-foreground py-2 pr-4 font-medium">
                  Resolved
                </th>
                <th className="text-muted-foreground py-2 font-medium">
                  Resolution time
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id} className="border-b last:border-0">
                  <td className="py-2 pr-4 font-mono">{row.id}</td>
                  <td className="py-2 pr-4">
                    {format(new Date(row.openedAt), "MMM d, yyyy")}
                  </td>
                  <td className="py-2 pr-4">
                    {format(new Date(row.resolvedAt), "MMM d, yyyy")}
                  </td>
                  <td className="py-2 tabular-nums">
                    {formatDuration(row.resolutionMs)}
                  </td>
                </tr>
              ))}
              {Array.from({ length: PAGE_SIZE - visible.length }).map((_, i) => (
                <tr
                  key={`pad-${i}`}
                  aria-hidden="true"
                  className="border-b last:border-0"
                >
                  <td
                    className="bg-muted/40 py-2 pr-4"
                    colSpan={4}
                  >
                    &nbsp;
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 text-sm sm:flex-row sm:items-center">
          <p className="text-muted-foreground">
            {rows.length === 0
              ? "No claims resolved in this period."
              : `Showing ${start + 1}–${end} of ${rows.length}`}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
            >
              <ChevronLeftIcon className="size-4" />
              Previous
            </Button>
            <span className="text-muted-foreground tabular-nums">
              Page {safePage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
            >
              Next
              <ChevronRightIcon className="size-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
