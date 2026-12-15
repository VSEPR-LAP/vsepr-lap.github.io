import { buildCustom, buildStar, makeAlkane, makeAtom, makeBond } from "./helpers.js";

function makeAlcohol(id, name, formula, mass, cas, nCarbons, bp, mp, sol) {
  return buildCustom({
    id, name, formula, mass, cas, category: "alcohol_ether", tags: ["organic", "alcohol", "polar"],
    vsepr: { notation: "AX₄ (C) / AX₂E₂ (O)", electronGeometry: "Tetrahedral (local)", molecularGeometry: "Tetrahedral around C; Bent around O", idealAngle: 109.5, experimentalAngle: 108.9, stericNumber: 4, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 1.69, explanation: "Polar –OH hydroxyl group enables hydrogen bonding." },
    properties: { state: "Liquid (25 °C)", meltingPoint: mp, boilingPoint: bp, solubility: sol },
    education: { summary: `${name} contains a polar hydroxyl (–OH) group attached to an sp³ carbon chain.` },
    atomsFn() {
      const atoms = [];
      const startX = 240;
      for (let i = 0; i < nCarbons; i++) {
        atoms.push(makeAtom(`c${i + 1}`, "C", startX + i * 52, 200 + (i % 2 === 0 ? 0 : -18)));
      }
      const ox = startX + nCarbons * 52;
      atoms.push(makeAtom("o1", "O", ox, 200, 0, 0, 2));
      atoms.push(makeAtom("h1", "H", ox + 45, 175));
      return atoms;
    },
    bondsFn() {
      const bonds = [];
      for (let i = 0; i < nCarbons - 1; i++) bonds.push(makeBond(`b${i + 1}`, `c${i + 1}`, `c${i + 2}`, "single", 1));
      bonds.push(makeBond("bo", `c${nCarbons}`, "o1", "single", 1));
      bonds.push(makeBond("bh", "o1", "h1", "single", 1));
      return bonds;
    },
    centralAtomId: "o1"
  });
}

