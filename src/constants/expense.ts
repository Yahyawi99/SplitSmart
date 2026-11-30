import type { ExpenseSplitMode } from "@/types/expense";

export const EXPENSE_SPLIT_OPTIONS: { value: ExpenseSplitMode; label: string }[] = [
  { value: "EQUAL", label: "Equal" },
  { value: "EXACT", label: "Exact" },
  { value: "PERCENTAGE", label: "Percent" },
  { value: "SHARES", label: "Shares" },
];

export const DEFAULT_EXPENSE_CATEGORIES = [
  "Food & Drink",
  "Transport",
  "Housing",
  "Entertainment",
  "Utilities",
  "Shopping",
  "Travel",
  "Other",
];

export const MEMBER_AVATAR_COLORS = [
  "#0f9d8a",
  "#a855f7",
  "#ef1c1c",
  "#2f6df6",
  "#c47f0a",
  "#ec4899",
];
