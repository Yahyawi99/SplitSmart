"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CategoryAvatar, UserAvatar } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationEllipsis,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  SlidersHorizontal,
  Plus,
  Utensils,
  Landmark,
  ShoppingCart,
  Handshake,
  ChevronRight,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { formatCurrency } from "@/utils/currency";
import type { ActivityItem } from "@/types/activity";
import { AddExpenseDialog } from "@/components/dialogs";

const ACTIVITY_ICONS: Record<string, React.ElementType> = {
  "Convenience store runs (accumulated)": ShoppingCart,
  paid: Handshake,
  entry: Landmark,
  dinner: Utensils,
  "food tour": Utensils,
  default: ShoppingCart,
};

function resolveIcon(title: string): React.ElementType {
  for (const [keyword, Icon] of Object.entries(ACTIVITY_ICONS)) {
    if (title.toLowerCase().includes(keyword.toLowerCase())) {
      return Icon;
    }
  }
  return ACTIVITY_ICONS.default;
}

interface ActivityCardProps {
  items: ActivityItem[];
  expenseCount: number;
  expensePage: number;
  expensePageCount: number;
  settlementCount: number;
  loading?: boolean;
  groupId?: string;
}

export function ActivityCard({
  items = [],
  expenseCount = 0,
  expensePage = 1,
  expensePageCount = 1,
  settlementCount = 0,
  loading = false,
  groupId,
}: Partial<ActivityCardProps>) {
  const router = useRouter();
  const [isPagePending, startPageTransition] = useTransition();
  const [categoryFilter, setCategoryFilter] = useState("");
  const [payerFilter, setPayerFilter] = useState("");
  const [includesFilter, setIncludesFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const expenseItems = items.filter((item) => item.type === "expense");
  const categories = [...new Set(expenseItems.map((item) => item.category).filter((value): value is string => Boolean(value)))].sort();
  const payers = [...new Map(items.flatMap((item) => item.user ? [[item.user.id, item.user.name || "Unknown member"]] : []).map(([id, name]) => [id, { id, name }])).values()];
  const includedMembers = [...new Map(expenseItems.flatMap((item) => item.type === "expense" ? item.includedMembers ?? [] : []).map((member) => [member.id, member])).values()]
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  const filteredItems = items.filter((item) => {
    if (fromDate && item.dateISO < fromDate) return false;
    if (toDate && item.dateISO > toDate) return false;
    if (payerFilter && item.user?.id !== payerFilter) return false;
    if (categoryFilter && (item.type !== "expense" || item.category !== categoryFilter)) return false;
    if (includesFilter && (item.type !== "expense" || !item.includedMembers?.some((member) => member.id === includesFilter))) return false;
    return true;
  });
  const selectClassName = "h-9 w-full appearance-none rounded-lg border border-(--text-dim)/50 bg-(--bg-active) px-3 pr-9 text-xs text-(--text-primary) outline-none transition focus:border-[#fb923c] focus:ring-2 focus:ring-[#fb923c]/20";
  const dateClassName = "h-9 w-full min-w-0 rounded-lg border border-(--text-dim)/50 bg-(--bg-active) px-3 text-xs text-(--text-primary) outline-none transition focus:border-[#fb923c] focus:ring-2 focus:ring-[#fb923c]/20 [color-scheme:light] dark:[color-scheme:dark]";
  const filterCount = [categoryFilter, payerFilter, includesFilter, fromDate, toDate].filter(Boolean).length;
  const goToExpensePage = (page: number) => {
    if (!groupId || page < 1 || page > expensePageCount || page === expensePage) return;
    startPageTransition(() => router.push(`/groups/${groupId}?expensePage=${page}`));
  };
  const visiblePages = expensePageCount <= 5
    ? Array.from({ length: expensePageCount }, (_, index) => index + 1)
    : expensePage <= 3
      ? [1, 2, 3]
      : Array.from(new Set([1, expensePage - 1, expensePage, Math.min(expensePage + 1, expensePageCount)]));
  if (loading) {
    return (
      <Card className="w-full bg-(--bg-sidebar) border border-(--text-dim)/50 text-primary ring-0 rounded-xl ">
        <CardHeader className="border-b border-(--text-dim)/25 pb-4">
          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <Button
                variant="outline"
                size="sm"
                className="bg-(--bg-active) border-(--text-dim)/50  text-(--text-secondary) gap-2 h-9 px-4 cursor-pointer"
                disabled
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </Button>
              <div>
                <CardTitle className="text-2xl font-bold text-primary">
                  Activity
                </CardTitle>
                <p className="text-sm text-(--text-dim) mt-0.5">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-4 w-1/4 mt-1" />
                  <Skeleton className="h-4 w-1/3 mt-1" />
                </p>
              </div>
            </div>
            <Button
              size="sm"
              className="bg-(--accent-btn) hover:bg-(--accent-btn-hover)/75 text-primary gap-2 h-10 px-5 rounded-lg text-sm font-semibold cursor-pointer"
              disabled
            >
              <Plus className="h-4 w-4" />
              New expense
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-(--bg-active)">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between p-5 gap-4"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-(--text-dim)/50 bg-(--bg-surface)">
                    <Skeleton className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <Skeleton className="h-5 w-1/2" />
                    <div className="flex items-center gap-2.5 text-sm text-(--text-secondary)">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-8" />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Skeleton className="h-6 w-32" />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 cursor-pointer text-(--text-muted) hover:bg-transparent hover:text-(--text-primary)"
                    disabled
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full bg-(--bg-sidebar) border border-(--text-dim)/50 text-primary ring-0 rounded-xl ">
      <CardHeader className="border-b border-(--text-dim)/25 pb-4">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <Button
              variant="outline"
              size="sm"
              className="bg-(--bg-active) border-(--text-dim)/50  text-(--text-secondary) gap-2 h-9 px-4 cursor-pointer"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters{filterCount > 0 ? ` (${filterCount})` : ""}
            </Button>
            <div>
              <CardTitle className="text-2xl font-bold text-primary">
                Activity
              </CardTitle>
              <p className="text-sm text-(--text-dim) mt-0.5">
                {expenseCount} expenses <span className="mx-1.5">•</span> {settlementCount} settlements
              </p>
            </div>
          </div>
          <Button
            size="sm"
            className="bg-[#fb923c] hover:bg-[#fdab68] text-[#1a1208] gap-2 h-10 px-5 rounded-lg text-sm font-semibold cursor-pointer"
            onClick={() => setExpenseOpen(true)}
          >
            <Plus className="h-4 w-4" />
            New expense
          </Button>
        </div>
      </CardHeader>

      {filtersOpen && (
        <div className="grid grid-cols-2 gap-2.5 border-b border-(--text-dim)/25 px-5 py-4 sm:grid-cols-3 xl:grid-cols-5" role="group" aria-label="Filter activity">
          <label className="min-w-0 space-y-1.5 text-xs font-medium text-(--text-secondary)">
            <span>Category</span>
            <span className="relative block"><select className={selectClassName} value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option value="">All categories</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-(--text-muted)" /></span>
          </label>
          <label className="min-w-0 space-y-1.5 text-xs font-medium text-(--text-secondary)">
            <span>Paid by</span>
            <span className="relative block"><select className={selectClassName} value={payerFilter} onChange={(event) => setPayerFilter(event.target.value)}>
              <option value="">Anyone</option>{payers.map((payer) => <option key={payer.id} value={payer.id}>{payer.name}</option>)}
            </select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-(--text-muted)" /></span>
          </label>
          <label className="min-w-0 space-y-1.5 text-xs font-medium text-(--text-secondary)">
            <span>Includes</span>
            <span className="relative block"><select className={selectClassName} value={includesFilter} onChange={(event) => setIncludesFilter(event.target.value)}>
              <option value="">Anyone</option>{includedMembers.map((member) => <option key={member.id} value={member.id}>{member.name || "Unknown member"}</option>)}
            </select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-(--text-muted)" /></span>
          </label>
          <label className="min-w-0 space-y-1.5 text-xs font-medium text-(--text-secondary)">
            <span>From</span><input aria-label="From date" className={dateClassName} type="date" value={fromDate} max={toDate || undefined} onChange={(event) => setFromDate(event.target.value)} />
          </label>
          <label className="min-w-0 space-y-1.5 text-xs font-medium text-(--text-secondary)">
            <span>To</span><input aria-label="To date" className={dateClassName} type="date" value={toDate} min={fromDate || undefined} onChange={(event) => setToDate(event.target.value)} />
          </label>
        </div>
      )}

      <CardContent className="p-0">
        {isPagePending ? (
          <div role="status" aria-live="polite" className="flex min-h-40 items-center justify-center gap-2 text-sm text-(--text-secondary)">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading expenses...
          </div>
        ) : <div className="divide-y divide-(--bg-active)">
          {filteredItems.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-(--text-secondary)">{filterCount ? "No activity matches these filters." : "No activity yet."}</p>
          ) : filteredItems.map((item) => {
            const Icon = resolveIcon(item.title);
            const isSettlement = item.type === "settlement";
            const user = item.user;

            return (
              <details
                key={item.id}
                className="group transition-colors open:bg-(--bg-active)/50"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 transition-colors hover:bg-(--bg-active)/60 [&::-webkit-details-marker]:hidden">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  {isSettlement ? (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-(--text-dim)/50 bg-(--bg-surface) text-emerald-400">
                      <Icon className="h-6 w-6" strokeWidth={1.5} />
                    </div>
                  ) : (
                    <CategoryAvatar category={item.category} className="h-12 w-12 rounded-xl" />
                  )}

                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="truncate text-base font-medium text-(--text-primary)">
                      {item.title}
                    </p>
                    <div className="flex items-center gap-2.5 text-sm text-(--text-secondary)">
                      {user && (
                        <>
                          <UserAvatar src={user.image} name={user.name} className="h-6 w-6" />
                          <span className="font-medium text-(--text-primary)">
                            {user.name}
                          </span>
                          <span className="text-(--text-dim)">•</span>
                        </>
                      )}

                      {isSettlement && (
                        <Badge
                          variant="secondary"
                          className="rounded-md border border-(--accent-green)/30 bg-(--accent-green)/10 px-2 py-0.5 text-xs font-medium text-(--accent-green)"
                        >
                          Settlement
                        </Badge>
                      )}

                      {item.type === "expense" && item.badge && (
                        <Badge
                          variant="secondary"
                          className="rounded-md border border-(--text-dim)/50 bg-(--bg-active) px-2 py-0.5 text-xs font-medium text-(--text-secondary)"
                        >
                          {item.badge}
                        </Badge>
                      )}

                      <span className="text-(--text-muted)">{item.date}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-xl font-semibold tracking-tight ${isSettlement ? "text-(--accent-green)" : "text-(--text-primary)"}`}
                  >
                    {formatCurrency(item.amountCents, item.currency)}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center text-(--text-muted)">
                    <ChevronRight className="h-5 w-5 transition-transform group-open:rotate-90" />
                  </span>
                </div>
                </summary>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-(--text-dim)/20 px-5 py-4 pl-[5.5rem] text-sm sm:grid-cols-3">
                  <div><p className="text-xs text-(--text-muted)">Type</p><p className="mt-1 text-(--text-primary)">{isSettlement ? "Settlement" : "Expense"}</p></div>
                  <div><p className="text-xs text-(--text-muted)">Date</p><p className="mt-1 text-(--text-primary)">{item.date}</p></div>
                  {item.type === "expense" && <>
                    <div><p className="text-xs text-(--text-muted)">Category</p><p className="mt-1 capitalize text-(--text-primary)">{item.category || "Uncategorized"}</p></div>
                    <div><p className="text-xs text-(--text-muted)">Split method</p><p className="mt-1 capitalize text-(--text-primary)">{item.badge || "Equal"}</p></div>
                    <div><p className="text-xs text-(--text-muted)">Shared with</p><p className="mt-1 text-(--text-primary)">{item.splitCount ?? 0} members</p></div>
                    <div className="col-span-2 sm:col-span-3"><p className="text-xs text-(--text-muted)">Included members</p><div className="mt-2 flex flex-wrap gap-2">{item.includedMembers?.length ? item.includedMembers.map((member) => <span key={member.id} className="inline-flex items-center gap-1.5 rounded-full border border-(--text-dim)/30 bg-(--bg-sidebar) px-2.5 py-1 text-xs text-(--text-primary)"><UserAvatar src={member.image} name={member.name} className="h-5 w-5" />{member.name || "Unknown member"}</span>) : <span className="text-(--text-primary)">No members listed</span>}</div></div>
                  </>}
                </div>
              </details>
            );
          })}
        </div>}
      </CardContent>
      {expensePageCount > 1 && groupId && (
        <Pagination className="mx-0 w-full border-t border-(--text-dim)/25 px-5 py-3">
          <PaginationContent className="flex-wrap justify-center gap-1">
            <PaginationItem>
              <PaginationPrevious
                href={`/groups/${groupId}?expensePage=${expensePage - 1}`}
                aria-disabled={expensePage <= 1 || isPagePending}
                tabIndex={expensePage <= 1 || isPagePending ? -1 : undefined}
                className={expensePage <= 1 || isPagePending ? "pointer-events-none opacity-50" : "cursor-pointer"}
                onClick={(event) => { event.preventDefault(); goToExpensePage(expensePage - 1); }}
              />
            </PaginationItem>
            {visiblePages.map((page, index) => (
              <PaginationItem key={page}>
                {index > 0 && page - visiblePages[index - 1] > 1 && <PaginationEllipsis />}
                <PaginationLink
                  href={`/groups/${groupId}?expensePage=${page}`}
                  isActive={page === expensePage}
                  aria-label={`Go to page ${page}`}
                  onClick={(event) => { event.preventDefault(); goToExpensePage(page); }}
                  className={isPagePending ? "pointer-events-none opacity-50" : "cursor-pointer"}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href={`/groups/${groupId}?expensePage=${expensePage + 1}`}
                aria-disabled={expensePage >= expensePageCount || isPagePending}
                tabIndex={expensePage >= expensePageCount || isPagePending ? -1 : undefined}
                className={expensePage >= expensePageCount || isPagePending ? "pointer-events-none opacity-50" : "cursor-pointer"}
                onClick={(event) => { event.preventDefault(); goToExpensePage(expensePage + 1); }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
      {groupId && <AddExpenseDialog open={expenseOpen} onOpenChange={setExpenseOpen} initialGroupId={groupId} onSaved={() => router.refresh()} />}
    </Card>
  );
}
