"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ChevronDown, Filter, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared";
import { SettlementCardSkeleton } from "@/components/skeletons";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { formatCurrency } from "@/utils/currency";

export interface SettlementHistoryItem {
  id: string;
  fromUserId: string;
  fromUserName: string | null;
  fromUserImage: string | null;
  toUserId: string;
  toUserName: string | null;
  amountCents: number;
  date: string;
  note: string | null;
}

interface Props {
  settlements: SettlementHistoryItem[];
  currency: string;
  settlementCount: number;
  settlementPage: number;
  settlementPageCount: number;
  groupId: string;
  loading?: boolean;
}

export function GroupSettlementsCard({
  settlements = [],
  currency = "USD",
  settlementCount = 0,
  settlementPage = 1,
  settlementPageCount = 1,
  groupId = "",
  loading = false,
}: Partial<Props>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [personFilter, setPersonFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const filtered = settlements.filter((item) => {
    const person = personFilter.trim().toLocaleLowerCase();
    if (
      person &&
      !`${item.fromUserName ?? ""} ${item.toUserName ?? ""}`
        .toLocaleLowerCase()
        .includes(person)
    )
      return false;
    const date = item.date.slice(0, 10);
    if (fromDate && date < fromDate) return false;
    if (toDate && date > toDate) return false;
    return true;
  });
  const goToPage = (page: number) => {
    if (page < 1 || page > settlementPageCount || page === settlementPage)
      return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("settlementPage", String(page));
    startTransition(() =>
      router.push(`/groups/${groupId}?${params.toString()}`),
    );
  };
  const pages =
    settlementPageCount <= 5
      ? Array.from({ length: settlementPageCount }, (_, i) => i + 1)
      : settlementPage <= 3
        ? [1, 2, 3]
        : Array.from(
            new Set([
              1,
              settlementPage - 1,
              settlementPage,
              Math.min(settlementPage + 1, settlementPageCount),
            ]),
          );
  const dateClass =
    "h-9 w-full rounded-lg border border-(--text-dim)/50 bg-(--bg-active) px-3 text-xs text-(--text-primary) [color-scheme:light] dark:[color-scheme:dark]";

  return (
    <Card className="w-full rounded-xl border border-(--text-dim)/50 bg-(--bg-sidebar) text-(--text-primary) ring-0">
      <CardHeader className="flex-row items-center justify-between gap-4 border-b border-(--text-dim)/25 pb-4">
        <div className="flex min-w-0 items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFiltersOpen((value) => !value)}
            aria-expanded={filtersOpen}
            className="h-9 gap-2 border-(--text-dim)/50 bg-(--bg-active) px-4 text-(--text-secondary)"
          >
            <Filter className="h-4 w-4" />
            Filters
          </Button>
          <div>
            <CardTitle className="text-2xl font-bold text-primary">
              Settlement history
            </CardTitle>
            <p className="mt-0.5 text-sm text-(--text-dim)">
              {settlementCount} settlements
            </p>
          </div>
        </div>
      </CardHeader>
      {filtersOpen && (
        <div
          className="grid grid-cols-2 gap-2.5 border-b border-(--text-dim)/25 px-5 py-4 sm:grid-cols-3"
          role="group"
          aria-label="Filter settlements"
        >
          <label className="space-y-1.5 text-xs font-medium text-(--text-secondary)">
            <span>Person</span>
            <input
              className={dateClass}
              type="search"
              placeholder="Sender or recipient"
              value={personFilter}
              onChange={(e) => setPersonFilter(e.target.value)}
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-(--text-secondary)">
            <span>From</span>
            <input
              className={dateClass}
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-(--text-secondary)">
            <span>To</span>
            <input
              className={dateClass}
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => setToDate(e.target.value)}
            />
          </label>
        </div>
      )}
      <CardContent className="p-0">
        {loading ? (
          <SettlementCardSkeleton />
        ) : pending ? (
          <div
            role="status"
            className="flex min-h-40 items-center justify-center gap-2 text-sm text-(--text-secondary)"
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading settlements...
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-(--text-secondary)">
            {settlements.length
              ? "No settlements match these filters."
              : "No settlements yet."}
          </div>
        ) : (
          <div className="divide-y divide-(--bg-active)">
            {filtered.map((item) => (
              <details
                key={item.id}
                className="group transition-colors open:bg-(--bg-active)/50"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 transition-colors hover:bg-(--bg-active)/60 [&::-webkit-details-marker]:hidden">
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-(--text-dim)/50 bg-(--bg-surface) text-emerald-400">
                      <ArrowRight className="h-6 w-6" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-base font-medium">
                        {item.fromUserName || "Unknown member"} paid{" "}
                        {item.toUserName || "Unknown member"}
                      </p>
                      <div className="flex items-center gap-2.5 text-sm text-(--text-secondary)">
                        <UserAvatar
                          src={item.fromUserImage}
                          name={item.fromUserName}
                          className="h-6 w-6"
                        />
                        <span className="text-(--text-muted)">
                          {new Date(item.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-xl font-semibold tracking-tight text-(--accent-green)">
                      {formatCurrency(item.amountCents, currency)}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center text-(--text-muted)">
                      <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" />
                    </span>
                  </div>
                </summary>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-(--text-dim)/20 px-5 py-4 pl-[5.5rem] text-sm sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-(--text-muted)">Type</p>
                    <p className="mt-1">Settlement</p>
                  </div>
                  <div>
                    <p className="text-xs text-(--text-muted)">From</p>
                    <p className="mt-1">
                      {item.fromUserName || "Unknown member"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-(--text-muted)">To</p>
                    <p className="mt-1">
                      {item.toUserName || "Unknown member"}
                    </p>
                  </div>
                  {item.note && (
                    <div className="col-span-2 sm:col-span-3">
                      <p className="text-xs text-(--text-muted)">Note</p>
                      <p className="mt-1">{item.note}</p>
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        )}
      </CardContent>
      {settlementPageCount > 1 && (
        <Pagination className="mx-0 w-full border-t border-(--text-dim)/25 px-5 py-3">
          <PaginationContent className="flex-wrap justify-center gap-1">
            <PaginationItem>
              <PaginationPrevious
                href={`/groups/${groupId}?settlementPage=${settlementPage - 1}`}
                aria-disabled={settlementPage <= 1 || pending}
                className={
                  settlementPage <= 1 || pending
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
                onClick={(e) => {
                  e.preventDefault();
                  goToPage(settlementPage - 1);
                }}
              />
            </PaginationItem>
            {pages.map((page, index) => (
              <PaginationItem key={page}>
                {index > 0 && page - pages[index - 1] > 1 && (
                  <PaginationEllipsis />
                )}
                <PaginationLink
                  href={`/groups/${groupId}?settlementPage=${page}`}
                  isActive={page === settlementPage}
                  onClick={(e) => {
                    e.preventDefault();
                    goToPage(page);
                  }}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href={`/groups/${groupId}?settlementPage=${settlementPage + 1}`}
                aria-disabled={settlementPage >= settlementPageCount || pending}
                className={
                  settlementPage >= settlementPageCount || pending
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
                onClick={(e) => {
                  e.preventDefault();
                  goToPage(settlementPage + 1);
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </Card>
  );
}
