import { buildCustom, buildStar, makeAtom, makeBond, makeIonicSalt } from "./helpers.js";

export const ACIDS_BASES_IONIC = [
  // ================= ACIDS & BASES =================
  buildCustom({
    id: "h2so4", name: "Sulfuric Acid", formula: "H₂SO₄", mass: 98.08, cas: "7664-93-9", category: "acid_base", tags: ["acid", "inorganic", "hypervalent"],
    vsepr: { notation: "AX₄ (around S)", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral (around S)", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 2.72, explanation: "Asymmetric tetrahedral arrangement of two =O and two –OH groups." },
    properties: { state: "Viscous liquid (25 °C)", meltingPoint: "10.3 °C", boilingPoint: "337 °C", solubility: "Miscible with water (exothermic)", notes: "Strong diprotic acid" },
    education: { summary: "H₂SO₄ has a tetrahedral sulfur center bonded to two oxo (=O) and two hydroxyl (–OH) groups." },
    atomsFn: () => [makeAtom("s1", "S", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 320, 290, 0, 0, 2), makeAtom("o3", "O", 230, 200, 0, 0, 2), makeAtom("o4", "O", 410, 200, 0, 0, 2), makeAtom("h1", "H", 170, 235), makeAtom("h2", "H", 470, 165)],
    bondsFn: () => [makeBond("b1", "s1", "o1", "double", 2), makeBond("b2", "s1", "o2", "double", 2), makeBond("b3", "s1", "o3", "single", 1), makeBond("b4", "s1", "o4", "single", 1), makeBond("b5", "o3", "h1", "single", 1), makeBond("b6", "o4", "h2", "single", 1)],
    centralAtomId: "s1"
  }),
  buildCustom({
    id: "hno3", name: "Nitric Acid", formula: "HNO₃", mass: 63.01, cas: "7697-37-2", category: "acid_base", tags: ["acid", "resonance", "inorganic"],
    vsepr: { notation: "AX₃ (around N)", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar (around N)", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 2.17, explanation: "Planar asymmetric molecule with resonance over the two terminal oxygens." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-42 °C", boilingPoint: "83 °C", solubility: "Miscible with water", notes: "Strong acid & oxidizing agent" },
    education: { summary: "HNO₃ is planar around N (sp²) with resonance between the two terminal N–O bonds." },
    atomsFn: () => [makeAtom("n1", "N", 320, 200, 0, 1, 0), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 405, 245, 0, -1, 3), makeAtom("o3", "O", 235, 245, 0, 0, 2), makeAtom("h1", "H", 170, 215)],
    bondsFn: () => [makeBond("b1", "n1", "o1", "double", 2), makeBond("b2", "n1", "o2", "single", 1), makeBond("b3", "n1", "o3", "single", 1), makeBond("b4", "o3", "h1", "single", 1)],
    centralAtomId: "n1",
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Contributor 1", weight: 0.5, atoms: [{ id: "o1", formalCharge: 0, lonePairs: 2 }, { id: "o2", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "n1", to: "o1", order: 2 }, { from: "n1", to: "o2", order: 1 }, { from: "n1", to: "o3", order: 1 }, { from: "o3", to: "h1", order: 1 }] },
        { id: "R2", label: "Contributor 2", weight: 0.5, atoms: [{ id: "o1", formalCharge: -1, lonePairs: 3 }, { id: "o2", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "n1", to: "o1", order: 1 }, { from: "n1", to: "o2", order: 2 }, { from: "n1", to: "o3", order: 1 }, { from: "o3", to: "h1", order: 1 }] }
      ],
      hybrid: { delocalized: true, bondOrder: 1.5, explanation: "The two terminal N–O bonds are resonance-equivalent (bond order 1.5)." }
    }
  }),
  buildCustom({
    id: "h3po4", name: "Phosphoric Acid", formula: "H₃PO₄", mass: 98.00, cas: "7664-38-2", category: "acid_base", tags: ["acid", "inorganic", "hypervalent"],
    vsepr: { notation: "AX₄ (around P)", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral (around P)", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Polar triprotic oxoacid with extensive hydrogen bonding." },
    properties: { state: "Solid / Syrup (mp 42.4 °C)", meltingPoint: "42.4 °C", boilingPoint: "158 °C (decomposes)", solubility: "Very soluble in water", notes: "Weak triprotic acid" },
    education: { summary: "H₃PO₄ has a tetrahedral P center bonded to one =O and three –OH groups." },
    atomsFn: () => [makeAtom("p1", "P", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 410, 200, 0, 0, 2), makeAtom("o3", "O", 320, 290, 0, 0, 2), makeAtom("o4", "O", 230, 200, 0, 0, 2), makeAtom("h2", "H", 470, 200), makeAtom("h3", "H", 320, 350), makeAtom("h4", "H", 170, 200)],
    bondsFn: () => [makeBond("b1", "p1", "o1", "double", 2), makeBond("b2", "p1", "o2", "single", 1), makeBond("b3", "p1", "o3", "single", 1), makeBond("b4", "p1", "o4", "single", 1), makeBond("b5", "o2", "h2", "single", 1), makeBond("b6", "o3", "h3", "single", 1), makeBond("b7", "o4", "h4", "single", 1)],
    centralAtomId: "p1"
  }),
  buildCustom({
    id: "h2co3", name: "Carbonic Acid", formula: "H₂CO₃", mass: 62.03, cas: "463-79-6", category: "acid_base", tags: ["acid", "inorganic"],
    vsepr: { notation: "AX₃ (around C)", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar (around C)", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Polar planar molecule." },
    properties: { state: "Aqueous solution", notes: "Weak diprotic acid in equilibrium with CO₂ + H₂O" },
    education: { summary: "Carbonic acid is trigonal planar around carbon (sp²)." },
    atomsFn: () => [makeAtom("c1", "C", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 235, 245, 0, 0, 2), makeAtom("o3", "O", 405, 245, 0, 0, 2), makeAtom("h1", "H", 170, 215), makeAtom("h2", "H", 470, 215)],
    bondsFn: () => [makeBond("b1", "c1", "o1", "double", 2), makeBond("b2", "c1", "o2", "single", 1), makeBond("b3", "c1", "o3", "single", 1), makeBond("b4", "o2", "h1", "single", 1), makeBond("b5", "o3", "h2", "single", 1)],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "hclo4", name: "Perchloric Acid", formula: "HClO₄", mass: 100.46, cas: "7601-90-3", category: "acid_base", tags: ["acid", "hypervalent"],
    vsepr: { notation: "AX₄ (around Cl)", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral (around Cl)", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Asymmetric tetrahedral oxoacid." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-17 °C", boilingPoint: "203 °C (72% aq)", solubility: "Miscible with water", notes: "Very strong mineral acid" },
    education: { summary: "HClO₄ is one of the strongest Brønsted–Lowry acids because its conjugate base ClO₄⁻ is highly resonance-stabilized." },
    atomsFn: () => [makeAtom("cl1", "Cl", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 410, 200, 0, 0, 2), makeAtom("o3", "O", 320, 290, 0, 0, 2), makeAtom("o4", "O", 230, 200, 0, 0, 2), makeAtom("h1", "H", 170, 200)],
    bondsFn: () => [makeBond("b1", "cl1", "o1", "double", 2), makeBond("b2", "cl1", "o2", "double", 2), makeBond("b3", "cl1", "o3", "double", 2), makeBond("b4", "cl1", "o4", "single", 1), makeBond("b5", "o4", "h1", "single", 1)],
    centralAtomId: "cl1"
  }),
  buildCustom({
    id: "hclo3", name: "Chloric Acid", formula: "HClO₃", mass: 84.46, cas: "7790-93-4", category: "acid_base", tags: ["acid"],
    vsepr: { notation: "AX₃E (around Cl)", electronGeometry: "Tetrahedral", molecularGeometry: "Trigonal Pyramidal (around Cl)", idealAngle: 109.5, experimentalAngle: 106, stericNumber: 4, lonePairsOnCentral: 1, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Trigonal pyramidal polar oxoacid." },
    properties: { state: "Aqueous solution", notes: "Strong acid and oxidizer" },
    education: { summary: "HClO₃ has one lone pair on Cl and is trigonal pyramidal." },
    atomsFn: () => [makeAtom("cl1", "Cl", 320, 200, 0, 0, 1), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 405, 245, 0, 0, 2), makeAtom("o3", "O", 235, 245, 0, 0, 2), makeAtom("h1", "H", 170, 215)],
    bondsFn: () => [makeBond("b1", "cl1", "o1", "double", 2), makeBond("b2", "cl1", "o2", "double", 2), makeBond("b3", "cl1", "o3", "single", 1), makeBond("b4", "o3", "h1", "single", 1)],
    centralAtomId: "cl1"
  }),
  buildCustom({
    id: "hno2", name: "Nitrous Acid", formula: "HNO₂", mass: 47.01, cas: "7782-77-6", category: "acid_base", tags: ["acid"],
    vsepr: { notation: "AX₂E (around N)", electronGeometry: "Trigonal Planar", molecularGeometry: "Bent (around N)", idealAngle: 120, experimentalAngle: 111, stericNumber: 3, lonePairsOnCentral: 1, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 1.85, explanation: "Bent planar molecule." },
    properties: { state: "Aqueous solution", notes: "Weak acid (pKa = 3.15)" },
    education: { summary: "HNO₂ has a bent sp² nitrogen with one lone pair." },
    atomsFn: () => [makeAtom("n1", "N", 320, 200, 0, 0, 1), makeAtom("o1", "O", 405, 160, 0, 0, 2), makeAtom("o2", "O", 235, 160, 0, 0, 2), makeAtom("h1", "H", 175, 210)],
    bondsFn: () => [makeBond("b1", "n1", "o1", "double", 2), makeBond("b2", "n1", "o2", "single", 1), makeBond("b3", "o2", "h1", "single", 1)],
    centralAtomId: "n1"
  }),
  buildCustom({
    id: "h3bo3", name: "Boric Acid", formula: "H₃BO₃", mass: 61.83, cas: "10043-35-3", category: "acid_base", tags: ["acid"],
    vsepr: { notation: "AX₃ (around B)", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar (around B)", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Planar B(OH)₃ acts as a Lewis acid by accepting OH⁻." },
    properties: { state: "White crystalline solid", meltingPoint: "170.9 °C", boilingPoint: "300 °C", solubility: "Soluble in water" },
    education: { summary: "Boric acid is a weak monobasic Lewis acid of boron." },
    atomsFn: () => [makeAtom("b1", "B", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 400, 245, 0, 0, 2), makeAtom("o3", "O", 240, 245, 0, 0, 2), makeAtom("h1", "H", 365, 75), makeAtom("h2", "H", 455, 215), makeAtom("h3", "H", 185, 215)],
    bondsFn: () => [makeBond("b1", "b1", "o1", "single", 1), makeBond("b2", "b1", "o2", "single", 1), makeBond("b3", "b1", "o3", "single", 1), makeBond("b4", "o1", "h1", "single", 1), makeBond("b5", "o2", "h2", "single", 1), makeBond("b6", "o3", "h3", "single", 1)],
    centralAtomId: "b1"
  }),
  buildCustom({
    id: "hcn", name: "Hydrogen Cyanide", formula: "HCN", mass: 27.025, cas: "74-90-8", category: "acid_base", tags: ["acid", "inorganic", "polar"], isMultiCenter: false,
    vsepr: { notation: "AX₂", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180, stericNumber: 2, hybridization: "sp" },
    polarity: { polar: true, dipoleMomentD: 2.98, explanation: "Strong dipole pointing toward electronegative nitrogen." },
    properties: { state: "Volatile liquid/gas (bp 25.6 °C)", meltingPoint: "-13.4 °C", boilingPoint: "25.6 °C", solubility: "Miscible with water" },
    education: { summary: "HCN is linear (180°) with an sp-hybridized carbon and a C≡N triple bond." },
    atomsFn: () => [makeAtom("c1", "C", 320, 200), makeAtom("h1", "H", 225, 200), makeAtom("n1", "N", 415, 200, 0, 0, 1)],
    bondsFn: () => [makeBond("b1", "c1", "h1", "single", 1), makeBond("b2", "c1", "n1", "triple", 3)],
    centralAtomId: "c1"
  }),

  // ================= SALTS & IONIC COMPOUNDS =================
  makeIonicSalt({ id: "nacl", name: "Sodium Chloride", commonName: "Table salt", formula: "NaCl", mass: 58.44, cas: "7647-14-5", cation: { el: "Na", sym: "Na", fc: 1, chargeLabel: "⁺" }, anion: { el: "Cl", sym: "Cl", fc: -1, lp: 4, chargeLabel: "⁻" }, mp: "801 °C", bp: "1465 °C", solubility: "360 g/L in water (25 °C)", notes: "Face-centered cubic (rock salt) lattice" }),
  makeIonicSalt({ id: "kcl", name: "Potassium Chloride", formula: "KCl", mass: 74.55, cas: "7447-40-7", cation: { el: "K", sym: "K", fc: 1, chargeLabel: "⁺" }, anion: { el: "Cl", sym: "Cl", fc: -1, lp: 4, chargeLabel: "⁻" }, mp: "770 °C", bp: "1420 °C", solubility: "355 g/L in water" }),
  makeIonicSalt({ id: "mgcl2", name: "Magnesium Chloride", formula: "MgCl₂", mass: 95.21, cas: "7786-30-3", cation: { el: "Mg", sym: "Mg", fc: 2, chargeLabel: "²⁺" }, anion: { el: "Cl", sym: "Cl", fc: -1, lp: 4, chargeLabel: "⁻" }, mp: "714 °C", bp: "1412 °C", solubility: "543 g/L in water" }),
  makeIonicSalt({ id: "cacl2", name: "Calcium Chloride", formula: "CaCl₂", mass: 110.98, cas: "10043-52-4", cation: { el: "Ca", sym: "Ca", fc: 2, chargeLabel: "²⁺" }, anion: { el: "Cl", sym: "Cl", fc: -1, lp: 4, chargeLabel: "⁻" }, mp: "772 °C", bp: "1935 °C", solubility: "745 g/L in water (hygroscopic)" }),
  makeIonicSalt({ id: "na2co3", name: "Sodium Carbonate", commonName: "Soda ash", formula: "Na₂CO₃", mass: 105.99, cas: "497-19-8", cation: { el: "Na", sym: "Na", fc: 1, chargeLabel: "⁺" }, anion: { el: "C", sym: "CO₃", fc: -2, lp: 0, chargeLabel: "²⁻" }, mp: "851 °C", solubility: "307 g/L in water (basic)", tags: ["base"] }),
  makeIonicSalt({ id: "nahco3", name: "Sodium Bicarbonate", commonName: "Baking soda", formula: "NaHCO₃", mass: 84.01, cas: "144-55-8", cation: { el: "Na", sym: "Na", fc: 1, chargeLabel: "⁺" }, anion: { el: "C", sym: "HCO₃", fc: -1, lp: 0, chargeLabel: "⁻" }, mp: "50 °C (decomposes)", solubility: "96 g/L in water", tags: ["base"] }),
  makeIonicSalt({ id: "caco3", name: "Calcium Carbonate", commonName: "Limestone / Calcite", formula: "CaCO₃", mass: 100.09, cas: "471-34-1", cation: { el: "Ca", sym: "Ca", fc: 2, chargeLabel: "²⁺" }, anion: { el: "C", sym: "CO₃", fc: -2, lp: 0, chargeLabel: "²⁻" }, mp: "825 °C (decomposes)", solubility: "0.013 g/L (practically insoluble)" }),
  makeIonicSalt({ id: "mgso4", name: "Magnesium Sulfate", commonName: "Epsom salt", formula: "MgSO₄", mass: 120.37, cas: "7487-88-9", cation: { el: "Mg", sym: "Mg", fc: 2, chargeLabel: "²⁺" }, anion: { el: "S", sym: "SO₄", fc: -2, lp: 0, chargeLabel: "²⁻" }, mp: "1124 °C (decomposes)", solubility: "351 g/L in water" }),
  makeIonicSalt({ id: "na2so4", name: "Sodium Sulfate", formula: "Na₂SO₄", mass: 142.04, cas: "7757-82-6", cation: { el: "Na", sym: "Na", fc: 1, chargeLabel: "⁺" }, anion: { el: "S", sym: "SO₄", fc: -2, lp: 0, chargeLabel: "²⁻" }, mp: "884 °C", bp: "1429 °C", solubility: "281 g/L in water" }),
  makeIonicSalt({ id: "kno3", name: "Potassium Nitrate", commonName: "Saltpeter", formula: "KNO₃", mass: 101.10, cas: "7757-79-1", cation: { el: "K", sym: "K", fc: 1, chargeLabel: "⁺" }, anion: { el: "N", sym: "NO₃", fc: -1, lp: 0, chargeLabel: "⁻" }, mp: "334 °C", solubility: "383 g/L in water" }),
  makeIonicSalt({ id: "nano3", name: "Sodium Nitrate", formula: "NaNO₃", mass: 84.99, cas: "7631-99-4", cation: { el: "Na", sym: "Na", fc: 1, chargeLabel: "⁺" }, anion: { el: "N", sym: "NO₃", fc: -1, lp: 0, chargeLabel: "⁻" }, mp: "308 °C", solubility: "912 g/L in water" }),
  makeIonicSalt({ id: "cano3_2", name: "Calcium Nitrate", formula: "Ca(NO₃)₂", mass: 164.09, cas: "10124-37-5", cation: { el: "Ca", sym: "Ca", fc: 2, chargeLabel: "²⁺" }, anion: { el: "N", sym: "NO₃", fc: -1, lp: 0, chargeLabel: "⁻" }, mp: "561 °C", solubility: "1212 g/L in water" }),
  makeIonicSalt({ id: "nh4cl", name: "Ammonium Chloride", formula: "NH₄Cl", mass: 53.49, cas: "12125-02-9", cation: { el: "N", sym: "NH₄", fc: 1, chargeLabel: "⁺" }, anion: { el: "Cl", sym: "Cl", fc: -1, lp: 4, chargeLabel: "⁻" }, mp: "338 °C (sublimes)", solubility: "383 g/L in water", tags: ["acid"] }),
  makeIonicSalt({ id: "nh4no3", name: "Ammonium Nitrate", formula: "NH₄NO₃", mass: 80.04, cas: "6484-52-2", cation: { el: "N", sym: "NH₄", fc: 1, chargeLabel: "⁺" }, anion: { el: "N", sym: "NO₃", fc: -1, lp: 0, chargeLabel: "⁻" }, mp: "169.6 °C", solubility: "1500 g/L in water" }),
  makeIonicSalt({ id: "ca3po4_2", name: "Calcium Phosphate", formula: "Ca₃(PO₄)₂", mass: 310.18, cas: "7758-87-4", cation: { el: "Ca", sym: "Ca", fc: 2, chargeLabel: "²⁺" }, anion: { el: "P", sym: "PO₄", fc: -3, lp: 0, chargeLabel: "³⁻" }, mp: "1670 °C", solubility: "0.02 g/L (insoluble; bone mineral)" }),
  makeIonicSalt({ id: "na3po4", name: "Trisodium Phosphate", formula: "Na₃PO₄", mass: 163.94, cas: "7601-54-9", cation: { el: "Na", sym: "Na", fc: 1, chargeLabel: "⁺" }, anion: { el: "P", sym: "PO₄", fc: -3, lp: 0, chargeLabel: "³⁻" }, mp: "1583 °C", solubility: "145 g/L in water (strongly basic)", tags: ["base"] }),
  makeIonicSalt({ id: "kmno4", name: "Potassium Permanganate", formula: "KMnO₄", mass: 158.03, cas: "7722-64-7", cation: { el: "K", sym: "K", fc: 1, chargeLabel: "⁺" }, anion: { el: "Mn", sym: "MnO₄", fc: -1, lp: 0, chargeLabel: "⁻" }, mp: "240 °C (decomposes)", solubility: "76 g/L in water (deep purple)" }),
  makeIonicSalt({ id: "k2cr2o7", name: "Potassium Dichromate", formula: "K₂Cr₂O₇", mass: 294.18, cas: "7778-50-9", cation: { el: "K", sym: "K", fc: 1, chargeLabel: "⁺" }, anion: { el: "Cr", sym: "Cr₂O₇", fc: -2, lp: 0, chargeLabel: "²⁻" }, mp: "398 °C", solubility: "130 g/L in water (orange)" }),
  makeIonicSalt({ id: "cuso4", name: "Copper(II) Sulfate", formula: "CuSO₄", mass: 159.61, cas: "7758-98-7", cation: { el: "Cu", sym: "Cu", fc: 2, chargeLabel: "²⁺" }, anion: { el: "S", sym: "SO₄", fc: -2, lp: 0, chargeLabel: "²⁻" }, mp: "110 °C (loses H₂O)", solubility: "220 g/L in water (blue pentahydrate)" }),
  makeIonicSalt({ id: "fecl3", name: "Iron(III) Chloride", formula: "FeCl₃", mass: 162.20, cas: "7705-08-0", cation: { el: "Fe", sym: "Fe", fc: 3, chargeLabel: "³⁺" }, anion: { el: "Cl", sym: "Cl", fc: -1, lp: 4, chargeLabel: "⁻" }, mp: "306 °C", bp: "315 °C", solubility: "918 g/L in water" }),
  makeIonicSalt({ id: "naoh", name: "Sodium Hydroxide", commonName: "Caustic soda / Lye", formula: "NaOH", mass: 40.00, cas: "1310-73-2", cation: { el: "Na", sym: "Na", fc: 1, chargeLabel: "⁺" }, anion: { el: "O", sym: "OH", fc: -1, lp: 3, chargeLabel: "⁻" }, mp: "323 °C", bp: "1388 °C", solubility: "1000 g/L in water (strong base)", tags: ["base"] }),
  makeIonicSalt({ id: "koh", name: "Potassium Hydroxide", commonName: "Caustic potash", formula: "KOH", mass: 56.11, cas: "1310-58-3", cation: { el: "K", sym: "K", fc: 1, chargeLabel: "⁺" }, anion: { el: "O", sym: "OH", fc: -1, lp: 3, chargeLabel: "⁻" }, mp: "360 °C", bp: "1327 °C", solubility: "1210 g/L in water (strong base)", tags: ["base"] }),
  makeIonicSalt({ id: "caoh_2", name: "Calcium Hydroxide", commonName: "Slaked lime", formula: "Ca(OH)₂", mass: 74.09, cas: "1305-62-0", cation: { el: "Ca", sym: "Ca", fc: 2, chargeLabel: "²⁺" }, anion: { el: "O", sym: "OH", fc: -1, lp: 3, chargeLabel: "⁻" }, mp: "580 °C (decomposes)", solubility: "1.73 g/L in water (limewater)", tags: ["base"] }),
  makeIonicSalt({ id: "mgo", name: "Magnesium Oxide", commonName: "Magnesia", formula: "MgO", mass: 40.30, cas: "1309-48-4", cation: { el: "Mg", sym: "Mg", fc: 2, chargeLabel: "²⁺" }, anion: { el: "O", sym: "O", fc: -2, lp: 4, chargeLabel: "²⁻" }, mp: "2852 °C", bp: "3600 °C", solubility: "Practically insoluble in water", notes: "High lattice energy (+2/-2 ions)" }),
  makeIonicSalt({ id: "al2o3", name: "Aluminum Oxide", commonName: "Alumina / Corundum", formula: "Al₂O₃", mass: 101.96, cas: "1344-28-1", cation: { el: "Al", sym: "Al", fc: 3, chargeLabel: "³⁺" }, anion: { el: "O", sym: "O", fc: -2, lp: 4, chargeLabel: "²⁻" }, mp: "2072 °C", bp: "2977 °C", solubility: "Insoluble in water", notes: "Amphoteric oxide" }),
  makeIonicSalt({ id: "lif", name: "Lithium Fluoride", formula: "LiF", mass: 25.94, cas: "7789-24-4", cation: { el: "Li", sym: "Li", fc: 1, chargeLabel: "⁺" }, anion: { el: "F", sym: "F", fc: -1, lp: 4, chargeLabel: "⁻" }, mp: "845 °C", bp: "1676 °C", solubility: "1.3 g/L in water" }),
  makeIonicSalt({ id: "kbr", name: "Potassium Bromide", formula: "KBr", mass: 119.00, cas: "7758-02-3", cation: { el: "K", sym: "K", fc: 1, chargeLabel: "⁺" }, anion: { el: "Br", sym: "Br", fc: -1, lp: 4, chargeLabel: "⁻" }, mp: "734 °C", bp: "1435 °C", solubility: "678 g/L in water" }),
  makeIonicSalt({ id: "ki", name: "Potassium Iodide", formula: "KI", mass: 166.00, cas: "7681-11-0", cation: { el: "K", sym: "K", fc: 1, chargeLabel: "⁺" }, anion: { el: "I", sym: "I", fc: -1, lp: 4, chargeLabel: "⁻" }, mp: "681 °C", bp: "1330 °C", solubility: "1400 g/L in water" }),
  makeIonicSalt({ id: "agno3", name: "Silver Nitrate", formula: "AgNO₃", mass: 169.87, cas: "7761-88-8", cation: { el: "Ag", sym: "Ag", fc: 1, chargeLabel: "⁺" }, anion: { el: "N", sym: "NO₃", fc: -1, lp: 0, chargeLabel: "⁻" }, mp: "212 °C", solubility: "2560 g/L in water" }),
  makeIonicSalt({ id: "bacl2", name: "Barium Chloride", formula: "BaCl₂", mass: 208.23, cas: "10361-37-2", cation: { el: "Ba", sym: "Ba", fc: 2, chargeLabel: "²⁺" }, anion: { el: "Cl", sym: "Cl", fc: -1, lp: 4, chargeLabel: "⁻" }, mp: "962 °C", bp: "1560 °C", solubility: "358 g/L in water" })
];
