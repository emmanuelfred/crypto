import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/services/api";
import { Button, Card, Empty, Field, inputClass } from "@/dashboard/ui";
import { useAdminData } from "../hooks";

// Every setting the admin can change. One list drives the whole form.
const GROUPS = [
  {
    title: "Referrals",
    fields: [
      {
        key: "referralBonus",
        label: "Amount paid per referral (USD)",
        hint: "Paid once for each friend who signs up with a user's code and confirms their email. Use 0 to switch bonuses off. Bonuses already earned keep their old amount.",
        step: "0.01",
      },
    ],
  },
  {
    title: "Fees",
    fields: [
      {
        key: "profitFeePercent",
        label: "Fee for moving profit to the wallet (%)",
        hint: "Taken from the profit when a user moves a finished plan or the bot to their wallet. Only the profit is charged, never the money they put in.",
        step: "0.1",
      },
      {
        key: "withdrawalFeePercent",
        label: "Withdrawal fee (%)",
        hint: "Taken from every withdrawal. If a withdrawal is rejected, the user gets the fee back too.",
        step: "0.1",
      },
      { key: "minWithdrawal", label: "Smallest withdrawal (USD)", step: "1" },
      {
        key: "ngnRate",
        label: "Naira per $1 (bank withdrawals)",
        hint: "Used to show users how much naira they get. Update it when the rate moves.",
        step: "1",
      },
    ],
  },
  {
    title: "Trading bot",
    fields: [
      {
        key: "botMaxMove",
        label: "Biggest move per tick (USD)",
        hint: "On every tick the bot picks a random amount in whole cents between minus this and plus this, for example 0.10 gives anything from -$0.10 to +$0.10. A bot already running keeps the setting it started with.",
        step: "0.01",
      },
      {
        key: "botTickSeconds",
        label: "Seconds between moves",
        hint: "60 means one move a minute. Use a small number like 5 to make a demo move faster.",
        step: "1",
      },
      {
        key: "botMinAmount",
        label: "Smallest amount to start the bot (USD)",
        step: "1",
      },
    ],
  },
];
const KEYS = GROUPS.flatMap((g) => g.fields.map((f) => f.key));

export default function Settings() {
  const { data, error, loading } = useAdminData("/admin/settings");
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const [saved, setSaved] = useState(null);

  const load = (d) => {
    setForm(Object.fromEntries(KEYS.map((k) => [k, String(d[k])])));
    setSaved(d.updatedAt);
  };
  useEffect(() => {
    if (data) load(data);
  }, [data]);

  if (error) return <Empty>{error}</Empty>;
  if (loading || !form) return <p className="text-muted/60">Loading…</p>;

  const save = async (event) => {
    event.preventDefault();
    const body = {};
    for (const key of KEYS) {
      const n = Number(form[key]);
      if (form[key].trim() === "" || !Number.isFinite(n)) {
        setProblem("Fill in every box with a number.");
        return;
      }
      body[key] = n;
    }
    setSaving(true);
    setProblem("");
    try {
      load(await api("/admin/settings", { method: "PUT", body }));
      toast.success("Saved");
    } catch (err) {
      setProblem(Object.values(err.fields ?? {})[0] || err.message);
    }
    setSaving(false);
  };

  return (
    <form onSubmit={save} noValidate className="max-w-xl space-y-4">
      {GROUPS.map((group) => (
        <Card key={group.title} title={group.title}>
          <div className="space-y-4">
            {group.fields.map((f) => (
              <Field key={f.key} label={f.label} hint={f.hint}>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step={f.step}
                  value={form[f.key]}
                  onChange={(e) =>
                    setForm({ ...form, [f.key]: e.target.value })
                  }
                  className={inputClass}
                />
              </Field>
            ))}
          </div>
        </Card>
      ))}
      {problem && (
        <p role="alert" className="text-14 text-[#f3b49c]">
          {problem}
        </p>
      )}
      <Button type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save settings"}
      </Button>
      {saved && (
        <p className="text-14 text-muted/50">
          Last saved {new Date(saved).toLocaleString()}
        </p>
      )}
    </form>
  );
}
