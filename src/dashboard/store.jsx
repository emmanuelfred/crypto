/* Sample data for the dashboard PREVIEW. Everything lives in memory and resets
 * on reload. When the backend exists, replace these actions with API calls and
 * let the server do all the money calculations. */
import { createContext, useContext, useMemo, useReducer } from "react";
import { SITE, money } from "@/config/site";

export const round = (value) => Math.round(value * 100) / 100;
export const cash = (value) => money(value, 2);

// Made-up daily results in percent. Real trading has up and down days.
const DAYS = [
  0.8, -0.4, 1.1, 0.6, -0.9, 1.4, 0.9, -0.3, 1.2, 0.7, -0.6, 1.5, 1.0, -1.1,
  1.3, 0.5, -0.2, 1.6,
];
const dayResult = (seed, day) => DAYS[(seed + day) % DAYS.length];

export const totalPercent = (run) =>
  round(run.results.reduce((sum, value) => sum + value, 0));
export const runValue = (run) =>
  round(run.amount * (1 + totalPercent(run) / 100));

function makeRun(id, fields, day = 0) {
  const seed = fields.seed ?? id * 5;
  return {
    id,
    status: "running",
    ...fields,
    seed,
    results: Array.from({ length: day }, (_, i) => dayResult(seed, i)),
  };
}

const plan = SITE.plans.find((item) => item.featured) ?? SITE.plans[0];

const initial = {
  nextId: 100,
  name: "Alex Sample",
  email: "alex@example.com",
  referralCode: "ALEX-DEMO",
  balance: 640,
  profit: 18.4, // part of the balance that is trading profit (fee applies)
  runs: [
    makeRun(
      1,
      {
        type: "plan",
        planId: plan.id,
        name: `${plan.name} plan`,
        amount: plan.price,
        days: plan.days,
        cap: plan.profitCapPercent,
        seed: 0,
      },
      Math.min(12, plan.days - 1),
    ),
    makeRun(
      2,
      {
        type: "bot",
        name: "My bot run",
        amount: 100,
        days: SITE.bot.durations[1] ?? SITE.bot.durations[0],
        markets: [SITE.bot.markets[0].name],
        seed: 3,
      },
      5,
    ),
  ],
  transactions: [
    {
      id: 5,
      label: "Referral bonus",
      detail: "From a friend you invited",
      amount: 12.5,
    },
    { id: 4, label: "Bot started", detail: "My bot run", amount: -100 },
    {
      id: 3,
      label: "Plan started",
      detail: `${plan.name} plan`,
      amount: -plan.price,
    },
    { id: 2, label: "Sent to user", detail: "sam@example.com", amount: -40 },
    { id: 1, label: "Deposit", detail: "USDT", amount: 1000 },
  ],
  beneficiaries: [
    { id: 1, kind: "user", name: "Sam Example", detail: "sam@example.com" },
    {
      id: 2,
      kind: "wallet",
      name: "My exchange wallet",
      detail: "DEMO-ADDRESS-NOT-REAL",
    },
  ],
  connected: {},
  referrals: { invited: 3, earned: 12.5 },
};

const log = (state, label, detail, amount) => ({
  ...state,
  nextId: state.nextId + 1,
  transactions: [
    { id: state.nextId, label, detail, amount: round(amount) },
    ...state.transactions,
  ],
});

// Takes money out of the wallet. Own deposits are spent before profit.
function spend(state, amount) {
  const balance = round(state.balance - amount);
  return { ...state, balance, profit: round(Math.min(state.profit, balance)) };
}

export function withdrawalQuote(state, amount) {
  const profit = round(Math.min(state.profit, amount));
  const fee = round((profit * SITE.profitFeePercent) / 100);
  return { profit, fee, receive: round(amount - fee) };
}

const valid = (state, amount) => amount > 0 && amount <= state.balance;

