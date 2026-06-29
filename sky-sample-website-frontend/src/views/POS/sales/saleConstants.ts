export const DEFAULT_TRANSACTION_TYPE = "1001";

export const SALES_TYPES = ["Retail", "Wholesale", "Credit Sale", "Cash Sale"];

const TRANSACTION_LABELS: Record<string, string> = {
  "1001": "Sale",
  "1002": "Return",
  "1003": "Quotation",
};

export function transactionTypeLabel(code: string): string {
  return TRANSACTION_LABELS[code] ?? code;
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  completed: "Completed",
  hold: "Hold",
  quotation: "Quotation",
};

export function orderStatusLabel(status?: string): string {
  if (!status) return "Completed";
  return ORDER_STATUS_LABELS[status] ?? status;
}
