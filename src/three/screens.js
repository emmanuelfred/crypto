import { MINT, RED, box, circle, symbol, text } from "./draw";
import { SITE, money } from "@/config/site";
import { stepData } from "@/data/steps";
import { clamp, smooth } from "./director";

export const SCREEN = { width: 540, height: 1130 };

const PRICE = [
  22, 25, 21, 30, 28, 36, 52, 46, 58, 40, 44, 33, 38, 29, 35, 31, 27, 39, 34,
  45, 41, 55, 50, 63, 57, 61, 72, 66, 78, 74, 88,
];

function background(c, w, h) {
  const gradient = c.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, "#161d27");
  gradient.addColorStop(0.5, "#0a0e15");
  gradient.addColorStop(1, "#0e1f22");
  box(c, 0, 0, w, h, 70, gradient);
  box(c, w / 2 - 85, 18, 170, 42, 21, "#000");
}

const sample = (c) =>
  text(c, "Sample data", 270, 1100, 20, "#7d8696", { align: "center" });

function row(c, y, kind, color, name, detail, value, change) {
  box(c, 34, y, 472, 104, 24, "rgba(255,255,255,0.05)");
  circle(c, 90, y + 52, 30, color);
  symbol(c, kind, 90, y + 52, 36, "#fff");
  text(c, name, 138, y + 36, 28);
  text(c, detail, 138, y + 72, 22, "#8a93a3");
  text(c, value, 478, y + 36, 28, "#fff", { align: "right" });
  text(c, change, 478, y + 72, 22, MINT, { align: "right" });
}

function statistic(c, p) {
  text(c, "AI bot", 270, 112, 34, "#fff", { align: "center" });
  const shown = 0.35 + 0.65 * p;
  const head = shown * (PRICE.length - 1);
  const point = (i) => [
    34 + (i / (PRICE.length - 1)) * 472,
    710 - PRICE[i] * 4.6,
  ];
  const base = Math.floor(head);
  const next = Math.min(base + 1, PRICE.length - 1);
  const mix = head - base;
  const end = [0, 1].map(
    (k) => point(base)[k] + (point(next)[k] - point(base)[k]) * mix,
  );

  row(
    c,
    160,
    "eth",
    "#3c4a6b",
    "Ethereum",
    "Crypto",
    "Bot active",
    p < 0.5 ? "Analysing" : "Trade open",
  );
  ["1d", "1w", "1m", "3m", "6m", "1y"].forEach((label, i) => {
    const active = i === Math.min(5, Math.floor(p * 6));
    if (active) box(c, 50 + i * 78, 288, 54, 42, 12, "#fff");
    text(c, label, 77 + i * 78, 310, 24, active ? "#0a0e15" : "#aab2c0", {
      align: "center",
    });
  });

  const trace = () => {
    c.beginPath();
    for (let i = 0; i <= base; i++) c[i ? "lineTo" : "moveTo"](...point(i));
    c.lineTo(...end);
  };
  trace();
  c.lineTo(end[0], 740);
  c.lineTo(34, 740);
  const fill = c.createLinearGradient(0, 320, 0, 740);
  fill.addColorStop(0, "rgba(153,227,158,0.35)");
  fill.addColorStop(1, "rgba(153,227,158,0)");
  c.fillStyle = fill;
  c.fill();
  trace();
  c.strokeStyle = MINT;
  c.lineWidth = 5;
  c.lineJoin = "round";
  c.stroke();
  circle(c, end[0], end[1], 11, "#fff");

  [
    ["Mode", "Automatic"],
    ["Updates", "24 hours"],
    ["Market", "Crypto"],
    ["Your action", "None"],
    ["Status", "Running"],
    ["Withdraw", "Wallet"],
  ].forEach(([label, value], i) => {
    const x = 40 + (i % 2) * 250;
    const y = 800 + Math.floor(i / 2) * 64;
    text(c, label, x, y, 23, "#7d8696");
    text(c, value, x + 215, y, 23, "#fff", { align: "right" });
  });
  box(c, 34, 1010, 472, 76, 22, MINT);
  text(c, "Bot is trading", 270, 1050, 30, "#000510", {
    align: "center",
    weight: 700,
  });
  sample(c);
}

