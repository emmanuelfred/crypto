// Help pages shown at /docs. Numbers come from config/site.js.
import { RISK_NOTICE, SITE, money } from "@/config/site";

const { name, plans, profitFeePercent, bot } = SITE;
const markets = bot.markets.map((market) => market.name.toLowerCase());

export const docs = [
  {
    id: "start",
    title: "Getting started",
    text: [
      `${name} runs an AI trading bot for you. You add money, choose a plan or set up the bot, and the bot places the trades. You do not buy or sell anything yourself.`,
    ],
    list: [
      "Create a free account.",
      "Fund your wallet with crypto.",
      "Pick a plan, or set up the bot yourself.",
      "Check results every 24 hours, then reinvest or withdraw.",
    ],
  },
  {
    id: "funding",
    title: "Funding your wallet",
    text: [
      `Deposits are made with crypto (${SITE.depositAssets.join(", ")}) through crypto checkout. The minimum deposit is ${money(SITE.minimumDeposit)}.`,
      "Send only the coin and network shown at checkout. Crypto sent to the wrong address or network usually cannot be recovered.",
    ],
  },
  {
    id: "plans",
    title: "Plans",
    text: [
      "A plan has a price, a duration and a profit cap. The bot trades with your plan amount and your result updates every 24 hours.",
      "The plan closes when it reaches the profit cap or when the duration ends, whichever comes first. You then choose to reinvest (start again with your money plus profit) or reset (start again with the plan price).",
      "A profit cap is the most a plan can earn. It is not a promise.",
    ],
    list: plans.map(
      (plan) =>
        `${plan.name}: ${money(plan.price)}, ${plan.days} days, profit cap ${plan.profitCapPercent}%.`,
    ),
  },
  {
    id: "bot",
    title: "Using the bot directly",
    text: [
      `For more control, set up the bot yourself. Choose the amount (from ${money(bot.minimumAmount)}), how long it runs (${bot.durations.join(", ")} days) and the markets: ${markets.join(", ")}.`,
      "Your funds and results appear in your account while the bot runs. There is no minimum or guaranteed profit.",
    ],
  },
  {
    id: "withdraw",
    title: "Fees and withdrawals",
    text: [
      "You can withdraw your available wallet balance at any time. Money inside a running plan or bot returns to your wallet when the run ends.",
      `A ${profitFeePercent}% service fee applies to profit, and is taken when you withdraw. Your own deposit is not charged this fee. Blockchain network fees may also apply.`,
    ],
  },
  {
    id: "transfers",
    title: "Transfers and beneficiaries",
    text: [
      `You can send money from your wallet to another ${name} user. Save people and wallet addresses you use often as beneficiaries.`,
      "Check the recipient before you confirm. A completed transfer may not be reversible.",
    ],
  },
  {
    id: "wallets",
    title: "Connected wallets",
    text: [
      `You will be able to connect a wallet or exchange account such as ${SITE.exchangeWallets.join(", ")} to fund and withdraw more easily.`,
      "We will never ask for your seed phrase or your exchange password. Do not share them with anyone.",
    ],
  },
  {
    id: "referrals",
    title: "Referral bonus",
    text: [
      `Share your referral link. When someone joins with your code and confirms their email, you earn a fixed bonus. The amount is shown on your Referrals page.`,
    ],
  },
  {
    id: "risk",
    title: "Risk notice",
    text: [
      RISK_NOTICE,
      `The AI bot can make wrong predictions. ${name} does not guarantee any profit and does not take responsibility for all trading losses. The risk of each trade is yours to accept, including the loss of your capital.`,
      "Only invest money you can afford to lose.",
    ],
  },
  {
    id: "faq",
    title: "Questions",
    faq: [
      [
        "Do I need to know how to trade?",
        "No. The bot places the trades. You choose the amount, plan or markets.",
      ],
      [
        "Can I lose money?",
        "Yes. Markets move against the bot at times, and you can lose some or all of what you invest.",
      ],
      [
        "Is opening an account free?",
        "Yes. You pay for a plan or fund the bot only when you decide to invest.",
      ],
      [
        "When do I see results?",
        "Results update every 24 hours while a plan or bot is running.",
      ],
    ],
  },
];
