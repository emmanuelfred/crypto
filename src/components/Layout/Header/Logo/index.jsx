import { Link } from "react-router-dom";
import { asset } from "@/utils/asset";
import { SITE } from "@/config/site";
import BrandName from "@/components/Brand/BrandName";
import Mark from "@/components/Brand/Mark";

// Uses SITE.logo when set, otherwise draws a text logo from SITE.name.
const Logo = ({ to = "/", compact = false }) => {
  return (
    <Link to={to} className="inline-flex min-w-0 items-center gap-2.5">
      {SITE.logo ? (
        <img
          src={asset(SITE.logo)}
          alt={SITE.name}
          className={`w-auto object-contain ${compact ? "h-7" : "h-10"} max-w-[180px]`}
        />
      ) : (
        <>
          <Mark className={`shrink-0 ${compact ? "h-7 w-7" : "h-9 w-9"}`} />
          <span
            className={`truncate font-bold tracking-tight text-white ${compact ? "text-18" : "text-24"}`}
          >
            <BrandName />
          </span>
        </>
      )}
    </Link>
  );
};

export default Logo;
