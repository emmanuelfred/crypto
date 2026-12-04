// Ready-made questions and answers. Edit the text here to change what the bot says.
// `words` help match what a person types into the box.
export const TOPICS = [
  {
    q: "What is Crypgo?",
    a: "Crypgo lets you add money to a wallet, choose a trading plan, and get the result of that plan back in your wallet when it closes. You can then withdraw to a crypto wallet or a Nigerian bank account.",
    words: ["what", "crypgo", "about", "platform", "how does", "work"],
  },
  {
    q: "How do I create an account?",
    a: "Press Sign up, enter your name, email and a password (or use Google). We email you a confirmation link. Open it and your account is active. If you have a friend's referral code, add it on the sign-up form.",
    words: ["sign up", "signup", "register", "create", "account", "join"],
  },
  {
    q: "How do I add money?",
    a: "Go to Add money in your dashboard, pick a coin and enter the amount in dollars. You get an address and a QR code. Send the exact coin amount shown. Your balance goes up once the network confirms the payment.",
    words: [
      "add money",
      "deposit",
      "fund",
      "pay",
      "top up",
      "coin",
      "bitcoin",
      "usdt",
    ],
  },
  {
    q: "My deposit has not arrived. What do I do?",
    a: "Crypto payments need a few network confirmations, which can take from a few minutes to an hour. Keep the Add money page open or check back. Make sure you sent the exact amount to the address shown, on the network you picked. If it still has not arrived after an hour, contact support with your payment details.",
    words: [
      "not arrived",
      "missing",
      "pending deposit",
      "delay",
      "waiting",
      "stuck",
      "confirm",
    ],
  },
  {
    q: "How do plans work?",
    a: "Open Plans, pick one and start it from your wallet balance. Each plan has a price, a number of days and a profit percent. Your profit grows a little every day and you can watch it on your dashboard. It is not a promise, and it is not added to your wallet by itself. When the plan ends, you move the money and profit to your wallet, and a fee is taken from the profit.",
    words: [
      "plan",
      "plans",
      "package",
      "invest",
      "starter",
      "growth",
      "pro",
      "cap",
    ],
  },
  {
    q: "How does the trading bot work?",
    a: "Open Trading bot, put in an amount from your wallet and start it. Every minute the bot makes one move, a small gain or a small loss, and the chart shows your profit rise and fall. Stop it any time to move your money and profit to your wallet, minus the fee on the profit.",
    words: ["bot", "trading bot", "per minute", "every minute", "counting"],
  },
  {
    q: "How do I move my profit to my wallet?",
    a: "When your plan ends, open it on your dashboard and press Move to wallet. You get the money you put in plus the profit, minus the fee on the profit. For the trading bot, press Stop bot and move to wallet. From the wallet you can start another plan or withdraw.",
    words: ["move", "profit", "claim", "reinvest", "end of plan", "wallet"],
  },
  {
    q: "Can I lose money?",
    a: "Yes. Trading carries risk, and you can lose some or all of the money you put in a plan. Only use money you can afford to lose. Past results do not guarantee future results.",
    words: ["lose", "loss", "risk", "safe", "guarantee", "profit"],
  },
  {
    q: "What fees do you charge?",
    a: "There are two fees. One is taken from the profit when you move it to your wallet. The other is taken when you withdraw. The percentages are shown on the Plans and Withdraw pages. If a plan makes no profit, no fee is taken on it. Network fees for crypto payments depend on the coin you use.",
    words: ["fee", "fees", "charge", "cost", "commission"],
  },
  {
    q: "How do I withdraw?",
    a: "Open Withdraw, enter an amount, then choose a crypto wallet or a Nigerian bank account and fill in the details. A withdrawal fee is taken and the page shows what you will receive. You can only withdraw what is in your wallet, and there is a minimum amount. Money in a plan has to be moved to your wallet first.",
    words: [
      "withdraw",
      "withdrawal",
      "cash out",
      "payout",
      "bank",
      "naira",
      "account number",
    ],
  },
  {
    q: "Why is my withdrawal pending?",
    a: "Every withdrawal is checked by our team first. The money leaves your balance when you ask, and the request stays Pending until it is approved and paid. If it is rejected, the full amount goes straight back to your wallet.",
    words: ["pending", "approve", "rejected", "reject", "how long", "review"],
  },
  {
    q: "How do referrals work?",
    a: "Open Referrals to see your code and link. When a friend signs up with it and confirms their email, a bonus is added to your wallet. The bonus amount is shown on the Referrals page, and each friend counts once.",
    words: ["referral", "refer", "invite", "bonus", "code", "link", "friend"],
  },
  {
    q: "I forgot my password",
    a: "On the Sign in page choose Forgot password and enter your email. We send you a link to set a new one. If you are signed in, you can change it any time on the Account page.",
    words: ["forgot", "password", "reset", "locked", "cannot sign in", "login"],
  },
  {
    q: "How do I keep my account secure?",
    a: "On the Account page you can change your password and email, link or unlink Google, see your last sign-in, and sign out other devices. If you see a device you do not know, sign it out and change your password.",
    words: [
      "secure",
      "security",
      "hack",
      "device",
      "session",
      "sign out",
      "email",
      "google",
    ],
  },
  {
    q: "Is this real money?",
    a: "This is a demo version. Deposits run in a test mode, so no real money moves. A banner at the top of your dashboard tells you when test mode is on.",
    words: ["real", "demo", "test", "sandbox", "fake"],
  },
  {
    q: "How do I talk to a person?",
    a: "This demo has no live support yet. You can read the Help centre for more guides, and your account manager can answer anything else.",
    words: ["support", "human", "agent", "help", "contact", "person"],
  },
];

export const GREETING =
  "Hi, I am the Crypgo helper. Pick a question below or type a few words.";
export const NO_MATCH =
  "I do not have an answer for that yet. Try one of these questions, or open the Help centre.";

// Picks the topic that shares the most words with what the person typed.
export function findAnswer(text) {
  const t = text.toLowerCase();
  let best = null;
  let score = 0;
  for (const topic of TOPICS) {
    const s = topic.words.reduce((n, w) => n + (t.includes(w) ? 1 : 0), 0);
    if (s > score) {
      best = topic;
      score = s;
    }
  }
  return best;
}
