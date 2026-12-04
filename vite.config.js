import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { SITE, splitName } from "./src/config/site.js";

const escape = (value) =>
  value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Puts the name, description and tab icon from src/config/site.js into index.html.
function siteSettings() {
  let base = "/";
  return {
    name: "site-settings",
    configResolved: (config) => (base = config.base),
    transformIndexHtml(html) {
      const letter = escape(splitName()[0].charAt(0).toUpperCase());
      const generated = `data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#99E39E"/><text x="16" y="23" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" font-weight="700" fill="#000510">${letter}</text></svg>`,
      )}`;
      const icon = SITE.favicon ? `${base}${SITE.favicon}` : generated;
      return html
        .replaceAll("%SITE_NAME%", escape(SITE.name))
        .replaceAll("%SITE_DESCRIPTION%", escape(SITE.description))
        .replaceAll("%SITE_ICON%", icon);
    },
  };
}

export default defineConfig({
  // For a sub-folder deployment (e.g. GitHub Pages) set this to "/your-folder/".
  base: "/",
  plugins: [react(), siteSettings()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
