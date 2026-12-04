import { botData } from "@/data/data";
import Visual from "@/components/Stage/Visual";
import { chapterRef } from "@/components/Stage/registry";
import { asset } from "@/utils/asset";

const Portfolio = () => {
  return (
    <section
      ref={chapterRef("portfolio")}
      className="md:pt-48 sm:pt-28 pt-12"
      id="bot"
    >
      <div className="container mx-auto lg:max-w-screen-xl px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 items-center gap-12 lg:gap-20">
          <Visual
            name="portfolio"
            label="Market cards that fly into place as you scroll"
            fallback="images/portfolio/img-portfolio.png"
            className="aspect-square w-full max-w-[640px] mx-auto"
          />

          <div>
            <p className="sm:text-28 text-18 text-muted mb-4">
              Your own <span className="text-primary">bot</span>
            </p>
            <h2 className="text-white sm:text-40 text-30 mb-4 font-medium">
              You set the rules. The AI places the trades.
            </h2>
            <p className="text-muted text-opacity-60 text-18">
              Start a bot run from your wallet in three choices.
            </p>

            <table className="w-full sm:w-[90%]">
              <tbody>
                {botData.map((item) => (
                  <tr
                    key={item.title}
                    className="border-b border-dark_border border-opacity-10"
                  >
                    <td className="py-5 w-px">
                      <div className="bg-primary p-4 rounded-full bg-opacity-20 w-fit">
                        <img
                          src={asset(item.image)}
                          alt=""
                          width={35}
                          height={35}
                          className="max-w-none"
                        />
                      </div>
                    </td>
                    <td className="py-5">
                      <h3 className="text-muted sm:text-24 text-18 ml-5">
                        {item.title}
                      </h3>
                      <p className="text-muted text-opacity-60 text-16 ml-5">
                        {item.text}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Portfolio;
