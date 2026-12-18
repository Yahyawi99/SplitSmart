import type { ExpenseReceiptDraft, ReceiptOcrResult } from "@/types/receipt";
import { normalizeReceiptResult } from "@/utils/receipt-normalization";

/** Adapts normalized receipt data to the Expense and Receipt persistence shape. */
export function receiptToExpenseDraft(
  ocr: ReceiptOcrResult,
  options: { imagePath: string; fallbackCurrency: string },
): ExpenseReceiptDraft {
  const imagePath = options.imagePath.trim();
  if (!imagePath) throw new Error("Receipt image path is required");

  const normalized = normalizeReceiptResult(ocr, options.fallbackCurrency);
  return {
    expense: {
      description: normalized.description,
      amountCents: normalized.amountCents,
      currency: normalized.currency,
      exchangeRate: "1",
      category: normalized.category,
      date: normalized.date,
      splitType: "EQUAL",
    },
    receipt: {
      imagePath,
      parsedData: {
        merchant: ocr.merchant?.trim() || null,
        total: ocr.total ?? null,
        currency: ocr.currency?.trim() || null,
        date: ocr.date ? normalized.date.toISOString() : null,
        category: ocr.category?.trim() || null,
        confidence: normalized.confidence,
        lineItems: ocr.lineItems ?? [],
      },
      confidence: normalized.confidence,
    },
  };
}
