import { formatCurrency } from "@/utils/currency";
import type { ExpenseSplitMode } from "@/types/expense";

function allocateLargestRemainder(totalCents: number, weights: number[]) {
  const sum = weights.reduce((total, weight) => total + weight, 0);
  if (sum <= 0 || totalCents <= 0) return weights.map(() => 0);

  const raw = weights.map((weight) => (totalCents * weight) / sum);
  const amounts = raw.map(Math.floor);
  let remainder = totalCents - amounts.reduce((total, amount) => total + amount, 0);
  const remainderOrder = raw
    .map((value, index) => ({ index, fraction: value - amounts[index] }))
    .sort((left, right) => right.fraction - left.fraction);

  for (const { index } of remainderOrder) {
    if (remainder <= 0) break;
    amounts[index] += 1;
    remainder -= 1;
  }

  return amounts;
}

export function calculateSplitPreviewCents(
  totalCents: number,
  participantIds: string[],
  splitMode: ExpenseSplitMode,
  splitValues: Record<string, string>,
) {
  let amounts: number[];

  if (splitMode === "EQUAL") {
    amounts = allocateLargestRemainder(totalCents, participantIds.map(() => 1));
  } else if (splitMode === "EXACT") {
    amounts = participantIds.map((id) =>
      Math.round((Number(splitValues[id]) || 0) * 100),
    );
  } else if (splitMode === "PERCENTAGE") {
    amounts = allocateLargestRemainder(
      totalCents,
      participantIds.map((id) => Number(splitValues[id]) || 0),
    );
  } else {
    amounts = allocateLargestRemainder(
      totalCents,
      participantIds.map((id) => Number(splitValues[id] ?? "1") || 0),
    );
  }

  return Object.fromEntries(
    participantIds.map((id, index) => [id, amounts[index]]),
  ) as Record<string, number>;
}

export function validateSplitPreview(
  totalCents: number,
  participantIds: string[],
  splitMode: ExpenseSplitMode,
  splitValues: Record<string, string>,
  currency: string,
) {
  if (participantIds.length === 0) {
    return { valid: false, hint: "Select at least one person." };
  }

  if (splitMode === "EXACT") {
    const sum = participantIds.reduce(
      (total, id) => total + Math.round((Number(splitValues[id]) || 0) * 100),
      0,
    );
    const difference = totalCents - sum;
    return difference === 0 && totalCents > 0
      ? { valid: true, hint: "" }
      : {
          valid: false,
          hint:
            difference > 0
              ? `${formatCurrency(difference, currency)} left to assign`
              : `${formatCurrency(difference, currency)} over the total`,
        };
  }

  if (splitMode === "PERCENTAGE") {
    const sum = participantIds.reduce(
      (total, id) => total + (Number(splitValues[id]) || 0),
      0,
    );
    return Math.abs(sum - 100) < 0.0001
      ? { valid: true, hint: "" }
      : { valid: false, hint: `Percentages total ${sum}% of 100%` };
  }

  if (splitMode === "SHARES") {
    const valid = participantIds.every((id) => {
      const shares = Number(splitValues[id] ?? "1");
      return Number.isInteger(shares) && shares >= 1;
    });
    return valid
      ? { valid: true, hint: "" }
      : { valid: false, hint: "Shares must be whole numbers of 1 or more." };
  }

  return { valid: true, hint: "" };
}
