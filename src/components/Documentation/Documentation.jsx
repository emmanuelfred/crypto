import { docs } from "@/data/docs";
import { SITE, money } from "@/config/site";
import { usePlans } from "@/context/PlansContext";
import { DocNavigation } from "./DocNavigation";

export const Documentation = () => {
  const { plans } = usePlans();
  // The plan list always shows what the admin has set.
  const itemsFor = (section) =>
    section.id === "plans"
      ? plans.map(
          (p) =>
            `${p.name}: ${money(p.price)}, ${p.days} days, profit cap ${p.profitCapPercent}%.`,
        )
      : section.list;
  return (
    <div className="bg-darkmode">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-5 pt-32 pb-16 lg:pt-44">
        <h1 className="text-white sm:text-40 text-30 font-medium mb-2">
          {SITE.name} help centre
        </h1>
        <p className="text-18 text-muted text-opacity-60 mb-8">
          How accounts, plans, the bot and your wallet work.
        </p>
        <div className="grid grid-cols-12 gap-8">
          <div className="lg:col-span-3 col-span-12 min-w-0">
            <DocNavigation />
          </div>
          <div className="lg:col-span-9 col-span-12 max-w-3xl">
            {docs.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-28 border-b border-white/10 py-8 first:pt-0"
              >
                <h2 className="text-24 text-white font-medium mb-3">
                  {section.title}
                </h2>
                {section.text?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-16 text-muted text-opacity-80 mb-3"
                  >
                    {paragraph}
                  </p>
                ))}
                {itemsFor(section) && (
                  <ul className="list-disc space-y-1 pl-5 text-16 text-muted text-opacity-80">
                    {itemsFor(section).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {section.faq?.map(([question, answer]) => (
                  <details
                    key={question}
                    className="mb-3 rounded-lg border border-white/10 bg-dark_grey/60 px-4 py-3"
                  >
                    <summary className="cursor-pointer text-16 text-white">
                      {question}
                    </summary>
                    <p className="mt-2 text-16 text-muted text-opacity-80">
                      {answer}
                    </p>
                  </details>
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
