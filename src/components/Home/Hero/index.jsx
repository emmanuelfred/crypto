import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";
import { Play } from "lucide-react";
import PriceStrip from "./PriceStrip";
import DemoVideo from "./DemoVideo";
import Visual from "@/components/Stage/Visual";
import { chapterRef } from "@/components/Stage/registry";
import { asset } from "@/utils/asset";
import { useAuth } from "@/context/AuthContext";

const FACTS = ["Free account", "Crypto deposits", "Results every 24 hours"];

const Hero = () => {
  const [video, setVideo] = useState(false);
  const { user } = useAuth();

  const leftAnimation = {
    initial: { x: "-100%", opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: "-100%", opacity: 0 },
    transition: { duration: 0.6 },
  };

  return (
    <section
      className="relative md:pt-40 md:pb-28 py-20 overflow-hidden z-1"
      id="home"
      ref={chapterRef("hero")}
    >
      <div className="container mx-auto lg:max-w-screen-xl px-4">
        <div className="grid grid-cols-12">
          <motion.div
            {...leftAnimation}
            className="lg:col-span-5 col-span-12 text-center lg:text-start"
          >
            <div className="flex gap-4 items-center lg:justify-start justify-center mb-5 mt-14 sm:mt-24 lg:mt-10">
              <img
                src={asset("images/icons/icon-bag.svg")}
                alt=""
                width={36}
                height={36}
              />
              <p className="text-white sm:text-24 text-18 mb-0">
                AI-powered <span className="text-primary">trading</span>
              </p>
            </div>
            <h1 className="font-medium text-[2.75rem] leading-[1.12] sm:text-[4rem] xl:text-[4.375rem] text-white mb-5">
              You invest.
              <br />
              Our <span className="text-primary">AI bot</span> trades.
            </h1>
            <p className="mx-auto lg:mx-0 max-w-md text-18 text-muted text-opacity-80 mb-8">
              No buying or selling on your side. The bot studies the market,
              forecasts moves and places the trades for you.
            </p>
            <div className="flex items-center lg:justify-start justify-center gap-3">
              <Link
                to={user ? "/dashboard" : "/signup"}
                className="relative z-50 whitespace-nowrap rounded-lg border border-primary bg-primary px-4 py-2.5 text-14 sm:text-16 font-medium text-darkmode hover:bg-transparent hover:text-primary sm:px-5"
              >
                Start investing now
              </Link>
              <button
                type="button"
                onClick={() => setVideo(true)}
                className="relative z-50 inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-primary px-4 py-2.5 text-14 sm:text-16 font-medium text-primary hover:bg-primary hover:text-darkmode sm:px-5"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Demo video
              </button>
            </div>
            <p className="mx-auto lg:mx-0 mt-4 max-w-sm text-14 text-muted text-opacity-60">
              Trading carries risk. Returns are not guaranteed and you can lose
              money.
            </p>
            <ul className="mt-8 flex flex-wrap items-center lg:justify-start justify-center gap-x-6 gap-y-2">
              {FACTS.map((fact) => (
                <li
                  key={fact}
                  className="flex items-center gap-2 text-14 text-white"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {fact}
                </li>
              ))}
            </ul>
          </motion.div>
          <div className="lg:col-span-7 col-span-12">
            <Visual
              name="hero"
              label="A phone showing the AI bot at work, circled by coins. Drag to turn it."
              fallback="images/hero/banner-image.png"
              className="h-[460px] lg:h-[clamp(440px,calc(100vh-190px),640px)] mt-8 lg:mt-0 cursor-grab active:cursor-grabbing"
            />
          </div>
        </div>
        <PriceStrip />
      </div>
      <div className="absolute w-50 h-50 bg-gradient-to-bl from-tealGreen from-50% to-charcoalGray to-60% blur-400 rounded-full -top-64 -right-14 -z-1"></div>
      {video && <DemoVideo onClose={() => setVideo(false)} />}
    </section>
  );
};

export default Hero;
