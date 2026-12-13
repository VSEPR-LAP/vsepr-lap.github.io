/**
 * Complete 118-Element Periodic Table Metadata for VSEPR-LAP Molecule Builder.
 * Preserves all existing fields (z, sym, name, valence, normalValences, maxOctet, period, group, category, color)
 * and adds atomic mass, electronegativity (Pauling), covalent/vdW radii (pm), and common oxidation states.
 */

export const COMMON_ELEMENT_SYMBOLS = ["H", "C", "N", "O", "F", "P", "S", "Cl", "Br", "I"];

export const ELEMENT_CATEGORIES = [
  { id: "all", label: "All Elements" },
  { id: "nonmetal", label: "Nonmetals" },
  { id: "halogen", label: "Halogens" },
  { id: "noble", label: "Noble Gases" },
  { id: "metalloid", label: "Metalloids" },
  { id: "alkali", label: "Alkali Metals" },
  { id: "alkaline", label: "Alkaline Earth" },
  { id: "transition", label: "Transition Metals" },
  { id: "metal", label: "Post-Transition Metals" },
  { id: "lanthanide", label: "Lanthanides" },
  { id: "actinide", label: "Actinides" }
];

const CATEGORY_COLORS = {
  nonmetal: "#60a5fa",
  halogen: "#4ade80",
  noble: "#38bdf8",
  metalloid: "#fbbf24",
  alkali: "#a78bfa",
  alkaline: "#34d399",
  transition: "#94a3b8",
  metal: "#cbd5e1",
  lanthanide: "#f472b6",
  actinide: "#fb7185"
};

