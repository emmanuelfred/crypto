import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/services/api";
import { usePlans } from "@/context/PlansContext";
import { Button, Card, Empty, Field, inputClass } from "@/dashboard/ui";
import { useAdminData } from "../hooks";

function PlanForm({ plan }) {
  const { reload } = usePlans();
  const [form, setForm] = useState({
    name: plan.name,
    summary: plan.summary,
    price: String(plan.price),
    days: String(plan.days),
    profitCapPercent: String(plan.profitCapPercent),
    featured: plan.featured,
    active: plan.active,
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (key) => (event) =>
    setForm({
      ...form,
      [key]:
        event.target.type === "checkbox"
          ? event.target.checked
          : event.target.value,
    });

  const save = async (event) => {
    event.preventDefault();
    const number = (value) => (value.trim() === "" ? NaN : Number(value));
    setSaving(true);
    setErrors({});
    try {
      await api(`/admin/plans/${plan.id}`, {
        method: "PUT",
        body: {
          ...form,
          price: number(form.price),
          days: number(form.days),
          profitCapPercent: number(form.profitCapPercent),
        },
      });
      toast.success(`${form.name} saved`);
      reload();
    } catch (err) {
      setErrors(
        err.fields?.name || err.fields?.price
          ? err.fields
          : { form: err.message, ...err.fields },
      );
    }
    setSaving(false);
  };

  const input = (key, props = {}) => (
    <input
      value={form[key]}
      onChange={set(key)}
      className={inputClass}
      {...props}
    />
  );
  const err = (key) =>
    errors[key] && (
      <span className="mt-1 block text-14 text-[#f3b49c]">{errors[key]}</span>
    );

  return (
    <Card
      title={`Plan ${plan.id}`}
      className={form.featured ? "!border-primary/70" : ""}
    >
      <form onSubmit={save} noValidate className="space-y-4">
        <Field label="Name">
          {input("name", { maxLength: 30 })}
          {err("name")}
        </Field>
        <Field label="Short description">
          {input("summary", { maxLength: 120 })}
          {err("summary")}
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Price (USD)">
            {input("price", {
              type: "number",
              inputMode: "decimal",
              min: 1,
              step: "0.01",
            })}
            {err("price")}
          </Field>
          <Field label="Days">
            {input("days", {
              type: "number",
              inputMode: "numeric",
              min: 1,
              max: 365,
              step: 1,
            })}
            {err("days")}
          </Field>
          <Field label="Profit over the whole plan (%)">
            {input("profitCapPercent", {
              type: "number",
              inputMode: "decimal",
              min: 0,
              max: 100,
              step: "0.01",
            })}
            {err("profitCapPercent")}
          </Field>
        </div>
        <label className="flex items-center gap-3 text-14 text-white">
          <input
            type="checkbox"
            checked={form.active}
            onChange={set("active")}
            className="h-4 w-4 accent-[#99E39E]"
          />
          Show this plan on the website
        </label>
        <label className="flex items-center gap-3 text-14 text-white">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={set("featured")}
            className="h-4 w-4 accent-[#99E39E]"
          />
          Mark as featured (only one plan can be)
        </label>
        {(errors.form || errors.active) && (
          <p role="alert" className="text-14 text-[#f3b49c]">
            {errors.active || errors.form}
          </p>
        )}
        <Button type="submit" disabled={saving} className="w-full">
          {saving ? "Saving…" : "Save plan"}
        </Button>
      </form>
    </Card>
  );
}

export default function Plans() {
  const { data, error, loading } = useAdminData("/admin/plans");
  if (error) return <Empty>{error}</Empty>;
  if (loading) return <p className="text-muted/60">Loading…</p>;
  return (
    <div className="space-y-4">
      <p className="text-14 text-muted/70">
        These three plans appear on the website and in every user's dashboard as
        soon as you save. Users watch this percent grow a little every day and
        can move it to their wallet when the plan ends. It is not a promise, so
        avoid wording that guarantees returns.
      </p>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        {data.plans.map((plan) => (
          <PlanForm key={plan.id} plan={plan} />
        ))}
      </div>
    </div>
  );
}
