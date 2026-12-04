import { Link } from "react-router-dom";
import { chapterRef, slotRef } from "@/components/Stage/registry";
import BrandName from "@/components/Brand/BrandName";

const Platform = () => {
  return (
    <section
      ref={chapterRef("platform")}
      className="md:pt-44 sm:pt-24 pt-12 relative z-1"
    >
      <div className="container mx-auto lg:max-w-screen-xl px-4">
        <div
          ref={slotRef("platform")}
          className="backdrop-blur-sm bg-section bg-opacity-10 px-6 py-10 sm:px-16 sm:py-14 rounded-3xl border-2 border-opacity-20 border-section grid grid-cols-12 items-center before:content-[''] before:absolute relative before:w-96 before:h-64 before:bg-start before:bg-no-repeat before:-bottom-11 overflow-hidden lg:before:right-48 before:-z-1 before:opacity-10 "
        >
          <div className="lg:col-span-8 col-span-12">
            <h2 className="text-white sm:text-40 text-30 mb-6">
              Trade directly with the <BrandName /> bot
            </h2>
            <p className="text-muted text-opacity-60 text-18 max-w-xl">
              Want more control than a plan gives? Fund your wallet, set the
              amount, the duration and the markets, and let the bot trade.
            </p>
          </div>
          <div className="lg:col-span-4 col-span-12">
            <div className="flex lg:justify-end lg:mt-0 mt-7 justify-center">
              <Link
                to="/signup"
                className="whitespace-nowrap text-darkmode bg-primary border border-primary py-2.5 px-5 rounded-lg text-16 sm:text-18 font-medium hover:bg-transparent hover:text-primary"
              >
                Set up your bot
              </Link>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-tealGreen to-charcoalGray sm:w-50 w-96 sm:h-50 h-96 rounded-full sm:-bottom-80 bottom-0 blur-400 z-0 absolute sm:-left-48 opacity-60"></div>
      </div>
    </section>
  );
};

export default Platform;
