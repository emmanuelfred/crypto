import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { marketData } from "@/data/data";
import { asset } from "@/utils/asset";
import Tilt from "@/components/Stage/Tilt";

// The market cards glide sideways as the page scrolls, and back again.
export default function PriceStrip() {
  const { scrollY } = useScroll();
  const target = useTransform(scrollY, [0, 1400], [0, -1100], { clamp: true });
  const x = useSpring(target, { stiffness: 90, damping: 24 });

  return (
    <div className="mt-10 overflow-hidden py-3">
      <motion.div style={{ x }} className="flex w-max gap-6">
        {[...marketData, ...marketData].map((item, index) => (
          <Tilt key={index} className="w-[270px] shrink-0">
            <div className="px-5 py-6 bg-dark_grey bg-opacity-80 backdrop-blur-sm rounded-xl">
              <div className="flex items-center gap-5">
                {item.icon ? (
                  <div
                    className={`${item.background} ${item.padding} rounded-full`}
                  >
                    <img
                      src={asset(item.icon)}
                      alt=""
                      width={item.width}
                      height={item.height}
                    />
                  </div>
                ) : (
                  <span className="grid h-[46px] w-[50px] place-items-center rounded-full bg-light_grey text-22 font-bold text-white">
                    {item.symbol}
                  </span>
                )}
                <p className="text-white text-xs font-normal">
                  <span className="block text-16 font-bold">{item.title}</span>
                  {item.short}
                </p>
              </div>
              <div className="flex justify-between mt-6">
                <p className="text-16 font-bold text-white mb-0 leading-none">
                  {item.group}
                </p>
                <span className="text-primary text-xs">AI bot</span>
              </div>
            </div>
          </Tilt>
        ))}
      </motion.div>
    </div>
  );
}
