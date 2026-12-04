import Hero from "@/components/Home/Hero";
import Work from "@/components/Home/work";
import TimeLine from "@/components/Home/timeline";
import Platform from "@/components/Home/platform";
import Portfolio from "@/components/Home/portfolio";
import Upgrade from "@/components/Home/upgrade";
import Perks from "@/components/Home/perks";
import Plans from "@/components/Home/plans";
import Contact from "@/components/Home/contact";
import StageBoundary from "@/components/Stage/StageBoundary";
import useDocumentTitle from "@/hooks/useDocumentTitle";

export default function Home() {
  useDocumentTitle();

  return (
    <main className="stage-page">
      <StageBoundary />
      <Hero />
      <Work />
      <TimeLine />
      <Plans />
      <Platform />
      <Portfolio />
      <Upgrade />
      <Perks />
      <Contact />
    </main>
  );
}
