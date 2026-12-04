import { walletData } from "@/data/data";
import Tilt from "@/components/Stage/Tilt";
import { chapterRef, slotRef } from "@/components/Stage/registry";

const Perks = () => {
  return (
    <section
      id="wallet"
      ref={chapterRef("perks")}
      className="pt-20 pb-28 relative"
    >
      <div className="container mx-auto lg:max-w-screen-xl px-4">
        <div className="text-center">
          <p className="text-muted sm:text-28 text-18 mb-4 pb-6 relative after:content-[''] after:w-8 after:h-0.5 after:bg-primary after:absolute after:bottom-0 after:left-1/2">
            Your <span className="text-primary">wallet</span>
          </p>
          <h2 className="text-white sm:text-40 text-30 font-medium">
            Move your money your way.
          </h2>
          <div
            ref={slotRef("perks")}
            className="mt-12 border border-border grid grid-cols-2 lg:grid-cols-3 border-opacity-20 pt-12 pb-36 gap-x-6 gap-y-12 px-4 sm:px-12 lg:px-20 rounded-3xl bg-dark_grey bg-opacity-35"
          >
            {walletData.map(({ Icon, title, text }) => (
              <Tilt
                key={title}
                strength={22}
                className="text-center flex items-center flex-col"
              >
                <div className="bg-primary bg-opacity-25 backdrop-blur-sm p-4 rounded-full w-fit text-primary">
                  <Icon className="h-9 w-9" strokeWidth={1.5} />
                </div>
                <h3 className="text-white text-18 sm:text-24 mt-5 mb-2">
                  {title}
                </h3>
                <p className="max-w-[260px] text-14 sm:text-16 text-muted text-opacity-60">
                  {text}
                </p>
              </Tilt>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-br from-tealGreen to-charcoalGray sm:w-50 w-96 sm:h-50 h-96 rounded-full sm:-bottom-80 bottom-0 blur-400 z-0 absolute sm:-left-48 opacity-60"></div>
    </section>
  );
};

export default Perks;
