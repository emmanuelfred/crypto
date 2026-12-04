const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
export const dollars = (value) => usd.format(value ?? 0);
export const day = (value) => new Date(value).toLocaleDateString();
