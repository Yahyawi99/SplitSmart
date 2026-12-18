import { getInitials } from "@/utils/initials";
import type { ExpenseActivityItem } from "@/types/activity";
import type { UserBalanceSummary } from "@/types/group";

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function mapGroupExpensesToActivityItems(
  expenses: readonly {
    id: string;
    description: string;
    amountCents: number;
    currency: string;
    category: string;
    splitType: string;
    date: Date;
    payerId: string;
    payer: { name: string | null; image: string | null };
    splits: readonly { userId: string; owedCents: number; user: { name: string | null; image: string | null } }[];
  }[],
  currentUser?: { id: string; image: string | null },
): ExpenseActivityItem[] {
  return expenses.map((e): ExpenseActivityItem => ({
    id: e.id,
    type: "expense",
    title: e.description,
    user: {
      id: e.payerId,
      name: e.payer.name,
      initials: getInitials(e.payer.name),
      image: e.payerId === currentUser?.id
        ? currentUser.image ?? e.payer.image
        : e.payer.image,
    },
    date: formatDate(e.date),
    dateISO: e.date.toISOString().slice(0, 10),
    amountCents: e.amountCents,
    currency: e.currency,
    category: e.category,
    badge: e.splitType,
    splitCount: e.splits.length,
    includedMembers: e.splits.map((split) => ({
      id: split.userId,
      name: split.user.name,
      image: split.userId === currentUser?.id
        ? currentUser.image ?? split.user.image
        : split.user.image,
    })),
  })).sort((a, b) => b.dateISO.localeCompare(a.dateISO));
}

export function calculateUserBalance(
  expenses: readonly {
    id: string;
    amountCents: number;
    payerId: string;
    splits: readonly { userId: string; owedCents: number }[];
  }[],
  settlements: readonly {
    id: string;
    amountCents: number;
    fromUserId: string;
    toUserId: string;
  }[],
  userId: string,
): UserBalanceSummary {
  const totalPaidCents = expenses
    .filter((e) => e.payerId === userId)
    .reduce((sum, e) => sum + e.amountCents, 0);

  const totalOwedCents = expenses.reduce(
    (sum, e) =>
      sum +
      e.splits
        .filter((s) => s.userId === userId)
        .reduce((s2, s) => s2 + s.owedCents, 0),
    0,
  );

  const totalReceivedCents = settlements
    .filter((s) => s.toUserId === userId)
    .reduce((sum, s) => sum + s.amountCents, 0);

  const totalSentCents = settlements
    .filter((s) => s.fromUserId === userId)
    .reduce((sum, s) => sum + s.amountCents, 0);

  const balanceCents =
    totalPaidCents - totalOwedCents + totalReceivedCents - totalSentCents;

  return {
    userId,
    name: null,
    balanceCents,
    amountPaidCents: totalPaidCents,
    shareCents: totalOwedCents,
  };
}
