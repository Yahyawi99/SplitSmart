import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function GeneralInfoSkeleton() {
  return <div className="w-full bg-(--bg-base) text-(--text-primary)"><div className="mb-5 px-4"><div className="flex items-start justify-between gap-4"><div className="flex flex-col gap-2"><Skeleton className="h-6 w-3/4" /><Skeleton className="h-4 w-1/2" /></div><div className="flex shrink-0 items-center gap-2"><Skeleton className="h-9 w-20" /><Skeleton className="h-9 w-20" /></div></div><div className="mt-4 flex items-center gap-6 text-sm"><Skeleton className="h-8 w-48" /><Skeleton className="h-8 w-24" /><div className="flex items-center"><div className="flex -space-x-2">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-7 w-7 rounded-full" />)}</div><Skeleton className="ml-3 h-4 w-24" /></div></div></div></div>;
}

export function ExpensesCardSkeleton() {
  return <Card className="w-full rounded-xl border border-(--text-dim)/50 bg-(--bg-sidebar)"><CardHeader className="border-b border-(--text-dim)/25 pb-4"><div className="flex items-center justify-between"><Skeleton className="h-9 w-28" /><Skeleton className="h-10 w-32" /></div></CardHeader><CardContent className="divide-y divide-(--bg-active) p-0">{[1, 2, 3].map((i) => <div key={i} className="flex items-center gap-4 p-5"><Skeleton className="h-12 w-12 rounded-xl" /><div className="flex-1 space-y-2"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-4 w-1/3" /></div><Skeleton className="h-6 w-24" /></div>)}</CardContent></Card>;
}

export function SettlementCardSkeleton() {
  return <Card className="w-full rounded-xl border border-(--text-dim)/50 bg-(--bg-sidebar)"><CardHeader className="border-b border-(--text-dim)/25 pb-4"><div className="flex items-center justify-between"><Skeleton className="h-9 w-28" /><Skeleton className="h-8 w-24" /></div></CardHeader><CardContent className="divide-y divide-(--bg-active) p-0">{[1, 2, 3].map((i) => <div key={i} className="flex items-center gap-4 p-5"><Skeleton className="h-12 w-12 rounded-xl" /><div className="flex-1 space-y-2"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-4 w-1/3" /></div><Skeleton className="h-6 w-24" /></div>)}</CardContent></Card>;
}

export function BalanceCardSkeleton() {
  return <Card className="w-full rounded-xl border border-(--text-dim)/50 bg-(--bg-sidebar)"><CardContent><div className="flex items-start gap-4"><Skeleton className="h-10 w-10 rounded-lg" /><div><Skeleton className="h-4 w-24" /><Skeleton className="mt-1 h-6 w-48" /><Skeleton className="mt-1 h-3 w-64" /></div></div><div className="mt-6 grid grid-cols-2 gap-4 border-t border-(--text-dim)/25 pt-4"><Skeleton className="h-8 w-32" /><Skeleton className="h-8 w-32" /></div></CardContent></Card>;
}

export function GroupSummaryCardSkeleton() {
  return <CardContent className="space-y-5 p-5"><Skeleton className="h-5 w-36" /><Skeleton className="h-9 w-48" /><Skeleton className="h-4 w-32" /><div className="space-y-3 border-t border-(--text-dim)/25 pt-4">{[1, 2, 3].map((key) => <Skeleton key={key} className="h-10 w-full" />)}</div></CardContent>;
}

export function SuggestedSettlementsCardSkeleton() {
  return <Card className="w-full rounded-xl border border-(--text-dim)/50 bg-(--bg-sidebar)"><CardHeader className="pb-3"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-3 w-1/2" /></CardHeader><CardContent><div className="flex items-center justify-between rounded-lg bg-(--bg-active) p-3"><div className="flex items-center gap-3"><Skeleton className="h-8 w-8 rounded-full" /><div className="space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-32" /></div></div><Skeleton className="h-8 w-24" /></div></CardContent></Card>;
}
