import { ArrowRight, HandCoins } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/utils/currency";
import { getInitials } from "@/utils/initials";
import { getAvatarColor } from "@/utils/avatar-color";

export interface SettlementHistoryItem {
  id: string;
  fromUserId: string;
  fromUserName: string | null;
  toUserId: string;
  toUserName: string | null;
  amountCents: number;
  date: string;
  note: string | null;
}

interface GroupSettlementsCardProps {
  settlements: SettlementHistoryItem[];
  currency: string;
  loading?: boolean;
}

export function GroupSettlementsCard({
  settlements = [],
  currency = "USD",
  loading = false,
}: Partial<GroupSettlementsCardProps>) {
  return (
    <Card className="w-full rounded-xl border border-(--text-dim)/50 bg-(--bg-sidebar) text-(--text-primary) ring-0">
      <CardHeader className="flex-row items-center justify-between border-b border-(--text-dim)/25 pb-4">
        <CardTitle className="text-xl font-semibold">Settlement history</CardTitle>
        {!loading && <span className="rounded-full bg-(--bg-active) px-2.5 py-1 text-xs text-(--text-secondary)">{settlements.length}</span>}
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="space-y-4 p-5">
            {[1, 2, 3].map((key) => (
              <div key={key} className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1 space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-1/3" /></div>
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </div>
        ) : settlements.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-10 text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-(--bg-active) text-(--text-secondary)">
              <HandCoins className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium">No settlements yet</p>
            <p className="mt-1 max-w-xs text-xs text-(--text-secondary)">Payments recorded between group members will appear here.</p>
          </div>
        ) : (
          <div className="max-h-[26rem] divide-y divide-(--text-dim)/20 overflow-y-auto">
            {settlements.map((settlement) => (
              <article key={settlement.id} className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-(--bg-active)/50">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <Avatar className={`h-9 w-9 shrink-0 ${getAvatarColor(settlement.fromUserId)}`}>
                    <AvatarFallback className="text-xs font-semibold text-white">{getInitials(settlement.fromUserName)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex min-w-0 items-center gap-1.5 text-sm">
                      <span className="max-w-24 truncate font-medium sm:max-w-40">{settlement.fromUserName || "Unknown member"}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-(--text-muted)" />
                      <span className="max-w-24 truncate font-medium sm:max-w-40">{settlement.toUserName || "Unknown member"}</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-(--text-secondary)">
                      {new Date(settlement.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      {settlement.note && <span> · {settlement.note}</span>}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-semibold text-(--accent-green)">{formatCurrency(settlement.amountCents, currency)}</span>
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
