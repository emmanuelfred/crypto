import Visual from "@/components/Stage/Visual";
import { chapterRef } from "@/components/Stage/registry";
import { advantageData } from "@/data/data";
import BrandName from "@/components/Brand/BrandName";
import { asset } from "@/utils/asset";

const Work = () => {
  return (
    <section ref={chapterRef("work")} className="md:pt-28" id="advantages">
      <div className="container mx-auto lg:max-w-screen-xl px-4">
        <div className="grid grid-cols-12 items-center">
          <div className="lg:col-span-6 col-span-12">
            <p className="sm:text-28 text-18 text-white">
              Why <BrandName />
            </p>
            <h2 className="sm:text-40 text-30 text-white lg:w-full md:w-70% font-medium">
              Invest without learning to trade.
            </h2>
            <div className="grid sm:grid-cols-2 gap-7 mt-11">
              {advantageData.map(({ Icon, title, text }) => (
                <div key={title} className="flex items-start gap-4">
                  <div className="shrink-0 p-4 bg-light_grey bg-opacity-30 rounded-full text-primary">
                    <Icon className="h-7 w-7" strokeWidth={1.6} />
                  </div>
                  <div>
                    <h3 className="text-18 text-white mb-1">{title}</h3>
                    <p className="text-16 text-muted text-opacity-60">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6 col-span-12">
            <Visual
              name="work"
              label="A panel showing the AI bot's activity, assembling as you scroll"
              fallback="images/work/img-work-with-us.png"
              className="h-[400px] sm:h-[480px] lg:h-[540px] mt-9"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Work;
