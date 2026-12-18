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
import { mapGroupExpensesToActivityItems, calculateUserBalance } from "@/utils/group-mapping";
import type { GroupMemberInfo } from "@/types/group";

export default async function GroupPage({
  params,
  searchParams,
}: {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<{ expensePage?: string; settlementPage?: string }>;
}) {
  const { groupId } = await params;
  const { expensePage: rawExpensePage, settlementPage: rawSettlementPage } = await searchParams;
  const requestedPage = Number.parseInt(rawExpensePage ?? "1", 10);
  const expensePage = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const expensesPerPage = 8;
  const requestedSettlementPage = Number.parseInt(rawSettlementPage ?? "1", 10);
  const settlementPage = Number.isInteger(requestedSettlementPage) && requestedSettlementPage > 0 ? requestedSettlementPage : 1;
  const settlementsPerPage = 5;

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
      settlements: {
        include: {
          sender: true,
          receiver: true,
        },
        orderBy: { date: "desc" },
      },
    },
  });

  const expenseCount = await prisma.expense.count({ where: { groupId } });
  const expensePageCount = Math.max(1, Math.ceil(expenseCount / expensesPerPage));
  const currentExpensePage = Math.min(expensePage, expensePageCount);
  const [balanceExpenses, pageExpenses, expenseTotal] = await Promise.all([
    prisma.expense.findMany({
      where: { groupId },
      select: {
        id: true,
        amountCents: true,
        payerId: true,
        splits: { select: { userId: true, owedCents: true } },
      },
    }),
    prisma.expense.findMany({
      where: { groupId },
      include: {
        payer: true,
        splits: { include: { user: { select: { name: true, image: true } } } },
      },
      orderBy: [{ date: "desc" }, { id: "desc" }],
      skip: (currentExpensePage - 1) * expensesPerPage,
      take: expensesPerPage,
    }),
    prisma.expense.aggregate({ where: { groupId }, _sum: { amountCents: true } }),
  ]);

  const totalSpentCents = expenseTotal._sum.amountCents ?? 0;

  const members: GroupMemberInfo[] = group?.members.map((m) => ({
    id: m.userId,
    name: m.user.name,
    image: m.userId === session.user.id
      ? session.user.image ?? m.user.image
      : m.user.image,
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
    fromUserImage: s.fromUserId === session.user.id
      ? session.user.image ?? s.sender.image
      : s.sender.image,
    toUserId: s.toUserId,
    toUserName: s.receiver.name,
    note: s.note,
  })) ?? [];
  const settlementCount = settlements.length;
  const settlementPageCount = Math.max(1, Math.ceil(settlementCount / settlementsPerPage));
  const currentSettlementPage = Math.min(settlementPage, settlementPageCount);
  const settlementPageRows = await prisma.settlement.findMany({
    where: { groupId },
    include: { sender: true, receiver: true },
    orderBy: [{ date: "desc" }, { id: "desc" }],
    skip: (currentSettlementPage - 1) * settlementsPerPage,
    take: settlementsPerPage,
  });

  const expenseItems = mapGroupExpensesToActivityItems(
    pageExpenses,
    { id: session.user.id, image: session.user.image ?? null },
  );
  const settlementHistory = settlementPageRows.map((settlement) => ({
    id: settlement.id,
    fromUserId: settlement.fromUserId,
    fromUserName: settlement.sender.name,
    fromUserImage: settlement.fromUserId === session.user.id ? session.user.image ?? settlement.sender.image : settlement.sender.image,
    toUserId: settlement.toUserId,
    toUserName: settlement.receiver.name,
    amountCents: settlement.amountCents,
    date: settlement.date.toISOString(),
    note: settlement.note,
  }));

  const memberBalances = members.map((member) => ({
    id: member.id,
    name: member.name,
    image: member.image,
    balanceCents: calculateUserBalance(
      balanceExpenses,
      settlements,
      member.id,
    ).balanceCents,
  }));
  const currentUserBalance = calculateUserBalance(balanceExpenses, settlements, session.user.id);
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
                items={expenseItems}
                expenseCount={expenseCount}
                expensePage={currentExpensePage}
                expensePageCount={expensePageCount}
                groupId={group.id}
              />
              <GroupSettlementsCard
                settlements={settlementHistory}
                currency={group.currency}
                settlementCount={settlementCount}
                settlementPage={currentSettlementPage}
                settlementPageCount={settlementPageCount}
                groupId={group.id}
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
