// Builds a URL for a file in /public that also works when the app is
// deployed under a sub-folder (see "base" in vite.config.js).
export const asset = (path) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
