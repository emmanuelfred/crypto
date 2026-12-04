import { Link, useLocation } from "react-router-dom";
import { docs } from "@/data/docs";

// A side list on desktop, a swipeable row of chips on phones.
export const DocNavigation = () => {
  const { hash } = useLocation();
  const current = hash.slice(1) || docs[0].id;

  return (
    <nav
      aria-label="Help topics"
      className="flex gap-2 overflow-x-auto pb-2 lg:sticky lg:top-28 lg:flex-col lg:gap-0.5 lg:overflow-visible"
    >
      {docs.map((item) => (
        <Link
          key={item.id}
          to={`#${item.id}`}
          className={`whitespace-nowrap rounded-md px-4 py-2 text-16 font-medium ${
            item.id === current
              ? "bg-primary text-darkmode"
              : "text-muted hover:bg-primary/20 hover:text-primary"
          }`}
        >
          {item.title}
        </Link>
      ))}
    </nav>
  );
};