function reducer(state, action) {
  switch (action.type) {
    case "deposit":
      return log(
        { ...state, balance: round(state.balance + action.amount) },
        "Deposit",
        action.asset,
        action.amount,
      );
    case "withdraw": {
      if (!valid(state, action.amount)) return state;
      const { profit, fee } = withdrawalQuote(state, action.amount);
      return log(
        {
          ...state,
          balance: round(state.balance - action.amount),
          profit: round(state.profit - profit),
        },
        "Withdrawal",
        fee ? `Includes ${cash(fee)} service fee` : action.to,
        -action.amount,
      );
    }
    case "send":
      if (!valid(state, action.amount)) return state;
      return log(
        spend(state, action.amount),
        "Sent to user",
        action.to,
        -action.amount,
      );
    case "start": {
      const { amount } = action.run;
      if (!valid(state, amount)) return state;
      // Profit used as capital is remembered, so the fee still applies later.
      const carried =
        action.run.carried ??
        round(Math.max(0, amount - (state.balance - state.profit)));
      const run = makeRun(state.nextId, { ...action.run, carried });
      const next = spend(state, amount);
      return log(
        { ...next, runs: [run, ...next.runs] },
        run.type === "plan" ? "Plan started" : "Bot started",
        run.name,
        -amount,
      );
    }
    case "advance":
      return {
        ...state,
        runs: state.runs.map((run) => {
          if (run.id !== action.id || run.status !== "running") return run;
          let result = dayResult(run.seed, run.results.length);
          // A plan never earns more than its cap.
          if (run.cap)
            result = round(Math.min(result, run.cap - totalPercent(run)));
          const next = { ...run, results: [...run.results, result] };
          if (run.cap && totalPercent(next) >= run.cap) {
            return { ...next, status: "closed", reason: "Profit cap reached" };
          }
          if (next.results.length >= run.days) {
            return { ...next, status: "closed", reason: "Duration ended" };
          }
          return next;
        }),
      };
    case "stop":
      return {
        ...state,
        runs: state.runs.map((run) =>
          run.id === action.id
            ? { ...run, status: "closed", reason: "Stopped by you" }
            : run,
        ),
      };
    // After a run closes: move everything to the wallet, optionally restarting.
    case "settle": {
      const run = state.runs.find((item) => item.id === action.id);
      if (!run || run.status !== "closed") return state;
      const value = runValue(run);
      const profit = round(
        Math.min(value, Math.max(0, value - run.amount + (run.carried ?? 0))),
      );
      // Reinvested profit moves straight into the new run.
      const reinvest = action.mode === "reinvest";
      const next = log(
        {
          ...state,
          balance: round(state.balance + value),
          profit: round(state.profit + (reinvest ? 0 : profit)),
          runs: state.runs.filter((item) => item.id !== run.id),
        },
        "Returned to wallet",
        run.name,
        value,
      );
      if (action.mode === "wallet") return next;
      const amount = reinvest ? value : run.amount;
      if (!valid(next, amount)) return state;
      const { type, planId, name, days, cap, markets } = run;
      return reducer(next, {
        type: "start",
        run: {
          type,
          planId,
          name,
          days,
          cap,
          markets,
          amount,
          carried: reinvest ? profit : undefined,
        },
      });
    }
    case "addBeneficiary":
      return {
        ...state,
        nextId: state.nextId + 1,
        beneficiaries: [
          ...state.beneficiaries,
          { id: state.nextId, ...action.beneficiary },
        ],
      };
    case "removeBeneficiary":
      return {
        ...state,
        beneficiaries: state.beneficiaries.filter(
          (item) => item.id !== action.id,
        ),
      };
    case "connect":
      return {
        ...state,
        connected: {
          ...state.connected,
          [action.name]: !state.connected[action.name],
        },
      };
    default:
      return state;
  }
}

const Store = createContext(null);

export function StoreProvider({ profile, children }) {
  // Name, email and referral code are real; the money is sample data.
  const [state, dispatch] = useReducer(reducer, profile, (p) => ({
    ...initial,
    name: p.name,
    email: p.email,
    referralCode: p.referralCode,
  }));
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export const useStore = () => useContext(Store);
