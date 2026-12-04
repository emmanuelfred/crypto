import HeroSub from "@/components/SharedComponent/HeroSub";
import NotFound from "@/components/NotFound";
import useDocumentTitle from "@/hooks/useDocumentTitle";

export default function NotFoundPage() {
  useDocumentTitle("404");

  return (
    <>
      <HeroSub title="404" />
      <NotFound />
    </>
  );
}
