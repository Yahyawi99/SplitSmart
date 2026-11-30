import type { SplitCalculationInput } from "@/types/split";

type WithoutTotalCents<T> = T extends unknown ? Omit<T, "totalCents"> : never;

export type ExpenseSplitInput = WithoutTotalCents<SplitCalculationInput>;

export type CreateExpenseInput = ExpenseSplitInput & {
  groupId: string;
  actorUserId: string;
  payerId: string;
  description: string;
  amountCents: number;
  currency: string;
  exchangeRate: string;
  category: string;
  date: Date;
};

export type ExpenseSplitMode = "EQUAL" | "EXACT" | "PERCENTAGE" | "SHARES";

export type CreateExpenseRequest = {
  groupId: string;
  payerId: string;
  description: string;
  category: string;
  amount: number;
  currency: string;
  date: string;
  splitType: ExpenseSplitMode;
  participants: Array<
    | { userId: string }
    | { userId: string; owedCents: number }
    | { userId: string; percentage: string }
    | { userId: string; shares: number }
  >;
};
