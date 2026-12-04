import { trackingData } from "@/data/data";
import { CircleCheck } from "lucide-react";
import Visual from "@/components/Stage/Visual";
import { chapterRef } from "@/components/Stage/registry";

// The section stays on screen while scrolling builds the charts.
const Upgrade = () => {
  return (
    <section
      ref={chapterRef("upgrade")}
      data-pinned
      className="relative h-[260vh] mt-24"
      id="tracking"
    >
      <div className="sticky top-0 flex h-screen items-center pt-28 pb-6 lg:pt-20">
        <div className="container mx-auto lg:max-w-screen-xl px-4 h-full lg:h-auto">
          <div className="flex h-full flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-primary sm:text-28 text-18 mb-3">Tracking</p>
              <h2 className="text-white sm:text-40 text-30 font-medium mb-5">
                Follow your plan day by day
              </h2>
              <p className="text-muted text-opacity-60 text-18 mb-7">
                Results update every 24 hours. Some days are up and some are
                down. A plan closes when it reaches its profit cap or its end
                date.
              </p>
              <div className="grid grid-cols-2 lg:w-[90%] sm:gap-8 gap-4">
                {trackingData.map((item, index) => (
                  <div key={index} className="flex gap-3 sm:gap-5">
                    <div>
                      <CircleCheck className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="text-18 text-muted text-opacity-60">
                        {item.title}
                      </h4>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <Visual
              name="upgrade"
              label="Illustrative charts that build as you scroll"
              fallback="images/upgrade/img-upgrade.png"
              className="min-h-0 w-full flex-1 lg:h-[580px] lg:flex-none"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Upgrade;
