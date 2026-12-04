import { Link } from "react-router-dom";
import { Facebook, Instagram, Send, Twitter } from "lucide-react";
import { headerData } from "../Header/Navigation/menuData";
import { footerlabels } from "@/data/data";
import { RISK_NOTICE, SITE } from "@/config/site";
import Logo from "../Header/Logo";

const SOCIAL = [
  ["facebook", Facebook, "Facebook"],
  ["instagram", Instagram, "Instagram"],
  ["x", Twitter, "X"],
  ["telegram", Send, "Telegram"],
];

const Column = ({ title, items }) => (
  <div>
    <h4 className="text-white mb-4 font-medium text-21">{title}</h4>
    <ul>
      {items.map((item) => (
        <li key={item.label} className="pb-3">
          <Link
            to={item.href}
            className="text-white hover:text-primary text-16"
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const Footer = () => {
  const social = SOCIAL.filter(([key]) => SITE.social[key]);

  return (
    <footer className="pt-16 bg-darkmode">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4">
        <div className="grid grid-cols-2 gap-8 pb-12 lg:grid-cols-5">
          <div className="col-span-2">
            <Logo />
            <p className="mt-5 max-w-sm text-16 text-muted text-opacity-60">
              {SITE.description}
            </p>
            {social.length > 0 && (
              <div className="flex gap-6 items-center mt-6">
                {social.map(([key, Icon, label]) => (
                  <a
                    key={key}
                    href={SITE.social[key]}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="text-white hover:text-primary"
                  >
                    <Icon className="h-6 w-6" />
                  </a>
                ))}
              </div>
            )}
          </div>
          <Column title="Explore" items={headerData} />
          <Column
            title="Account"
            items={[
              { label: "Create account", href: "/signup" },
              { label: "Sign in", href: "/signin" },
              { label: "Dashboard", href: "/dashboard" },
            ]}
          />
          <Column title="Help" items={footerlabels} />
        </div>
        <div className="border-t border-white/10 py-8 text-14 text-muted text-opacity-60 space-y-3">
          <p>
            <strong className="text-white">Risk notice.</strong> {RISK_NOTICE}{" "}
            Only invest money you can afford to lose.
          </p>
          {SITE.registration && <p>{SITE.registration}</p>}
          <p className="flex flex-wrap justify-between gap-3 pr-14">
            <span>
              © {new Date().getFullYear()} {SITE.name}
            </span>
            {SITE.credit && (
              <a
                href={SITE.credit.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary"
              >
                {SITE.credit.label}
              </a>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
