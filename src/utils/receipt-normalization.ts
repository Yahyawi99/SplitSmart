import { DEFAULT_EXPENSE_CATEGORIES } from "@/constants/expense";
import type { NormalizedReceipt, ReceiptOcrResult } from "@/types/receipt";

export function normalizeReceiptResult(
  ocr: ReceiptOcrResult,
  fallbackCurrency: string,
): NormalizedReceipt {
  const parsedTotal = typeof ocr.total === "string"
    ? Number(ocr.total.replace(/[^\d.-]/g, ""))
    : ocr.total;
  const amountCents = typeof parsedTotal === "number"
    ? Math.round(parsedTotal * 100)
    : Number.NaN;
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0 || amountCents > 2_147_483_647) {
    throw new Error("Receipt total is missing or invalid");
  }

  const currency = (ocr.currency || fallbackCurrency).trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) throw new Error("Receipt currency is invalid");

  const date = ocr.date ? new Date(ocr.date) : new Date();
  if (Number.isNaN(date.getTime())) throw new Error("Receipt date is invalid");

  const requestedCategory = ocr.category?.trim();
  const category = DEFAULT_EXPENSE_CATEGORIES.find(
    (value) => value.toLowerCase() === requestedCategory?.toLowerCase(),
  ) ?? "Other";
  const confidence = typeof ocr.confidence === "number" && Number.isFinite(ocr.confidence)
    ? Math.round(Math.min(1, Math.max(0, ocr.confidence)) * 10_000) / 10_000
    : null;

  return {
    amountCents,
    currency,
    date,
    description: ocr.merchant?.trim() || "Receipt expense",
    category,
    confidence,
  };
}
