import { buildCustom, buildStar, makeAtom, makeBond } from "./helpers.js";

function simpleRing(id, name, formula, mass, cas, category, tags, n, atomsOverride, bondsOverride, polarInfo, props, edu) {
  return buildCustom({
    id, name, formula, mass, cas, category, tags,
    vsepr: { notation: "Multi-center ring", electronGeometry: "Ring geometry", molecularGeometry: `${n}-membered ring`, idealAngle: n === 3 ? 60 : n === 4 ? 90 : 109.5 },
    polarity: polarInfo,
    properties: props,
    education: edu,
    atomsFn() {
      if (atomsOverride) return atomsOverride();
      return Array.from({ length: n }, (_, i) => {
        const a = (i * (360 / n) - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(320 + Math.cos(a) * 65), Math.round(200 + Math.sin(a) * 65));
      });
    },
    bondsFn() {
      if (bondsOverride) return bondsOverride();
      return Array.from({ length: n }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % n) + 1}`, "single", 1));
    },
    centralAtomId: "c1"
  });
}

export const EXTRA_COMPOUNDS = [
  // Homonuclear & simple inorganics
  buildStar({ id: "h2", name: "Dihydrogen", commonName: "Hydrogen gas", formula: "H₂", mass: 2.016, cas: "1333-74-0", category: "inorganic", tags: ["nonpolar"], centralSym: "H", centralLP: 0, ligands: [{ sym: "H", angleDeg: 0 }], vsepr: { notation: "Diatomic", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180 }, polarity: { polar: false, dipoleMomentD: 0, explanation: "Homonuclear diatomic molecule." }, properties: { state: "Gas (25 °C)", meltingPoint: "-259.2 °C", boilingPoint: "-252.9 °C" }, education: { summary: "H₂ is the simplest covalent molecule with a single σ bond." } }),
  buildStar({ id: "f2", name: "Difluorine", formula: "F₂", mass: 37.997, cas: "7782-41-4", category: "inorganic", tags: ["nonpolar"], centralSym: "F", centralLP: 3, ligands: [{ sym: "F", angleDeg: 0, lp: 3 }], vsepr: { notation: "Diatomic", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180 }, polarity: { polar: false, dipoleMomentD: 0, explanation: "Homonuclear diatomic." }, properties: { state: "Pale yellow gas (25 °C)", meltingPoint: "-219.7 °C", boilingPoint: "-188.1 °C" }, education: { summary: "F₂ is the most reactive halogen." } }),
  buildStar({ id: "cl2", name: "Dichlorine", formula: "Cl₂", mass: 70.90, cas: "7782-50-5", category: "inorganic", tags: ["nonpolar"], centralSym: "Cl", centralLP: 3, ligands: [{ sym: "Cl", angleDeg: 0, lp: 3 }], vsepr: { notation: "Diatomic", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180 }, polarity: { polar: false, dipoleMomentD: 0, explanation: "Homonuclear diatomic." }, properties: { state: "Yellow-green gas (25 °C)", meltingPoint: "-101.5 °C", boilingPoint: "-34.0 °C" }, education: { summary: "Cl₂ is a nonpolar diatomic halogen." } }),
  buildStar({ id: "br2", name: "Dibromine", formula: "Br₂", mass: 159.81, cas: "7726-95-6", category: "inorganic", tags: ["nonpolar"], centralSym: "Br", centralLP: 3, ligands: [{ sym: "Br", angleDeg: 0, lp: 3 }], vsepr: { notation: "Diatomic", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180 }, polarity: { polar: false, dipoleMomentD: 0, explanation: "Homonuclear diatomic." }, properties: { state: "Red-brown liquid (25 °C)", meltingPoint: "-7.2 °C", boilingPoint: "58.8 °C" }, education: { summary: "Br₂ is one of two elements liquid at room temperature." } }),
  buildStar({ id: "i2", name: "Diiodine", formula: "I₂", mass: 253.81, cas: "7553-56-2", category: "inorganic", tags: ["nonpolar"], centralSym: "I", centralLP: 3, ligands: [{ sym: "I", angleDeg: 0, lp: 3 }], vsepr: { notation: "Diatomic", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180 }, polarity: { polar: false, dipoleMomentD: 0, explanation: "Homonuclear diatomic." }, properties: { state: "Violet-black solid (25 °C)", meltingPoint: "113.7 °C", boilingPoint: "184.3 °C" }, education: { summary: "I₂ sublimes to a violet vapor upon gentle heating." } }),
  buildStar({ id: "socl2", name: "Thionyl Chloride", formula: "SOCl₂", mass: 118.97, cas: "7719-09-7", category: "inorganic", tags: ["polar"], centralSym: "S", centralLP: 1, ligands: [{ sym: "O", angleDeg: -90, lp: 2, bondType: "double", order: 2 }, { sym: "Cl", angleDeg: 30, lp: 3 }, { sym: "Cl", angleDeg: 150, lp: 3 }], vsepr: { notation: "AX₃E", electronGeometry: "Tetrahedral", molecularGeometry: "Trigonal Pyramidal", idealAngle: 109.5, experimentalAngle: 96.1, stericNumber: 4, lonePairsOnCentral: 1, hybridization: "sp³" }, polarity: { polar: true, dipoleMomentD: 1.45, explanation: "Trigonal pyramidal AX₃E geometry." }, properties: { state: "Liquid (25 °C)", meltingPoint: "-104.5 °C", boilingPoint: "74.6 °C" }, education: { summary: "Thionyl chloride is trigonal pyramidal around sulfur (AX₃E)." } }),
  buildStar({ id: "pocl3", name: "Phosphoryl Chloride", formula: "POCl₃", mass: 153.33, cas: "10025-87-3", category: "inorganic", tags: ["polar"], centralSym: "P", centralLP: 0, ligands: [{ sym: "O", angleDeg: -90, lp: 2, bondType: "double", order: 2 }, { sym: "Cl", angleDeg: 0, lp: 3 }, { sym: "Cl", angleDeg: 90, lp: 3 }, { sym: "Cl", angleDeg: 180, lp: 3 }], vsepr: { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 103.3, stericNumber: 4, hybridization: "sp³" }, polarity: { polar: true, dipoleMomentD: 2.54, explanation: "Asymmetric tetrahedral P=O vs P–Cl bonds." }, properties: { state: "Liquid (25 °C)", meltingPoint: "1.25 °C", boilingPoint: "105.8 °C" }, education: { summary: "POCl₃ is tetrahedral (AX₄) around phosphorus." } }),
  buildStar({ id: "cocl2", name: "Phosgene", formula: "COCl₂", mass: 98.92, cas: "75-44-5", category: "inorganic", tags: ["polar"], centralSym: "C", centralLP: 0, ligands: [{ sym: "O", angleDeg: -90, lp: 2, bondType: "double", order: 2 }, { sym: "Cl", angleDeg: 30, lp: 3 }, { sym: "Cl", angleDeg: 150, lp: 3 }], vsepr: { notation: "AX₃", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar", idealAngle: 120, experimentalAngle: 111.8, stericNumber: 3, hybridization: "sp²" }, polarity: { polar: true, dipoleMomentD: 1.17, explanation: "C=O and C–Cl dipoles do not cancel." }, properties: { state: "Gas (25 °C)", meltingPoint: "-127.8 °C", boilingPoint: "8.3 °C" }, education: { summary: "Phosgene is trigonal planar (AX₃)." } }),
  buildCustom({
    id: "n2h4", name: "Hydrazine", formula: "N₂H₄", mass: 32.045, cas: "302-01-2", category: "inorganic", tags: ["base", "polar"],
    vsepr: { notation: "AX₃E (per N)", electronGeometry: "Tetrahedral (per N)", molecularGeometry: "Trigonal Pyramidal per N (gauche)", idealAngle: 109.5, experimentalAngle: 106, stericNumber: 4, lonePairsOnCentral: 1, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 1.85, explanation: "Gauche conformation gives a strong net dipole." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "2.0 °C", boilingPoint: "113.5 °C", solubility: "Miscible with water" },
    education: { summary: "Hydrazine adopts a gauche conformation to minimize lone-pair repulsions between the two N atoms." },
    atomsFn: () => [makeAtom("n1", "N", 275, 200, 0, 0, 1), makeAtom("n2", "N", 365, 200, 0, 0, 1), makeAtom("h1", "H", 230, 145), makeAtom("h2", "H", 230, 255), makeAtom("h3", "H", 410, 145), makeAtom("h4", "H", 410, 255)],
    bondsFn: () => [makeBond("b1", "n1", "n2", "single", 1), makeBond("b2", "n1", "h1", "single", 1), makeBond("b3", "n1", "h2", "single", 1), makeBond("b4", "n2", "h3", "single", 1), makeBond("b5", "n2", "h4", "single", 1)],
    centralAtomId: "n1"
  }),
  buildCustom({
    id: "nh2oh", name: "Hydroxylamine", formula: "NH₂OH", mass: 33.03, cas: "7803-49-8", category: "inorganic", tags: ["base", "polar"],
    vsepr: { notation: "AX₃E (N) / AX₂E₂ (O)", electronGeometry: "Tetrahedral", molecularGeometry: "Pyramidal N / Bent O", idealAngle: 109.5, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 0.59, explanation: "Polar N–O–H molecule." },
    properties: { state: "White crystalline solid", meltingPoint: "33 °C", solubility: "Soluble in water" },
    education: { summary: "Hydroxylamine contains both an amino N and a hydroxyl O." },
    atomsFn: () => [makeAtom("n1", "N", 275, 200, 0, 0, 1), makeAtom("o1", "O", 365, 200, 0, 0, 2), makeAtom("h1", "H", 230, 150), makeAtom("h2", "H", 230, 250), makeAtom("h3", "H", 415, 165)],
    bondsFn: () => [makeBond("b1", "n1", "o1", "single", 1), makeBond("b2", "n1", "h1", "single", 1), makeBond("b3", "n1", "h2", "single", 1), makeBond("b4", "o1", "h3", "single", 1)],
    centralAtomId: "n1"
  }),

  // Additional Organics, Rings & Heterocycles
  simpleRing("cyclopropane", "Cyclopropane", "C₃H₆", 42.08, "75-19-4", "hydrocarbon", ["organic", "hydrocarbon", "nonpolar"], 3, null, null, { polar: false, dipoleMomentD: 0, explanation: "Symmetric D₃h 3-membered ring." }, { state: "Gas (25 °C)", meltingPoint: "-127.6 °C", boilingPoint: "-32.8 °C" }, { summary: "Cyclopropane has 60° C–C–C angles with high angle strain." }),
  simpleRing("cyclobutane", "Cyclobutane", "C₄H₈", 56.11, "287-23-0", "hydrocarbon", ["organic", "hydrocarbon", "nonpolar"], 4, null, null, { polar: false, dipoleMomentD: 0, explanation: "Nonpolar 4-membered cycloalkane." }, { state: "Gas (25 °C)", meltingPoint: "-90.7 °C", boilingPoint: "12.5 °C" }, { summary: "Cyclobutane puckers slightly (~88°) to relieve eclipsing strain." }),
  simpleRing("cyclopentane", "Cyclopentane", "C₅H₁₀", 70.13, "287-92-3", "hydrocarbon", ["organic", "hydrocarbon", "nonpolar"], 5, null, null, { polar: false, dipoleMomentD: 0, explanation: "Nonpolar 5-membered cycloalkane." }, { state: "Liquid (25 °C)", meltingPoint: "-93.9 °C", boilingPoint: "49.2 °C" }, { summary: "Cyclopentane adopts an envelope conformation with near-ideal 108° angles." }),

  buildCustom({
    id: "ch3cn", name: "Acetonitrile", formula: "CH₃CN", mass: 41.05, cas: "75-05-8", category: "functional", tags: ["organic", "nitrile", "polar"],
    vsepr: { notation: "AX₄ (CH₃) / AX₂ (C≡N)", electronGeometry: "Tetrahedral + Linear", molecularGeometry: "Linear C–C≡N axis", idealAngle: 180, hybridization: "sp³ / sp" },
    polarity: { polar: true, dipoleMomentD: 3.92, explanation: "Very strong C≡N dipole makes acetonitrile a premier polar aprotic solvent." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-45.7 °C", boilingPoint: "81.6 °C", solubility: "Miscible with water" },
    education: { summary: "Acetonitrile has a linear C–C≡N unit with sp hybridization at the nitrile carbon." },
    atomsFn: () => [makeAtom("c1", "C", 230, 200), makeAtom("c2", "C", 320, 200), makeAtom("n1", "N", 410, 200, 0, 0, 1)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "n1", "triple", 3)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "dmf", name: "Dimethylformamide (DMF)", formula: "HCON(CH₃)₂", mass: 73.09, cas: "68-12-2", category: "carboxylic_deriv", tags: ["organic", "amide", "polar", "resonance"],
    vsepr: { notation: "AX₃ (C=O & N)", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar amide core", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 3.86, explanation: "Amide resonance creates a large dipole moment." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-60.5 °C", boilingPoint: "153 °C", solubility: "Miscible with water" },
    education: { summary: "DMF is a polar aprotic amide solvent." },
    atomsFn: () => [makeAtom("o1", "O", 250, 130, 0, 0, 2), makeAtom("c1", "C", 285, 200), makeAtom("n1", "N", 365, 200, 0, 0, 1), makeAtom("c2", "C", 425, 145), makeAtom("c3", "C", 425, 255)],
    bondsFn: () => [makeBond("b1", "c1", "o1", "double", 2), makeBond("b2", "c1", "n1", "single", 1), makeBond("b3", "n1", "c2", "single", 1), makeBond("b4", "n1", "c3", "single", 1)],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "thf", name: "Tetrahydrofuran (THF)", formula: "C₄H₈O", mass: 72.11, cas: "109-99-9", category: "alcohol_ether", tags: ["organic", "ether", "polar"],
    vsepr: { notation: "AX₄ (C) / AX₂E₂ (O)", electronGeometry: "Tetrahedral (local)", molecularGeometry: "5-membered cyclic ether", idealAngle: 109.5, hybridization: "sp³" },
    polarity: { polar: true, dipoleMomentD: 1.75, explanation: "Cyclic ether with dipole pointing toward oxygen." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-108.4 °C", boilingPoint: "66.0 °C", solubility: "Miscible with water" },
    education: { summary: "THF is a cyclic ether widely used as a polar aprotic solvent." },
    atomsFn: () => Array.from({ length: 5 }, (_, i) => {
      const a = (i * 72 - 90) * (Math.PI / 180);
      return makeAtom(`r${i + 1}`, i === 0 ? "O" : "C", Math.round(320 + Math.cos(a) * 65), Math.round(200 + Math.sin(a) * 65), 0, 0, i === 0 ? 2 : 0);
    }),
    bondsFn: () => Array.from({ length: 5 }, (_, i) => makeBond(`b${i + 1}`, `r${i + 1}`, `r${((i + 1) % 5) + 1}`, "single", 1)),
    centralAtomId: "r1"
  }),
  buildCustom({
    id: "phenol", name: "Phenol", formula: "C₆H₅OH", mass: 94.11, cas: "108-95-2", category: "alcohol_ether", tags: ["organic", "aromatic", "acid", "polar"],
    vsepr: { notation: "AX₃ (ring) / AX₂E₂ (O)", electronGeometry: "Planar ring + bent O", molecularGeometry: "Planar", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 1.22, explanation: "Polar –OH group attached to a benzene ring." },
    properties: { state: "White crystalline solid", meltingPoint: "40.5 °C", boilingPoint: "181.7 °C", solubility: "83 g/L in water (pKa = 9.95)" },
    education: { summary: "Phenol is much more acidic than alcohols because phenoxide is resonance-stabilized." },
    atomsFn: () => {
      const atoms = Array.from({ length: 6 }, (_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(300 + Math.cos(a) * 62), Math.round(210 + Math.sin(a) * 62));
      });
      atoms.push(makeAtom("o1", "O", 300, 95, 0, 0, 2), makeAtom("h1", "H", 355, 70));
      return atoms;
    },
    bondsFn: () => {
      const bonds = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      bonds.push(makeBond("b7", "c1", "o1", "single", 1), makeBond("b8", "o1", "h1", "single", 1));
      return bonds;
    },
    centralAtomId: "o1"
  }),
  buildCustom({
    id: "styrene", name: "Styrene", commonName: "Vinylbenzene", formula: "C₈H₈", mass: 104.15, cas: "100-42-5", category: "hydrocarbon", tags: ["organic", "aromatic", "alkene"],
    vsepr: { notation: "AX₃ (sp²)", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar conjugated", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: false, dipoleMomentD: 0.13, explanation: "Nearly nonpolar hydrocarbon." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-30.6 °C", boilingPoint: "145.2 °C" },
    education: { summary: "Styrene is the monomer of polystyrene." },
    atomsFn: () => {
      const atoms = Array.from({ length: 6 }, (_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(280 + Math.cos(a) * 60), Math.round(210 + Math.sin(a) * 60));
      });
      atoms.push(makeAtom("c7", "C", 280, 95), makeAtom("c8", "C", 345, 60));
      return atoms;
    },
    bondsFn: () => {
      const bonds = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      bonds.push(makeBond("b7", "c1", "c7", "single", 1), makeBond("b8", "c7", "c8", "double", 2));
      return bonds;
    },
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "caffeine", name: "Caffeine", formula: "C₈H₁₀N₄O₂", mass: 194.19, cas: "58-08-2", category: "biomolecule", tags: ["biomolecule", "organic", "aromatic", "polar"], isMacromolecule: true,
    vsepr: { notation: "Multi-center purine alkaloid", electronGeometry: "Planar fused rings", molecularGeometry: "Planar purine core + methyls", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: true, dipoleMomentD: 3.64, explanation: "Polar carbonyl and imidazole/pyrimidine nitrogens." },
    properties: { state: "White crystalline solid", meltingPoint: "235 °C", solubility: "21.6 g/L in water (25 °C)" },
    education: { summary: "Caffeine is a methylxanthine alkaloid that antagonizes adenosine receptors." },
    atomsFn: () => [
      makeAtom("n1", "N", 240, 165), makeAtom("c2", "C", 240, 235), makeAtom("n3", "N", 300, 270), makeAtom("c4", "C", 360, 235), makeAtom("c5", "C", 360, 165), makeAtom("c6", "C", 300, 130),
      makeAtom("n7", "N", 425, 150), makeAtom("c8", "C", 460, 200), makeAtom("n9", "N", 425, 250)
    ],
    bondsFn: () => [
      makeBond("b1", "n1", "c2", "single", 1), makeBond("b2", "c2", "n3", "single", 1), makeBond("b3", "n3", "c4", "single", 1), makeBond("b4", "c4", "c5", "double", 2), makeBond("b5", "c5", "c6", "single", 1), makeBond("b6", "c6", "n1", "single", 1),
      makeBond("b7", "c5", "n7", "single", 1), makeBond("b8", "n7", "c8", "double", 2), makeBond("b9", "c8", "n9", "single", 1), makeBond("b10", "n9", "c4", "single", 1)
    ],
    centralAtomId: "c5"
  }),
  buildCustom({
    id: "ascorbic_acid", name: "Ascorbic Acid", commonName: "Vitamin C", formula: "C₆H₈O₆", mass: 176.12, cas: "50-81-7", category: "biomolecule", tags: ["biomolecule", "acid", "polar"], isMacromolecule: true,
    vsepr: { notation: "Multi-center lactone", electronGeometry: "Planar lactone ring + sp³ chain", molecularGeometry: "5-membered lactone + diol side chain", idealAngle: 109.5 },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Four –OH groups and lactone carbonyl make Vitamin C highly water-soluble." },
    properties: { state: "White crystalline solid", meltingPoint: "190 °C (decomposes)", solubility: "330 g/L in water" },
    education: { summary: "Vitamin C is an essential water-soluble antioxidant and cofactor." },
    atomsFn: () => Array.from({ length: 5 }, (_, i) => {
      const a = (i * 72 - 90) * (Math.PI / 180);
      return makeAtom(`r${i + 1}`, i === 0 ? "O" : "C", Math.round(320 + Math.cos(a) * 65), Math.round(200 + Math.sin(a) * 65), 0, 0, i === 0 ? 2 : 0);
    }),
    bondsFn: () => Array.from({ length: 5 }, (_, i) => makeBond(`b${i + 1}`, `r${i + 1}`, `r${((i + 1) % 5) + 1}`, i === 2 ? "double" : "single", i === 2 ? 2 : 1)),
    centralAtomId: "r2"
  }),
  buildCustom({
    id: "dopamine", name: "Dopamine", formula: "C₈H₁₁NO₂", mass: 153.18, cas: "51-61-6", category: "biomolecule", tags: ["biomolecule", "organic", "aromatic", "amine", "polar"], isMacromolecule: true,
    vsepr: { notation: "Multi-center catecholamine", electronGeometry: "Planar catechol + sp³ ethylamine", molecularGeometry: "Aromatic ring + ethylamine", idealAngle: 120 },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Polar catechol –OH groups and amine." },
    properties: { state: "Solid (hydrochloride salt)", solubility: "Soluble in water", notes: "Key neurotransmitter" },
    education: { summary: "Dopamine is a catecholamine neurotransmitter." },
    atomsFn: () => {
      const a = Array.from({ length: 6 }, (_, i) => {
        const ang = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(250 + Math.cos(ang) * 58), Math.round(200 + Math.sin(ang) * 58));
      });
      a.push(makeAtom("c7", "C", 365, 200), makeAtom("c8", "C", 425, 200), makeAtom("n1", "N", 485, 200, 0, 0, 1));
      return a;
    },
    bondsFn: () => {
      const b = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      b.push(makeBond("b7", "c2", "c7", "single", 1), makeBond("b8", "c7", "c8", "single", 1), makeBond("b9", "c8", "n1", "single", 1));
      return b;
    },
    centralAtomId: "n1"
  }),
  buildCustom({
    id: "imidazole", name: "Imidazole", formula: "C₃H₄N₂", mass: 68.08, cas: "288-32-4", category: "aromatic_advanced", tags: ["organic", "aromatic", "base", "polar"],
    vsepr: { notation: "Planar 5-membered ring", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar aromatic", idealAngle: 108, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 3.84, explanation: "Strong dipole across the two ring nitrogens." },
    properties: { state: "White crystalline solid", meltingPoint: "90 °C", boilingPoint: "256 °C", solubility: "633 g/L in water" },
    education: { summary: "Imidazole is the aromatic side chain of histidine." },
    atomsFn: () => Array.from({ length: 5 }, (_, i) => {
      const a = (i * 72 - 90) * (Math.PI / 180);
      return makeAtom(`r${i + 1}`, i === 0 || i === 2 ? "N" : "C", Math.round(320 + Math.cos(a) * 65), Math.round(200 + Math.sin(a) * 65));
    }),
    bondsFn: () => Array.from({ length: 5 }, (_, i) => makeBond(`b${i + 1}`, `r${i + 1}`, `r${((i + 1) % 5) + 1}`, "aromatic", 1.4)),
    centralAtomId: "r1"
  }),
  buildCustom({
    id: "pyrimidine", name: "Pyrimidine", formula: "C₄H₄N₂", mass: 80.09, cas: "289-95-2", category: "aromatic_advanced", tags: ["organic", "aromatic", "base", "polar"],
    vsepr: { notation: "Planar 6-membered ring", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar aromatic", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 2.33, explanation: "1,3-diazine ring creates a net dipole." },
    properties: { state: "Solid/Liquid (mp 22 °C)", meltingPoint: "22 °C", boilingPoint: "123 °C", solubility: "Miscible with water" },
    education: { summary: "Pyrimidine is the parent heterocycle of cytosine, thymine, and uracil." },
    atomsFn: () => Array.from({ length: 6 }, (_, i) => {
      const a = (i * 60 - 90) * (Math.PI / 180);
      return makeAtom(`r${i + 1}`, i === 0 || i === 2 ? "N" : "C", Math.round(320 + Math.cos(a) * 68), Math.round(200 + Math.sin(a) * 68), 0, 0, i === 0 || i === 2 ? 1 : 0);
    }),
    bondsFn: () => Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `r${i + 1}`, `r${((i + 1) % 6) + 1}`, "aromatic", 1.5)),
    centralAtomId: "r1"
  }),
  buildCustom({
    id: "salicylic_acid", name: "Salicylic Acid", formula: "C₇H₆O₃", mass: 138.12, cas: "69-72-7", category: "carboxylic_deriv", tags: ["organic", "aromatic", "acid", "polar"],
    vsepr: { notation: "AX₃ (sp²)", electronGeometry: "Planar", molecularGeometry: "Planar aromatic", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Polar –COOH and –OH groups with intramolecular H-bonding." },
    properties: { state: "White crystalline solid", meltingPoint: "158.6 °C", solubility: "2.5 g/L in water (25 °C)" },
    education: { summary: "Salicylic acid is the precursor to aspirin." },
    atomsFn: () => {
      const atoms = Array.from({ length: 6 }, (_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(290 + Math.cos(a) * 60), Math.round(215 + Math.sin(a) * 60));
      });
      atoms.push(makeAtom("c7", "C", 290, 95), makeAtom("o1", "O", 230, 60, 0, 0, 2), makeAtom("o2", "O", 350, 60, 0, 0, 2), makeAtom("o3", "O", 400, 170, 0, 0, 2));
      return atoms;
    },
    bondsFn: () => {
      const bonds = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      bonds.push(makeBond("b7", "c1", "c7", "single", 1), makeBond("b8", "c7", "o1", "double", 2), makeBond("b9", "c7", "o2", "single", 1), makeBond("b10", "c2", "o3", "single", 1));
      return bonds;
    },
    centralAtomId: "c7"
  }),
  buildCustom({
    id: "formamide", name: "Formamide", formula: "HCONH₂", mass: 45.04, cas: "75-12-7", category: "carboxylic_deriv", tags: ["organic", "amide", "polar", "resonance"],
    vsepr: { notation: "AX₃ (C & N)", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 3.73, explanation: "High dipole moment from amide resonance." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "2.5 °C", boilingPoint: "210 °C", solubility: "Miscible with water" },
    education: { summary: "Formamide is the simplest amide." },
    atomsFn: () => [makeAtom("c1", "C", 290, 200), makeAtom("o1", "O", 290, 115, 0, 0, 2), makeAtom("n1", "N", 375, 235, 0, 0, 1), makeAtom("h1", "H", 220, 235)],
    bondsFn: () => [makeBond("b1", "c1", "o1", "double", 2), makeBond("b2", "c1", "n1", "single", 1), makeBond("b3", "c1", "h1", "single", 1)],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "isoprene", name: "Isoprene", commonName: "2-Methylbuta-1,3-diene", formula: "C₅H₈", mass: 68.12, cas: "78-79-5", category: "hydrocarbon", tags: ["organic", "alkene", "nonpolar"],
    vsepr: { notation: "AX₃ (diene)", electronGeometry: "Trigonal Planar", molecularGeometry: "Conjugated diene", idealAngle: 120, hybridization: "sp² / sp³" },
    polarity: { polar: false, dipoleMomentD: 0.25, explanation: "Nearly nonpolar conjugated diene." },
    properties: { state: "Volatile liquid (25 °C)", meltingPoint: "-145.9 °C", boilingPoint: "34.1 °C" },
    education: { summary: "Isoprene is the 5-carbon building block of natural rubber and terpenes." },
    atomsFn: () => [makeAtom("c1", "C", 220, 215), makeAtom("c2", "C", 295, 180), makeAtom("c3", "C", 370, 215), makeAtom("c4", "C", 445, 180), makeAtom("c5", "C", 295, 105)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "double", 2), makeBond("b2", "c2", "c3", "single", 1), makeBond("b3", "c3", "c4", "double", 2), makeBond("b4", "c2", "c5", "single", 1)],
    centralAtomId: "c2"
  })
];
