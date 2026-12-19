const zar = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2
});

export const formatZAR = (n: number): string => zar.format(n);

export const formatDate = (d: Date): string =>
  d.toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });
