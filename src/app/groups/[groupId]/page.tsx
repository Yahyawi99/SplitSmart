import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/database/prisma";
import {
  GeneralInfo,
  ActivityCard,
  BalanceCard,
  GroupSummaryCard,
  GroupSettlementsCard,
  SuggestedSettlementsCard,
  MemberContributionChart,
  SpendingByCategoryCharts,
  SpendingOverTimeChart,
} from "@/components/main";
import { Header } from "@/components/shared";
import { getInitials } from "@/utils/initials";
import { mapGroupToActivityItems, calculateUserBalance } from "@/utils/group-mapping";
import type { GroupMemberInfo } from "@/types/group";

export default async function GroupPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });
  
  if (!session?.user) {
    redirect("/auth/sign-in");
  }

  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId: session.user.id } },
    select: { active: true },
  });

  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: {
      members: {
        include: { user: true },
        where: { active: true },
      },
      expenses: {
        include: {
          payer: true,
          splits: { include: { user: { select: { name: true } } } },
        },
        orderBy: { date: "desc" },
      },
      settlements: {
        include: {
          sender: true,
          receiver: true,
        },
        orderBy: { date: "desc" },
      },
    },
  });

  const totalSpentCents = group?.expenses.reduce(
    (sum, e) => sum + e.amountCents,
    0
  ) ?? 0;
  const expenseCount = group?.expenses.length ?? 0;

  const members: GroupMemberInfo[] = group?.members.map((m) => ({
    id: m.userId,
    name: m.user.name,
    initials: getInitials(m.user.name),
    role: m.role,
    active: m.active,
  })) ?? [];

  const settlements = group?.settlements.map((s) => ({
    id: s.id,
    amountCents: s.amountCents,
    date: s.date,
    fromUserId: s.fromUserId,
    fromUserName: s.sender.name,
    toUserId: s.toUserId,
    toUserName: s.receiver.name,
    note: s.note,
  })) ?? [];

  const allItems = mapGroupToActivityItems(
    group?.expenses ?? [],
    settlements,
    group?.currency ?? "USD"
  );
  const settlementCount = settlements.length;
  const settlementHistory = settlements.map((settlement) => ({
    ...settlement,
    date: settlement.date.toISOString(),
  }));

  const memberBalances = members.map((member) => ({
    id: member.id,
    name: member.name,
    balanceCents: calculateUserBalance(
      group?.expenses ?? [],
      settlements,
      member.id,
    ).balanceCents,
  }));
  const currentUserBalance = calculateUserBalance(group?.expenses ?? [], settlements, session.user.id);
  const debtors = memberBalances.filter((member) => member.balanceCents < 0).map((member) => ({ ...member, amountCents: -member.balanceCents }));
  const creditors = memberBalances.filter((member) => member.balanceCents > 0).map((member) => ({ ...member, amountCents: member.balanceCents }));
  const settlementSuggestions: Array<{ fromUserId: string; fromUserName: string; toUserId: string; toUserName: string; amountCents: number }> = [];
  let debtorIndex = 0; let creditorIndex = 0;
  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const amountCents = Math.min(debtors[debtorIndex].amountCents, creditors[creditorIndex].amountCents);
    if (amountCents > 0) settlementSuggestions.push({ fromUserId: debtors[debtorIndex].id, fromUserName: debtors[debtorIndex].name ?? "Unknown member", toUserId: creditors[creditorIndex].id, toUserName: creditors[creditorIndex].name ?? "Unknown member", amountCents });
    debtors[debtorIndex].amountCents -= amountCents; creditors[creditorIndex].amountCents -= amountCents;
    if (debtors[debtorIndex].amountCents === 0) debtorIndex++;
    if (creditors[creditorIndex].amountCents === 0) creditorIndex++;
  }

  return (
    <div className="w-full relative">
      <Header groupId={groupId} />
      
      {!group || !membership?.active ? (
        <div className="p-8 text-center">
          <p className="text-(--text-secondary)">
            Group not found or you don't have access to this group.
          </p>
        </div>
      ) : (
        <>
          <GeneralInfo
            title={group.name}
            groupId={group.id}
            description={group.description}
            totalSpentCents={totalSpentCents}
            expenseCount={expenseCount}
            currency={group.currency}
            members={members}
            currentUserId={session.user.id}
            settlementSuggestions={settlementSuggestions}
            loading={!group || !membership?.active}
          />

          <div className="w-full grid grid-cols-1 xl:grid-cols-3 gap-3 p-3 flex-wrap-reverse">
            <div className="grid grid-cols-1 gap-3 xl:col-span-2">
              <ActivityCard
                items={allItems}
                expenseCount={expenseCount}
                settlementCount={settlementCount}
                groupId={group.id}
              />
              <GroupSettlementsCard
                settlements={settlementHistory}
                currency={group.currency}
              />
            </div>

            <div className="h-fit grid grid-cols-1 gap-3 xl:col-span-1">
              <BalanceCard
                balanceCents={currentUserBalance.balanceCents}
                amountPaidCents={currentUserBalance.amountPaidCents}
                shareCents={currentUserBalance.shareCents}
                currency={group.currency}
                description={currentUserBalance.balanceCents < 0 ? "you owe across this group" : "others owe you across this group"}
              />
              <GroupSummaryCard
                totalSpentCents={totalSpentCents}
                expenseCount={expenseCount}
                members={memberBalances}
                currency={group.currency}
                currentUserId={session.user.id}
              />
              <SuggestedSettlementsCard />
            </div>
          </div>

          <div className=" grid grid-cols-1 gap-3 xl:grid-cols-[repeat(auto-fit,minmax(400px,1fr))] p-3">
            <SpendingOverTimeChart />
            <SpendingByCategoryCharts />
            <MemberContributionChart />
          </div>
        </>
      )}
    </div>
  );
}