export const ORGANIC_COMPOUNDS = [
  // ================= HYDROCARBONS =================
  buildStar({
    id: "ch4", name: "Methane", formula: "CH₄", mass: 16.043, cas: "74-82-8", category: "hydrocarbon", tags: ["organic", "alkane", "nonpolar"],
    centralSym: "C", centralLP: 0, ligands: [{ sym: "H", angleDeg: -90 }, { sym: "H", angleDeg: 0 }, { sym: "H", angleDeg: 90 }, { sym: "H", angleDeg: 180 }],
    vsepr: { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, lonePairsOnCentral: 0, hybridization: "sp³" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric tetrahedral geometry cancels all C–H dipoles." },
    properties: { state: "Gas (25 °C)", meltingPoint: "-182.5 °C", boilingPoint: "-161.5 °C", solubility: "Slightly soluble in water" },
    education: { summary: "Methane is the simplest alkane and the archetype of AX₄ tetrahedral geometry (109.5°)." }
  }),
  makeAlkane("c2h6", "Ethane", "C₂H₆", 30.07, "74-84-0", 2, "-88.6 °C", "-182.8 °C"),
  makeAlkane("c3h8", "Propane", "C₃H₈", 44.10, "74-98-6", 3, "-42.1 °C", "-187.7 °C"),
  makeAlkane("c4h10", "Butane", "C₄H₁₀", 58.12, "106-97-8", 4, "-0.5 °C", "-138.3 °C"),
  makeAlkane("c5h12", "Pentane", "C₅H₁₂", 72.15, "109-66-0", 5, "36.1 °C", "-129.8 °C"),
  makeAlkane("c6h14", "Hexane", "C₆H₁₄", 86.18, "110-54-3", 6, "68.7 °C", "-95.3 °C"),
  makeAlkane("c7h16", "Heptane", "C₇H₁₆", 100.20, "142-82-5", 7, "98.4 °C", "-90.6 °C"),
  makeAlkane("c8h18", "Octane", "C₈H₁₈", 114.23, "111-65-9", 8, "125.6 °C", "-56.8 °C"),

  buildCustom({
    id: "c2h4", name: "Ethene", commonName: "Ethylene", formula: "C₂H₄", mass: 28.05, cas: "74-85-1", category: "hydrocarbon", tags: ["organic", "alkene", "nonpolar"],
    vsepr: { notation: "AX₃ (per C)", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar (Trigonal Planar per C)", idealAngle: 120, experimentalAngle: 121.3, stericNumber: 3, hybridization: "sp²" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric planar alkene." },
    properties: { state: "Gas (25 °C)", meltingPoint: "-169.2 °C", boilingPoint: "-103.7 °C", solubility: "Slightly soluble in water" },
    education: { summary: "Ethene has a C=C double bond with sp² carbons and a rigid planar geometry." },
    atomsFn: () => [makeAtom("c1", "C", 275, 200), makeAtom("c2", "C", 365, 200), makeAtom("h1", "H", 225, 140), makeAtom("h2", "H", 225, 260), makeAtom("h3", "H", 415, 140), makeAtom("h4", "H", 415, 260)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "double", 2), makeBond("b2", "c1", "h1", "single", 1), makeBond("b3", "c1", "h2", "single", 1), makeBond("b4", "c2", "h3", "single", 1), makeBond("b5", "c2", "h4", "single", 1)],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "c3h6", name: "Propene", commonName: "Propylene", formula: "C₃H₆", mass: 42.08, cas: "115-07-1", category: "hydrocarbon", tags: ["organic", "alkene"],
    vsepr: { notation: "AX₃ (sp² C) / AX₄ (sp³ C)", electronGeometry: "Trigonal Planar / Tetrahedral", molecularGeometry: "Planar around C=C", idealAngle: 120, experimentalAngle: 124, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 0.37, explanation: "Slight polarity from electron-donating methyl group on C=C." },
    properties: { state: "Gas (25 °C)", meltingPoint: "-185.2 °C", boilingPoint: "-47.6 °C", solubility: "Slightly soluble in water" },
    education: { summary: "Propene combines sp² (120°) and sp³ (109.5°) carbon centers." },
    atomsFn: () => [makeAtom("c1", "C", 230, 200), makeAtom("c2", "C", 320, 200), makeAtom("c3", "C", 395, 155)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "double", 2), makeBond("b2", "c2", "c3", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "c2h2", name: "Ethyne", commonName: "Acetylene", formula: "C₂H₂", mass: 26.04, cas: "74-86-2", category: "hydrocarbon", tags: ["organic", "alkyne", "nonpolar"],
    vsepr: { notation: "AX₂ (per C)", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180, stericNumber: 2, hybridization: "sp" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric linear alkyne." },
    properties: { state: "Gas (25 °C)", meltingPoint: "-80.8 °C (sublimes)", boilingPoint: "-84.0 °C", solubility: "Slightly soluble in water" },
    education: { summary: "Ethyne has a C≡C triple bond and sp-hybridized carbons (180° linear)." },
    atomsFn: () => [makeAtom("h1", "H", 185, 200), makeAtom("c1", "C", 275, 200), makeAtom("c2", "C", 365, 200), makeAtom("h2", "H", 455, 200)],
    bondsFn: () => [makeBond("b1", "h1", "c1", "single", 1), makeBond("b2", "c1", "c2", "triple", 3), makeBond("b3", "c2", "h2", "single", 1)],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "but1ene", name: "But-1-ene", formula: "C₄H₈", mass: 56.11, cas: "106-98-9", category: "hydrocarbon", tags: ["organic", "alkene"],
    vsepr: { notation: "AX₃ (C=C) / AX₄ (C–C)", electronGeometry: "Mixed sp² / sp³", molecularGeometry: "Mixed", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 0.34, explanation: "Weakly polar terminal alkene." },
    properties: { state: "Gas (25 °C)", meltingPoint: "-185.3 °C", boilingPoint: "-6.3 °C", solubility: "Insoluble in water" },
    education: { summary: "But-1-ene is a terminal alkene with a C=C double bond at C1." },
    atomsFn: () => [makeAtom("c1", "C", 210, 200), makeAtom("c2", "C", 290, 200), makeAtom("c3", "C", 360, 165), makeAtom("c4", "C", 430, 200)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "double", 2), makeBond("b2", "c2", "c3", "single", 1), makeBond("b3", "c3", "c4", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "but2ene", name: "But-2-ene", formula: "C₄H₈", mass: 56.11, cas: "107-01-7", category: "hydrocarbon", tags: ["organic", "alkene"],
    vsepr: { notation: "AX₃ (C=C) / AX₄ (CH₃)", electronGeometry: "Mixed sp² / sp³", molecularGeometry: "Planar C=C core", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "trans-But-2-ene is nonpolar by symmetry; cis-isomer has ~0.3 D." },
    properties: { state: "Gas (25 °C)", meltingPoint: "-105.5 °C (trans)", boilingPoint: "0.9 °C (trans)", solubility: "Insoluble in water" },
    education: { summary: "But-2-ene exhibits cis/trans stereoisomerism across its restricted C=C double bond." },
    atomsFn: () => [makeAtom("c1", "C", 210, 235), makeAtom("c2", "C", 280, 200), makeAtom("c3", "C", 360, 200), makeAtom("c4", "C", 430, 165)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "c3", "double", 2), makeBond("b3", "c3", "c4", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "cyclohexane", name: "Cyclohexane", formula: "C₆H₁₂", mass: 84.16, cas: "110-82-7", category: "hydrocarbon", tags: ["organic", "nonpolar"],
    vsepr: { notation: "AX₄ (per C)", electronGeometry: "Tetrahedral", molecularGeometry: "Chair conformation (sp³ ring)", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, hybridization: "sp³" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric saturated cycloalkane." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "6.5 °C", boilingPoint: "80.7 °C", solubility: "Insoluble in water" },
    education: { summary: "Cyclohexane adopts a puckered chair conformation so all C–C–C angles remain near 109.5° with minimal ring strain." },
    atomsFn: () => Array.from({ length: 6 }, (_, i) => {
      const a = (i * 60 - 90) * (Math.PI / 180);
      return makeAtom(`c${i + 1}`, "C", Math.round(320 + Math.cos(a) * 75), Math.round(200 + Math.sin(a) * 75));
    }),
    bondsFn: () => Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "single", 1)),
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "cyclohexene", name: "Cyclohexene", formula: "C₆H₁₀", mass: 82.14, cas: "110-83-8", category: "hydrocarbon", tags: ["organic", "alkene"],
    vsepr: { notation: "AX₃ (C=C) / AX₄ (CH₂)", electronGeometry: "Half-chair ring", molecularGeometry: "Half-chair ring", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 0.55, explanation: "Slightly polar cyclic alkene." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-103.5 °C", boilingPoint: "83.0 °C", solubility: "Insoluble in water" },
    education: { summary: "Cyclohexene contains one C=C double bond inside a six-membered carbon ring." },
    atomsFn: () => Array.from({ length: 6 }, (_, i) => {
      const a = (i * 60 - 90) * (Math.PI / 180);
      return makeAtom(`c${i + 1}`, "C", Math.round(320 + Math.cos(a) * 75), Math.round(200 + Math.sin(a) * 75));
    }),
    bondsFn: () => Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, i === 0 ? "double" : "single", i === 0 ? 2 : 1)),
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "toluene", name: "Toluene", commonName: "Methylbenzene", formula: "C₇H₈", mass: 92.14, cas: "108-88-3", category: "hydrocarbon", tags: ["organic", "aromatic", "resonance"],
    vsepr: { notation: "AX₃ (ring C) / AX₄ (CH₃)", electronGeometry: "Planar aromatic ring + CH₃", molecularGeometry: "Planar ring", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 0.36, explanation: "Weak dipole from methyl group donating into the aromatic ring." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-95.0 °C", boilingPoint: "110.6 °C", solubility: "Insoluble in water" },
    education: { summary: "Toluene is benzene with one methyl substituent." },
    atomsFn: () => {
      const atoms = Array.from({ length: 6 }, (_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(300 + Math.cos(a) * 68), Math.round(200 + Math.sin(a) * 68));
      });
      atoms.push(makeAtom("c7", "C", 300, 75));
      return atoms;
    },
    bondsFn: () => {
      const bonds = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      bonds.push(makeBond("b7", "c1", "c7", "single", 1));
      return bonds;
    },
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "ethylbenzene", name: "Ethylbenzene", formula: "C₈H₁₀", mass: 106.17, cas: "100-41-4", category: "hydrocarbon", tags: ["organic", "aromatic"],
    vsepr: { notation: "AX₃ (ring) / AX₄ (ethyl)", electronGeometry: "Planar ring + ethyl", molecularGeometry: "Planar ring + tetrahedral ethyl", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 0.59, explanation: "Weakly polar alkylbenzene." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-95.0 °C", boilingPoint: "136.2 °C", solubility: "Insoluble in water" },
    education: { summary: "Ethylbenzene is an aromatic hydrocarbon used industrially to produce styrene." },
    atomsFn: () => {
      const atoms = Array.from({ length: 6 }, (_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(290 + Math.cos(a) * 65), Math.round(210 + Math.sin(a) * 65));
      });
      atoms.push(makeAtom("c7", "C", 290, 95), makeAtom("c8", "C", 345, 65));
      return atoms;
    },
    bondsFn: () => {
      const bonds = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      bonds.push(makeBond("b7", "c1", "c7", "single", 1), makeBond("b8", "c7", "c8", "single", 1));
      return bonds;
    },
    centralAtomId: "c1"
  }),

  // ================= ALCOHOLS & ETHERS =================
  makeAlcohol("ch3oh", "Methanol", "CH₃OH", 32.04, "67-56-1", 1, "64.7 °C", "-97.6 °C", "Miscible with water"),
  makeAlcohol("c2h5oh", "Ethanol", "C₂H₅OH", 46.07, "64-17-5", 2, "78.4 °C", "-114.1 °C", "Miscible with water"),
  makeAlcohol("propan1ol", "Propan-1-ol", "C₃H₇OH", 60.10, "71-23-8", 3, "97.2 °C", "-126.2 °C", "Miscible with water"),
  buildCustom({
    id: "propan2ol", name: "Propan-2-ol", commonName: "Isopropanol", formula: "C₃H₈O", mass: 60.10, cas: "67-63-0", category: "alcohol_ether", tags: ["organic", "alcohol", "polar"],
    vsepr: { notation: "AX₄ (C) / AX₂E₂ (O)", electronGeometry: "Tetrahedral (local)", molecularGeometry: "Tetrahedral C / Bent O", idealAngle: 109.5, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 1.66, explanation: "Polar secondary alcohol with hydrogen bonding." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-89.0 °C", boilingPoint: "82.6 °C", solubility: "Miscible with water" },
    education: { summary: "Isopropanol is a secondary alcohol with the –OH group on C2." },
    atomsFn: () => [makeAtom("c1", "C", 240, 225), makeAtom("c2", "C", 320, 185), makeAtom("c3", "C", 400, 225), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("h1", "H", 365, 85)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "c3", "single", 1), makeBond("b3", "c2", "o1", "single", 1), makeBond("b4", "o1", "h1", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "ethylene_glycol", name: "Ethylene Glycol", commonName: "Ethane-1,2-diol", formula: "C₂H₆O₂", mass: 62.07, cas: "107-21-1", category: "alcohol_ether", tags: ["organic", "alcohol", "polar"],
    vsepr: { notation: "AX₄ (C) / AX₂E₂ (O)", electronGeometry: "Tetrahedral (local)", molecularGeometry: "Tetrahedral C / Bent O", idealAngle: 109.5, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 2.28, explanation: "Two –OH groups create strong polarity and hydrogen bonding." },
    properties: { state: "Viscous liquid (25 °C)", meltingPoint: "-12.9 °C", boilingPoint: "197.3 °C", solubility: "Miscible with water" },
    education: { summary: "Ethylene glycol is a diol whose two –OH groups give it a high boiling point (197.3 °C) and antifreeze properties." },
    atomsFn: () => [makeAtom("o1", "O", 210, 200, 0, 0, 2), makeAtom("c1", "C", 285, 200), makeAtom("c2", "C", 355, 200), makeAtom("o2", "O", 430, 200, 0, 0, 2)],
    bondsFn: () => [makeBond("b1", "o1", "c1", "single", 1), makeBond("b2", "c1", "c2", "single", 1), makeBond("b3", "c2", "o2", "single", 1)],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "glycerol", name: "Glycerol", commonName: "Propane-1,2,3-triol", formula: "C₃H₈O₃", mass: 92.09, cas: "56-81-5", category: "alcohol_ether", tags: ["organic", "alcohol", "biomolecule", "polar"],
    vsepr: { notation: "AX₄ (C) / AX₂E₂ (O)", electronGeometry: "Tetrahedral (local)", molecularGeometry: "Tetrahedral C / Bent O", idealAngle: 109.5, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 2.56, explanation: "Three hydroxyl groups create strong polarity and viscosity." },
    properties: { state: "Viscous liquid (25 °C)", meltingPoint: "17.8 °C", boilingPoint: "290 °C", solubility: "Miscible with water" },
    education: { summary: "Glycerol is a triol backbone for triglycerides and phospholipids." },
    atomsFn: () => [makeAtom("c1", "C", 250, 200), makeAtom("c2", "C", 320, 200), makeAtom("c3", "C", 390, 200), makeAtom("o1", "O", 250, 125, 0, 0, 2), makeAtom("o2", "O", 320, 275, 0, 0, 2), makeAtom("o3", "O", 390, 125, 0, 0, 2)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "c3", "single", 1), makeBond("b3", "c1", "o1", "single", 1), makeBond("b4", "c2", "o2", "single", 1), makeBond("b5", "c3", "o3", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "ch3och3", name: "Dimethyl Ether", formula: "CH₃OCH₃", mass: 46.07, cas: "115-10-6", category: "alcohol_ether", tags: ["organic", "ether", "polar"],
    vsepr: { notation: "AX₂E₂ (around O)", electronGeometry: "Tetrahedral (around O)", molecularGeometry: "Bent around O (~111°)", idealAngle: 109.5, experimentalAngle: 111.7, stericNumber: 4, lonePairsOnCentral: 2, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 1.30, explanation: "Bent C–O–C linkage gives a net dipole, though no H-bond donor." },
    properties: { state: "Gas (25 °C)", meltingPoint: "-141.5 °C", boilingPoint: "-24.8 °C", solubility: "Soluble in water (71 g/L)" },
    education: { summary: "Dimethyl ether is a structural isomer of ethanol, but without an O–H bond it boils 103 °C lower." },
    atomsFn: () => [makeAtom("o1", "O", 320, 180, 0, 0, 2), makeAtom("c1", "C", 240, 230), makeAtom("c2", "C", 400, 230)],
    bondsFn: () => [makeBond("b1", "o1", "c1", "single", 1), makeBond("b2", "o1", "c2", "single", 1)],
    centralAtomId: "o1"
  }),
  buildCustom({
    id: "diethyl_ether", name: "Diethyl Ether", formula: "(C₂H₅)₂O", mass: 74.12, cas: "60-29-7", category: "alcohol_ether", tags: ["organic", "ether", "polar"],
    vsepr: { notation: "AX₂E₂ (around O)", electronGeometry: "Tetrahedral", molecularGeometry: "Bent around O", idealAngle: 109.5, experimentalAngle: 112, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 1.15, explanation: "Bent C–O–C group gives modest polarity." },
    properties: { state: "Volatile liquid (25 °C)", meltingPoint: "-116.3 °C", boilingPoint: "34.6 °C", solubility: "Slightly soluble in water (60 g/L)" },
    education: { summary: "Diethyl ether is a common aprotic laboratory solvent." },
    atomsFn: () => [makeAtom("c1", "C", 180, 220), makeAtom("c2", "C", 250, 185), makeAtom("o1", "O", 320, 220, 0, 0, 2), makeAtom("c3", "C", 390, 185), makeAtom("c4", "C", 460, 220)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "o1", "single", 1), makeBond("b3", "o1", "c3", "single", 1), makeBond("b4", "c3", "c4", "single", 1)],
    centralAtomId: "o1"
  }),

  // ================= CARBONYL COMPOUNDS =================
  buildCustom({
    id: "hcho", name: "Formaldehyde", commonName: "Methanal", formula: "HCHO", mass: 30.026, cas: "50-00-0", category: "carbonyl", tags: ["organic", "aldehyde", "polar"], isMultiCenter: false,
    vsepr: { notation: "AX₃", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar", idealAngle: 120, experimentalAngle: 116.5, stericNumber: 3, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 2.33, explanation: "Strong C=O bond dipole is not cancelled by C–H bonds." },
    properties: { state: "Gas (25 °C)", meltingPoint: "-92 °C", boilingPoint: "-19.1 °C", solubility: "Very soluble in water (formalin)" },
    education: { summary: "Formaldehyde is the simplest aldehyde, with a trigonal planar sp² carbonyl carbon." },
    atomsFn: () => [makeAtom("c1", "C", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("h1", "H", 240, 245), makeAtom("h2", "H", 400, 245)],
    bondsFn: () => [makeBond("b1", "c1", "o1", "double", 2), makeBond("b2", "c1", "h1", "single", 1), makeBond("b3", "c1", "h2", "single", 1)],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "ch3cho", name: "Acetaldehyde", commonName: "Ethanal", formula: "CH₃CHO", mass: 44.05, cas: "75-07-0", category: "carbonyl", tags: ["organic", "aldehyde", "polar"],
    vsepr: { notation: "AX₃ (C=O)", electronGeometry: "Trigonal Planar (C=O)", molecularGeometry: "Trigonal Planar at carbonyl", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 2.75, explanation: "Polar C=O carbonyl group." },
    properties: { state: "Liquid (bp 20.2 °C)", meltingPoint: "-123.4 °C", boilingPoint: "20.2 °C", solubility: "Miscible with water" },
    education: { summary: "Acetaldehyde has a trigonal planar aldehyde group attached to a tetrahedral methyl group." },
    atomsFn: () => [makeAtom("c1", "C", 245, 210), makeAtom("c2", "C", 335, 210), makeAtom("o1", "O", 375, 130, 0, 0, 2), makeAtom("h1", "H", 405, 245)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "o1", "double", 2), makeBond("b3", "c2", "h1", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "acetone", name: "Acetone", commonName: "Propanone", formula: "(CH₃)₂CO", mass: 58.08, cas: "67-64-1", category: "carbonyl", tags: ["organic", "ketone", "polar"],
    vsepr: { notation: "AX₃ (C=O)", electronGeometry: "Trigonal Planar (C=O)", molecularGeometry: "Trigonal Planar at carbonyl", idealAngle: 120, experimentalAngle: 117.2, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 2.88, explanation: "Strong C=O dipole makes acetone a classic polar aprotic solvent." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-94.7 °C", boilingPoint: "56.1 °C", solubility: "Miscible with water" },
    education: { summary: "Acetone is the simplest ketone, with an sp² carbonyl carbon flanked by two sp³ methyl groups." },
    atomsFn: () => [makeAtom("c2", "C", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("c1", "C", 240, 245), makeAtom("c3", "C", 400, 245)],
    bondsFn: () => [makeBond("b1", "c2", "o1", "double", 2), makeBond("b2", "c2", "c1", "single", 1), makeBond("b3", "c2", "c3", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "butanone", name: "Butanone", commonName: "Methyl ethyl ketone (MEK)", formula: "C₄H₈O", mass: 72.11, cas: "78-93-3", category: "carbonyl", tags: ["organic", "ketone", "polar"],
    vsepr: { notation: "AX₃ (C=O)", electronGeometry: "Trigonal Planar (C=O)", molecularGeometry: "Trigonal Planar at C=O", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 2.78, explanation: "Polar ketone carbonyl group." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-86.0 °C", boilingPoint: "79.6 °C", solubility: "275 g/L in water" },
    education: { summary: "Butanone is an industrial ketone solvent." },
    atomsFn: () => [makeAtom("c1", "C", 210, 220), makeAtom("c2", "C", 285, 185), makeAtom("o1", "O", 285, 105, 0, 0, 2), makeAtom("c3", "C", 360, 220), makeAtom("c4", "C", 435, 185)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "o1", "double", 2), makeBond("b3", "c2", "c3", "single", 1), makeBond("b4", "c3", "c4", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "benzaldehyde", name: "Benzaldehyde", formula: "C₇H₆O", mass: 106.12, cas: "100-52-7", category: "carbonyl", tags: ["organic", "aldehyde", "aromatic", "polar"],
    vsepr: { notation: "AX₃ (sp² carbons)", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar aromatic aldehyde", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 3.0, explanation: "Polar aldehyde group conjugated with the benzene ring." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-26.0 °C", boilingPoint: "178.1 °C", solubility: "Slightly soluble in water (almond odor)" },
    education: { summary: "Benzaldehyde is the simplest aromatic aldehyde." },
    atomsFn: () => {
      const atoms = Array.from({ length: 6 }, (_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(280 + Math.cos(a) * 62), Math.round(210 + Math.sin(a) * 62));
      });
      atoms.push(makeAtom("c7", "C", 280, 90), makeAtom("o1", "O", 345, 55, 0, 0, 2));
      return atoms;
    },
    bondsFn: () => {
      const bonds = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      bonds.push(makeBond("b7", "c1", "c7", "single", 1), makeBond("b8", "c7", "o1", "double", 2));
      return bonds;
    },
    centralAtomId: "c7"
  }),
  buildCustom({
    id: "acetophenone", name: "Acetophenone", formula: "C₈H₈O", mass: 120.15, cas: "98-86-2", category: "carbonyl", tags: ["organic", "ketone", "aromatic", "polar"],
    vsepr: { notation: "AX₃ (ring & C=O)", electronGeometry: "Planar aromatic ketone", molecularGeometry: "Planar ring + C=O", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 3.02, explanation: "Polar ketone conjugated to phenyl ring." },
    properties: { state: "Liquid/Solid (mp 19.6 °C)", meltingPoint: "19.6 °C", boilingPoint: "202 °C", solubility: "Slightly soluble in water" },
    education: { summary: "Acetophenone is the simplest aromatic ketone." },
    atomsFn: () => {
      const atoms = Array.from({ length: 6 }, (_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(270 + Math.cos(a) * 60), Math.round(210 + Math.sin(a) * 60));
      });
      atoms.push(makeAtom("c7", "C", 270, 95), makeAtom("o1", "O", 215, 60, 0, 0, 2), makeAtom("c8", "C", 335, 65));
      return atoms;
    },
    bondsFn: () => {
      const bonds = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      bonds.push(makeBond("b7", "c1", "c7", "single", 1), makeBond("b8", "c7", "o1", "double", 2), makeBond("b9", "c7", "c8", "single", 1));
      return bonds;
    },
    centralAtomId: "c7"
  }),

  // ================= CARBOXYLIC ACIDS & DERIVATIVES =================
  buildCustom({
    id: "hcooh", name: "Formic Acid", commonName: "Methanoic acid", formula: "HCOOH", mass: 46.025, cas: "64-18-6", category: "carboxylic_deriv", tags: ["organic", "acid", "polar"],
    vsepr: { notation: "AX₃ (around C)", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar at C", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 1.41, explanation: "Polar –COOH carboxyl group." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "8.4 °C", boilingPoint: "100.8 °C", solubility: "Miscible with water (pKa = 3.75)" },
    education: { summary: "Formic acid is the simplest carboxylic acid." },
    atomsFn: () => [makeAtom("c1", "C", 320, 200), makeAtom("o1", "O", 320, 110, 0, 0, 2), makeAtom("o2", "O", 400, 245, 0, 0, 2), makeAtom("h1", "H", 240, 245), makeAtom("h2", "H", 455, 215)],
    bondsFn: () => [makeBond("b1", "c1", "o1", "double", 2), makeBond("b2", "c1", "o2", "single", 1), makeBond("b3", "c1", "h1", "single", 1), makeBond("b4", "o2", "h2", "single", 1)],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "ch3cooh", name: "Acetic Acid", commonName: "Ethanoic acid", formula: "CH₃COOH", mass: 60.052, cas: "64-19-7", category: "carboxylic_deriv", tags: ["organic", "acid", "polar"],
    vsepr: { notation: "AX₃ (carboxyl C)", electronGeometry: "Trigonal Planar (C=O)", molecularGeometry: "Trigonal Planar at carboxyl C", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 1.74, explanation: "Polar –COOH group forms hydrogen-bonded dimers." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "16.6 °C", boilingPoint: "117.9 °C", solubility: "Miscible with water (pKa = 4.76)" },
    education: { summary: "Acetic acid is the active acid in vinegar." },
    atomsFn: () => [makeAtom("c1", "C", 230, 200), makeAtom("c2", "C", 320, 200), makeAtom("o1", "O", 360, 120, 0, 0, 2), makeAtom("o2", "O", 390, 250, 0, 0, 2), makeAtom("h1", "H", 445, 220)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "o1", "double", 2), makeBond("b3", "c2", "o2", "single", 1), makeBond("b4", "o2", "h1", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "propionic_acid", name: "Propionic Acid", formula: "C₃H₆O₂", mass: 74.08, cas: "79-09-4", category: "carboxylic_deriv", tags: ["organic", "acid", "polar"],
    vsepr: { notation: "AX₃ (carboxyl C)", electronGeometry: "Trigonal Planar at C=O", molecularGeometry: "Mixed sp² / sp³", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 1.75, explanation: "Polar carboxyl group." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-20.5 °C", boilingPoint: "141.2 °C", solubility: "Miscible with water" },
    education: { summary: "Propionic acid is a 3-carbon carboxylic acid." },
    atomsFn: () => [makeAtom("c1", "C", 190, 210), makeAtom("c2", "C", 265, 180), makeAtom("c3", "C", 340, 210), makeAtom("o1", "O", 340, 130, 0, 0, 2), makeAtom("o2", "O", 415, 240, 0, 0, 2)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "c3", "single", 1), makeBond("b3", "c3", "o1", "double", 2), makeBond("b4", "c3", "o2", "single", 1)],
    centralAtomId: "c3"
  }),
  buildCustom({
    id: "butyric_acid", name: "Butyric Acid", formula: "C₄H₈O₂", mass: 88.11, cas: "107-92-6", category: "carboxylic_deriv", tags: ["organic", "acid", "polar"],
    vsepr: { notation: "AX₃ (carboxyl C)", electronGeometry: "Trigonal Planar at C=O", molecularGeometry: "Mixed sp² / sp³", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 1.65, explanation: "Polar carboxyl group." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-5.1 °C", boilingPoint: "163.8 °C", solubility: "Miscible with water" },
    education: { summary: "Butyric acid is a 4-carbon fatty acid responsible for the odor of rancid butter." },
    atomsFn: () => [makeAtom("c1", "C", 155, 210), makeAtom("c2", "C", 220, 180), makeAtom("c3", "C", 285, 210), makeAtom("c4", "C", 355, 185), makeAtom("o1", "O", 355, 110, 0, 0, 2), makeAtom("o2", "O", 425, 220, 0, 0, 2)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "c3", "single", 1), makeBond("b3", "c3", "c4", "single", 1), makeBond("b4", "c4", "o1", "double", 2), makeBond("b5", "c4", "o2", "single", 1)],
    centralAtomId: "c4"
  }),
  buildCustom({
    id: "benzoic_acid", name: "Benzoic Acid", formula: "C₇H₆O₂", mass: 122.12, cas: "65-85-0", category: "carboxylic_deriv", tags: ["organic", "acid", "aromatic", "polar"],
    vsepr: { notation: "AX₃ (sp²)", electronGeometry: "Planar aromatic acid", molecularGeometry: "Planar", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 1.72, explanation: "Polar –COOH group on a benzene ring." },
    properties: { state: "White crystalline solid", meltingPoint: "122.4 °C", boilingPoint: "249.2 °C", solubility: "3.4 g/L in water (25 °C)" },
    education: { summary: "Benzoic acid is an aromatic carboxylic acid widely used as a food preservative." },
    atomsFn: () => {
      const atoms = Array.from({ length: 6 }, (_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(280 + Math.cos(a) * 60), Math.round(220 + Math.sin(a) * 60));
      });
      atoms.push(makeAtom("c7", "C", 280, 100), makeAtom("o1", "O", 220, 65, 0, 0, 2), makeAtom("o2", "O", 345, 65, 0, 0, 2));
      return atoms;
    },
    bondsFn: () => {
      const bonds = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      bonds.push(makeBond("b7", "c1", "c7", "single", 1), makeBond("b8", "c7", "o1", "double", 2), makeBond("b9", "c7", "o2", "single", 1));
      return bonds;
    },
    centralAtomId: "c7"
  }),
  buildCustom({
    id: "oxalic_acid", name: "Oxalic Acid", formula: "H₂C₂O₄", mass: 90.03, cas: "144-62-7", category: "carboxylic_deriv", tags: ["organic", "acid", "polar"],
    vsepr: { notation: "AX₃ (per C)", electronGeometry: "Trigonal Planar (per C)", molecularGeometry: "Planar dicarboxylic acid", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric trans-planar conformation in crystal." },
    properties: { state: "White crystalline solid", meltingPoint: "189 °C (anhydrous)", solubility: "143 g/L in water" },
    education: { summary: "Oxalic acid is the simplest dicarboxylic acid (pKa1 = 1.25)." },
    atomsFn: () => [makeAtom("c1", "C", 275, 200), makeAtom("c2", "C", 365, 200), makeAtom("o1", "O", 225, 130, 0, 0, 2), makeAtom("o2", "O", 225, 270, 0, 0, 2), makeAtom("o3", "O", 415, 130, 0, 0, 2), makeAtom("o4", "O", 415, 270, 0, 0, 2), makeAtom("h1", "H", 170, 270), makeAtom("h2", "H", 470, 130)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c1", "o1", "double", 2), makeBond("b3", "c1", "o2", "single", 1), makeBond("b4", "c2", "o3", "single", 1), makeBond("b5", "c2", "o4", "double", 2), makeBond("b6", "o2", "h1", "single", 1), makeBond("b7", "o3", "h2", "single", 1)],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "methyl_acetate", name: "Methyl Acetate", formula: "C₃H₆O₂", mass: 74.08, cas: "79-20-9", category: "carboxylic_deriv", tags: ["organic", "ester", "polar"],
    vsepr: { notation: "AX₃ (C=O)", electronGeometry: "Trigonal Planar at ester C", molecularGeometry: "Planar ester group", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 1.72, explanation: "Polar ester group." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-98 °C", boilingPoint: "56.9 °C", solubility: "244 g/L in water" },
    education: { summary: "Methyl acetate is a volatile carboxylate ester." },
    atomsFn: () => [makeAtom("c1", "C", 210, 210), makeAtom("c2", "C", 290, 210), makeAtom("o1", "O", 290, 130, 0, 0, 2), makeAtom("o2", "O", 365, 245, 0, 0, 2), makeAtom("c3", "C", 440, 210)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "o1", "double", 2), makeBond("b3", "c2", "o2", "single", 1), makeBond("b4", "o2", "c3", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "ethyl_acetate", name: "Ethyl Acetate", formula: "C₄H₈O₂", mass: 88.11, cas: "141-78-6", category: "carboxylic_deriv", tags: ["organic", "ester", "polar"],
    vsepr: { notation: "AX₃ (C=O)", electronGeometry: "Trigonal Planar at C=O", molecularGeometry: "Planar ester + ethyl", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 1.78, explanation: "Polar ester group." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-83.6 °C", boilingPoint: "77.1 °C", solubility: "83 g/L in water" },
    education: { summary: "Ethyl acetate is a widely used organic solvent with a fruity odor." },
    atomsFn: () => [makeAtom("c1", "C", 180, 210), makeAtom("c2", "C", 260, 210), makeAtom("o1", "O", 260, 130, 0, 0, 2), makeAtom("o2", "O", 335, 240, 0, 0, 2), makeAtom("c3", "C", 410, 210), makeAtom("c4", "C", 480, 240)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "o1", "double", 2), makeBond("b3", "c2", "o2", "single", 1), makeBond("b4", "o2", "c3", "single", 1), makeBond("b5", "c3", "c4", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "acetamide", name: "Acetamide", formula: "CH₃CONH₂", mass: 59.07, cas: "60-35-5", category: "carboxylic_deriv", tags: ["organic", "amide", "resonance", "polar"],
    vsepr: { notation: "AX₃ (C=O & N)", electronGeometry: "Trigonal Planar (conjugated)", molecularGeometry: "Planar amide", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 3.76, explanation: "Resonance between C=O and N creates a large dipole moment." },
    properties: { state: "Crystalline solid", meltingPoint: "80.2 °C", boilingPoint: "221.2 °C", solubility: "2000 g/L in water" },
    education: { summary: "Amide resonance delocalizes nitrogen's lone pair into the carbonyl, making the C–N bond partially double and planar." },
    atomsFn: () => [makeAtom("c1", "C", 230, 200), makeAtom("c2", "C", 315, 200), makeAtom("o1", "O", 345, 120, 0, 0, 2), makeAtom("n1", "N", 395, 240, 0, 0, 1)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "o1", "double", 2), makeBond("b3", "c2", "n1", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "urea", name: "Urea", commonName: "Carbamide", formula: "CO(NH₂)₂", mass: 60.06, cas: "57-13-6", category: "carboxylic_deriv", tags: ["organic", "amide", "biomolecule", "polar"],
    vsepr: { notation: "AX₃ (C & N)", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 4.56, explanation: "Strong amide resonance gives a high dipole moment." },
    properties: { state: "White crystalline solid", meltingPoint: "133 °C", solubility: "1080 g/L in water" },
    education: { summary: "Urea is the primary nitrogenous waste product in mammals and the first organic molecule synthesized from inorganic precursors (Wöhler, 1828)." },
    atomsFn: () => [makeAtom("c1", "C", 320, 200), makeAtom("o1", "O", 320, 115, 0, 0, 2), makeAtom("n1", "N", 240, 245, 0, 0, 1), makeAtom("n2", "N", 400, 245, 0, 0, 1)],
    bondsFn: () => [makeBond("b1", "c1", "o1", "double", 2), makeBond("b2", "c1", "n1", "single", 1), makeBond("b3", "c1", "n2", "single", 1)],
    centralAtomId: "c1"
  }),

  // ================= OTHER FUNCTIONAL GROUPS =================
  buildCustom({
    id: "ch3nh2", name: "Methylamine", formula: "CH₃NH₂", mass: 31.06, cas: "74-89-5", category: "functional", tags: ["organic", "amine", "base", "polar"],
    vsepr: { notation: "AX₄ (C) / AX₃E (N)", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral C / Trigonal Pyramidal N", idealAngle: 109.5, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 1.31, explanation: "Polar amine with N–H hydrogen bonding." },
    properties: { state: "Gas (25 °C)", meltingPoint: "-93.5 °C", boilingPoint: "-6.6 °C", solubility: "Very soluble in water (weak base)" },
    education: { summary: "Methylamine is the simplest primary amine." },
    atomsFn: () => [makeAtom("c1", "C", 265, 200), makeAtom("n1", "N", 360, 200, 0, 0, 1), makeAtom("h1", "H", 415, 165), makeAtom("h2", "H", 415, 235)],
    bondsFn: () => [makeBond("b1", "c1", "n1", "single", 1), makeBond("b2", "n1", "h1", "single", 1), makeBond("b3", "n1", "h2", "single", 1)],
    centralAtomId: "n1"
  }),
  buildCustom({
    id: "ethylamine", name: "Ethylamine", formula: "C₂H₅NH₂", mass: 45.08, cas: "75-04-7", category: "functional", tags: ["organic", "amine", "base", "polar"],
    vsepr: { notation: "AX₄ (C) / AX₃E (N)", electronGeometry: "Tetrahedral", molecularGeometry: "Trigonal Pyramidal N", idealAngle: 109.5, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 1.22, explanation: "Polar primary amine." },
    properties: { state: "Volatile liquid/gas (bp 16.6 °C)", meltingPoint: "-81.0 °C", boilingPoint: "16.6 °C", solubility: "Miscible with water" },
    education: { summary: "Ethylamine is a primary aliphatic amine." },
    atomsFn: () => [makeAtom("c1", "C", 220, 210), makeAtom("c2", "C", 295, 180), makeAtom("n1", "N", 370, 210, 0, 0, 1)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "n1", "single", 1)],
    centralAtomId: "n1"
  }),
  buildCustom({
    id: "aniline", name: "Aniline", commonName: "Phenylamine", formula: "C₆H₅NH₂", mass: 93.13, cas: "62-53-3", category: "functional", tags: ["organic", "amine", "aromatic", "base", "polar"],
    vsepr: { notation: "AX₃ (ring) / AX₃E (N)", electronGeometry: "Planar ring + pyramidal N", molecularGeometry: "Planar ring", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 1.13, explanation: "Polar aromatic amine." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-6.0 °C", boilingPoint: "184.1 °C", solubility: "36 g/L in water" },
    education: { summary: "Aniline's lone pair delocalizes into the benzene ring, making it a weaker base than aliphatic amines." },
    atomsFn: () => {
      const atoms = Array.from({ length: 6 }, (_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(300 + Math.cos(a) * 65), Math.round(210 + Math.sin(a) * 65));
      });
      atoms.push(makeAtom("n1", "N", 300, 90, 0, 0, 1));
      return atoms;
    },
    bondsFn: () => {
      const bonds = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      bonds.push(makeBond("b7", "c1", "n1", "single", 1));
      return bonds;
    },
    centralAtomId: "n1"
  }),
  buildCustom({
    id: "nitrobenzene", name: "Nitrobenzene", formula: "C₆H₅NO₂", mass: 123.11, cas: "98-95-3", category: "functional", tags: ["organic", "aromatic", "resonance", "polar"],
    vsepr: { notation: "AX₃ (ring & N)", electronGeometry: "Planar", molecularGeometry: "Planar", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 4.22, explanation: "Strongly electron-withdrawing –NO₂ group creates a huge dipole." },
    properties: { state: "Pale yellow liquid (25 °C)", meltingPoint: "5.7 °C", boilingPoint: "210.9 °C", solubility: "1.9 g/L in water" },
    education: { summary: "Nitrobenzene features a resonance-stabilized –NO₂ group conjugated to the benzene ring." },
    atomsFn: () => {
      const atoms = Array.from({ length: 6 }, (_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(280 + Math.cos(a) * 60), Math.round(220 + Math.sin(a) * 60));
      });
      atoms.push(makeAtom("n1", "N", 280, 100, 0, 1, 0), makeAtom("o1", "O", 220, 60, 0, 0, 2), makeAtom("o2", "O", 340, 60, 0, -1, 3));
      return atoms;
    },
    bondsFn: () => {
      const bonds = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      bonds.push(makeBond("b7", "c1", "n1", "single", 1), makeBond("b8", "n1", "o1", "double", 2), makeBond("b9", "n1", "o2", "single", 1));
      return bonds;
    },
    centralAtomId: "n1"
  }),
  buildStar({ id: "ch3cl", name: "Chloromethane", commonName: "Methyl chloride", formula: "CH₃Cl", mass: 50.49, cas: "74-87-3", category: "functional", tags: ["organic", "haloalkane", "polar"], centralSym: "C", centralLP: 0, ligands: [{ sym: "Cl", angleDeg: -90, lp: 3 }, { sym: "H", angleDeg: 0 }, { sym: "H", angleDeg: 90 }, { sym: "H", angleDeg: 180 }], vsepr: { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 110.5, stericNumber: 4, hybridization: "sp³" }, polarity: { polar: true, dipoleMomentD: 1.87, explanation: "C–Cl dipole is not cancelled by C–H bonds." }, properties: { state: "Gas (25 °C)", meltingPoint: "-97.4 °C", boilingPoint: "-24.2 °C", solubility: "Slightly soluble in water" }, education: { summary: "CH₃Cl is tetrahedral (AX₄) and polar because the four substituents are not identical." } }),
  buildStar({ id: "ch2cl2", name: "Dichloromethane", commonName: "Methylene chloride (DCM)", formula: "CH₂Cl₂", mass: 84.93, cas: "75-09-2", category: "functional", tags: ["organic", "haloalkane", "polar"], centralSym: "C", centralLP: 0, ligands: [{ sym: "Cl", angleDeg: -90, lp: 3 }, { sym: "Cl", angleDeg: 0, lp: 3 }, { sym: "H", angleDeg: 90 }, { sym: "H", angleDeg: 180 }], vsepr: { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 111.8, stericNumber: 4, hybridization: "sp³" }, polarity: { polar: true, dipoleMomentD: 1.60, explanation: "Two C–Cl dipoles combine at ~112° to yield a net dipole." }, properties: { state: "Volatile liquid (25 °C)", meltingPoint: "-96.7 °C", boilingPoint: "39.6 °C", solubility: "17.5 g/L in water" }, education: { summary: "DCM is a polar tetrahedral solvent." } }),
  buildStar({ id: "chcl3", name: "Chloroform", commonName: "Trichloromethane", formula: "CHCl₃", mass: 119.38, cas: "67-66-3", category: "functional", tags: ["organic", "haloalkane", "polar"], centralSym: "C", centralLP: 0, ligands: [{ sym: "H", angleDeg: -90 }, { sym: "Cl", angleDeg: 0, lp: 3 }, { sym: "Cl", angleDeg: 90, lp: 3 }, { sym: "Cl", angleDeg: 180, lp: 3 }], vsepr: { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 110.9, stericNumber: 4, hybridization: "sp³" }, polarity: { polar: true, dipoleMomentD: 1.04, explanation: "Asymmetric tetrahedral substitution yields a net dipole." }, properties: { state: "Liquid (25 °C)", meltingPoint: "-63.5 °C", boilingPoint: "61.2 °C", solubility: "8 g/L in water" }, education: { summary: "Chloroform is polar, whereas CCl₄ is nonpolar." } }),
  buildCustom({
    id: "ethyl_chloride", name: "Ethyl Chloride", commonName: "Chloroethane", formula: "C₂H₅Cl", mass: 64.51, cas: "75-00-3", category: "functional", tags: ["organic", "haloalkane", "polar"],
    vsepr: { notation: "AX₄ (per C)", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral (per C)", idealAngle: 109.5, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 2.05, explanation: "Polar C–Cl bond." },
    properties: { state: "Gas (bp 12.3 °C)", meltingPoint: "-138.7 °C", boilingPoint: "12.3 °C", solubility: "5.7 g/L in water" },
    education: { summary: "Chloroethane is a polar haloalkane." },
    atomsFn: () => [makeAtom("c1", "C", 230, 210), makeAtom("c2", "C", 315, 180), makeAtom("cl1", "Cl", 400, 210, 0, 0, 3)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "cl1", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "ethylene_oxide", name: "Ethylene Oxide", commonName: "Oxirane", formula: "C₂H₄O", mass: 44.05, cas: "75-21-8", category: "functional", tags: ["organic", "ether", "polar"],
    vsepr: { notation: "Strained 3-membered ring", electronGeometry: "Tetrahedral (strained)", molecularGeometry: "3-membered cyclic ether (~60° ring)", idealAngle: 60, experimentalAngle: 61.6, hybridization: "sp³ (bent bonds)" },
    polarity: { polar: true, dipoleMomentD: 1.89, explanation: "Strained cyclic ether with dipole pointing toward oxygen." },
    properties: { state: "Gas (bp 10.7 °C)", meltingPoint: "-112.5 °C", boilingPoint: "10.7 °C", solubility: "Miscible with water" },
    education: { summary: "Ethylene oxide's 60° ring angles create significant angle strain, making it highly reactive." },
    atomsFn: () => [makeAtom("o1", "O", 320, 145, 0, 0, 2), makeAtom("c1", "C", 275, 225), makeAtom("c2", "C", 365, 225)],
    bondsFn: () => [makeBond("b1", "o1", "c1", "single", 1), makeBond("b2", "o1", "c2", "single", 1), makeBond("b3", "c1", "c2", "single", 1)],
    centralAtomId: "o1"
  }),
  buildCustom({
    id: "dmso", name: "Dimethyl Sulfoxide (DMSO)", formula: "(CH₃)₂SO", mass: 78.13, cas: "67-68-5", category: "functional", tags: ["organic", "polar", "resonance"],
    vsepr: { notation: "AX₃E (around S)", electronGeometry: "Tetrahedral (around S)", molecularGeometry: "Trigonal Pyramidal around S", idealAngle: 109.5, experimentalAngle: 106.6, stericNumber: 4, lonePairsOnCentral: 1, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 3.96, explanation: "Highly polar S⁺–O⁻ / S=O sulfoxide group." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "18.5 °C", boilingPoint: "189 °C", solubility: "Miscible with water" },
    education: { summary: "DMSO is a strongly polar aprotic solvent with a trigonal pyramidal sulfur center." },
    atomsFn: () => [makeAtom("s1", "S", 320, 200, 0, 0, 1), makeAtom("o1", "O", 320, 115, 0, 0, 2), makeAtom("c1", "C", 240, 245), makeAtom("c2", "C", 400, 245)],
    bondsFn: () => [makeBond("b1", "s1", "o1", "double", 2), makeBond("b2", "s1", "c1", "single", 1), makeBond("b3", "s1", "c2", "single", 1)],
    centralAtomId: "s1"
  })
];
