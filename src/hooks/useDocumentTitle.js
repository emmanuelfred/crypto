import { useEffect } from "react";
import { SITE } from "@/config/site";

// "Plans" -> "Plans | <name>". With no argument, just the name.
export default function useDocumentTitle(page) {
  useEffect(() => {
    document.title = page ? `${page} | ${SITE.name}` : SITE.name;
  }, [page]);
}
