// Curves shared between the lines that get drawn and the coins that ride them.
export const priceLine = (line, u) =>
  (1.5 - line) * 0.2 +
  Math.sin(u * 17 + line * 2.1) * 0.018 +
  Math.sin(u * 41 + line * 5.3) * 0.012 +
  (u - 0.5) * 0.14;

// Share of the card height the market line may use.
export const TERRAIN_HEIGHT = 0.3;

const PEAKS = [
  0.2, 0.19, 0.26, 0.27, 0.36, 0.5, 0.34, 0.28, 0.22, 0.29, 0.25, 0.35, 0.4,
  0.68, 0.58, 0.42, 0.31, 0.34, 0.4, 0.29, 0.33, 0.45, 0.37, 0.39, 0.41, 0.25,
  0.12,
];

// Keeps the line shallow when the card is tall and narrow (phones).
export const terrainScale = (slot) => Math.min(slot.h, slot.w * 0.47);

export const terrain = (u) => {
  const i = Math.min(PEAKS.length - 2, Math.floor(u * (PEAKS.length - 1)));
  const mix = u * (PEAKS.length - 1) - i;
  return PEAKS[i] + (PEAKS[i + 1] - PEAKS[i]) * mix;
};
