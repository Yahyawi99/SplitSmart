"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { HandCoins, Plus } from "lucide-react";
import { formatCurrency } from "@/utils/currency";
import { AddExpenseDialog, SettleUpDialog } from "@/components/dialogs";
import { GeneralInfoSkeleton } from "@/components/skeletons";
import type { GroupMemberInfo } from "@/types/group";
import { AddMemberDialog } from "@/components/dialogs/AddMemberDialog";

interface GeneralInfoProps {
  title: string;
  groupId: string;
  description: string | null;
  totalSpentCents: number;
  expenseCount: number;
  currency: string;
  members: GroupMemberInfo[];
  loading?: boolean;
  currentUserId?: string;
  settlementSuggestions?: Array<{ fromUserId: string; fromUserName: string; toUserId: string; toUserName: string; amountCents: number }>;
}

export function GeneralInfo({
  title = "Untitled Group",
  groupId,
  description = null,
  totalSpentCents = 0,
  expenseCount = 0,
  currency = "USD",
  members = [],
  loading = false,
  currentUserId,
  settlementSuggestions = [],
}: Partial<GeneralInfoProps>) {
  const router = useRouter();
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [settlementOpen, setSettlementOpen] = useState(false);
  const [memberOpen, setMemberOpen] = useState(false);
  if (loading) {
    return <GeneralInfoSkeleton />;
  }

  return (
    <div className="w-full bg-(--bg-base) text-(--text-primary) ">
      <div className="px-4 mb-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            {description && (
              <p className="mt-1 text-sm text-(--text-secondary)">
                {description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              onClick={() => setSettlementOpen(true)}
              className="cursor-pointer border-(--text-dim)/50 bg-transparent text-(--text-primary) hover:bg-(--bg-active) hover:text-(--text-primary)"
            >
              <HandCoins className="h-4 w-4" />
              Settle up
            </Button>
            <Button
              onClick={() => setExpenseOpen(true)}
              className="h-9 cursor-pointer rounded-lg bg-(--accent-btn) hover:bg-(--accent-btn-hover)/75 text-(--text-primary) px-4 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              Add expense
            </Button>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-6 text-sm">
          <div className="flex items-center gap-1.5 text-(--text-secondary)">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <rect x="3" y="6" width="18" height="12" rx="2" />
              <path d="M3 10h18" />
              <path d="M7 15h.01" />
            </svg>
            <span className="font-semibold text-(--text-primary)">
              {formatCurrency(totalSpentCents, currency)}
            </span>
            <span>total spent</span>
          </div>

          <div className="text-(--text-secondary)">
            <span className="font-semibold text-(--text-primary)">
              {expenseCount}
            </span>{" "}
            expenses
          </div>

          <div className="flex items-center">
            <div className="flex -space-x-2">
              {members.map((member) => (
                <UserAvatar
                  key={member.id}
                  src={member.image}
                  name={member.name}
                  className="h-7 w-7 border-2 border-(--bg-base)"
                />
              ))}
            </div>
            <span className="ml-3 text-(--text-secondary)">
              {members.length} members
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Add member"
              onClick={() => setMemberOpen(true)}
              className="ml-2 h-7 gap-1 border-(--text-dim)/50 bg-transparent px-2 text-xs text-(--text-primary)"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>
        </div>
      </div>
      <AddExpenseDialog
        open={expenseOpen}
        onOpenChange={setExpenseOpen}
        initialGroupId={groupId}
        onSaved={() => router.refresh()}
      />
      <SettleUpDialog
        open={settlementOpen}
        onOpenChange={setSettlementOpen}
        initialGroupId={groupId}
        currentUserId={currentUserId}
        suggestions={settlementSuggestions}
        onSaved={() => router.refresh()}
      />
      {groupId && (
        <AddMemberDialog
          open={memberOpen}
          onOpenChange={setMemberOpen}
          groupId={groupId}
          onSaved={() => router.refresh()}
        />
      )}
    </div>
  );
}

