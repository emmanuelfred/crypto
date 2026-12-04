// The page tells the 3D stage where things are: "chapters" are the scrolling
// sections, "slots" are the boxes where each 3D visual should appear.
export const CHAPTERS = [
  "hero",
  "work",
  "timeline",
  "platform",
  "portfolio",
  "upgrade",
  "perks",
];

export const chapters = {};
export const slots = {};

const cache = new Map();

function refFor(map, name, key) {
  if (!cache.has(key)) {
    cache.set(key, (element) => {
      if (element) map[name] = element;
      else delete map[name];
    });
  }
  return cache.get(key);
}

export const chapterRef = (name) => refFor(chapters, name, `chapter:${name}`);
export const slotRef = (name) => refFor(slots, name, `slot:${name}`);
