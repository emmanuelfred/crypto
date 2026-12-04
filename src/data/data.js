// Page content. Brand name, plans, fees and contacts live in config/site.js.
import {
  ArrowDownToLine,
  Bot,
  Clock3,
  Gift,
  LineChart,
  Link2,
  QrCode,
  Send,
  Users,
  Wallet,
} from "lucide-react";
import { SITE } from "@/config/site";

// Markets the bot can trade (the strip under the hero). No prices on purpose.
export const marketData = [
  {
    title: "Bitcoin",
    short: "BTC/USDT",
    group: "Crypto",
    icon: "/images/icons/icon-bitcoin.svg",
    width: 18,
    height: 23,
    padding: "px-4 py-3",
    background: "bg-warning bg-opacity-20",
  },
  { title: "EUR/USD", short: "Euro", group: "Forex", symbol: "€" },
  {
    title: "Ethereum",
    short: "ETH/USDT",
    group: "Crypto",
    icon: "/images/icons/icon-ethereum.svg",
    width: 18,
    height: 23,
    padding: "px-4 py-2",
    background: "bg-light_grey",
  },
  { title: "Tech shares", short: "US market", group: "Stocks", symbol: "↗" },
  {
    title: "Solana",
    short: "SOL/USDT",
    group: "Crypto",
    icon: "/images/icons/icon-solana.svg",
    width: 24,
    height: 24,
    padding: "px-4 py-3",
    background: "bg-light_grey",
  },
  { title: "GBP/USD", short: "Pound", group: "Forex", symbol: "£" },
];

export const footerlabels = [
  { label: "Fees and withdrawals", href: "/docs#withdraw" },
  { label: "Risk notice", href: "/docs#risk" },
  { label: "Questions", href: "/docs#faq" },
];

export const advantageData = [
  {
    Icon: Bot,
    title: "The AI does the trading",
    text: "No charts to watch and no buy or sell buttons to press.",
  },
  {
    Icon: Clock3,
    title: "Results every 24 hours",
    text: "See what your money did each day, gains and losses.",
  },
  {
    Icon: LineChart,
    title: "Three markets",
    text: "Crypto, stocks and forex from one account.",
  },
  {
    Icon: Wallet,
    title: "Your own wallet",
    text: "Fund with crypto and withdraw your balance anytime.",
  },
];

export { stepData } from "./steps";

export const botData = [
  {
    image: "/images/portfolio/icon-wallet.svg",
    title: "Choose your amount",
    text: "Trade only what you decide to put in.",
  },
  {
    image: "/images/portfolio/icon-vault.svg",
    title: "Set how long it runs",
    text: `From ${Math.min(...SITE.bot.durations)} to ${Math.max(...SITE.bot.durations)} days.`,
  },
  {
    image: "/images/portfolio/icon-mobileapp.svg",
    title: "Pick your markets",
    text: "Crypto, stocks, forex, or a mix.",
  },
];

export const trackingData = [
  { title: "Daily results" },
  { title: "Profit cap on each plan" },
  { title: "Fixed end date" },
  { title: "Reinvest or withdraw" },
];

export const walletData = [
  {
    Icon: QrCode,
    title: "Crypto deposits",
    text: `Add money with ${SITE.depositAssets.join(", ")} through crypto checkout.`,
  },
  {
    Icon: ArrowDownToLine,
    title: "Withdraw anytime",
    text: "Take out your available wallet balance when you want.",
  },
  {
    Icon: Send,
    title: "Send to users",
    text: "Transfer funds to another account on the platform.",
  },
  {
    Icon: Users,
    title: "Beneficiaries",
    text: "Save the people and wallets you pay often.",
  },
  {
    Icon: Link2,
    title: "Connect wallets",
    text: `Link ${SITE.exchangeWallets[0]} and others to move funds easily.`,
  },
  {
    Icon: Gift,
    title: "Referral bonus",
    text: "Invite friends and earn a bonus in your wallet.",
  },
];
