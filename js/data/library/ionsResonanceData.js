import { buildCustom, buildStar, makeAtom, makeBond } from "./helpers.js";

export const IONS_RESONANCE_COMPOUNDS = [
  buildStar({
    id: "o3", name: "Ozone", formula: "O₃", mass: 47.998, cas: "10028-15-6", category: "resonance", tags: ["inorganic", "resonance", "polar"],
    centralSym: "O", centralLP: 1, centralFC: 1,
    ligands: [{ sym: "O", angleDeg: 150, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 30, lp: 3, fc: -1, bondType: "single", order: 1 }],
    vsepr: { notation: "AX₂E", electronGeometry: "Trigonal Planar", molecularGeometry: "Bent", idealAngle: 120, experimentalAngle: 116.8, stericNumber: 3, lonePairsOnCentral: 1, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 0.53, explanation: "Bent geometry and asymmetric formal charges create a net dipole." },
    properties: { state: "Pale blue gas (25 °C)", meltingPoint: "-192.2 °C", boilingPoint: "-111.9 °C", solubility: "Moderately soluble in water" },
    education: { summary: "Ozone is a bent molecule with two equivalent resonance contributors and an average O–O bond order of 1.5." },
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Contributor 1", weight: 0.5, atoms: [{ id: "a1", formalCharge: 1, lonePairs: 1 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }] },
        { id: "R2", label: "Contributor 2", weight: 0.5, atoms: [{ id: "a1", formalCharge: 1, lonePairs: 1 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }] }
      ],
      hybrid: { delocalized: true, bondOrder: 1.5, explanation: "Both O–O bonds are identical (127.8 pm) with bond order 1.5 due to π-electron delocalization." }
    }
  }),

  buildStar({
    id: "no3_minus", name: "Nitrate Ion", formula: "NO₃⁻", mass: 62.004, cas: "14797-55-8", category: "resonance", tags: ["polyatomic-ion", "resonance"], charge: -1,
    centralSym: "N", centralLP: 0, centralFC: 1,
    ligands: [{ sym: "O", angleDeg: -90, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 30, lp: 3, fc: -1 }, { sym: "O", angleDeg: 150, lp: 3, fc: -1 }],
    vsepr: { notation: "AX₃", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, lonePairsOnCentral: 0, hybridization: "sp²" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric trigonal planar ion; N–O bond dipoles cancel." },
    properties: { state: "Aqueous / Ionic salts", meltingPoint: "Not available (ion)", boilingPoint: "Not available (ion)", solubility: "Most nitrate salts are highly soluble in water" },
    education: { summary: "NO₃⁻ has three equivalent resonance contributors, giving each N–O bond an average bond order of 1.33." },
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Contributor 1", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 1, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 1 }] },
        { id: "R2", label: "Contributor 2", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 1, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 1 }] },
        { id: "R3", label: "Contributor 3", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 1, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 2 }] }
      ],
      hybrid: { delocalized: true, bondOrder: 1.33, explanation: "Three equivalent resonance contributors give each N–O bond an average bond order of 4/3 (1.33)." }
    }
  }),

  buildStar({
    id: "no2_minus", name: "Nitrite Ion", formula: "NO₂⁻", mass: 46.005, cas: "14797-65-0", category: "resonance", tags: ["polyatomic-ion", "resonance"], charge: -1,
    centralSym: "N", centralLP: 1, centralFC: 0,
    ligands: [{ sym: "O", angleDeg: 150, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 30, lp: 3, fc: -1 }],
    vsepr: { notation: "AX₂E", electronGeometry: "Trigonal Planar", molecularGeometry: "Bent", idealAngle: 120, experimentalAngle: 115, stericNumber: 3, lonePairsOnCentral: 1, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Bent geometry prevents cancellation of N–O bond dipoles." },
    properties: { state: "Aqueous / Ionic salts", solubility: "Soluble as alkali/alkaline-earth salts" },
    education: { summary: "NO₂⁻ is bent (115°) with two equivalent resonance contributors (N–O bond order 1.5)." },
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Contributor 1", weight: 0.5, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 1 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }] },
        { id: "R2", label: "Contributor 2", weight: 0.5, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 1 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }] }
      ],
      hybrid: { delocalized: true, bondOrder: 1.5, explanation: "Two equivalent contributors give each N–O bond an average bond order of 1.5." }
    }
  }),

  buildStar({
    id: "co3_2minus", name: "Carbonate Ion", formula: "CO₃²⁻", mass: 60.008, cas: "3812-32-6", category: "resonance", tags: ["polyatomic-ion", "resonance"], charge: -2,
    centralSym: "C", centralLP: 0, centralFC: 0,
    ligands: [{ sym: "O", angleDeg: -90, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 30, lp: 3, fc: -1 }, { sym: "O", angleDeg: 150, lp: 3, fc: -1 }],
    vsepr: { notation: "AX₃", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, lonePairsOnCentral: 0, hybridization: "sp²" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric trigonal planar ion; bond dipoles cancel." },
    properties: { state: "Aqueous / Carbonate salts", solubility: "Alkali carbonates soluble; CaCO₃ insoluble" },
    education: { summary: "CO₃²⁻ has three equivalent resonance contributors (C–O bond order 1.33)." },
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Contributor 1", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 1 }] },
        { id: "R2", label: "Contributor 2", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 1 }] },
        { id: "R3", label: "Contributor 3", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 2 }] }
      ],
      hybrid: { delocalized: true, bondOrder: 1.33, explanation: "Three equivalent contributors delocalize the -2 charge equally across all three oxygens (bond order 1.33)." }
    }
  }),

  buildCustom({
    id: "hco3_minus", name: "Bicarbonate Ion", commonName: "Hydrogen carbonate", formula: "HCO₃⁻", mass: 61.016, cas: "71-52-3", category: "resonance", tags: ["polyatomic-ion", "resonance", "acid", "base"], charge: -1,
    vsepr: { notation: "AX₃ (around C)", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar (around C)", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, lonePairsOnCentral: 0, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Asymmetric ion with -OH group and two resonance-equivalent oxygens." },
    properties: { state: "Aqueous / Salts", notes: "Amphoteric buffer ion in blood (pKa1 = 6.35, pKa2 = 10.33)" },
    education: { summary: "HCO₃⁻ has two equivalent resonance contributors between the two terminal oxygens (C–O bond order 1.5), while the C–OH bond remains single." },
    atomsFn: () => [makeAtom("c1", "C", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 400, 245, 0, -1, 3), makeAtom("o3", "O", 240, 245, 0, 0, 2), makeAtom("h1", "H", 175, 215)],
    bondsFn: () => [makeBond("b1", "c1", "o1", "double", 2), makeBond("b2", "c1", "o2", "single", 1), makeBond("b3", "c1", "o3", "single", 1), makeBond("b4", "o3", "h1", "single", 1)],
    centralAtomId: "c1",
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Contributor 1", weight: 0.5, atoms: [{ id: "o1", formalCharge: 0, lonePairs: 2 }, { id: "o2", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "c1", to: "o1", order: 2 }, { from: "c1", to: "o2", order: 1 }, { from: "c1", to: "o3", order: 1 }, { from: "o3", to: "h1", order: 1 }] },
        { id: "R2", label: "Contributor 2", weight: 0.5, atoms: [{ id: "o1", formalCharge: -1, lonePairs: 3 }, { id: "o2", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "c1", to: "o1", order: 1 }, { from: "c1", to: "o2", order: 2 }, { from: "c1", to: "o3", order: 1 }, { from: "o3", to: "h1", order: 1 }] }
      ],
      hybrid: { delocalized: true, bondOrder: 1.5, explanation: "The two terminal C–O bonds share the negative charge equally (bond order 1.5), while C–OH stays a single bond." }
    }
  }),

  buildStar({
    id: "so3", name: "Sulfur Trioxide", formula: "SO₃", mass: 80.06, cas: "7446-11-9", category: "resonance", tags: ["inorganic", "resonance", "nonpolar"],
    centralSym: "S", centralLP: 0,
    ligands: [{ sym: "O", angleDeg: -90, lp: 2, bondType: "double", order: 2 }, { sym: "O", angleDeg: 30, lp: 2, bondType: "double", order: 2 }, { sym: "O", angleDeg: 150, lp: 2, bondType: "double", order: 2 }],
    vsepr: { notation: "AX₃", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, lonePairsOnCentral: 0, hybridization: "sp²" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric trigonal planar geometry cancels all S=O dipoles." },
    properties: { state: "Liquid/Solid (mp 16.9 °C, bp 45 °C)", meltingPoint: "16.9 °C", boilingPoint: "45.0 °C", solubility: "Reacts vigorously with water to form H₂SO₄" },
    education: { summary: "SO₃ is trigonal planar (120°) with delocalized S–O π-bonding." },
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Hypervalent (0 FC)", weight: 0.55, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 2 }] },
        { id: "R2", label: "Octet (+2 S)", weight: 0.15, atoms: [{ id: "a1", formalCharge: 2, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 1 }] },
        { id: "R3", label: "Octet (alt 1)", weight: 0.15, atoms: [{ id: "a1", formalCharge: 2, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 1 }] },
        { id: "R4", label: "Octet (alt 2)", weight: 0.15, atoms: [{ id: "a1", formalCharge: 2, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 2 }] }
      ],
      hybrid: { delocalized: true, bondOrder: 1.7, explanation: "SO₃ combines hypervalent and octet-compliant resonance contributors." }
    }
  }),

  buildStar({
    id: "so3_2minus", name: "Sulfite Ion", formula: "SO₃²⁻", mass: 80.06, cas: "14265-45-3", category: "resonance", tags: ["polyatomic-ion", "resonance"], charge: -2,
    centralSym: "S", centralLP: 1, centralFC: 0,
    ligands: [{ sym: "O", angleDeg: 150, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 90, lp: 3, fc: -1 }, { sym: "O", angleDeg: 30, lp: 3, fc: -1 }],
    vsepr: { notation: "AX₃E", electronGeometry: "Tetrahedral", molecularGeometry: "Trigonal Pyramidal", idealAngle: 109.5, experimentalAngle: 106, stericNumber: 4, lonePairsOnCentral: 1, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Trigonal pyramidal shape with one lone pair on S." },
    properties: { state: "Aqueous / Sulfite salts", solubility: "Alkali sulfites soluble in water" },
    education: { summary: "SO₃²⁻ is trigonal pyramidal (AX₃E) with three resonance contributors (S–O bond order ~1.33)." },
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Contributor 1", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 1 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 1 }] },
        { id: "R2", label: "Contributor 2", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 1 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 1 }] },
        { id: "R3", label: "Contributor 3", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 1 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 2 }] }
      ],
      hybrid: { delocalized: true, bondOrder: 1.33, explanation: "Three equivalent contributors give S–O bond order 1.33." }
    }
  }),

  buildStar({
    id: "so4_2minus", name: "Sulfate Ion", formula: "SO₄²⁻", mass: 96.06, cas: "14808-79-8", category: "resonance", tags: ["polyatomic-ion", "resonance", "hypervalent"], charge: -2,
    centralSym: "S", centralLP: 0, centralFC: 0,
    ligands: [{ sym: "O", angleDeg: -90, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 0, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 90, lp: 3, fc: -1 }, { sym: "O", angleDeg: 180, lp: 3, fc: -1 }],
    vsepr: { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, lonePairsOnCentral: 0, hybridization: "sp³" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric tetrahedral geometry cancels S–O dipoles." },
    properties: { state: "Aqueous / Sulfate salts", solubility: "Most sulfates soluble (BaSO₄, PbSO₄ insoluble)" },
    education: { summary: "SO₄²⁻ is tetrahedral (109.5°) with equivalent S–O bonds (average bond order 1.5 in the expanded-octet representation)." },
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Contributor 1", weight: 0.5, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: -1, lonePairs: 3 }, { id: "a5", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 1 }, { from: "a1", to: "a5", order: 1 }] },
        { id: "R2", label: "Contributor 2", weight: 0.5, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: 0, lonePairs: 2 }, { id: "a5", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 2 }, { from: "a1", to: "a5", order: 2 }] }
      ],
      hybrid: { delocalized: true, bondOrder: 1.5, explanation: "All four S–O bonds are equivalent (149 pm) with average bond order 1.5." }
    }
  }),

  buildCustom({
    id: "hso4_minus", name: "Hydrogen Sulfate Ion", commonName: "Bisulfate ion", formula: "HSO₄⁻", mass: 97.07, cas: "14996-02-2", category: "resonance", tags: ["polyatomic-ion", "acid", "resonance"], charge: -1,
    vsepr: { notation: "AX₄ (around S)", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral (around S)", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, lonePairsOnCentral: 0, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Asymmetric substitution (-OH vs three O atoms) gives a polar ion." },
    properties: { state: "Aqueous / Bisulfate salts", notes: "Weak acid (pKa = 1.99)" },
    education: { summary: "HSO₄⁻ is the conjugate base of H₂SO₄, with resonance delocalized over the three non-protonated oxygens." },
    atomsFn: () => [makeAtom("s1", "S", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 410, 200, 0, 0, 2), makeAtom("o3", "O", 320, 290, 0, -1, 3), makeAtom("o4", "O", 230, 200, 0, 0, 2), makeAtom("h1", "H", 165, 200)],
    bondsFn: () => [makeBond("b1", "s1", "o1", "double", 2), makeBond("b2", "s1", "o2", "double", 2), makeBond("b3", "s1", "o3", "single", 1), makeBond("b4", "s1", "o4", "single", 1), makeBond("b5", "o4", "h1", "single", 1)],
    centralAtomId: "s1"
  }),

  buildStar({
    id: "po4_3minus", name: "Phosphate Ion", formula: "PO₄³⁻", mass: 94.97, cas: "14265-44-2", category: "resonance", tags: ["polyatomic-ion", "resonance", "hypervalent"], charge: -3,
    centralSym: "P", centralLP: 0, centralFC: 0,
    ligands: [{ sym: "O", angleDeg: -90, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 0, lp: 3, fc: -1 }, { sym: "O", angleDeg: 90, lp: 3, fc: -1 }, { sym: "O", angleDeg: 180, lp: 3, fc: -1 }],
    vsepr: { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, lonePairsOnCentral: 0, hybridization: "sp³" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric tetrahedral ion." },
    properties: { state: "Aqueous / Phosphate salts", solubility: "Alkali phosphates soluble" },
    education: { summary: "PO₄³⁻ is tetrahedral (109.5°) with four equivalent resonance contributors (P–O bond order 1.25)." },
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Contributor 1", weight: 0.25, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: -1, lonePairs: 3 }, { id: "a5", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 1 }, { from: "a1", to: "a5", order: 1 }] },
        { id: "R2", label: "Contributor 2", weight: 0.25, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: -1, lonePairs: 3 }, { id: "a5", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 1 }, { from: "a1", to: "a5", order: 1 }] },
        { id: "R3", label: "Contributor 3", weight: 0.25, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: 0, lonePairs: 2 }, { id: "a5", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 2 }, { from: "a1", to: "a5", order: 1 }] },
        { id: "R4", label: "Contributor 4", weight: 0.25, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: -1, lonePairs: 3 }, { id: "a5", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 1 }, { from: "a1", to: "a5", order: 2 }] }
      ],
      hybrid: { delocalized: true, bondOrder: 1.25, explanation: "Four equivalent contributors give each P–O bond an average bond order of 1.25." }
    }
  }),

  buildCustom({
    id: "h2po4_minus", name: "Dihydrogen Phosphate Ion", formula: "H₂PO₄⁻", mass: 96.99, cas: "14066-20-7", category: "resonance", tags: ["polyatomic-ion", "acid", "resonance"], charge: -1,
    vsepr: { notation: "AX₄ (around P)", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral (around P)", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, lonePairsOnCentral: 0, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Asymmetric phosphate buffer species." },
    properties: { state: "Aqueous / Salts", notes: "Key intracellular buffer (pKa2 = 7.21)" },
    education: { summary: "H₂PO₄⁻ has resonance between its two unprotonated oxygen atoms." },
    atomsFn: () => [makeAtom("p1", "P", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 410, 200, 0, -1, 3), makeAtom("o3", "O", 320, 290, 0, 0, 2), makeAtom("o4", "O", 230, 200, 0, 0, 2), makeAtom("h1", "H", 320, 350), makeAtom("h2", "H", 170, 200)],
    bondsFn: () => [makeBond("b1", "p1", "o1", "double", 2), makeBond("b2", "p1", "o2", "single", 1), makeBond("b3", "p1", "o3", "single", 1), makeBond("b4", "p1", "o4", "single", 1), makeBond("b5", "o3", "h1", "single", 1), makeBond("b6", "o4", "h2", "single", 1)],
    centralAtomId: "p1"
  }),

  buildCustom({
    id: "hpo4_2minus", name: "Hydrogen Phosphate Ion", formula: "HPO₄²⁻", mass: 95.98, cas: "14066-19-4", category: "resonance", tags: ["polyatomic-ion", "base", "resonance"], charge: -2,
    vsepr: { notation: "AX₄ (around P)", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral (around P)", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, lonePairsOnCentral: 0, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Asymmetric tetrahedral ion." },
    properties: { state: "Aqueous / Salts", notes: "Conjugate base of H₂PO₄⁻" },
    education: { summary: "HPO₄²⁻ delocalizes -2 charge across three terminal oxygen atoms." },
    atomsFn: () => [makeAtom("p1", "P", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 410, 200, 0, -1, 3), makeAtom("o3", "O", 320, 290, 0, -1, 3), makeAtom("o4", "O", 230, 200, 0, 0, 2), makeAtom("h1", "H", 170, 200)],
    bondsFn: () => [makeBond("b1", "p1", "o1", "double", 2), makeBond("b2", "p1", "o2", "single", 1), makeBond("b3", "p1", "o3", "single", 1), makeBond("b4", "p1", "o4", "single", 1), makeBond("b5", "o4", "h1", "single", 1)],
    centralAtomId: "p1"
  }),

  buildStar({ id: "clo_minus", name: "Hypochlorite Ion", formula: "ClO⁻", mass: 51.45, cas: "14380-61-1", category: "resonance", tags: ["polyatomic-ion"], charge: -1, centralSym: "Cl", centralLP: 3, centralFC: 0, ligands: [{ sym: "O", angleDeg: 0, lp: 3, fc: -1 }], vsepr: { notation: "Diatomic ion", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180 }, polarity: { polar: true, dipoleMomentD: null, explanation: "Heteronuclear diatomic ion." }, properties: { state: "Aqueous (bleach)", notes: "Strong oxidizing agent" }, education: { summary: "ClO⁻ is the active bleaching and disinfecting ion in sodium hypochlorite." } }),
  buildStar({ id: "clo2_minus", name: "Chlorite Ion", formula: "ClO₂⁻", mass: 67.45, cas: "14998-27-7", category: "resonance", tags: ["polyatomic-ion", "resonance"], charge: -1, centralSym: "Cl", centralLP: 2, centralFC: 0, ligands: [{ sym: "O", angleDeg: 145, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 35, lp: 3, fc: -1 }], vsepr: { notation: "AX₂E₂", electronGeometry: "Tetrahedral", molecularGeometry: "Bent", idealAngle: 109.5, experimentalAngle: 110.5, stericNumber: 4, lonePairsOnCentral: 2, hybridization: "sp³" }, polarity: { polar: true, dipoleMomentD: null, explanation: "Bent AX₂E₂ geometry." }, properties: { state: "Aqueous / Salts" }, education: { summary: "ClO₂⁻ is bent with two lone pairs on chlorine and resonance between the two Cl–O bonds." } }),
  buildStar({ id: "clo3_minus", name: "Chlorate Ion", formula: "ClO₃⁻", mass: 83.45, cas: "14866-68-3", category: "resonance", tags: ["polyatomic-ion", "resonance"], charge: -1, centralSym: "Cl", centralLP: 1, centralFC: 0, ligands: [{ sym: "O", angleDeg: 150, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 90, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 30, lp: 3, fc: -1 }], vsepr: { notation: "AX₃E", electronGeometry: "Tetrahedral", molecularGeometry: "Trigonal Pyramidal", idealAngle: 109.5, experimentalAngle: 106, stericNumber: 4, lonePairsOnCentral: 1, hybridization: "sp³" }, polarity: { polar: true, dipoleMomentD: null, explanation: "Trigonal pyramidal AX₃E geometry." }, properties: { state: "Aqueous / Chlorate salts" }, education: { summary: "ClO₃⁻ is trigonal pyramidal with resonance across three Cl–O bonds." } }),
  buildStar({ id: "clo4_minus", name: "Perchlorate Ion", formula: "ClO₄⁻", mass: 99.45, cas: "14797-73-0", category: "resonance", tags: ["polyatomic-ion", "resonance", "hypervalent"], charge: -1, centralSym: "Cl", centralLP: 0, centralFC: 0, ligands: [{ sym: "O", angleDeg: -90, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 0, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 90, lp: 2, fc: 0, bondType: "double", order: 2 }, { sym: "O", angleDeg: 180, lp: 3, fc: -1 }], vsepr: { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, lonePairsOnCentral: 0, hybridization: "sp³" }, polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric tetrahedral ion." }, properties: { state: "Aqueous / Perchlorate salts" }, education: { summary: "ClO₄⁻ is tetrahedral (109.5°) with four equivalent resonance-stabilized Cl–O bonds (bond order 1.75)." } }),
  buildStar({ id: "cn_minus", name: "Cyanide Ion", formula: "CN⁻", mass: 26.017, cas: "57-12-5", category: "resonance", tags: ["polyatomic-ion"], charge: -1, centralSym: "C", centralLP: 1, centralFC: -1, ligands: [{ sym: "N", angleDeg: 0, lp: 1, fc: 0, bondType: "triple", order: 3 }], vsepr: { notation: "Diatomic ion", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180 }, polarity: { polar: true, dipoleMomentD: null, explanation: "Asymmetric diatomic ion with negative charge primarily on C." }, properties: { state: "Aqueous / Alkali salts", notes: "Strong-field ligand; toxic inhibitor of cytochrome c oxidase" }, education: { summary: "CN⁻ is isoelectronic with CO and N₂, featuring a strong C≡N triple bond." } }),
  buildCustom({
    id: "scn_minus", name: "Thiocyanate Ion", formula: "SCN⁻", mass: 58.08, cas: "302-04-5", category: "resonance", tags: ["polyatomic-ion", "resonance"], charge: -1, isMultiCenter: false,
    vsepr: { notation: "AX₂", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180, stericNumber: 2, lonePairsOnCentral: 0, hybridization: "sp" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Asymmetric linear ion (S–C–N)." },
    properties: { state: "Aqueous / Salts" },
    education: { summary: "SCN⁻ is a linear ambidentate pseudohalide ion with resonance between [S=C=N]⁻ and [S–C≡N]⁻." },
    atomsFn: () => [makeAtom("c1", "C", 320, 200), makeAtom("s1", "S", 225, 200, 0, -1, 3), makeAtom("n1", "N", 415, 200, 0, 0, 1)],
    bondsFn: () => [makeBond("b1", "c1", "s1", "single", 1), makeBond("b2", "c1", "n1", "triple", 3)],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "ocn_minus", name: "Cyanate Ion", formula: "OCN⁻", mass: 42.017, cas: "661-20-1", category: "resonance", tags: ["polyatomic-ion", "resonance"], charge: -1, isMultiCenter: false,
    vsepr: { notation: "AX₂", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180, stericNumber: 2, lonePairsOnCentral: 0, hybridization: "sp" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Asymmetric linear ion." },
    properties: { state: "Aqueous / Salts" },
    education: { summary: "OCN⁻ is linear (180°) with resonance between [O–C≡N]⁻ and [O=C=N]⁻." },
    atomsFn: () => [makeAtom("c1", "C", 320, 200), makeAtom("o1", "O", 225, 200, 0, -1, 3), makeAtom("n1", "N", 415, 200, 0, 0, 1)],
    bondsFn: () => [makeBond("b1", "c1", "o1", "single", 1), makeBond("b2", "c1", "n1", "triple", 3)],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "n3_minus", name: "Azide Ion", formula: "N₃⁻", mass: 42.02, cas: "14343-69-2", category: "resonance", tags: ["polyatomic-ion", "resonance"], charge: -1, isMultiCenter: false,
    vsepr: { notation: "AX₂", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180, stericNumber: 2, lonePairsOnCentral: 0, hybridization: "sp" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric linear N–N–N ion." },
    properties: { state: "Aqueous / Azide salts" },
    education: { summary: "N₃⁻ is linear and symmetric with two equivalent N=N bonds in its major resonance contributor [N⁻=N⁺=N⁻]." },
    atomsFn: () => [makeAtom("n1", "N", 320, 200, 0, 1, 0), makeAtom("n2", "N", 225, 200, 0, -1, 2), makeAtom("n3", "N", 415, 200, 0, -1, 2)],
    bondsFn: () => [makeBond("b1", "n1", "n2", "double", 2), makeBond("b2", "n1", "n3", "double", 2)],
    centralAtomId: "n1"
  }),
  buildCustom({
    id: "c2o4_2minus", name: "Oxalate Ion", formula: "C₂O₄²⁻", mass: 88.02, cas: "142-42-7", category: "resonance", tags: ["polyatomic-ion", "resonance"], charge: -2,
    vsepr: { notation: "AX₃ (per C)", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar (per C)", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, lonePairsOnCentral: 0, hybridization: "sp²" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric planar/staggered dicarboxylate ion." },
    properties: { state: "Aqueous / Oxalate salts" },
    education: { summary: "Oxalate is a bidentate ligand with resonance across both carboxylate groups." },
    atomsFn: () => [makeAtom("c1", "C", 275, 200), makeAtom("c2", "C", 365, 200), makeAtom("o1", "O", 225, 130, 0, 0, 2), makeAtom("o2", "O", 225, 270, 0, -1, 3), makeAtom("o3", "O", 415, 130, 0, 0, 2), makeAtom("o4", "O", 415, 270, 0, -1, 3)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c1", "o1", "double", 2), makeBond("b3", "c1", "o2", "single", 1), makeBond("b4", "c2", "o3", "double", 2), makeBond("b5", "c2", "o4", "single", 1)],
    centralAtomId: "c1"
  }),
  buildStar({ id: "mno4_minus", name: "Permanganate Ion", formula: "MnO₄⁻", mass: 118.94, cas: "14333-13-2", category: "resonance", tags: ["polyatomic-ion", "transition-metal"], charge: -1, centralSym: "Mn", centralLP: 0, centralFC: 0, ligands: [{ sym: "O", angleDeg: -90, lp: 2, bondType: "double", order: 2 }, { sym: "O", angleDeg: 0, lp: 2, bondType: "double", order: 2 }, { sym: "O", angleDeg: 90, lp: 2, bondType: "double", order: 2 }, { sym: "O", angleDeg: 180, lp: 3, fc: -1 }], vsepr: { notation: "Tetrahedral (d⁰)", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 109.5 }, polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric tetrahedral oxoanion." }, properties: { state: "Deep purple aqueous ion", notes: "Strong oxidizing agent; Mn(+7)" }, education: { summary: "MnO₄⁻ is tetrahedral with Mn(VII) and intense purple ligand-to-metal charge transfer." } }),
  buildCustom({
    id: "cr2o7_2minus", name: "Dichromate Ion", formula: "Cr₂O₇²⁻", mass: 215.99, cas: "13907-47-6", category: "resonance", tags: ["polyatomic-ion", "transition-metal"], charge: -2,
    vsepr: { notation: "Tetrahedral (per Cr)", electronGeometry: "Tetrahedral (per Cr)", molecularGeometry: "Two corner-sharing tetrahedra", idealAngle: 109.5, experimentalAngle: 126, stericNumber: 4 },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Bent Cr–O–Cr bridge (~126°)." },
    properties: { state: "Orange aqueous ion", notes: "Strong oxidizing agent; Cr(+6)" },
    education: { summary: "Cr₂O₇²⁻ consists of two CrO₄ tetrahedra sharing a bridging oxygen atom." },
    atomsFn: () => [makeAtom("o_br", "O", 320, 200, 0, 0, 2), makeAtom("cr1", "Cr", 230, 200), makeAtom("cr2", "Cr", 410, 200), makeAtom("o1", "O", 175, 130, 0, 0, 2), makeAtom("o2", "O", 160, 200, 0, -1, 3), makeAtom("o3", "O", 175, 270, 0, 0, 2), makeAtom("o4", "O", 465, 130, 0, 0, 2), makeAtom("o5", "O", 480, 200, 0, -1, 3), makeAtom("o6", "O", 465, 270, 0, 0, 2)],
    bondsFn: () => [makeBond("b1", "cr1", "o_br", "single", 1), makeBond("b2", "cr2", "o_br", "single", 1), makeBond("b3", "cr1", "o1", "double", 2), makeBond("b4", "cr1", "o2", "single", 1), makeBond("b5", "cr1", "o3", "double", 2), makeBond("b6", "cr2", "o4", "double", 2), makeBond("b7", "cr2", "o5", "single", 1), makeBond("b8", "cr2", "o6", "double", 2)],
    centralAtomId: "cr1"
  }),
  buildStar({ id: "nh4_plus", name: "Ammonium Ion", formula: "NH₄⁺", mass: 18.039, cas: "14798-03-9", category: "resonance", tags: ["polyatomic-ion", "acid"], charge: 1, centralSym: "N", centralLP: 0, centralFC: 1, ligands: [{ sym: "H", angleDeg: -90 }, { sym: "H", angleDeg: 0 }, { sym: "H", angleDeg: 90 }, { sym: "H", angleDeg: 180 }], vsepr: { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, lonePairsOnCentral: 0, hybridization: "sp³" }, polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric tetrahedral cation." }, properties: { state: "Aqueous / Ammonium salts", notes: "Weak acid (pKa = 9.25)" }, education: { summary: "NH₄⁺ is isoelectronic with CH₄ and has a symmetric tetrahedral geometry." } }),
  buildStar({ id: "h3o_plus", name: "Hydronium Ion", formula: "H₃O⁺", mass: 19.023, cas: "13968-08-6", category: "resonance", tags: ["polyatomic-ion", "acid"], charge: 1, centralSym: "O", centralLP: 1, centralFC: 1, ligands: [{ sym: "H", angleDeg: 150 }, { sym: "H", angleDeg: 90 }, { sym: "H", angleDeg: 30 }], vsepr: { notation: "AX₃E", electronGeometry: "Tetrahedral", molecularGeometry: "Trigonal Pyramidal", idealAngle: 109.5, experimentalAngle: 111.3, stericNumber: 4, lonePairsOnCentral: 1, hybridization: "sp³" }, polarity: { polar: true, dipoleMomentD: null, explanation: "Trigonal pyramidal cation with one lone pair on oxygen." }, properties: { state: "Aqueous acid species" }, education: { summary: "H₃O⁺ is isoelectronic with NH₃ and adopts a trigonal pyramidal AX₃E geometry." } }),
  buildCustom({
    id: "ch3coo_minus", name: "Acetate Ion", formula: "CH₃COO⁻", mass: 59.044, cas: "71-50-1", category: "resonance", tags: ["polyatomic-ion", "resonance", "organic", "base"], charge: -1,
    vsepr: { notation: "AX₃ (carboxyl C)", electronGeometry: "Trigonal Planar (carboxyl C)", molecularGeometry: "Trigonal Planar (carboxyl C)", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Asymmetric carboxylate anion." },
    properties: { state: "Aqueous / Acetate salts", notes: "Conjugate base of acetic acid (pKb = 9.24)" },
    education: { summary: "Acetate has two equivalent resonance contributors that delocalize the negative charge equally over both oxygens (C–O bond order 1.5)." },
    atomsFn: () => [makeAtom("c1", "C", 250, 200), makeAtom("c2", "C", 340, 200), makeAtom("o1", "O", 405, 135, 0, 0, 2), makeAtom("o2", "O", 405, 265, 0, -1, 3)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "o1", "double", 2), makeBond("b3", "c2", "o2", "single", 1)],
    centralAtomId: "c2",
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Contributor 1", weight: 0.5, atoms: [{ id: "o1", formalCharge: 0, lonePairs: 2 }, { id: "o2", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "c1", to: "c2", order: 1 }, { from: "c2", to: "o1", order: 2 }, { from: "c2", to: "o2", order: 1 }] },
        { id: "R2", label: "Contributor 2", weight: 0.5, atoms: [{ id: "o1", formalCharge: -1, lonePairs: 3 }, { id: "o2", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "c1", to: "c2", order: 1 }, { from: "c2", to: "o1", order: 1 }, { from: "c2", to: "o2", order: 2 }] }
      ],
      hybrid: { delocalized: true, bondOrder: 1.5, explanation: "Both C–O bonds in acetate are equivalent with bond order 1.5." }
    }
  }),
  buildStar({ id: "oh_minus", name: "Hydroxide Ion", formula: "OH⁻", mass: 17.007, cas: "14280-30-9", category: "resonance", tags: ["polyatomic-ion", "base"], charge: -1, centralSym: "O", centralLP: 3, centralFC: -1, ligands: [{ sym: "H", angleDeg: 0 }], vsepr: { notation: "Diatomic ion", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180 }, polarity: { polar: true, dipoleMomentD: null, explanation: "Heteronuclear diatomic anion." }, properties: { state: "Aqueous / Hydroxide bases" }, education: { summary: "OH⁻ is the defining anion of Arrhenius bases in water." } })
];
