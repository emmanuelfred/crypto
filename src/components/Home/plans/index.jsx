import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import Tilt from "@/components/Stage/Tilt";
import { RISK_NOTICE, SITE, money } from "@/config/site";
import { usePlans } from "@/context/PlansContext";

const Plans = () => {
  const { plans } = usePlans();
  return (
    <section id="plans" className="relative scroll-mt-16 pt-20 md:pt-32">
      <div className="container mx-auto lg:max-w-screen-xl px-4">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-muted sm:text-28 text-18 mb-3">
            Investment <span className="text-primary">plans</span>
          </p>
          <h2 className="text-white sm:text-40 text-30 font-medium mb-4">
            Pick a plan and let the bot work.
          </h2>
          <p className="text-muted text-opacity-70 text-18">
            Each plan has a price, a duration and a profit cap. It closes when
            it reaches the cap or the end date, then you choose to reinvest or
            reset.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <Tilt key={plan.id} strength={8} className="h-full">
              <article
                className={`flex h-full flex-col rounded-3xl border bg-dark_grey/80 p-7 backdrop-blur-md ${
                  plan.featured ? "border-primary" : "border-white/10"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-24 text-white font-medium">
                    {plan.name}
                  </h3>
                  {plan.featured && (
                    <span className="rounded-full bg-primary px-3 py-1 text-14 font-medium text-darkmode">
                      Featured
                    </span>
                  )}
                </div>
                <p className="mt-2 text-16 text-muted text-opacity-60">
                  {plan.summary}
                </p>
                <p className="mt-6 text-44 font-bold leading-none text-white">
                  {money(plan.price)}
                </p>
                <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-4">
                  <div>
                    <dt className="text-14 text-muted text-opacity-60">
                      Duration
                    </dt>
                    <dd className="text-21 text-white">{plan.days} days</dd>
                  </div>
                  <div>
                    <dt className="text-14 text-muted text-opacity-60">
                      Profit cap
                    </dt>
                    <dd className="text-21 text-primary">
                      {plan.profitCapPercent}%
                    </dd>
                  </div>
                </dl>
                <ul className="mt-5 mb-7 space-y-3">
                  {[
                    "Results every 24 hours",
                    "Reinvest or withdraw your profit",
                    `${SITE.profitFeePercent}% service fee on profit you withdraw`,
                  ].map((line) => (
                    <li key={line} className="flex gap-3 text-16 text-muted">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-primary" />
                      {line}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/signup"
                  className={`mt-auto rounded-lg border border-primary px-5 py-2.5 text-center text-16 font-medium ${
                    plan.featured
                      ? "bg-primary text-darkmode hover:bg-transparent hover:text-primary"
                      : "text-primary hover:bg-primary hover:text-darkmode"
                  }`}
                >
                  Choose {plan.name}
                </Link>
              </article>
            </Tilt>
          ))}
        </div>

        <p className="mx-auto mt-8 max-w-3xl rounded-2xl bg-darkmode/80 px-5 py-4 text-center text-14 text-muted text-opacity-70">
          {SITE.showExampleNote && "Plan figures are examples. "}A profit cap is
          the most a plan can earn, not a promise of what it will earn.{" "}
          {RISK_NOTICE}
        </p>
      </div>
    </section>
  );
};

export default Plans;
