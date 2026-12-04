import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// React Router does not scroll on navigation, so handle "#section" links
// and reset the scroll position when the page changes.
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      document
        .getElementById(decodeURIComponent(hash.slice(1)))
        ?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, key]);

  return null;
}
