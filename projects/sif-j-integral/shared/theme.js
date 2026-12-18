/**
 * Locked visual theme, semantic palette, typography, and 7-Act structure
 * for `projects/sif-j-integral` (Spec v5.1).
 */

export const COLORS = {
  bg: "#080F28",
  white: "#FAFCFF",
  muted: "#B8C7E0",
  cyan: "#80EEFF",
  yellow: "#FFD458",
  coral: "#FF917B",
  emerald: "#4ADE80",
  cardBg: "rgba(8, 15, 40, 0.78)",
  cardBgDark: "rgba(8, 14, 36, 0.86)",
  cardBorder: "rgba(128, 238, 255, 0.28)",
};

export const HEX = {
  bg: 0x080f28,
  shellFill: 0x102854,
  blockFill: 0x0f254d,
  white: 0xfafcff,
  muted: 0xb8c7e0,
  cyan: 0x80eeff,
  yellow: 0xffd458,
  coral: 0xff917b,
  emerald: 0x4ade80,
};

export const FONTS = {
  sans: '"Helvetica Neue", Arial, sans-serif',
  serif: '"STIX Two Text", Georgia, "DejaVu Serif", "Times New Roman", serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
};

export const SPACE = {
  cardRadius: 16,
  cardPad: 28,
  kickerOffsetY: 8,
  titleOffsetY: 42,
  panelTopOffsetY: 102,
};

export const ACTS = [
  { id: "0", label: "00 Hook", subacts: ["0A"] },
  { id: "1", label: "01 LEFM", subacts: ["1A", "1B", "1C"] },
  { id: "2", label: "02 J-Integral", subacts: ["2A", "2B", "2C"] },
  { id: "3", label: "03 3D Domain", subacts: ["3A", "3B", "3C"] },
  { id: "4", label: "04 Finite Strain & WRS", subacts: ["4A", "4B"] },
  { id: "5", label: "05 Interaction I", subacts: ["5A", "5B"] },
  { id: "6", label: "06 Validation & FAD", subacts: ["6A", "6B", "6C", "6D"] },
];

export const THEME = { COLORS, HEX, FONTS, SPACE, ACTS };
