/**
 * Chemical element metadata for Molecule Builder.
 * Includes common organic/main-group elements and an expandable periodic table.
 */

export const COMMON_ELEMENT_SYMBOLS = ["H", "C", "N", "O", "F", "P", "S", "Cl", "Br", "I"];

/**
 * Element entries:
 * z: atomic number, sym: symbol, name: name, valence: typical valence electrons (main group),
 * normalValences: common neutral bond-order sums, maxOctet: typical electron capacity,
 * period, group, category, color: CPK-inspired lab color
 */
export const ELEMENTS = [
  { z: 1, sym: "H", name: "Hydrogen", valence: 1, normalValences: [1], maxOctet: 2, period: 1, group: 1, category: "nonmetal", color: "#e8eeff" },
  { z: 2, sym: "He", name: "Helium", valence: 2, normalValences: [0], maxOctet: 2, period: 1, group: 18, category: "noble", color: "#a5f3fc" },

  { z: 3, sym: "Li", name: "Lithium", valence: 1, normalValences: [1], maxOctet: 2, period: 2, group: 1, category: "alkali", color: "#c084fc" },
  { z: 4, sym: "Be", name: "Beryllium", valence: 2, normalValences: [2], maxOctet: 4, period: 2, group: 2, category: "alkaline", color: "#86efac" },
  { z: 5, sym: "B", name: "Boron", valence: 3, normalValences: [3], maxOctet: 8, period: 2, group: 13, category: "metalloid", color: "#fda4af" },
  { z: 6, sym: "C", name: "Carbon", valence: 4, normalValences: [4], maxOctet: 8, period: 2, group: 14, category: "nonmetal", color: "#94a3b8" },
  { z: 7, sym: "N", name: "Nitrogen", valence: 5, normalValences: [3], maxOctet: 8, period: 2, group: 15, category: "nonmetal", color: "#60a5fa" },
  { z: 8, sym: "O", name: "Oxygen", valence: 6, normalValences: [2], maxOctet: 8, period: 2, group: 16, category: "nonmetal", color: "#f87171" },
  { z: 9, sym: "F", name: "Fluorine", valence: 7, normalValences: [1], maxOctet: 8, period: 2, group: 17, category: "halogen", color: "#4ade80" },
  { z: 10, sym: "Ne", name: "Neon", valence: 8, normalValences: [0], maxOctet: 8, period: 2, group: 18, category: "noble", color: "#67e8f9" },

  { z: 11, sym: "Na", name: "Sodium", valence: 1, normalValences: [1], maxOctet: 8, period: 3, group: 1, category: "alkali", color: "#a78bfa" },
  { z: 12, sym: "Mg", name: "Magnesium", valence: 2, normalValences: [2], maxOctet: 8, period: 3, group: 2, category: "alkaline", color: "#4ade80" },
  { z: 13, sym: "Al", name: "Aluminum", valence: 3, normalValences: [3], maxOctet: 8, period: 3, group: 13, category: "metal", color: "#cbd5e1" },
  { z: 14, sym: "Si", name: "Silicon", valence: 4, normalValences: [4], maxOctet: 12, period: 3, group: 14, category: "metalloid", color: "#fbbf24" },
  { z: 15, sym: "P", name: "Phosphorus", valence: 5, normalValences: [3, 5], maxOctet: 12, period: 3, group: 15, category: "nonmetal", color: "#fb923c" },
  { z: 16, sym: "S", name: "Sulfur", valence: 6, normalValences: [2, 4, 6], maxOctet: 12, period: 3, group: 16, category: "nonmetal", color: "#facc15" },
  { z: 17, sym: "Cl", name: "Chlorine", valence: 7, normalValences: [1, 3, 5, 7], maxOctet: 12, period: 3, group: 17, category: "halogen", color: "#22c55e" },
  { z: 18, sym: "Ar", name: "Argon", valence: 8, normalValences: [0], maxOctet: 8, period: 3, group: 18, category: "noble", color: "#38bdf8" },

  { z: 19, sym: "K", name: "Potassium", valence: 1, normalValences: [1], maxOctet: 8, period: 4, group: 1, category: "alkali", color: "#8b5cf6" },
  { z: 20, sym: "Ca", name: "Calcium", valence: 2, normalValences: [2], maxOctet: 8, period: 4, group: 2, category: "alkaline", color: "#34d399" },
  { z: 21, sym: "Sc", name: "Scandium", valence: 3, normalValences: [3], maxOctet: 18, period: 4, group: 3, category: "transition", color: "#e2e8f0" },
  { z: 22, sym: "Ti", name: "Titanium", valence: 4, normalValences: [4], maxOctet: 18, period: 4, group: 4, category: "transition", color: "#94a3b8" },
  { z: 23, sym: "V", name: "Vanadium", valence: 5, normalValences: [3, 4, 5], maxOctet: 18, period: 4, group: 5, category: "transition", color: "#a1a1aa" },
  { z: 24, sym: "Cr", name: "Chromium", valence: 6, normalValences: [2, 3, 6], maxOctet: 18, period: 4, group: 6, category: "transition", color: "#60a5fa" },
  { z: 25, sym: "Mn", name: "Manganese", valence: 7, normalValences: [2, 4, 7], maxOctet: 18, period: 4, group: 7, category: "transition", color: "#c084fc" },
  { z: 26, sym: "Fe", name: "Iron", valence: 8, normalValences: [2, 3], maxOctet: 18, period: 4, group: 8, category: "transition", color: "#ea580c" },
  { z: 27, sym: "Co", name: "Cobalt", valence: 9, normalValences: [2, 3], maxOctet: 18, period: 4, group: 9, category: "transition", color: "#f472b6" },
  { z: 28, sym: "Ni", name: "Nickel", valence: 10, normalValences: [2], maxOctet: 18, period: 4, group: 10, category: "transition", color: "#4ade80" },
  { z: 29, sym: "Cu", name: "Copper", valence: 11, normalValences: [1, 2], maxOctet: 18, period: 4, group: 11, category: "transition", color: "#d97706" },
  { z: 30, sym: "Zn", name: "Zinc", valence: 12, normalValences: [2], maxOctet: 18, period: 4, group: 12, category: "transition", color: "#818cf8" },
  { z: 31, sym: "Ga", name: "Gallium", valence: 3, normalValences: [3], maxOctet: 8, period: 4, group: 13, category: "metal", color: "#fda4af" },
  { z: 32, sym: "Ge", name: "Germanium", valence: 4, normalValences: [4], maxOctet: 12, period: 4, group: 14, category: "metalloid", color: "#2dd4bf" },
  { z: 33, sym: "As", name: "Arsenic", valence: 5, normalValences: [3, 5], maxOctet: 12, period: 4, group: 15, category: "metalloid", color: "#c084fc" },
  { z: 34, sym: "Se", name: "Selenium", valence: 6, normalValences: [2, 4, 6], maxOctet: 12, period: 4, group: 16, category: "nonmetal", color: "#fb923c" },
  { z: 35, sym: "Br", name: "Bromine", valence: 7, normalValences: [1, 3, 5], maxOctet: 12, period: 4, group: 17, category: "halogen", color: "#b91c1c" },
  { z: 36, sym: "Kr", name: "Krypton", valence: 8, normalValences: [0, 2], maxOctet: 12, period: 4, group: 18, category: "noble", color: "#38bdf8" },

  { z: 37, sym: "Rb", name: "Rubidium", valence: 1, normalValences: [1], maxOctet: 8, period: 5, group: 1, category: "alkali", color: "#7c3aed" },
  { z: 38, sym: "Sr", name: "Strontium", valence: 2, normalValences: [2], maxOctet: 8, period: 5, group: 2, category: "alkaline", color: "#10b981" },
  { z: 46, sym: "Pd", name: "Palladium", valence: 10, normalValences: [2, 4], maxOctet: 18, period: 5, group: 10, category: "transition", color: "#38bdf8" },
  { z: 47, sym: "Ag", name: "Silver", valence: 11, normalValences: [1], maxOctet: 18, period: 5, group: 11, category: "transition", color: "#e2e8f0" },
  { z: 50, sym: "Sn", name: "Tin", valence: 4, normalValences: [2, 4], maxOctet: 12, period: 5, group: 14, category: "metal", color: "#94a3b8" },
  { z: 51, sym: "Sb", name: "Antimony", valence: 5, normalValences: [3, 5], maxOctet: 12, period: 5, group: 15, category: "metalloid", color: "#a78bfa" },
  { z: 52, sym: "Te", name: "Tellurium", valence: 6, normalValences: [2, 4, 6], maxOctet: 12, period: 5, group: 16, category: "metalloid", color: "#f59e0b" },
  { z: 53, sym: "I", name: "Iodine", valence: 7, normalValences: [1, 3, 5, 7], maxOctet: 14, period: 5, group: 17, category: "halogen", color: "#9333ea" },
  { z: 54, sym: "Xe", name: "Xenon", valence: 8, normalValences: [0, 2, 4, 6], maxOctet: 14, period: 5, group: 18, category: "noble", color: "#22d3ee" },

  { z: 55, sym: "Cs", name: "Cesium", valence: 1, normalValences: [1], maxOctet: 8, period: 6, group: 1, category: "alkali", color: "#6d28d9" },
  { z: 56, sym: "Ba", name: "Barium", valence: 2, normalValences: [2], maxOctet: 8, period: 6, group: 2, category: "alkaline", color: "#059669" },
  { z: 78, sym: "Pt", name: "Platinum", valence: 10, normalValences: [2, 4], maxOctet: 18, period: 6, group: 10, category: "transition", color: "#cbd5e1" },
  { z: 79, sym: "Au", name: "Gold", valence: 11, normalValences: [1, 3], maxOctet: 18, period: 6, group: 11, category: "transition", color: "#facc15" },
  { z: 80, sym: "Hg", name: "Mercury", valence: 12, normalValences: [1, 2], maxOctet: 18, period: 6, group: 12, category: "transition", color: "#94a3b8" },
  { z: 82, sym: "Pb", name: "Lead", valence: 4, normalValences: [2, 4], maxOctet: 12, period: 6, group: 14, category: "metal", color: "#64748b" },
  { z: 83, sym: "Bi", name: "Bismuth", valence: 5, normalValences: [3, 5], maxOctet: 12, period: 6, group: 15, category: "metal", color: "#c084fc" }
];

const BY_SYMBOL = new Map(ELEMENTS.map((el) => [el.sym, el]));

export function getElement(symbol) {
  return BY_SYMBOL.get(symbol) || {
    z: 0,
    sym: symbol || "X",
    name: symbol || "Unknown",
    valence: 4,
    normalValences: [],
    maxOctet: 8,
    period: 0,
    group: 0,
    category: "custom",
    color: "#4dd8ff"
  };
}
