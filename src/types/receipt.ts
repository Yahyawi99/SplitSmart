export type ReceiptOcrResult = {
  merchant?: string | null;
  total?: number | string | null;
  currency?: string | null;
  date?: string | Date | null;
  category?: string | null;
  confidence?: number | null;
  lineItems?: Array<{ description: string; amount?: number | string | null }>;
};

export type ExpenseReceiptDraft = {
  expense: {
    description: string;
    amountCents: number;
    currency: string;
    exchangeRate: string;
    category: string;
    date: Date;
    splitType: "EQUAL";
  };
  receipt: {
    imagePath: string;
    parsedData: {
      merchant: string | null;
      total: number | string | null;
      currency: string | null;
      date: string | null;
      category: string | null;
      confidence: number | null;
      lineItems: NonNullable<ReceiptOcrResult["lineItems"]>;
    };
    confidence: number | null;
  };
};

export type NormalizedReceipt = {
  amountCents: number;
  currency: string;
  date: Date;
  description: string;
  category: string;
  confidence: number | null;
};
