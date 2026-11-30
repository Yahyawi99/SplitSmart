import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowDownRight, ArrowUpRight, Users } from "lucide-react";
import { formatCurrency } from "@/utils/currency";
import { getInitials } from "@/utils/initials";
import { getAvatarColor } from "@/utils/avatar-color";

export interface GroupSummaryMember {
  id: string;
  name: string | null;
  balanceCents: number;
}

interface BalanceCardProps {
  totalSpentCents: number;
  expenseCount: number;
  members: GroupSummaryMember[];
  currency: string;
  currentUserId?: string;
  loading?: boolean;
}

export function BalanceCard({
  totalSpentCents = 0,
  expenseCount = 0,
  members = [],
  currency = "USD",
  currentUserId,
  loading = false,
}: Partial<BalanceCardProps>) {
  return (
    <Card className="w-full overflow-hidden rounded-xl border border-(--text-dim)/50 bg-(--bg-sidebar) text-(--text-primary) ring-0">
      {loading ? (
        <CardContent className="space-y-5 p-5">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-32" />
          <div className="space-y-3 border-t border-(--text-dim)/25 pt-4">
            {[1, 2, 3].map((key) => <Skeleton key={key} className="h-10 w-full" />)}
          </div>
        </CardContent>
      ) : (
        <>
          <CardHeader className="space-y-1 p-5 pb-4">
            <CardTitle className="text-lg font-semibold">Group summary</CardTitle>
            <p className="text-3xl font-bold tracking-tight">{formatCurrency(totalSpentCents, currency)}</p>
            <p className="text-sm text-(--text-secondary)">Total spent · {expenseCount} {expenseCount === 1 ? "expense" : "expenses"}</p>
          </CardHeader>
          <CardContent className="px-5 pb-4">
            <div className="space-y-1 border-t border-(--text-dim)/25 pt-3">
              {members.length ? members.map((member) => {
                const owes = member.balanceCents < 0;
                const settled = member.balanceCents === 0;
                const BalanceIcon = owes ? ArrowDownRight : ArrowUpRight;
                return (
                  <div key={member.id} className="flex items-center justify-between gap-3 rounded-lg px-1 py-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar className={`h-8 w-8 shrink-0 ${getAvatarColor(member.id)}`}>
                        <AvatarFallback className="text-xs font-semibold text-white">{getInitials(member.name)}</AvatarFallback>
                      </Avatar>
                      <span className="truncate text-sm font-medium">{member.name || "Unknown member"}{member.id === currentUserId && <span className="text-(--text-secondary)"> (You)</span>}</span>
                    </div>
                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${settled ? "bg-(--bg-active) text-(--text-secondary)" : owes ? "bg-rose-500/10 text-rose-500" : "bg-emerald-500/10 text-emerald-500"}`}>
                      {!settled && <BalanceIcon className="h-3.5 w-3.5" />}
                      {formatCurrency(Math.abs(member.balanceCents), currency)}
                    </span>
                  </div>
                );
              }) : (
                <div className="flex items-center gap-2 py-5 text-sm text-(--text-secondary)">
                  <Users className="h-4 w-4" /> No active members yet.
                </div>
              )}
            </div>
          </CardContent>
        </>
      )}
    </Card>
  );
}
