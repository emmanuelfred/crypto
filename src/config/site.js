/* =============================================================================
 * SITE SETTINGS: one file for the whole website.
 *
 * Change a value here and save. It updates everywhere: header, footer, page
 * titles, browser-tab icon, the 3D screens, help pages and the dashboard.
 * ========================================================================== */

export const SITE = {
  // ---- Brand ---------------------------------------------------------------
  // The platform name. "Crypgo" is only a placeholder.
  name: "Crypgo",
  // Logo image inside the "public" folder, e.g. "images/logo/my-logo.png".
  // Leave empty to show a text logo made from the name.
  logo: "",
  // Browser-tab icon inside "public", e.g. "my-icon.png".
  // Leave empty to make one from the first letter of the name.
  favicon: "",
  // Shown by search engines and when the link is shared.
  description:
    "An AI bot trades crypto, stocks and forex for you. Open a free account, fund your wallet with crypto and check your results every 24 hours.",

  // ---- Links and contacts (empty values are hidden) ------------------------
  demoVideoUrl: "", // YouTube or Vimeo "embed" link, or an .mp4 file
  contact: {
    email: "support@example.com",
    phone: "",
    whatsapp: "", // full link, e.g. "https://wa.me/234..."
    address: "",
  },
  social: {
    facebook: "",
    instagram: "",
    x: "",
    telegram: "",
  },
  // Your regulator registration or licence number, once you have it.
  // It is shown in the footer. Never enter one you do not hold.
  registration: "",

  // ---- Business rules ------------------------------------------------------
  // These are EXAMPLE numbers. Confirm every one with the business owner,
  // then set showExampleNote to false.
  showExampleNote: true,
  currency: "USD",
  profitFeePercent: 20, // service fee, taken from profit when withdrawing
  minimumDeposit: 20,
  depositAssets: ["USDT", "BTC", "ETH"],
  exchangeWallets: ["Binance", "Bybit", "OKX"],

  plans: [
    {
      id: "starter",
      name: "Starter",
      price: 50,
      days: 14,
      profitCapPercent: 15,
      summary: "Try the bot with a small amount.",
    },
    {
      id: "growth",
      name: "Growth",
      price: 250,
      days: 30,
      profitCapPercent: 25,
      summary: "A full month of automated trading.",
      featured: true,
    },
    {
      id: "pro",
      name: "Pro",
      price: 1000,
      days: 60,
      profitCapPercent: 35,
      summary: "A longer run for a larger balance.",
    },
  ],

  bot: {
    minimumAmount: 20,
    durations: [7, 14, 30, 90], // days
    markets: [
      {
        id: "crypto",
        name: "Crypto",
        assets: ["BTC/USDT", "ETH/USDT", "SOL/USDT"],
      },
      { id: "stocks", name: "Stocks", assets: ["Apple", "Tesla", "Nvidia"] },
      { id: "forex", name: "Forex", assets: ["EUR/USD", "GBP/USD", "USD/JPY"] },
    ],
  },

  // ---- Footer credit -------------------------------------------------------
  // The design comes from a free template. Check its licence before removing.
  credit: {
    label: "Design template distributed by ThemeWagon",
    url: "https://themewagon.com",
  },
};

// Shown wherever money is involved.
export const RISK_NOTICE =
  "Trading crypto, stocks and forex carries risk. Prices can move sharply, returns are not guaranteed, and you can lose some or all of the money you invest.";

export const money = (value, digits = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: SITE.currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);

// "Crypgo" -> ["Cryp", "go"], "Nova Trade" -> ["Nova ", "Trade"].
// The second part is drawn in the accent colour.
export function splitName(name = SITE.name) {
  const words = name.trim().split(/\s+/);
  if (words.length > 1) {
    return [`${words.slice(0, -1).join(" ")} `, words[words.length - 1]];
  }
  const word = words[0];
  return word.length > 3 ? [word.slice(0, -2), word.slice(-2)] : [word, ""];
}