function wallet(c, p) {
  text(c, "Wallet", 270, 112, 34, "#fff", { align: "center" });
  text(c, "Total balance", 270, 200, 26, "#8a93a3", { align: "center" });
  const total = 1250 * (0.4 + 0.6 * smooth(p));
  text(c, money(total), 270, 268, 74, "#fff", {
    align: "center",
    weight: 700,
  });
  text(c, "Available to withdraw", 270, 336, 26, MINT, { align: "center" });
  [
    ["+", "#157f84", "Deposit", "USDT", money(500)],
    ["btc", "#a8651a", "Plan result", "24 hours", "Updated"],
    ["→", "#3c4a6b", "Transfer", "To a user", money(40)],
    ["★", "#59606b", "Referral", "Bonus", money(12.5, 2)],
  ].forEach(([kind, color, name, detail, value], i) =>
    row(c, 400 + i * 128, kind, color, name, detail, value, "Done"),
  );
  sample(c);
}

function journey(c, p) {
  const plan = SITE.plans.find((item) => item.featured) ?? SITE.plans[0];
  text(c, SITE.name, 270, 112, 34, "#fff", { align: "center" });
  const day = Math.round(plan.days * clamp(p));
  box(c, 34, 160, 472, 380, 30, "rgba(255,255,255,0.05)");
  text(c, "Your plan", 66, 215, 25, "#8a93a3");
  text(c, plan.name, 66, 270, 48);
  text(c, money(plan.price), 474, 270, 38, "#fff", { align: "right" });
  c.fillStyle = "rgba(255,255,255,0.1)";
  c.fillRect(66, 340, 408, 2);
  text(c, "Progress", 66, 395, 25, "#8a93a3");
  text(c, `Day ${day} of ${plan.days}`, 66, 450, 48);
  box(c, 66, 492, 408, 12, 6, "rgba(255,255,255,0.1)");
  box(c, 66, 492, Math.max(12, 408 * clamp(p)), 12, 6, MINT);

  const active = Math.min(3, Math.floor(p * 4));
  stepData.forEach(({ title }, i) => {
    const y = 590 + i * 100;
    const done = clamp(p * 4 - i);
    box(
      c,
      34,
      y,
      472,
      82,
      22,
      i === active ? "rgba(153,227,158,0.16)" : "rgba(255,255,255,0.04)",
    );
    box(c, 34, y + 76, Math.max(1, 472 * done), 6, 3, done ? MINT : RED);
    text(c, title, 70, y + 40, 28, i <= active ? "#fff" : "#6d7585");
    if (done >= 1) text(c, "Done", 474, y + 40, 24, MINT, { align: "right" });
  });
  box(c, 34, 1010, 472, 76, 22, MINT);
  text(c, "Start investing", 270, 1050, 30, "#000510", {
    align: "center",
    weight: 700,
  });
  sample(c);
}

// Cross-fades between screens as the phone travels between sections.
export function paintScreen(c, { t, hero, timeline }) {
  const { width: w, height: h } = SCREEN;
  background(c, w, h);
  const layers = [
    [clamp(1 - (t - 0.4) * 5), () => statistic(c, hero)],
    [
      Math.min(clamp((t - 0.4) * 5), clamp(1 - (t - 1.4) * 5)),
      () => wallet(c, clamp(t)),
    ],
    [clamp((t - 1.4) * 5), () => journey(c, timeline)],
  ];
  layers.forEach(([alpha, paint]) => {
    if (alpha <= 0.01) return;
    c.globalAlpha = alpha;
    paint();
    c.globalAlpha = 1;
  });
}
