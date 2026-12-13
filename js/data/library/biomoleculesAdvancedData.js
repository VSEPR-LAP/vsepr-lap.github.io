import { buildCustom, buildStar, makeAtom, makeBond } from "./helpers.js";

function makeAminoAcid(id, name, formula, mass, cas, sideChainAtomsFn, sideChainBondsFn, notes = "") {
  return buildCustom({
    id, name, formula, mass, cas, category: "biomolecule", tags: ["biomolecule", "amino-acid", "polar"],
    isMacromolecule: true,
    vsepr: {
      notation: "Multi-center (sp³ α-C / sp² C=O)",
      electronGeometry: "Tetrahedral α-carbon; Trigonal planar carboxyl",
      molecularGeometry: "Multi-center chiral/planar local geometries",
      idealAngle: 109.5,
      multiCenterNote: `${name} is a multi-center amino acid; apply VSEPR locally at the α-carbon (tetrahedral), amino N (pyramidal/tetrahedral), and carboxyl C (trigonal planar).`
    },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Zwitterionic at physiological pH (–NH₃⁺ and –COO⁻) with high water solubility." },
    properties: { state: "White crystalline solid", solubility: "Soluble in water", notes },
    education: { summary: `${name} is an α-amino acid containing both an amino group (–NH₂) and a carboxyl group (–COOH).` },
    atomsFn() {
      const base = [
        makeAtom("n1", "N", 220, 220, 0, 0, 1),
        makeAtom("ca", "C", 300, 200),
        makeAtom("c1", "C", 385, 200),
        makeAtom("o1", "O", 415, 130, 0, 0, 2),
        makeAtom("o2", "O", 445, 245, 0, 0, 2)
      ];
      return sideChainAtomsFn ? base.concat(sideChainAtomsFn()) : base;
    },
    bondsFn() {
      const base = [
        makeBond("b1", "n1", "ca", "single", 1),
        makeBond("b2", "ca", "c1", "single", 1),
        makeBond("b3", "c1", "o1", "double", 2),
        makeBond("b4", "c1", "o2", "single", 1)
      ];
      return sideChainBondsFn ? base.concat(sideChainBondsFn()) : base;
    },
    centralAtomId: "ca"
  });
}

function makeHexoseRing(id, name, formula, mass, cas, notes) {
  return buildCustom({
    id, name, formula, mass, cas, category: "biomolecule", tags: ["biomolecule", "carbohydrate", "polar"],
    isMacromolecule: true,
    vsepr: {
      notation: "Multi-center (sp³ ring)",
      electronGeometry: "Tetrahedral (per C & O)",
      molecularGeometry: "Puckered pyranose/furanose ring",
      idealAngle: 109.5,
      multiCenterNote: `${name} is a multi-center carbohydrate; each ring carbon is tetrahedral (sp³) and each oxygen is bent (AX₂E₂).`
    },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Multiple –OH groups create extensive hydrogen bonding and high water solubility." },
    properties: { state: "White crystalline solid", solubility: "Very soluble in water", notes },
    education: { summary: `${name} is a biologically essential monosaccharide.` },
    atomsFn() {
      const cx = 320, cy = 200, r = 68;
      const atoms = [];
      for (let i = 0; i < 6; i++) {
        const a = (i * 60 - 90) * (Math.PI / 180);
        atoms.push(makeAtom(`r${i + 1}`, i === 0 ? "O" : "C", Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 0, 0, i === 0 ? 2 : 0));
      }
      atoms.push(makeAtom("c6", "C", 250, 105));
      return atoms;
    },
    bondsFn() {
      const bonds = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `r${i + 1}`, `r${((i + 1) % 6) + 1}`, "single", 1));
      bonds.push(makeBond("b7", "r6", "c6", "single", 1));
      return bonds;
    },
    centralAtomId: "r2"
  });
}

