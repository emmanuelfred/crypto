import { useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { stepData } from "@/data/data";
import { asset } from "@/utils/asset";
import Visual from "@/components/Stage/Visual";
import { chapterRef } from "@/components/Stage/registry";

// Corner for each step, in the order the 3D marker visits them.
const CORNERS = [
  "left-0 top-[8%] flex-row-reverse text-right",
  "right-0 top-[8%] text-left",
  "left-0 bottom-[8%] flex-row-reverse text-right",
  "right-0 bottom-[8%] text-left",
];

const Step = ({ item, active }) => (
  <>
    <span
      className={`shrink-0 rounded-full p-4 transition-colors duration-300 ${
        active ? "bg-primary bg-opacity-30" : "bg-light_grey bg-opacity-40"
      }`}
    >
      <img src={asset(item.icon)} alt="" className="h-11 w-11" />
    </span>
    <span className="block">
      <span className="block text-muted text-24 lg:text-28 mb-2">
        {item.title}
      </span>
      <span className="block text-16 lg:text-18 text-muted text-opacity-60">
        {item.text}
      </span>
    </span>
  </>
);

// The section stays on screen while scrolling walks through the four steps.
const TimeLine = () => {
  const section = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(scrollYProgress, "change", (value) =>
    setActive(Math.min(3, Math.floor(value * 4))),
  );

  const goTo = (index) => {
    const element = section.current;
    const top = element.getBoundingClientRect().top + window.scrollY;
    const distance = element.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + ((index + 0.5) / 4) * distance,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="how-it-works"
      data-pinned
      ref={(element) => {
        section.current = element;
        chapterRef("timeline")(element);
      }}
      className="relative h-[340vh]"
    >
      <div className="sticky top-0 flex h-screen flex-col pt-28 pb-6">
        <div className="container mx-auto lg:max-w-screen-xl px-4 text-center">
          <p className="text-muted sm:text-24 text-18 mb-2">
            How it <span className="text-primary">works</span>
          </p>
          <h2 className="text-white lg:text-36 text-24 font-medium max-w-3xl mx-auto">
            Four steps from sign-up to your first withdrawal.
          </h2>
        </div>

        <div className="container relative mx-auto mt-4 min-h-0 flex-1 lg:max-w-screen-xl px-4">
          <Visual
            name="timeline"
            label="A phone surrounded by orbit rings that follow the four steps"
            fallback="images/timeline/img-timeline.png"
            className="mx-auto h-full w-full md:w-[46%] cursor-grab active:cursor-grabbing"
          />
          {stepData.map((item, index) => (
            <button
              key={item.title}
              type="button"
              onClick={() => goTo(index)}
              aria-current={active === index ? "step" : undefined}
              className={`absolute hidden w-64 lg:w-80 items-center gap-5 px-4 transition-all duration-300 md:flex ${CORNERS[index]} ${
                active === index
                  ? "opacity-100 scale-105"
                  : "opacity-40 hover:opacity-80"
              }`}
            >
              <Step item={item} active={active === index} />
            </button>
          ))}
        </div>

        <div className="flex min-h-[104px] items-center gap-5 pl-6 pr-20 text-left md:hidden">
          <Step item={stepData[active]} active />
        </div>
      </div>
    </section>
  );
};

export default TimeLine;
