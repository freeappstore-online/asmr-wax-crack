export interface SlimeColor {
  id: string;
  name: string;
  base: string;
  highlight: string;
  shadow: string;
  emoji: string;
}

export interface WaxColor {
  id: string;
  name: string;
  light: string;
  dark: string;
  crack: string;
  emoji: string;
}

export const SLIME_COLORS: SlimeColor[] = [
  { id: "pink",   name: "Pink",   base: "#f472b6", highlight: "#fbcfe8", shadow: "#be185d", emoji: "🩷" },
  { id: "green",  name: "Green",  base: "#4ade80", highlight: "#bbf7d0", shadow: "#15803d", emoji: "💚" },
  { id: "purple", name: "Purple", base: "#c084fc", highlight: "#e9d5ff", shadow: "#7e22ce", emoji: "💜" },
  { id: "blue",   name: "Blue",   base: "#60a5fa", highlight: "#bfdbfe", shadow: "#1d4ed8", emoji: "💙" },
  { id: "orange", name: "Orange", base: "#fb923c", highlight: "#fed7aa", shadow: "#c2410c", emoji: "🧡" },
  { id: "teal",   name: "Teal",   base: "#2dd4bf", highlight: "#99f6e4", shadow: "#0f766e", emoji: "🩵" },
];

export const WAX_COLORS: WaxColor[] = [
  { id: "ivory",   name: "Ivory",   light: "#fefce8", dark: "#d4c58a", crack: "#78716c", emoji: "🕯️" },
  { id: "red",     name: "Red",     light: "#fecaca", dark: "#b91c1c", crack: "#7f1d1d", emoji: "❤️‍🔥" },
  { id: "gold",    name: "Gold",    light: "#fef08a", dark: "#b45309", crack: "#78350f", emoji: "✨" },
  { id: "black",   name: "Black",   light: "#52525b", dark: "#18181b", crack: "#a1a1aa", emoji: "🖤" },
  { id: "lavender",name: "Lavender",light: "#e9d5ff", dark: "#7c3aed", crack: "#4c1d95", emoji: "💜" },
  { id: "rose",    name: "Rose",    light: "#fce7f3", dark: "#be185d", crack: "#831843", emoji: "🌸" },
];