export const BIOMOLECULES_AND_ADVANCED = [
  // ================= BIOMOLECULES =================
  makeHexoseRing("glucose", "Glucose", "C₆H₁₂O₆", 180.16, "50-99-7", "Primary cellular energy source (aldohexose)"),
  makeHexoseRing("fructose", "Fructose", "C₆H₁₂O₆", 180.16, "57-48-7", "Fruit sugar (ketohexose)"),
  buildCustom({
    id: "sucrose", name: "Sucrose", commonName: "Table sugar", formula: "C₁₂H₂₂O₁₁", mass: 342.30, cas: "57-50-1", category: "biomolecule", tags: ["biomolecule", "carbohydrate", "polar"],
    isMacromolecule: true,
    vsepr: { notation: "Multi-center disaccharide", electronGeometry: "Tetrahedral sp³ centers", molecularGeometry: "Linked pyranose + furanose rings", idealAngle: 109.5, multiCenterNote: "Disaccharide of glucose and fructose joined by a glycosidic bond." },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Eight –OH groups make sucrose highly water-soluble." },
    properties: { state: "White crystalline solid", meltingPoint: "186 °C (decomposes)", solubility: "2000 g/L in water" },
    education: { summary: "Sucrose is a non-reducing disaccharide formed from α-D-glucose and β-D-fructose." },
    atomsFn: () => {
      const a = [];
      for (let i = 0; i < 6; i++) {
        const ang = (i * 60 - 90) * (Math.PI / 180);
        a.push(makeAtom(`g${i + 1}`, i === 0 ? "O" : "C", Math.round(230 + Math.cos(ang) * 50), Math.round(200 + Math.sin(ang) * 50), 0, 0, i === 0 ? 2 : 0));
      }
      a.push(makeAtom("og", "O", 320, 200, 0, 0, 2));
      for (let i = 0; i < 5; i++) {
        const ang = (i * 72 - 90) * (Math.PI / 180);
        a.push(makeAtom(`f${i + 1}`, i === 0 ? "O" : "C", Math.round(410 + Math.cos(ang) * 48), Math.round(200 + Math.sin(ang) * 48), 0, 0, i === 0 ? 2 : 0));
      }
      return a;
    },
    bondsFn: () => {
      const b = Array.from({ length: 6 }, (_, i) => makeBond(`bg${i + 1}`, `g${i + 1}`, `g${((i + 1) % 6) + 1}`, "single", 1));
      b.push(makeBond("bl1", "g3", "og", "single", 1), makeBond("bl2", "og", "f5", "single", 1));
      for (let i = 0; i < 5; i++) b.push(makeBond(`bf${i + 1}`, `f${i + 1}`, `f${((i + 1) % 5) + 1}`, "single", 1));
      return b;
    },
    centralAtomId: "og"
  }),
  makeHexoseRing("ribose", "Ribose", "C₅H₁₀O₅", 150.13, "50-69-1", "Pentose sugar in RNA and ATP"),
  makeHexoseRing("deoxyribose", "2-Deoxyribose", "C₅H₁₀O₄", 134.13, "533-67-5", "Pentose sugar in DNA"),
  makeAminoAcid("glycine", "Glycine", "C₂H₅NO₂", 75.07, "56-40-6", null, null, "Simplest, non-chiral amino acid"),
  makeAminoAcid("alanine", "Alanine", "C₃H₇NO₂", 89.09, "56-41-7", () => [makeAtom("cb", "C", 300, 275)], () => [makeBond("bs1", "ca", "cb", "single", 1)], "Nonpolar methyl side chain"),
  makeAminoAcid("serine", "Serine", "C₃H₇NO₃", 105.09, "56-45-1", () => [makeAtom("cb", "C", 300, 275), makeAtom("og", "O", 300, 335, 0, 0, 2)], () => [makeBond("bs1", "ca", "cb", "single", 1), makeBond("bs2", "cb", "og", "single", 1)], "Polar hydroxymethyl side chain"),
  makeAminoAcid("cysteine", "Cysteine", "C₃H₇NO₂S", 121.16, "52-90-4", () => [makeAtom("cb", "C", 300, 275), makeAtom("sg", "S", 300, 335, 0, 0, 2)], () => [makeBond("bs1", "ca", "cb", "single", 1), makeBond("bs2", "cb", "sg", "single", 1)], "Thiol side chain forms disulfide bridges"),
  makeAminoAcid("glutamic_acid", "Glutamic Acid", "C₅H₉NO₄", 147.13, "56-86-0", () => [makeAtom("cb", "C", 300, 270), makeAtom("cg", "C", 250, 315), makeAtom("cd", "C", 250, 375), makeAtom("oe1", "O", 195, 405, 0, 0, 2), makeAtom("oe2", "O", 305, 405, 0, 0, 2)], () => [makeBond("bs1", "ca", "cb", "single", 1), makeBond("bs2", "cb", "cg", "single", 1), makeBond("bs3", "cg", "cd", "single", 1), makeBond("bs4", "cd", "oe1", "double", 2), makeBond("bs5", "cd", "oe2", "single", 1)], "Acidic carboxylate side chain"),
  makeAminoAcid("lysine", "Lysine", "C₆H₁₄N₂O₂", 146.19, "56-87-1", () => [makeAtom("cb", "C", 300, 265), makeAtom("cg", "C", 255, 305), makeAtom("cd", "C", 300, 345), makeAtom("ce", "C", 255, 385), makeAtom("nz", "N", 300, 425, 0, 0, 1)], () => [makeBond("bs1", "ca", "cb", "single", 1), makeBond("bs2", "cb", "cg", "single", 1), makeBond("bs3", "cg", "cd", "single", 1), makeBond("bs4", "cd", "ce", "single", 1), makeBond("bs5", "ce", "nz", "single", 1)], "Basic ε-amino side chain"),

  buildCustom({
    id: "atp", name: "Adenosine Triphosphate (ATP)", formula: "C₁₀H₁₆N₅O₁₃P₃", mass: 507.18, cas: "56-65-5", category: "biomolecule", tags: ["biomolecule", "nucleotide", "polar"], isMacromolecule: true,
    vsepr: { notation: "Multi-center nucleotide", electronGeometry: "Tetrahedral P / Planar adenine", molecularGeometry: "Triphosphate + ribose + adenine", idealAngle: 109.5, multiCenterNote: "Each phosphate P atom is tetrahedral (AX₄); the adenine ring is planar aromatic." },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Polyanionic triphosphate tail is strongly hydrophilic." },
    properties: { state: "White solid (salts)", solubility: "Very soluble in water", notes: "Universal cellular energy currency" },
    education: { summary: "ATP stores chemical energy in its phosphoanhydride bonds connecting three tetrahedral phosphate groups." },
    atomsFn: () => [makeAtom("p1", "P", 200, 200), makeAtom("o1", "O", 250, 200, 0, 0, 2), makeAtom("p2", "P", 300, 200), makeAtom("o2", "O", 350, 200, 0, 0, 2), makeAtom("p3", "P", 400, 200), makeAtom("o3", "O", 450, 200, 0, 0, 2), makeAtom("c1", "C", 500, 200)],
    bondsFn: () => [makeBond("b1", "p1", "o1", "single", 1), makeBond("b2", "o1", "p2", "single", 1), makeBond("b3", "p2", "o2", "single", 1), makeBond("b4", "o2", "p3", "single", 1), makeBond("b5", "p3", "o3", "single", 1), makeBond("b6", "o3", "c1", "single", 1)],
    centralAtomId: "p2"
  }),
  buildCustom({
    id: "adp", name: "Adenosine Diphosphate (ADP)", formula: "C₁₀H₁₅N₅O₁₀P₂", mass: 427.20, cas: "58-64-0", category: "biomolecule", tags: ["biomolecule", "nucleotide", "polar"], isMacromolecule: true,
    vsepr: { notation: "Multi-center nucleotide", electronGeometry: "Tetrahedral P", molecularGeometry: "Diphosphate + ribose + adenine", idealAngle: 109.5, multiCenterNote: "Two tetrahedral phosphate groups linked to adenosine." },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Hydrophilic diphosphate anion." },
    properties: { state: "Solid", solubility: "Soluble in water", notes: "Product of ATP hydrolysis" },
    education: { summary: "ADP is phosphorylated to ATP during cellular respiration." },
    atomsFn: () => [makeAtom("p1", "P", 240, 200), makeAtom("o1", "O", 300, 200, 0, 0, 2), makeAtom("p2", "P", 360, 200), makeAtom("o2", "O", 420, 200, 0, 0, 2), makeAtom("c1", "C", 475, 200)],
    bondsFn: () => [makeBond("b1", "p1", "o1", "single", 1), makeBond("b2", "o1", "p2", "single", 1), makeBond("b3", "p2", "o2", "single", 1), makeBond("b4", "o2", "c1", "single", 1)],
    centralAtomId: "p1"
  }),
  buildCustom({
    id: "amp", name: "Adenosine Monophosphate (AMP)", formula: "C₁₀H₁₄N₅O₇P", mass: 347.22, cas: "61-19-8", category: "biomolecule", tags: ["biomolecule", "nucleotide", "polar"], isMacromolecule: true,
    vsepr: { notation: "Multi-center nucleotide", electronGeometry: "Tetrahedral P", molecularGeometry: "Monophosphate + ribose + adenine", idealAngle: 109.5 },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Polar nucleotide monophosphate." },
    properties: { state: "White crystalline solid", solubility: "Soluble in water", notes: "RNA monomer" },
    education: { summary: "AMP is a nucleotide monomer of RNA." },
    atomsFn: () => [makeAtom("p1", "P", 260, 200), makeAtom("o1", "O", 325, 200, 0, 0, 2), makeAtom("c1", "C", 390, 200)],
    bondsFn: () => [makeBond("b1", "p1", "o1", "single", 1), makeBond("b2", "o1", "c1", "single", 1)],
    centralAtomId: "p1"
  }),
  buildCustom({
    id: "citric_acid", name: "Citric Acid", formula: "C₆H₈O₇", mass: 192.12, cas: "77-92-9", category: "biomolecule", tags: ["biomolecule", "acid", "organic", "polar"], isMacromolecule: true,
    vsepr: { notation: "Multi-center tricarboxylic acid", electronGeometry: "Tetrahedral C / Planar COOH", molecularGeometry: "Branched tricarboxylic acid", idealAngle: 109.5 },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Three –COOH groups and one –OH group make citric acid very polar." },
    properties: { state: "White crystalline solid", meltingPoint: "153 °C", solubility: "590 g/L in water" },
    education: { summary: "Citric acid is the central intermediate of the Krebs (citric acid) cycle." },
    atomsFn: () => [makeAtom("c1", "C", 230, 200), makeAtom("c2", "C", 320, 200), makeAtom("c3", "C", 410, 200), makeAtom("o1", "O", 320, 125, 0, 0, 2), makeAtom("c4", "C", 320, 280)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "c3", "single", 1), makeBond("b3", "c2", "o1", "single", 1), makeBond("b4", "c2", "c4", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "lactic_acid", name: "Lactic Acid", formula: "C₃H₆O₃", mass: 90.08, cas: "50-21-5", category: "biomolecule", tags: ["biomolecule", "acid", "organic", "polar"],
    vsepr: { notation: "AX₄ (chiral C) / AX₃ (C=O)", electronGeometry: "Tetrahedral + Planar", molecularGeometry: "α-hydroxy acid", idealAngle: 109.5 },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Polar hydroxyl and carboxyl groups." },
    properties: { state: "Solid/Syrup (mp 18–53 °C)", boilingPoint: "122 °C (15 mmHg)", solubility: "Miscible with water" },
    education: { summary: "Lactic acid is a chiral α-hydroxy acid produced during anaerobic glycolysis." },
    atomsFn: () => [makeAtom("c1", "C", 230, 200), makeAtom("c2", "C", 310, 200), makeAtom("o1", "O", 310, 125, 0, 0, 2), makeAtom("c3", "C", 390, 200), makeAtom("o2", "O", 445, 145, 0, 0, 2), makeAtom("o3", "O", 445, 255, 0, 0, 2)],
    bondsFn: () => [makeBond("b1", "c1", "c2", "single", 1), makeBond("b2", "c2", "o1", "single", 1), makeBond("b3", "c2", "c3", "single", 1), makeBond("b4", "c3", "o2", "double", 2), makeBond("b5", "c3", "o3", "single", 1)],
    centralAtomId: "c2"
  }),
  buildCustom({
    id: "aspirin", name: "Acetylsalicylic Acid", commonName: "Aspirin", formula: "C₉H₈O₄", mass: 180.16, cas: "50-78-2", category: "biomolecule", tags: ["biomolecule", "organic", "aromatic", "acid"], isMacromolecule: true,
    vsepr: { notation: "Multi-center aromatic", electronGeometry: "Planar benzene + ester/carboxyl", molecularGeometry: "Planar aromatic core", idealAngle: 120 },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Polar carboxylic acid and ester groups on a benzene ring." },
    properties: { state: "White crystalline solid", meltingPoint: "135 °C", solubility: "3 g/L in water (20 °C)" },
    education: { summary: "Aspirin is an aromatic ester/carboxylic acid that inhibits COX enzymes." },
    atomsFn: () => {
      const a = Array.from({ length: 6 }, (_, i) => {
        const ang = (i * 60 - 90) * (Math.PI / 180);
        return makeAtom(`c${i + 1}`, "C", Math.round(280 + Math.cos(ang) * 58), Math.round(210 + Math.sin(ang) * 58));
      });
      a.push(makeAtom("c7", "C", 280, 95), makeAtom("o1", "O", 225, 60, 0, 0, 2), makeAtom("o2", "O", 340, 60, 0, 0, 2), makeAtom("o3", "O", 385, 165, 0, 0, 2), makeAtom("c8", "C", 450, 165));
      return a;
    },
    bondsFn: () => {
      const b = Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5));
      b.push(makeBond("b7", "c1", "c7", "single", 1), makeBond("b8", "c7", "o1", "double", 2), makeBond("b9", "c7", "o2", "single", 1), makeBond("b10", "c2", "o3", "single", 1), makeBond("b11", "o3", "c8", "single", 1));
      return b;
    },
    centralAtomId: "c1"
  }),

  // ================= AROMATIC & ADVANCED STRUCTURES =================
  buildCustom({
    id: "c6h6", name: "Benzene", formula: "C₆H₆", mass: 78.11, cas: "71-43-2", category: "aromatic_advanced", tags: ["organic", "aromatic", "resonance", "hydrocarbon", "nonpolar"],
    vsepr: { notation: "AX₃ (per C)", electronGeometry: "Trigonal Planar (per C)", molecularGeometry: "Planar Hexagonal", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, hybridization: "sp²" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Completely symmetric planar aromatic ring." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "5.5 °C", boilingPoint: "80.1 °C", solubility: "1.8 g/L in water" },
    education: { summary: "Benzene has 6 delocalized π electrons (Hückel 4n+2, n=1), making all C–C bonds identical (bond order 1.5)." },
    atomsFn() {
      const cx = 320, cy = 200, rC = 70, rH = 115;
      const atoms = [];
      for (let i = 0; i < 6; i++) {
        const ang = (i * 60 - 90) * (Math.PI / 180);
        atoms.push(makeAtom(`c${i + 1}`, "C", Math.round(cx + Math.cos(ang) * rC), Math.round(cy + Math.sin(ang) * rC)));
        atoms.push(makeAtom(`h${i + 1}`, "H", Math.round(cx + Math.cos(ang) * rH), Math.round(cy + Math.sin(ang) * rH)));
      }
      return atoms;
    },
    bondsFn() {
      const bonds = [];
      for (let i = 0; i < 6; i++) {
        const next = (i + 1) % 6;
        bonds.push(makeBond(`bc${i + 1}`, `c${i + 1}`, `c${next + 1}`, i % 2 === 0 ? "double" : "single", i % 2 === 0 ? 2 : 1));
        bonds.push(makeBond(`bh${i + 1}`, `c${i + 1}`, `h${i + 1}`, "single", 1));
      }
      return bonds;
    },
    centralAtomId: "c1",
    resonance: {
      enabled: true, mode: "lewis", activeIndex: 0,
      contributors: [
        { id: "R1", label: "Kekulé Structure 1", weight: 0.5, atoms: [], bonds: Array.from({ length: 6 }, (_, i) => ({ from: `c${i + 1}`, to: `c${((i + 1) % 6) + 1}`, order: i % 2 === 0 ? 2 : 1 })) },
        { id: "R2", label: "Kekulé Structure 2", weight: 0.5, atoms: [], bonds: Array.from({ length: 6 }, (_, i) => ({ from: `c${i + 1}`, to: `c${((i + 1) % 6) + 1}`, order: i % 2 === 0 ? 1 : 2 })) }
      ],
      hybrid: { delocalized: true, bondOrder: 1.5, explanation: "Six π electrons are delocalized equally around the aromatic ring, giving all C–C bonds an identical bond order of 1.5." }
    }
  }),
  buildCustom({
    id: "naphthalene", name: "Naphthalene", formula: "C₁₀H₈", mass: 128.17, cas: "91-20-3", category: "aromatic_advanced", tags: ["organic", "aromatic", "hydrocarbon", "nonpolar"],
    vsepr: { notation: "AX₃ (per C)", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar bicyclic aromatic", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric planar bicyclic aromatic hydrocarbon." },
    properties: { state: "White crystalline solid", meltingPoint: "80.2 °C", boilingPoint: "218 °C", solubility: "Insoluble in water (mothball odor)" },
    education: { summary: "Naphthalene is the simplest polycyclic aromatic hydrocarbon (10 π electrons)." },
    atomsFn: () => [
      makeAtom("c1", "C", 270, 150), makeAtom("c2", "C", 270, 250), makeAtom("c3", "C", 200, 120), makeAtom("c4", "C", 140, 165), makeAtom("c5", "C", 140, 235), makeAtom("c6", "C", 200, 280),
      makeAtom("c7", "C", 340, 120), makeAtom("c8", "C", 400, 165), makeAtom("c9", "C", 400, 235), makeAtom("c10", "C", 340, 280)
    ],
    bondsFn: () => [
      makeBond("b1", "c1", "c2", "aromatic", 1.5), makeBond("b2", "c1", "c3", "aromatic", 1.5), makeBond("b3", "c3", "c4", "aromatic", 1.5), makeBond("b4", "c4", "c5", "aromatic", 1.5), makeBond("b5", "c5", "c6", "aromatic", 1.5), makeBond("b6", "c6", "c2", "aromatic", 1.5),
      makeBond("b7", "c1", "c7", "aromatic", 1.5), makeBond("b8", "c7", "c8", "aromatic", 1.5), makeBond("b9", "c8", "c9", "aromatic", 1.5), makeBond("b10", "c9", "c10", "aromatic", 1.5), makeBond("b11", "c10", "c2", "aromatic", 1.5)
    ],
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "anthracene", name: "Anthracene", formula: "C₁₄H₁₀", mass: 178.23, cas: "120-12-7", category: "aromatic_advanced", tags: ["organic", "aromatic", "nonpolar"],
    vsepr: { notation: "AX₃ (per C)", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar tricyclic aromatic", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric linear three-ring PAH." },
    properties: { state: "Colorless solid (blue fluorescence)", meltingPoint: "216 °C", boilingPoint: "340 °C", solubility: "Insoluble in water" },
    education: { summary: "Anthracene consists of three linearly fused benzene rings (14 π electrons)." },
    atomsFn: () => Array.from({ length: 14 }, (_, i) => makeAtom(`c${i + 1}`, "C", 150 + (i % 7) * 52, i < 7 ? 170 : 230)),
    bondsFn: () => [
      makeBond("b1", "c1", "c2", "aromatic", 1.5), makeBond("b2", "c2", "c3", "aromatic", 1.5), makeBond("b3", "c3", "c4", "aromatic", 1.5), makeBond("b4", "c4", "c5", "aromatic", 1.5), makeBond("b5", "c5", "c6", "aromatic", 1.5), makeBond("b6", "c6", "c7", "aromatic", 1.5),
      makeBond("b7", "c8", "c9", "aromatic", 1.5), makeBond("b8", "c9", "c10", "aromatic", 1.5), makeBond("b9", "c10", "c11", "aromatic", 1.5), makeBond("b10", "c11", "c12", "aromatic", 1.5), makeBond("b11", "c12", "c13", "aromatic", 1.5), makeBond("b12", "c13", "c14", "aromatic", 1.5),
      makeBond("b13", "c1", "c8", "aromatic", 1.5), makeBond("b14", "c3", "c10", "aromatic", 1.5), makeBond("b15", "c5", "c12", "aromatic", 1.5), makeBond("b16", "c7", "c14", "aromatic", 1.5)
    ],
    centralAtomId: "c4"
  }),
  buildCustom({
    id: "phenanthrene", name: "Phenanthrene", formula: "C₁₄H₁₀", mass: 178.23, cas: "85-01-8", category: "aromatic_advanced", tags: ["organic", "aromatic"],
    vsepr: { notation: "AX₃ (per C)", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar angular tricyclic PAH", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Angular three-ring aromatic hydrocarbon." },
    properties: { state: "White crystalline solid", meltingPoint: "101 °C", boilingPoint: "340 °C", solubility: "Insoluble in water" },
    education: { summary: "Phenanthrene is an angular isomer of anthracene." },
    atomsFn: () => Array.from({ length: 6 }, (_, i) => {
      const a = (i * 60 - 90) * (Math.PI / 180);
      return makeAtom(`c${i + 1}`, "C", Math.round(320 + Math.cos(a) * 65), Math.round(200 + Math.sin(a) * 65));
    }),
    bondsFn: () => Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `c${i + 1}`, `c${((i + 1) % 6) + 1}`, "aromatic", 1.5)),
    centralAtomId: "c1"
  }),
  buildCustom({
    id: "pyridine", name: "Pyridine", formula: "C₅H₅N", mass: 79.10, cas: "110-86-1", category: "aromatic_advanced", tags: ["organic", "aromatic", "base", "polar"],
    vsepr: { notation: "AX₃ (C) / AX₂E (N)", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar 6-membered heteroaromatic", idealAngle: 120, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 2.21, explanation: "Electronegative ring nitrogen with an sp² lone pair creates a strong dipole." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-41.6 °C", boilingPoint: "115.2 °C", solubility: "Miscible with water (weak base)" },
    education: { summary: "Pyridine's nitrogen lone pair sits in an sp² orbital perpendicular to the π system, so it is basic without disrupting aromaticity." },
    atomsFn: () => Array.from({ length: 6 }, (_, i) => {
      const a = (i * 60 - 90) * (Math.PI / 180);
      return makeAtom(`r${i + 1}`, i === 0 ? "N" : "C", Math.round(320 + Math.cos(a) * 70), Math.round(200 + Math.sin(a) * 70), 0, 0, i === 0 ? 1 : 0);
    }),
    bondsFn: () => Array.from({ length: 6 }, (_, i) => makeBond(`b${i + 1}`, `r${i + 1}`, `r${((i + 1) % 6) + 1}`, "aromatic", 1.5)),
    centralAtomId: "r1"
  }),
  buildCustom({
    id: "pyrrole", name: "Pyrrole", formula: "C₄H₅N", mass: 67.09, cas: "109-97-7", category: "aromatic_advanced", tags: ["organic", "aromatic", "polar"],
    vsepr: { notation: "Planar 5-membered ring", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar aromatic", idealAngle: 108, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 1.77, explanation: "5-membered heteroaromatic ring." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-23.4 °C", boilingPoint: "129.8 °C", solubility: "45 g/L in water" },
    education: { summary: "In pyrrole, nitrogen's lone pair participates in the 6-π aromatic sextet, making pyrrole very weakly basic." },
    atomsFn: () => Array.from({ length: 5 }, (_, i) => {
      const a = (i * 72 - 90) * (Math.PI / 180);
      return makeAtom(`r${i + 1}`, i === 0 ? "N" : "C", Math.round(320 + Math.cos(a) * 65), Math.round(200 + Math.sin(a) * 65));
    }),
    bondsFn: () => Array.from({ length: 5 }, (_, i) => makeBond(`b${i + 1}`, `r${i + 1}`, `r${((i + 1) % 5) + 1}`, "aromatic", 1.4)),
    centralAtomId: "r1"
  }),
  buildCustom({
    id: "furan", name: "Furan", formula: "C₄H₄O", mass: 68.07, cas: "110-00-9", category: "aromatic_advanced", tags: ["organic", "aromatic", "polar"],
    vsepr: { notation: "Planar 5-membered ring", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar aromatic", idealAngle: 108, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 0.66, explanation: "Aromatic 5-membered oxygen heterocycle." },
    properties: { state: "Volatile liquid (bp 31.3 °C)", meltingPoint: "-85.6 °C", boilingPoint: "31.3 °C", solubility: "10 g/L in water" },
    education: { summary: "Furan contributes one of oxygen's two lone pairs to the 6-π aromatic system." },
    atomsFn: () => Array.from({ length: 5 }, (_, i) => {
      const a = (i * 72 - 90) * (Math.PI / 180);
      return makeAtom(`r${i + 1}`, i === 0 ? "O" : "C", Math.round(320 + Math.cos(a) * 65), Math.round(200 + Math.sin(a) * 65), 0, 0, i === 0 ? 1 : 0);
    }),
    bondsFn: () => Array.from({ length: 5 }, (_, i) => makeBond(`b${i + 1}`, `r${i + 1}`, `r${((i + 1) % 5) + 1}`, "aromatic", 1.4)),
    centralAtomId: "r1"
  }),
  buildCustom({
    id: "thiophene", name: "Thiophene", formula: "C₄H₄S", mass: 84.14, cas: "110-02-1", category: "aromatic_advanced", tags: ["organic", "aromatic", "polar"],
    vsepr: { notation: "Planar 5-membered ring", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar aromatic", idealAngle: 108, hybridization: "sp²" },
    polarity: { polar: true, dipoleMomentD: 0.55, explanation: "Aromatic 5-membered sulfur heterocycle." },
    properties: { state: "Liquid (25 °C)", meltingPoint: "-38.2 °C", boilingPoint: "84.2 °C", solubility: "Insoluble in water" },
    education: { summary: "Thiophene is an aromatic sulfur heterocycle with benzene-like reactivity." },
    atomsFn: () => Array.from({ length: 5 }, (_, i) => {
      const a = (i * 72 - 90) * (Math.PI / 180);
      return makeAtom(`r${i + 1}`, i === 0 ? "S" : "C", Math.round(320 + Math.cos(a) * 65), Math.round(200 + Math.sin(a) * 65), 0, 0, i === 0 ? 1 : 0);
    }),
    bondsFn: () => Array.from({ length: 5 }, (_, i) => makeBond(`b${i + 1}`, `r${i + 1}`, `r${((i + 1) % 5) + 1}`, "aromatic", 1.4)),
    centralAtomId: "r1"
  }),
  buildCustom({
    id: "p4", name: "White Phosphorus", formula: "P₄", mass: 123.89, cas: "12185-10-3", category: "aromatic_advanced", tags: ["inorganic", "nonpolar"],
    vsepr: { notation: "Tetrahedral cage", electronGeometry: "Tetrahedral (strained)", molecularGeometry: "Tetrahedral P₄ cage (60°)", idealAngle: 60, experimentalAngle: 60 },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric P₄ tetrahedron." },
    properties: { state: "Waxy white solid", meltingPoint: "44.1 °C", boilingPoint: "280.5 °C", solubility: "Insoluble in water (pyrophoric in air)" },
    education: { summary: "White phosphorus consists of strained P₄ tetrahedra with 60° P–P–P bond angles." },
    atomsFn: () => [makeAtom("p1", "P", 320, 120, 0, 0, 1), makeAtom("p2", "P", 240, 250, 0, 0, 1), makeAtom("p3", "P", 400, 250, 0, 0, 1), makeAtom("p4", "P", 320, 210, 40, 0, 1)],
    bondsFn: () => [makeBond("b1", "p1", "p2", "single", 1), makeBond("b2", "p2", "p3", "single", 1), makeBond("b3", "p3", "p1", "single", 1), makeBond("b4", "p1", "p4", "single", 1), makeBond("b5", "p2", "p4", "single", 1), makeBond("b6", "p3", "p4", "single", 1)],
    centralAtomId: "p4"
  }),
  buildCustom({
    id: "s8", name: "Cyclooctasulfur", commonName: "Elemental sulfur", formula: "S₈", mass: 256.48, cas: "10544-50-0", category: "aromatic_advanced", tags: ["inorganic", "nonpolar"],
    vsepr: { notation: "AX₂E₂ (per S)", electronGeometry: "Tetrahedral (per S)", molecularGeometry: "Crown-shaped 8-membered ring", idealAngle: 109.5, experimentalAngle: 107.8 },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric crown-shaped S₈ ring." },
    properties: { state: "Yellow crystalline solid", meltingPoint: "115.2 °C", boilingPoint: "444.6 °C", solubility: "Insoluble in water; soluble in CS₂" },
    education: { summary: "Elemental sulfur forms a puckered crown-shaped S₈ ring." },
    atomsFn: () => Array.from({ length: 8 }, (_, i) => {
      const a = (i * 45) * (Math.PI / 180);
      return makeAtom(`s${i + 1}`, "S", Math.round(320 + Math.cos(a) * 85), Math.round(200 + Math.sin(a) * 85), i % 2 === 0 ? 15 : -15, 0, 2);
    }),
    bondsFn: () => Array.from({ length: 8 }, (_, i) => makeBond(`b${i + 1}`, `s${i + 1}`, `s${((i + 1) % 8) + 1}`, "single", 1)),
    centralAtomId: "s1"
  }),
  buildCustom({
    id: "n2o4", name: "Dinitrogen Tetroxide", formula: "N₂O₄", mass: 92.01, cas: "10544-72-6", category: "aromatic_advanced", tags: ["inorganic", "resonance", "nonpolar"],
    vsepr: { notation: "AX₃ (per N)", electronGeometry: "Trigonal Planar (per N)", molecularGeometry: "Planar dimer", idealAngle: 120, experimentalAngle: 135 },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric planar dimer of NO₂." },
    properties: { state: "Colorless liquid/gas (bp 21.2 °C)", meltingPoint: "-11.2 °C", boilingPoint: "21.2 °C" },
    education: { summary: "N₂O₄ is the planar dimer in equilibrium with paramagnetic brown NO₂." },
    atomsFn: () => [makeAtom("n1", "N", 275, 200, 0, 1, 0), makeAtom("n2", "N", 365, 200, 0, 1, 0), makeAtom("o1", "O", 215, 135, 0, 0, 2), makeAtom("o2", "O", 215, 265, 0, -1, 3), makeAtom("o3", "O", 425, 135, 0, 0, 2), makeAtom("o4", "O", 425, 265, 0, -1, 3)],
    bondsFn: () => [makeBond("b1", "n1", "n2", "single", 1), makeBond("b2", "n1", "o1", "double", 2), makeBond("b3", "n1", "o2", "single", 1), makeBond("b4", "n2", "o3", "double", 2), makeBond("b5", "n2", "o4", "single", 1)],
    centralAtomId: "n1"
  }),
  buildStar({ id: "xeof4", name: "Xenon Oxytetrafluoride", formula: "XeOF₄", mass: 223.29, cas: "13774-85-1", category: "aromatic_advanced", tags: ["inorganic", "hypervalent", "polar"], centralSym: "Xe", centralLP: 1, ligands: [{ sym: "O", angleDeg: -90, lp: 2, bondType: "double", order: 2 }, { sym: "F", angleDeg: 0, lp: 3 }, { sym: "F", angleDeg: 180, lp: 3 }, { sym: "F", angleDeg: 45, lp: 3 }, { sym: "F", angleDeg: 135, lp: 3 }], vsepr: { notation: "AX₅E", electronGeometry: "Octahedral", molecularGeometry: "Square Pyramidal", idealAngle: 90, experimentalAngle: 91.8, stericNumber: 6, lonePairsOnCentral: 1, hybridization: "sp³d²" }, polarity: { polar: true, dipoleMomentD: 0.65, explanation: "Square pyramidal AX₅E geometry." }, properties: { state: "Colorless liquid (25 °C)", meltingPoint: "-46.2 °C", boilingPoint: "101.6 °C" }, education: { summary: "XeOF₄ is square pyramidal with oxygen at the apex and a lone pair trans to it." } }),
  buildStar({ id: "brf3", name: "Bromine Trifluoride", formula: "BrF₃", mass: 136.90, cas: "7787-71-5", category: "aromatic_advanced", tags: ["inorganic", "hypervalent", "polar"], centralSym: "Br", centralLP: 2, ligands: [{ sym: "F", angleDeg: -90, lp: 3 }, { sym: "F", angleDeg: 90, lp: 3 }, { sym: "F", angleDeg: 0, lp: 3 }], vsepr: { notation: "AX₃E₂", electronGeometry: "Trigonal Bipyramidal", molecularGeometry: "T-Shaped", idealAngle: 90, experimentalAngle: 86.2, stericNumber: 5, lonePairsOnCentral: 2, hybridization: "sp³d" }, polarity: { polar: true, dipoleMomentD: 1.19, explanation: "T-shaped AX₃E₂ molecule." }, properties: { state: "Straw-colored liquid", meltingPoint: "8.8 °C", boilingPoint: "125.7 °C" }, education: { summary: "BrF₃ is T-shaped with two equatorial lone pairs." } }),
  buildStar({ id: "alcl3", name: "Aluminum Chloride", formula: "AlCl₃", mass: 133.34, cas: "7446-70-0", category: "aromatic_advanced", tags: ["inorganic", "nonpolar"], centralSym: "Al", centralLP: 0, ligands: [{ sym: "Cl", angleDeg: -90, lp: 3 }, { sym: "Cl", angleDeg: 30, lp: 3 }, { sym: "Cl", angleDeg: 150, lp: 3 }], vsepr: { notation: "AX₃ (gas monomer)", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar (monomer)", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, hybridization: "sp²" }, polarity: { polar: false, dipoleMomentD: 0, explanation: "Symmetric trigonal planar monomer." }, properties: { state: "White solid (dimer Al₂Cl₆ in vapor)", meltingPoint: "192.4 °C", boilingPoint: "180 °C (sublimes)" }, education: { summary: "AlCl₃ is a strong Lewis acid; its gas-phase monomer is trigonal planar (AX₃)." } }),
  buildStar({ id: "sf5cl", name: "Sulfur Chloride Pentafluoride", formula: "SF₅Cl", mass: 162.51, cas: "13780-57-9", category: "aromatic_advanced", tags: ["inorganic", "hypervalent", "polar"], centralSym: "S", centralLP: 0, ligands: [{ sym: "Cl", angleDeg: -90, lp: 3 }, { sym: "F", angleDeg: 90, lp: 3 }, { sym: "F", angleDeg: 0, lp: 3 }, { sym: "F", angleDeg: 180, lp: 3 }, { sym: "F", angleDeg: 45, lp: 3 }, { sym: "F", angleDeg: 225, lp: 3 }], vsepr: { notation: "AX₆", electronGeometry: "Octahedral", molecularGeometry: "Octahedral (C₄v)", idealAngle: 90, experimentalAngle: 90, stericNumber: 6, hybridization: "sp³d²" }, polarity: { polar: true, dipoleMomentD: 0.51, explanation: "One Cl atom breaks the octahedral symmetry of SF₆." }, properties: { state: "Gas (25 °C)", meltingPoint: "-64 °C", boilingPoint: "-21 °C" }, education: { summary: "Replacing one F in SF₆ with Cl makes SF₅Cl polar despite its octahedral framework." } }),
  buildStar({ id: "clf5", name: "Chlorine Pentafluoride", formula: "ClF₅", mass: 130.44, cas: "13637-63-3", category: "aromatic_advanced", tags: ["inorganic", "hypervalent", "polar"], centralSym: "Cl", centralLP: 1, ligands: [{ sym: "F", angleDeg: -90, lp: 3 }, { sym: "F", angleDeg: 0, lp: 3 }, { sym: "F", angleDeg: 180, lp: 3 }, { sym: "F", angleDeg: 45, lp: 3 }, { sym: "F", angleDeg: 135, lp: 3 }], vsepr: { notation: "AX₅E", electronGeometry: "Octahedral", molecularGeometry: "Square Pyramidal", idealAngle: 90, experimentalAngle: 86, stericNumber: 6, lonePairsOnCentral: 1, hybridization: "sp³d²" }, polarity: { polar: true, dipoleMomentD: null, explanation: "Square pyramidal AX₅E geometry." }, properties: { state: "Gas (25 °C)", meltingPoint: "-103 °C", boilingPoint: "-13.1 °C" }, education: { summary: "ClF₅ is square pyramidal (AX₅E)." } })
];