export const ELEMENTS = [
  { z: 1, sym: "H", name: "Hydrogen", mass: 1.008, valence: 1, normalValences: [1], maxOctet: 2, period: 1, group: 1, category: "nonmetal", color: "#e8eeff", en: 2.20, covalentRadius: 31, vdwRadius: 120, oxidationStates: [-1, 1] },
  { z: 2, sym: "He", name: "Helium", mass: 4.0026, valence: 2, normalValences: [0], maxOctet: 2, period: 1, group: 18, category: "noble", color: "#a5f3fc", en: null, covalentRadius: 28, vdwRadius: 140, oxidationStates: [0] },

  { z: 3, sym: "Li", name: "Lithium", mass: 6.94, valence: 1, normalValences: [1], maxOctet: 2, period: 2, group: 1, category: "alkali", color: "#c084fc", en: 0.98, covalentRadius: 128, vdwRadius: 182, oxidationStates: [1] },
  { z: 4, sym: "Be", name: "Beryllium", mass: 9.0122, valence: 2, normalValences: [2], maxOctet: 4, period: 2, group: 2, category: "alkaline", color: "#86efac", en: 1.57, covalentRadius: 96, vdwRadius: 153, oxidationStates: [2] },
  { z: 5, sym: "B", name: "Boron", mass: 10.81, valence: 3, normalValences: [3], maxOctet: 8, period: 2, group: 13, category: "metalloid", color: "#fda4af", en: 2.04, covalentRadius: 84, vdwRadius: 192, oxidationStates: [3] },
  { z: 6, sym: "C", name: "Carbon", mass: 12.011, valence: 4, normalValences: [4], maxOctet: 8, period: 2, group: 14, category: "nonmetal", color: "#94a3b8", en: 2.55, covalentRadius: 76, vdwRadius: 170, oxidationStates: [-4, -3, -2, -1, 0, 1, 2, 3, 4] },
  { z: 7, sym: "N", name: "Nitrogen", mass: 14.007, valence: 5, normalValences: [3], maxOctet: 8, period: 2, group: 15, category: "nonmetal", color: "#60a5fa", en: 3.04, covalentRadius: 71, vdwRadius: 155, oxidationStates: [-3, -2, -1, 1, 2, 3, 4, 5] },
  { z: 8, sym: "O", name: "Oxygen", mass: 15.999, valence: 6, normalValences: [2], maxOctet: 8, period: 2, group: 16, category: "nonmetal", color: "#f87171", en: 3.44, covalentRadius: 66, vdwRadius: 152, oxidationStates: [-2, -1, 1, 2] },
  { z: 9, sym: "F", name: "Fluorine", mass: 18.998, valence: 7, normalValences: [1], maxOctet: 8, period: 2, group: 17, category: "halogen", color: "#4ade80", en: 3.98, covalentRadius: 57, vdwRadius: 147, oxidationStates: [-1] },
  { z: 10, sym: "Ne", name: "Neon", mass: 20.180, valence: 8, normalValences: [0], maxOctet: 8, period: 2, group: 18, category: "noble", color: "#67e8f9", en: null, covalentRadius: 58, vdwRadius: 154, oxidationStates: [0] },

  { z: 11, sym: "Na", name: "Sodium", mass: 22.990, valence: 1, normalValences: [1], maxOctet: 8, period: 3, group: 1, category: "alkali", color: "#a78bfa", en: 0.93, covalentRadius: 166, vdwRadius: 227, oxidationStates: [1] },
  { z: 12, sym: "Mg", name: "Magnesium", mass: 24.305, valence: 2, normalValences: [2], maxOctet: 8, period: 3, group: 2, category: "alkaline", color: "#4ade80", en: 1.31, covalentRadius: 141, vdwRadius: 173, oxidationStates: [2] },
  { z: 13, sym: "Al", name: "Aluminum", mass: 26.982, valence: 3, normalValences: [3], maxOctet: 8, period: 3, group: 13, category: "metal", color: "#cbd5e1", en: 1.61, covalentRadius: 121, vdwRadius: 184, oxidationStates: [3] },
  { z: 14, sym: "Si", name: "Silicon", mass: 28.085, valence: 4, normalValences: [4], maxOctet: 12, period: 3, group: 14, category: "metalloid", color: "#fbbf24", en: 1.90, covalentRadius: 111, vdwRadius: 210, oxidationStates: [-4, 2, 4] },
  { z: 15, sym: "P", name: "Phosphorus", mass: 30.974, valence: 5, normalValences: [3, 5], maxOctet: 12, period: 3, group: 15, category: "nonmetal", color: "#fb923c", en: 2.19, covalentRadius: 107, vdwRadius: 180, oxidationStates: [-3, 3, 5] },
  { z: 16, sym: "S", name: "Sulfur", mass: 32.06, valence: 6, normalValences: [2, 4, 6], maxOctet: 12, period: 3, group: 16, category: "nonmetal", color: "#facc15", en: 2.58, covalentRadius: 105, vdwRadius: 180, oxidationStates: [-2, 2, 4, 6] },
  { z: 17, sym: "Cl", name: "Chlorine", mass: 35.45, valence: 7, normalValences: [1, 3, 5, 7], maxOctet: 12, period: 3, group: 17, category: "halogen", color: "#22c55e", en: 3.16, covalentRadius: 102, vdwRadius: 175, oxidationStates: [-1, 1, 3, 5, 7] },
  { z: 18, sym: "Ar", name: "Argon", mass: 39.948, valence: 8, normalValences: [0], maxOctet: 8, period: 3, group: 18, category: "noble", color: "#38bdf8", en: null, covalentRadius: 106, vdwRadius: 188, oxidationStates: [0] },

  { z: 19, sym: "K", name: "Potassium", mass: 39.098, valence: 1, normalValences: [1], maxOctet: 8, period: 4, group: 1, category: "alkali", color: "#8b5cf6", en: 0.82, covalentRadius: 203, vdwRadius: 275, oxidationStates: [1] },
  { z: 20, sym: "Ca", name: "Calcium", mass: 40.078, valence: 2, normalValences: [2], maxOctet: 8, period: 4, group: 2, category: "alkaline", color: "#34d399", en: 1.00, covalentRadius: 176, vdwRadius: 231, oxidationStates: [2] },
  { z: 21, sym: "Sc", name: "Scandium", mass: 44.956, valence: 3, normalValences: [3], maxOctet: 18, period: 4, group: 3, category: "transition", color: "#e2e8f0", en: 1.36, covalentRadius: 170, vdwRadius: 211, oxidationStates: [3] },
  { z: 22, sym: "Ti", name: "Titanium", mass: 47.867, valence: 4, normalValences: [4], maxOctet: 18, period: 4, group: 4, category: "transition", color: "#94a3b8", en: 1.54, covalentRadius: 160, vdwRadius: null, oxidationStates: [2, 3, 4] },
  { z: 23, sym: "V", name: "Vanadium", mass: 50.942, valence: 5, normalValences: [3, 4, 5], maxOctet: 18, period: 4, group: 5, category: "transition", color: "#a1a1aa", en: 1.63, covalentRadius: 153, vdwRadius: null, oxidationStates: [2, 3, 4, 5] },
  { z: 24, sym: "Cr", name: "Chromium", mass: 51.996, valence: 6, normalValences: [2, 3, 6], maxOctet: 18, period: 4, group: 6, category: "transition", color: "#60a5fa", en: 1.66, covalentRadius: 139, vdwRadius: null, oxidationStates: [2, 3, 6] },
  { z: 25, sym: "Mn", name: "Manganese", mass: 54.938, valence: 7, normalValences: [2, 4, 7], maxOctet: 18, period: 4, group: 7, category: "transition", color: "#c084fc", en: 1.55, covalentRadius: 139, vdwRadius: null, oxidationStates: [2, 3, 4, 6, 7] },
  { z: 26, sym: "Fe", name: "Iron", mass: 55.845, valence: 8, normalValences: [2, 3], maxOctet: 18, period: 4, group: 8, category: "transition", color: "#ea580c", en: 1.83, covalentRadius: 132, vdwRadius: null, oxidationStates: [2, 3] },
  { z: 27, sym: "Co", name: "Cobalt", mass: 58.933, valence: 9, normalValences: [2, 3], maxOctet: 18, period: 4, group: 9, category: "transition", color: "#f472b6", en: 1.88, covalentRadius: 126, vdwRadius: null, oxidationStates: [2, 3] },
  { z: 28, sym: "Ni", name: "Nickel", mass: 58.693, valence: 10, normalValences: [2], maxOctet: 18, period: 4, group: 10, category: "transition", color: "#4ade80", en: 1.91, covalentRadius: 124, vdwRadius: 163, oxidationStates: [2] },
  { z: 29, sym: "Cu", name: "Copper", mass: 63.546, valence: 11, normalValences: [1, 2], maxOctet: 18, period: 4, group: 11, category: "transition", color: "#d97706", en: 1.90, covalentRadius: 132, vdwRadius: 140, oxidationStates: [1, 2] },
  { z: 30, sym: "Zn", name: "Zinc", mass: 65.38, valence: 12, normalValences: [2], maxOctet: 18, period: 4, group: 12, category: "transition", color: "#818cf8", en: 1.65, covalentRadius: 122, vdwRadius: 139, oxidationStates: [2] },
  { z: 31, sym: "Ga", name: "Gallium", mass: 69.723, valence: 3, normalValences: [3], maxOctet: 8, period: 4, group: 13, category: "metal", color: "#fda4af", en: 1.81, covalentRadius: 122, vdwRadius: 187, oxidationStates: [3] },
  { z: 32, sym: "Ge", name: "Germanium", mass: 72.630, valence: 4, normalValences: [4], maxOctet: 12, period: 4, group: 14, category: "metalloid", color: "#2dd4bf", en: 2.01, covalentRadius: 120, vdwRadius: 211, oxidationStates: [2, 4] },
  { z: 33, sym: "As", name: "Arsenic", mass: 74.922, valence: 5, normalValences: [3, 5], maxOctet: 12, period: 4, group: 15, category: "metalloid", color: "#c084fc", en: 2.18, covalentRadius: 119, vdwRadius: 185, oxidationStates: [-3, 3, 5] },
  { z: 34, sym: "Se", name: "Selenium", mass: 78.971, valence: 6, normalValences: [2, 4, 6], maxOctet: 12, period: 4, group: 16, category: "nonmetal", color: "#fb923c", en: 2.55, covalentRadius: 120, vdwRadius: 190, oxidationStates: [-2, 4, 6] },
  { z: 35, sym: "Br", name: "Bromine", mass: 79.904, valence: 7, normalValences: [1, 3, 5], maxOctet: 12, period: 4, group: 17, category: "halogen", color: "#b91c1c", en: 2.96, covalentRadius: 120, vdwRadius: 185, oxidationStates: [-1, 1, 3, 5] },
  { z: 36, sym: "Kr", name: "Krypton", mass: 83.798, valence: 8, normalValences: [0, 2], maxOctet: 12, period: 4, group: 18, category: "noble", color: "#38bdf8", en: 3.00, covalentRadius: 116, vdwRadius: 202, oxidationStates: [0, 2] },

  { z: 37, sym: "Rb", name: "Rubidium", mass: 85.468, valence: 1, normalValences: [1], maxOctet: 8, period: 5, group: 1, category: "alkali", color: "#7c3aed", en: 0.82, covalentRadius: 220, vdwRadius: 303, oxidationStates: [1] },
  { z: 38, sym: "Sr", name: "Strontium", mass: 87.62, valence: 2, normalValences: [2], maxOctet: 8, period: 5, group: 2, category: "alkaline", color: "#10b981", en: 0.95, covalentRadius: 195, vdwRadius: 249, oxidationStates: [2] },
  { z: 39, sym: "Y", name: "Yttrium", mass: 88.906, valence: 3, normalValences: [3], maxOctet: 18, period: 5, group: 3, category: "transition", color: "#94a3b8", en: 1.22, covalentRadius: 190, vdwRadius: null, oxidationStates: [3] },
  { z: 40, sym: "Zr", name: "Zirconium", mass: 91.224, valence: 4, normalValences: [4], maxOctet: 18, period: 5, group: 4, category: "transition", color: "#94a3b8", en: 1.33, covalentRadius: 175, vdwRadius: null, oxidationStates: [4] },
  { z: 41, sym: "Nb", name: "Niobium", mass: 92.906, valence: 5, normalValences: [5], maxOctet: 18, period: 5, group: 5, category: "transition", color: "#94a3b8", en: 1.60, covalentRadius: 164, vdwRadius: null, oxidationStates: [3, 5] },
  { z: 42, sym: "Mo", name: "Molybdenum", mass: 95.95, valence: 6, normalValences: [4, 6], maxOctet: 18, period: 5, group: 6, category: "transition", color: "#94a3b8", en: 2.16, covalentRadius: 154, vdwRadius: null, oxidationStates: [4, 6] },
  { z: 43, sym: "Tc", name: "Technetium", mass: 98, valence: 7, normalValences: [4, 7], maxOctet: 18, period: 5, group: 7, category: "transition", color: "#94a3b8", en: 1.90, covalentRadius: 147, vdwRadius: null, oxidationStates: [4, 7] },
  { z: 44, sym: "Ru", name: "Ruthenium", mass: 101.07, valence: 8, normalValences: [3, 4], maxOctet: 18, period: 5, group: 8, category: "transition", color: "#94a3b8", en: 2.20, covalentRadius: 146, vdwRadius: null, oxidationStates: [3, 4] },
  { z: 45, sym: "Rh", name: "Rhodium", mass: 102.91, valence: 9, normalValences: [3], maxOctet: 18, period: 5, group: 9, category: "transition", color: "#94a3b8", en: 2.28, covalentRadius: 142, vdwRadius: null, oxidationStates: [3] },
  { z: 46, sym: "Pd", name: "Palladium", mass: 106.42, valence: 10, normalValences: [2, 4], maxOctet: 18, period: 5, group: 10, category: "transition", color: "#38bdf8", en: 2.20, covalentRadius: 139, vdwRadius: 163, oxidationStates: [2, 4] },
  { z: 47, sym: "Ag", name: "Silver", mass: 107.87, valence: 11, normalValences: [1], maxOctet: 18, period: 5, group: 11, category: "transition", color: "#e2e8f0", en: 1.93, covalentRadius: 145, vdwRadius: 172, oxidationStates: [1] },
  { z: 48, sym: "Cd", name: "Cadmium", mass: 112.41, valence: 12, normalValences: [2], maxOctet: 18, period: 5, group: 12, category: "transition", color: "#94a3b8", en: 1.69, covalentRadius: 144, vdwRadius: 158, oxidationStates: [2] },
  { z: 49, sym: "In", name: "Indium", mass: 114.82, valence: 3, normalValences: [3], maxOctet: 8, period: 5, group: 13, category: "metal", color: "#cbd5e1", en: 1.78, covalentRadius: 142, vdwRadius: 193, oxidationStates: [3] },
  { z: 50, sym: "Sn", name: "Tin", mass: 118.71, valence: 4, normalValences: [2, 4], maxOctet: 12, period: 5, group: 14, category: "metal", color: "#94a3b8", en: 1.96, covalentRadius: 139, vdwRadius: 217, oxidationStates: [2, 4] },
  { z: 51, sym: "Sb", name: "Antimony", mass: 121.76, valence: 5, normalValences: [3, 5], maxOctet: 12, period: 5, group: 15, category: "metalloid", color: "#a78bfa", en: 2.05, covalentRadius: 139, vdwRadius: 206, oxidationStates: [-3, 3, 5] },
  { z: 52, sym: "Te", name: "Tellurium", mass: 127.60, valence: 6, normalValences: [2, 4, 6], maxOctet: 12, period: 5, group: 16, category: "metalloid", color: "#f59e0b", en: 2.10, covalentRadius: 138, vdwRadius: 206, oxidationStates: [-2, 4, 6] },
  { z: 53, sym: "I", name: "Iodine", mass: 126.90, valence: 7, normalValences: [1, 3, 5, 7], maxOctet: 14, period: 5, group: 17, category: "halogen", color: "#9333ea", en: 2.66, covalentRadius: 139, vdwRadius: 198, oxidationStates: [-1, 1, 3, 5, 7] },
  { z: 54, sym: "Xe", name: "Xenon", mass: 131.29, valence: 8, normalValences: [0, 2, 4, 6], maxOctet: 14, period: 5, group: 18, category: "noble", color: "#22d3ee", en: 2.60, covalentRadius: 140, vdwRadius: 216, oxidationStates: [0, 2, 4, 6] },

  { z: 55, sym: "Cs", name: "Cesium", mass: 132.91, valence: 1, normalValences: [1], maxOctet: 8, period: 6, group: 1, category: "alkali", color: "#6d28d9", en: 0.79, covalentRadius: 244, vdwRadius: 343, oxidationStates: [1] },
  { z: 56, sym: "Ba", name: "Barium", mass: 137.33, valence: 2, normalValences: [2], maxOctet: 8, period: 6, group: 2, category: "alkaline", color: "#059669", en: 0.89, covalentRadius: 215, vdwRadius: 268, oxidationStates: [2] },
  { z: 57, sym: "La", name: "Lanthanum", mass: 138.91, valence: 3, normalValences: [3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.10, covalentRadius: 207, vdwRadius: null, oxidationStates: [3] },
  { z: 58, sym: "Ce", name: "Cerium", mass: 140.12, valence: 4, normalValences: [3, 4], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.12, covalentRadius: 204, vdwRadius: null, oxidationStates: [3, 4] },
  { z: 59, sym: "Pr", name: "Praseodymium", mass: 140.91, valence: 3, normalValences: [3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.13, covalentRadius: 203, vdwRadius: null, oxidationStates: [3] },
  { z: 60, sym: "Nd", name: "Neodymium", mass: 144.24, valence: 3, normalValences: [3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.14, covalentRadius: 201, vdwRadius: null, oxidationStates: [3] },
  { z: 61, sym: "Pm", name: "Promethium", mass: 145, valence: 3, normalValences: [3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.13, covalentRadius: 199, vdwRadius: null, oxidationStates: [3] },
  { z: 62, sym: "Sm", name: "Samarium", mass: 150.36, valence: 3, normalValences: [2, 3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.17, covalentRadius: 198, vdwRadius: null, oxidationStates: [2, 3] },
  { z: 63, sym: "Eu", name: "Europium", mass: 151.96, valence: 3, normalValences: [2, 3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.20, covalentRadius: 198, vdwRadius: null, oxidationStates: [2, 3] },
  { z: 64, sym: "Gd", name: "Gadolinium", mass: 157.25, valence: 3, normalValences: [3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.20, covalentRadius: 196, vdwRadius: null, oxidationStates: [3] },
  { z: 65, sym: "Tb", name: "Terbium", mass: 158.93, valence: 3, normalValences: [3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.20, covalentRadius: 194, vdwRadius: null, oxidationStates: [3] },
  { z: 66, sym: "Dy", name: "Dysprosium", mass: 162.50, valence: 3, normalValences: [3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.22, covalentRadius: 192, vdwRadius: null, oxidationStates: [3] },
  { z: 67, sym: "Ho", name: "Holmium", mass: 164.93, valence: 3, normalValences: [3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.23, covalentRadius: 192, vdwRadius: null, oxidationStates: [3] },
  { z: 68, sym: "Er", name: "Erbium", mass: 167.26, valence: 3, normalValences: [3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.24, covalentRadius: 189, vdwRadius: null, oxidationStates: [3] },
  { z: 69, sym: "Tm", name: "Thulium", mass: 168.93, valence: 3, normalValences: [3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.25, covalentRadius: 190, vdwRadius: null, oxidationStates: [3] },
  { z: 70, sym: "Yb", name: "Ytterbium", mass: 173.05, valence: 3, normalValences: [2, 3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.10, covalentRadius: 187, vdwRadius: null, oxidationStates: [2, 3] },
  { z: 71, sym: "Lu", name: "Lutetium", mass: 174.97, valence: 3, normalValences: [3], maxOctet: 18, period: 6, group: 3, category: "lanthanide", color: "#f472b6", en: 1.27, covalentRadius: 187, vdwRadius: null, oxidationStates: [3] },
  { z: 72, sym: "Hf", name: "Hafnium", mass: 178.49, valence: 4, normalValences: [4], maxOctet: 18, period: 6, group: 4, category: "transition", color: "#94a3b8", en: 1.30, covalentRadius: 175, vdwRadius: null, oxidationStates: [4] },
  { z: 73, sym: "Ta", name: "Tantalum", mass: 180.95, valence: 5, normalValences: [5], maxOctet: 18, period: 6, group: 5, category: "transition", color: "#94a3b8", en: 1.50, covalentRadius: 170, vdwRadius: null, oxidationStates: [5] },
  { z: 74, sym: "W", name: "Tungsten", mass: 183.84, valence: 6, normalValences: [4, 6], maxOctet: 18, period: 6, group: 6, category: "transition", color: "#94a3b8", en: 2.36, covalentRadius: 162, vdwRadius: null, oxidationStates: [4, 6] },
  { z: 75, sym: "Re", name: "Rhenium", mass: 186.21, valence: 7, normalValences: [4, 7], maxOctet: 18, period: 6, group: 7, category: "transition", color: "#94a3b8", en: 1.90, covalentRadius: 151, vdwRadius: null, oxidationStates: [4, 7] },
  { z: 76, sym: "Os", name: "Osmium", mass: 190.23, valence: 8, normalValences: [4, 8], maxOctet: 18, period: 6, group: 8, category: "transition", color: "#94a3b8", en: 2.20, covalentRadius: 144, vdwRadius: null, oxidationStates: [4, 8] },
  { z: 77, sym: "Ir", name: "Iridium", mass: 192.22, valence: 9, normalValences: [3, 4], maxOctet: 18, period: 6, group: 9, category: "transition", color: "#94a3b8", en: 2.20, covalentRadius: 141, vdwRadius: null, oxidationStates: [3, 4] },
  { z: 78, sym: "Pt", name: "Platinum", mass: 195.08, valence: 10, normalValences: [2, 4], maxOctet: 18, period: 6, group: 10, category: "transition", color: "#cbd5e1", en: 2.28, covalentRadius: 136, vdwRadius: 175, oxidationStates: [2, 4] },
  { z: 79, sym: "Au", name: "Gold", mass: 196.97, valence: 11, normalValences: [1, 3], maxOctet: 18, period: 6, group: 11, category: "transition", color: "#facc15", en: 2.54, covalentRadius: 136, vdwRadius: 166, oxidationStates: [1, 3] },
  { z: 80, sym: "Hg", name: "Mercury", mass: 200.59, valence: 12, normalValences: [1, 2], maxOctet: 18, period: 6, group: 12, category: "transition", color: "#94a3b8", en: 2.00, covalentRadius: 132, vdwRadius: 155, oxidationStates: [1, 2] },
  { z: 81, sym: "Tl", name: "Thallium", mass: 204.38, valence: 3, normalValences: [1, 3], maxOctet: 8, period: 6, group: 13, category: "metal", color: "#cbd5e1", en: 1.62, covalentRadius: 145, vdwRadius: 196, oxidationStates: [1, 3] },
  { z: 82, sym: "Pb", name: "Lead", mass: 207.2, valence: 4, normalValences: [2, 4], maxOctet: 12, period: 6, group: 14, category: "metal", color: "#64748b", en: 2.33, covalentRadius: 146, vdwRadius: 202, oxidationStates: [2, 4] },
  { z: 83, sym: "Bi", name: "Bismuth", mass: 208.98, valence: 5, normalValences: [3, 5], maxOctet: 12, period: 6, group: 15, category: "metal", color: "#c084fc", en: 2.02, covalentRadius: 148, vdwRadius: 207, oxidationStates: [3, 5] },
  { z: 84, sym: "Po", name: "Polonium", mass: 209, valence: 6, normalValences: [2, 4], maxOctet: 12, period: 6, group: 16, category: "metalloid", color: "#fbbf24", en: 2.00, covalentRadius: 140, vdwRadius: 197, oxidationStates: [2, 4] },
  { z: 85, sym: "At", name: "Astatine", mass: 210, valence: 7, normalValences: [1], maxOctet: 12, period: 6, group: 17, category: "halogen", color: "#4ade80", en: 2.20, covalentRadius: 150, vdwRadius: 202, oxidationStates: [-1, 1] },
  { z: 86, sym: "Rn", name: "Radon", mass: 222, valence: 8, normalValences: [0, 2], maxOctet: 12, period: 6, group: 18, category: "noble", color: "#38bdf8", en: 2.20, covalentRadius: 150, vdwRadius: 220, oxidationStates: [0, 2] },

  { z: 87, sym: "Fr", name: "Francium", mass: 223, valence: 1, normalValences: [1], maxOctet: 8, period: 7, group: 1, category: "alkali", color: "#a78bfa", en: 0.70, covalentRadius: 260, vdwRadius: 348, oxidationStates: [1] },
  { z: 88, sym: "Ra", name: "Radium", mass: 226, valence: 2, normalValences: [2], maxOctet: 8, period: 7, group: 2, category: "alkaline", color: "#34d399", en: 0.90, covalentRadius: 221, vdwRadius: 283, oxidationStates: [2] },
  { z: 89, sym: "Ac", name: "Actinium", mass: 227, valence: 3, normalValences: [3], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.10, covalentRadius: 215, vdwRadius: null, oxidationStates: [3] },
  { z: 90, sym: "Th", name: "Thorium", mass: 232.04, valence: 4, normalValences: [4], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.30, covalentRadius: 206, vdwRadius: null, oxidationStates: [4] },
  { z: 91, sym: "Pa", name: "Protactinium", mass: 231.04, valence: 5, normalValences: [5], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.50, covalentRadius: 200, vdwRadius: null, oxidationStates: [5] },
  { z: 92, sym: "U", name: "Uranium", mass: 238.03, valence: 6, normalValences: [4, 6], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.38, covalentRadius: 196, vdwRadius: 186, oxidationStates: [4, 6] },
  { z: 93, sym: "Np", name: "Neptunium", mass: 237, valence: 5, normalValences: [3, 4, 5, 6], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.36, covalentRadius: 190, vdwRadius: null, oxidationStates: [3, 4, 5, 6] },
  { z: 94, sym: "Pu", name: "Plutonium", mass: 244, valence: 4, normalValences: [3, 4, 5, 6], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.28, covalentRadius: 187, vdwRadius: null, oxidationStates: [3, 4, 5, 6] },
  { z: 95, sym: "Am", name: "Americium", mass: 243, valence: 3, normalValences: [3], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.13, covalentRadius: 180, vdwRadius: null, oxidationStates: [3] },
  { z: 96, sym: "Cm", name: "Curium", mass: 247, valence: 3, normalValences: [3], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.28, covalentRadius: 169, vdwRadius: null, oxidationStates: [3] },
  { z: 97, sym: "Bk", name: "Berkelium", mass: 247, valence: 3, normalValences: [3, 4], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.30, covalentRadius: null, vdwRadius: null, oxidationStates: [3, 4] },
  { z: 98, sym: "Cf", name: "Californium", mass: 251, valence: 3, normalValences: [3], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.30, covalentRadius: null, vdwRadius: null, oxidationStates: [3] },
  { z: 99, sym: "Es", name: "Einsteinium", mass: 252, valence: 3, normalValences: [3], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.30, covalentRadius: null, vdwRadius: null, oxidationStates: [3] },
  { z: 100, sym: "Fm", name: "Fermium", mass: 257, valence: 3, normalValences: [3], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.30, covalentRadius: null, vdwRadius: null, oxidationStates: [3] },
  { z: 101, sym: "Md", name: "Mendelevium", mass: 258, valence: 3, normalValences: [2, 3], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.30, covalentRadius: null, vdwRadius: null, oxidationStates: [2, 3] },
  { z: 102, sym: "No", name: "Nobelium", mass: 259, valence: 2, normalValences: [2, 3], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.30, covalentRadius: null, vdwRadius: null, oxidationStates: [2, 3] },
  { z: 103, sym: "Lr", name: "Lawrencium", mass: 266, valence: 3, normalValences: [3], maxOctet: 18, period: 7, group: 3, category: "actinide", color: "#fb7185", en: 1.30, covalentRadius: null, vdwRadius: null, oxidationStates: [3] },
  { z: 104, sym: "Rf", name: "Rutherfordium", mass: 267, valence: 4, normalValences: [4], maxOctet: 18, period: 7, group: 4, category: "transition", color: "#94a3b8", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [4] },
  { z: 105, sym: "Db", name: "Dubnium", mass: 268, valence: 5, normalValences: [5], maxOctet: 18, period: 7, group: 5, category: "transition", color: "#94a3b8", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [5] },
  { z: 106, sym: "Sg", name: "Seaborgium", mass: 269, valence: 6, normalValences: [6], maxOctet: 18, period: 7, group: 6, category: "transition", color: "#94a3b8", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [6] },
  { z: 107, sym: "Bh", name: "Bohrium", mass: 270, valence: 7, normalValences: [7], maxOctet: 18, period: 7, group: 7, category: "transition", color: "#94a3b8", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [7] },
  { z: 108, sym: "Hs", name: "Hassium", mass: 277, valence: 8, normalValences: [8], maxOctet: 18, period: 7, group: 8, category: "transition", color: "#94a3b8", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [8] },
  { z: 109, sym: "Mt", name: "Meitnerium", mass: 278, valence: 9, normalValences: [], maxOctet: 18, period: 7, group: 9, category: "transition", color: "#94a3b8", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [] },
  { z: 110, sym: "Ds", name: "Darmstadtium", mass: 281, valence: 10, normalValences: [], maxOctet: 18, period: 7, group: 10, category: "transition", color: "#94a3b8", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [] },
  { z: 111, sym: "Rg", name: "Roentgenium", mass: 282, valence: 11, normalValences: [], maxOctet: 18, period: 7, group: 11, category: "transition", color: "#94a3b8", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [] },
  { z: 112, sym: "Cn", name: "Copernicium", mass: 285, valence: 12, normalValences: [2], maxOctet: 18, period: 7, group: 12, category: "transition", color: "#94a3b8", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [2] },
  { z: 113, sym: "Nh", name: "Nihonium", mass: 286, valence: 3, normalValences: [1], maxOctet: 8, period: 7, group: 13, category: "metal", color: "#cbd5e1", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [1] },
  { z: 114, sym: "Fl", name: "Flerovium", mass: 289, valence: 4, normalValences: [2], maxOctet: 12, period: 7, group: 14, category: "metal", color: "#cbd5e1", en: null, covalentRadius: null, oxidationStates: [2] },
  { z: 115, sym: "Mc", name: "Moscovium", mass: 290, valence: 5, normalValences: [1, 3], maxOctet: 12, period: 7, group: 15, category: "metal", color: "#cbd5e1", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [1, 3] },
  { z: 116, sym: "Lv", name: "Livermorium", mass: 293, valence: 6, normalValences: [2], maxOctet: 12, period: 7, group: 16, category: "metal", color: "#cbd5e1", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [2] },
  { z: 117, sym: "Ts", name: "Tennessine", mass: 294, valence: 7, normalValences: [1], maxOctet: 12, period: 7, group: 17, category: "halogen", color: "#4ade80", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [-1, 1] },
  { z: 118, sym: "Og", name: "Oganesson", mass: 294, valence: 8, normalValences: [0], maxOctet: 12, period: 7, group: 18, category: "noble", color: "#38bdf8", en: null, covalentRadius: null, vdwRadius: null, oxidationStates: [0] }
];

const BY_SYMBOL = new Map(ELEMENTS.map((el) => [el.sym, el]));
const BY_Z = new Map(ELEMENTS.map((el) => [el.z, el]));

export function getElement(symbol) {
  return BY_SYMBOL.get(symbol) || {
    z: 0,
    sym: symbol || "X",
    name: symbol || "Unknown",
    mass: null,
    valence: 4,
    normalValences: [],
    maxOctet: 8,
    period: 0,
    group: 0,
    category: "custom",
    color: CATEGORY_COLORS.nonmetal,
    en: null,
    covalentRadius: null,
    vdwRadius: null,
    oxidationStates: []
  };
}

export function getElementByZ(z) {
  return BY_Z.get(Number(z)) || null;
}

export function searchElements(query = "", category = "all") {
  const q = String(query || "").trim().toLowerCase();
  return ELEMENTS.filter((el) => {
    if (category && category !== "all" && el.category !== category) return false;
    if (!q) return true;
    return (
      el.sym.toLowerCase().includes(q) ||
      el.name.toLowerCase().includes(q) ||
      String(el.z) === q
    );
  });
}

export function getElementBlock(el) {
  if (!el) return "—";
  if (el.category === "lanthanide" || el.category === "actinide") return "f";
  if (el.group === 1 || el.group === 2 || el.z === 2) return "s";
  if (el.group >= 13 && el.group <= 18) return "p";
  if (el.group >= 3 && el.group <= 12) return "d";
  return "—";
}

const AUFBAU_ORDER = [
  ["1s", 2], ["2s", 2], ["2p", 6], ["3s", 2], ["3p", 6],
  ["4s", 2], ["3d", 10], ["4p", 6], ["5s", 2], ["4d", 10], ["5p", 6],
  ["6s", 2], ["4f", 14], ["5d", 10], ["6p", 6], ["7s", 2], ["5f", 14], ["6d", 10], ["7p", 6]
];

const CONFIG_EXCEPTIONS = {
  24: "[Ar] 3d⁵ 4s¹", 29: "[Ar] 3d¹⁰ 4s¹",
  41: "[Kr] 4d⁴ 5s¹", 42: "[Kr] 4d⁵ 5s¹", 44: "[Kr] 4d⁷ 5s¹", 45: "[Kr] 4d⁸ 5s¹", 46: "[Kr] 4d¹⁰", 47: "[Kr] 4d¹⁰ 5s¹",
  57: "[Xe] 5d¹ 6s²", 58: "[Xe] 4f¹ 5d¹ 6s²", 64: "[Xe] 4f⁷ 5d¹ 6s²",
  78: "[Xe] 4f¹⁴ 5d⁹ 6s¹", 79: "[Xe] 4f¹⁴ 5d¹⁰ 6s¹",
  89: "[Rn] 6d¹ 7s²", 90: "[Rn] 6d² 7s²", 91: "[Rn] 5f² 6d¹ 7s²", 92: "[Rn] 5f³ 6d¹ 7s²", 93: "[Rn] 5f⁴ 6d¹ 7s²", 96: "[Rn] 5f⁷ 6d¹ 7s²", 103: "[Rn] 5f¹⁴ 7s² 7p¹"
};

const SUPERSCRIPTS = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const toSup = (n) => String(n).replace(/\d/g, (d) => SUPERSCRIPTS[d]);

const ELEMENT_THERMAL = {
  1: { mp: "-259.16 °C", bp: "-252.87 °C" },
  2: { mp: "Not available (1 atm)", bp: "-268.93 °C" },
  3: { mp: "180.50 °C", bp: "1330 °C" },
  4: { mp: "1287 °C", bp: "2469 °C" },
  5: { mp: "2076 °C", bp: "3927 °C" },
  6: { mp: "3550 °C (sublimes ~3642 °C)", bp: "Not available (sublimes)" },
  7: { mp: "-210.00 °C", bp: "-195.79 °C" },
  8: { mp: "-218.79 °C", bp: "-182.96 °C" },
  9: { mp: "-219.67 °C", bp: "-188.11 °C" },
  10: { mp: "-248.59 °C", bp: "-246.05 °C" },
  11: { mp: "97.79 °C", bp: "882.94 °C" },
  12: { mp: "650 °C", bp: "1091 °C" },
  13: { mp: "660.32 °C", bp: "2470 °C" },
  14: { mp: "1414 °C", bp: "3265 °C" },
  15: { mp: "44.15 °C (white)", bp: "280.5 °C" },
  16: { mp: "115.21 °C", bp: "444.61 °C" },
  17: { mp: "-101.5 °C", bp: "-34.04 °C" },
  18: { mp: "-189.34 °C", bp: "-185.85 °C" },
  19: { mp: "63.5 °C", bp: "759 °C" },
  20: { mp: "842 °C", bp: "1484 °C" },
  24: { mp: "1907 °C", bp: "2671 °C" },
  25: { mp: "1246 °C", bp: "2061 °C" },
  26: { mp: "1538 °C", bp: "2862 °C" },
  27: { mp: "1495 °C", bp: "2927 °C" },
  28: { mp: "1455 °C", bp: "2730 °C" },
  29: { mp: "1084.62 °C", bp: "2562 °C" },
  30: { mp: "419.53 °C", bp: "907 °C" },
  35: { mp: "-7.2 °C", bp: "58.8 °C" },
  36: { mp: "-157.37 °C", bp: "-153.41 °C" },
  47: { mp: "961.78 °C", bp: "2162 °C" },
  50: { mp: "231.93 °C", bp: "2602 °C" },
  53: { mp: "113.7 °C", bp: "184.3 °C" },
  54: { mp: "-111.75 °C", bp: "-108.09 °C" },
  55: { mp: "28.5 °C", bp: "671 °C" },
  56: { mp: "727 °C", bp: "1845 °C" },
  78: { mp: "1768.3 °C", bp: "3825 °C" },
  79: { mp: "1064.18 °C", bp: "2970 °C" },
  80: { mp: "-38.83 °C", bp: "356.73 °C" },
  82: { mp: "327.46 °C", bp: "1749 °C" },
  92: { mp: "1132.2 °C", bp: "4131 °C" }
};

export function getElementThermalData(z) {
  return ELEMENT_THERMAL[Number(z)] || { mp: "Not available", bp: "Not available" };
}

export function getElectronConfiguration(z) {
  const num = Number(z);
  if (!Number.isInteger(num) || num < 1 || num > 118) return "Not available";
  if (CONFIG_EXCEPTIONS[num]) return CONFIG_EXCEPTIONS[num];

  let rem = num;
  const parts = [];
  for (const [orb, cap] of AUFBAU_ORDER) {
    if (rem <= 0) break;
    const take = Math.min(rem, cap);
    parts.push(`${orb}${toSup(take)}`);
    rem -= take;
  }
  return parts.join(" ");
}
