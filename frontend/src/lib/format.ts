const budgetFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

export function formatBudget(amount: number): string {
  return `AED ${budgetFormatter.format(amount)}`;
}

export function formatQuoteCount(count: number): string {
  return count === 1 ? "1 Quote" : `${count} Quotes`;
}
