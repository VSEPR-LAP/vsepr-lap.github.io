/**
 * Comprehensive Scientifically Validated Molecule & Compound Library for VSEPR-LAP.
 * Uses lazy builder functions so initial page load remains fast and memory-light.
 */

export const LIBRARY_CATEGORIES = [
  { id: "all", label: "All Compounds" },
  { id: "inorganic", label: "Basic Inorganic" },
  { id: "resonance", label: "Resonance & Polyatomic Ions" },
  { id: "organic", label: "Organic Compounds" },
  { id: "advanced", label: "Advanced & Hypervalent" }
];

function makeAtom(id, element, x, y, z = 0, formalCharge = 0, lonePairs = 0) {
  return { id, element, x, y, z, formalCharge, lonePairs };
}

function makeBond(id, atom1Id, atom2Id, type = "single", order = 1) {
  return { id, atom1Id, atom2Id, type, order };
}

function buildStar(id, name, formula, category, centralSym, centralLP, centralFC, ligands, vsepr, polarity, resonance = null) {
  return {
    id,
    name,
    formula,
    category,
    vsepr,
    polarity,
    hasResonance: Boolean(resonance && resonance.enabled),
    build() {
      const cx = 320;
      const cy = 200;
      const atoms = [makeAtom("a1", centralSym, cx, cy, 0, centralFC, centralLP)];
      const bonds = [];
      const n = ligands.length;
      ligands.forEach((lig, i) => {
        const angle = (lig.angleDeg !== undefined ? lig.angleDeg : (i * 360) / Math.max(1, n) - 90) * (Math.PI / 180);
        const r = lig.dist || 95;
        const aid = `a${i + 2}`;
        atoms.push(makeAtom(aid, lig.sym, Math.round(cx + Math.cos(angle) * r), Math.round(cy + Math.sin(angle) * r), lig.z || 0, lig.fc || 0, lig.lp ?? 0));
        bonds.push(makeBond(`b${i + 1}`, "a1", aid, lig.bondType || "single", lig.order || 1));
      });
      return {
        id,
        name,
        formula,
        atoms,
        bonds,
        annotations: [],
        selectedCentralAtomId: "a1",
        selectedAtomId: null,
        selectedBondId: null,
        selectedAnnotationId: null,
        view: { zoom: 1, panX: 0, panY: 0, snapToGrid: false, showLonePairs: true, showPolarity: false, mode: "2d" },
        resonance: resonance || { enabled: false, mode: "lewis", activeIndex: 0, contributors: [], hybrid: null },
        vsepr,
        polarity
      };
    }
  };
}

export const MOLECULE_LIBRARY = [
  // ================= RESONANCE & POLYATOMIC IONS =================
  buildStar("o3", "Ozone", "O₃", "resonance", "O", 1, 1, [
    { sym: "O", angleDeg: 150, lp: 2, fc: 0, bondType: "double", order: 2 },
    { sym: "O", angleDeg: 30, lp: 3, fc: -1, bondType: "single", order: 1 }
  ],
  { notation: "AX₂E", electronGeometry: "Trigonal Planar", molecularGeometry: "Bent", idealAngle: 120, experimentalAngle: 116.8, stericNumber: 3, lonePairsOnCentral: 1 },
  { polar: true, dipoleMomentD: 0.53, explanation: "Bent geometry and asymmetric formal charges create a net dipole moment." },
  {
    enabled: true,
    mode: "lewis",
    activeIndex: 0,
    contributors: [
      { id: "R1", label: "Contributor 1", weight: 0.5, atoms: [{ id: "a1", formalCharge: 1, lonePairs: 1 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2, type: "double" }, { from: "a1", to: "a3", order: 1, type: "single" }] },
      { id: "R2", label: "Contributor 2", weight: 0.5, atoms: [{ id: "a1", formalCharge: 1, lonePairs: 1 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1, type: "single" }, { from: "a1", to: "a3", order: 2, type: "double" }] }
    ],
    hybrid: { delocalized: true, bondOrder: 1.5, explanation: "Both O–O bonds are equivalent with bond order 1.5 due to π-electron delocalization across all three oxygen atoms." }
  }),

  buildStar("no3_minus", "Nitrate Ion", "NO₃⁻", "resonance", "N", 0, 1, [
    { sym: "O", angleDeg: -90, lp: 2, fc: 0, bondType: "double", order: 2 },
    { sym: "O", angleDeg: 30, lp: 3, fc: -1, bondType: "single", order: 1 },
    { sym: "O", angleDeg: 150, lp: 3, fc: -1, bondType: "single", order: 1 }
  ],
  { notation: "AX₃", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Symmetric trigonal planar ion; individual N–O bond dipoles cancel." },
  {
    enabled: true,
    mode: "lewis",
    activeIndex: 0,
    contributors: [
      { id: "R1", label: "Contributor 1", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 1, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 1 }] },
      { id: "R2", label: "Contributor 2", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 1, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 1 }] },
      { id: "R3", label: "Contributor 3", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 1, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 2 }] }
    ],
    hybrid: { delocalized: true, bondOrder: 1.33, explanation: "Three equivalent resonance contributors give each N–O bond an average bond order of 4/3 (1.33)." }
  }),

  buildStar("co3_2minus", "Carbonate Ion", "CO₃²⁻", "resonance", "C", 0, 0, [
    { sym: "O", angleDeg: -90, lp: 2, fc: 0, bondType: "double", order: 2 },
    { sym: "O", angleDeg: 30, lp: 3, fc: -1, bondType: "single", order: 1 },
    { sym: "O", angleDeg: 150, lp: 3, fc: -1, bondType: "single", order: 1 }
  ],
  { notation: "AX₃", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Symmetric trigonal planar ion; bond dipoles cancel." },
  {
    enabled: true,
    mode: "lewis",
    activeIndex: 0,
    contributors: [
      { id: "R1", label: "Contributor 1", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 1 }] },
      { id: "R2", label: "Contributor 2", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 1 }] },
      { id: "R3", label: "Contributor 3", weight: 1 / 3, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 2 }] }
    ],
    hybrid: { delocalized: true, bondOrder: 1.33, explanation: "Three equivalent contributors delocalize the -2 charge equally across all three oxygens (bond order 1.33)." }
  }),

  buildStar("no2_minus", "Nitrite Ion", "NO₂⁻", "resonance", "N", 1, 0, [
    { sym: "O", angleDeg: 150, lp: 2, fc: 0, bondType: "double", order: 2 },
    { sym: "O", angleDeg: 30, lp: 3, fc: -1, bondType: "single", order: 1 }
  ],
  { notation: "AX₂E", electronGeometry: "Trigonal Planar", molecularGeometry: "Bent", idealAngle: 120, experimentalAngle: 115, stericNumber: 3, lonePairsOnCentral: 1 },
  { polar: true, dipoleMomentD: 0, explanation: "Bent geometry prevents cancellation of N–O bond dipoles." },
  {
    enabled: true,
    mode: "lewis",
    activeIndex: 0,
    contributors: [
      { id: "R1", label: "Contributor 1", weight: 0.5, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 1 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }] },
      { id: "R2", label: "Contributor 2", weight: 0.5, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 1 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }] }
    ],
    hybrid: { delocalized: true, bondOrder: 1.5, explanation: "Two equivalent contributors give each N–O bond a bond order of 1.5." }
  }),

  buildStar("so3", "Sulfur Trioxide", "SO₃", "resonance", "S", 0, 0, [
    { sym: "O", angleDeg: -90, lp: 2, fc: 0, bondType: "double", order: 2 },
    { sym: "O", angleDeg: 30, lp: 2, fc: 0, bondType: "double", order: 2 },
    { sym: "O", angleDeg: 150, lp: 2, fc: 0, bondType: "double", order: 2 }
  ],
  { notation: "AX₃", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Symmetric trigonal planar geometry cancels all S=O bond dipoles." },
  {
    enabled: true,
    mode: "lewis",
    activeIndex: 0,
    contributors: [
      { id: "R1", label: "Hypervalent (0 FC)", weight: 0.55, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 2 }] },
      { id: "R2", label: "Octet-compliant (+2 S)", weight: 0.15, atoms: [{ id: "a1", formalCharge: 2, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 1 }] },
      { id: "R3", label: "Octet-compliant (alt 1)", weight: 0.15, atoms: [{ id: "a1", formalCharge: 2, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 1 }] },
      { id: "R4", label: "Octet-compliant (alt 2)", weight: 0.15, atoms: [{ id: "a1", formalCharge: 2, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 2 }] }
    ],
    hybrid: { delocalized: true, bondOrder: 1.7, explanation: "SO₃ has both hypervalent (zero formal charge) and charge-separated octet contributors, giving delocalized S–O bonds." }
  }),

  {
    id: "c6h6",
    name: "Benzene",
    formula: "C₆H₆",
    category: "resonance",
    vsepr: { notation: "AX₃ (per C)", electronGeometry: "Trigonal Planar", molecularGeometry: "Planar Hexagonal", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, lonePairsOnCentral: 0 },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Completely symmetric planar ring; all C–H dipoles cancel." },
    hasResonance: true,
    build() {
      const cx = 320, cy = 200, rC = 70, rH = 115;
      const atoms = [];
      const bonds = [];
      for (let i = 0; i < 6; i++) {
        const ang = (i * 60 - 90) * (Math.PI / 180);
        atoms.push(makeAtom(`c${i + 1}`, "C", Math.round(cx + Math.cos(ang) * rC), Math.round(cy + Math.sin(ang) * rC), 0, 0, 0));
        atoms.push(makeAtom(`h${i + 1}`, "H", Math.round(cx + Math.cos(ang) * rH), Math.round(cy + Math.sin(ang) * rH), 0, 0, 0));
      }
      for (let i = 0; i < 6; i++) {
        const next = (i + 1) % 6;
        const isDouble = i % 2 === 0;
        bonds.push(makeBond(`bc${i + 1}`, `c${i + 1}`, `c${next + 1}`, isDouble ? "double" : "single", isDouble ? 2 : 1));
        bonds.push(makeBond(`bh${i + 1}`, `c${i + 1}`, `h${i + 1}`, "single", 1));
      }
      const r1Bonds = [];
      const r2Bonds = [];
      for (let i = 0; i < 6; i++) {
        const next = (i + 1) % 6;
        r1Bonds.push({ from: `c${i + 1}`, to: `c${next + 1}`, order: i % 2 === 0 ? 2 : 1 });
        r2Bonds.push({ from: `c${i + 1}`, to: `c${next + 1}`, order: i % 2 === 0 ? 1 : 2 });
        r1Bonds.push({ from: `c${i + 1}`, to: `h${i + 1}`, order: 1 });
        r2Bonds.push({ from: `c${i + 1}`, to: `h${i + 1}`, order: 1 });
      }
      return {
        id: "c6h6",
        name: "Benzene",
        formula: "C₆H₆",
        atoms,
        bonds,
        annotations: [],
        selectedCentralAtomId: "c1",
        view: { zoom: 1, panX: 0, panY: 0, snapToGrid: false, showLonePairs: true, showPolarity: false, mode: "2d" },
        resonance: {
          enabled: true,
          mode: "lewis",
          activeIndex: 0,
          contributors: [
            { id: "R1", label: "Kekulé Structure 1", weight: 0.5, atoms: [], bonds: r1Bonds },
            { id: "R2", label: "Kekulé Structure 2", weight: 0.5, atoms: [], bonds: r2Bonds }
          ],
          hybrid: { delocalized: true, bondOrder: 1.5, explanation: "Six π electrons are delocalized equally around the aromatic ring, giving all C–C bonds an identical bond order of 1.5." }
        }
      };
    }
  },

  buildStar("so4_2minus", "Sulfate Ion", "SO₄²⁻", "resonance", "S", 0, 0, [
    { sym: "O", angleDeg: -90, lp: 2, fc: 0, bondType: "double", order: 2 },
    { sym: "O", angleDeg: 0, lp: 2, fc: 0, bondType: "double", order: 2 },
    { sym: "O", angleDeg: 90, lp: 3, fc: -1, bondType: "single", order: 1 },
    { sym: "O", angleDeg: 180, lp: 3, fc: -1, bondType: "single", order: 1 }
  ],
  { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Symmetric tetrahedral ion; bond dipoles cancel." },
  {
    enabled: true,
    mode: "lewis",
    activeIndex: 0,
    contributors: [
      { id: "R1", label: "Contributor 1", weight: 1 / 2, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: -1, lonePairs: 3 }, { id: "a5", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 1 }, { from: "a1", to: "a5", order: 1 }] },
      { id: "R2", label: "Contributor 2", weight: 1 / 2, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: 0, lonePairs: 2 }, { id: "a5", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 2 }, { from: "a1", to: "a5", order: 2 }] }
    ],
    hybrid: { delocalized: true, bondOrder: 1.5, explanation: "All four S–O bonds are equivalent with an average bond order of 1.5." }
  }),

  buildStar("po4_3minus", "Phosphate Ion", "PO₄³⁻", "resonance", "P", 0, 0, [
    { sym: "O", angleDeg: -90, lp: 2, fc: 0, bondType: "double", order: 2 },
    { sym: "O", angleDeg: 0, lp: 3, fc: -1, bondType: "single", order: 1 },
    { sym: "O", angleDeg: 90, lp: 3, fc: -1, bondType: "single", order: 1 },
    { sym: "O", angleDeg: 180, lp: 3, fc: -1, bondType: "single", order: 1 }
  ],
  { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Symmetric tetrahedral ion; bond dipoles cancel." },
  {
    enabled: true,
    mode: "lewis",
    activeIndex: 0,
    contributors: [
      { id: "R1", label: "Contributor 1", weight: 0.25, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: 0, lonePairs: 2 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: -1, lonePairs: 3 }, { id: "a5", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 2 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 1 }, { from: "a1", to: "a5", order: 1 }] },
      { id: "R2", label: "Contributor 2", weight: 0.25, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: 0, lonePairs: 2 }, { id: "a4", formalCharge: -1, lonePairs: 3 }, { id: "a5", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 2 }, { from: "a1", to: "a4", order: 1 }, { from: "a1", to: "a5", order: 1 }] },
      { id: "R3", label: "Contributor 3", weight: 0.25, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: 0, lonePairs: 2 }, { id: "a5", formalCharge: -1, lonePairs: 3 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 2 }, { from: "a1", to: "a5", order: 1 }] },
      { id: "R4", label: "Contributor 4", weight: 0.25, atoms: [{ id: "a1", formalCharge: 0, lonePairs: 0 }, { id: "a2", formalCharge: -1, lonePairs: 3 }, { id: "a3", formalCharge: -1, lonePairs: 3 }, { id: "a4", formalCharge: -1, lonePairs: 3 }, { id: "a5", formalCharge: 0, lonePairs: 2 }], bonds: [{ from: "a1", to: "a2", order: 1 }, { from: "a1", to: "a3", order: 1 }, { from: "a1", to: "a4", order: 1 }, { from: "a1", to: "a5", order: 2 }] }
    ],
    hybrid: { delocalized: true, bondOrder: 1.25, explanation: "Four equivalent contributors give each P–O bond a bond order of 1.25." }
  }),

  // ================= BASIC INORGANIC =================
  buildStar("h2o", "Water", "H₂O", "inorganic", "O", 2, 0, [
    { sym: "H", angleDeg: 142, lp: 0 },
    { sym: "H", angleDeg: 38, lp: 0 }
  ], { notation: "AX₂E₂", electronGeometry: "Tetrahedral", molecularGeometry: "Bent", idealAngle: 109.5, experimentalAngle: 104.5, stericNumber: 4, lonePairsOnCentral: 2 },
  { polar: true, dipoleMomentD: 1.85, explanation: "Two lone pairs compress the H–O–H angle to 104.5°; bond dipoles add up." }),

  buildStar("nh3", "Ammonia", "NH₃", "inorganic", "N", 1, 0, [
    { sym: "H", angleDeg: 150, lp: 0 },
    { sym: "H", angleDeg: 90, lp: 0 },
    { sym: "H", angleDeg: 30, lp: 0 }
  ], { notation: "AX₃E", electronGeometry: "Tetrahedral", molecularGeometry: "Trigonal Pyramidal", idealAngle: 109.5, experimentalAngle: 107.0, stericNumber: 4, lonePairsOnCentral: 1 },
  { polar: true, dipoleMomentD: 1.47, explanation: "Trigonal pyramidal shape prevents cancellation of N–H dipoles." }),

  buildStar("ch4", "Methane", "CH₄", "inorganic", "C", 0, 0, [
    { sym: "H", angleDeg: -90, lp: 0 },
    { sym: "H", angleDeg: 0, lp: 0 },
    { sym: "H", angleDeg: 90, lp: 0 },
    { sym: "H", angleDeg: 180, lp: 0 }
  ], { notation: "AX₄", electronGeometry: "Tetrahedral", molecularGeometry: "Tetrahedral", idealAngle: 109.5, experimentalAngle: 109.5, stericNumber: 4, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Symmetric tetrahedral geometry cancels all C–H bond dipoles." }),

  buildStar("co2", "Carbon Dioxide", "CO₂", "inorganic", "C", 0, 0, [
    { sym: "O", angleDeg: 180, lp: 2, bondType: "double", order: 2 },
    { sym: "O", angleDeg: 0, lp: 2, bondType: "double", order: 2 }
  ], { notation: "AX₂", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180, stericNumber: 2, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Linear 180° geometry causes the two polar C=O bond dipoles to cancel." }),

  buildStar("so2", "Sulfur Dioxide", "SO₂", "inorganic", "S", 1, 0, [
    { sym: "O", angleDeg: 150, lp: 2, bondType: "double", order: 2 },
    { sym: "O", angleDeg: 30, lp: 2, bondType: "double", order: 2 }
  ], { notation: "AX₂E", electronGeometry: "Trigonal Planar", molecularGeometry: "Bent", idealAngle: 120, experimentalAngle: 119, stericNumber: 3, lonePairsOnCentral: 1 },
  { polar: true, dipoleMomentD: 1.63, explanation: "Bent geometry gives SO₂ a net molecular dipole." }),

  buildStar("bf3", "Boron Trifluoride", "BF₃", "inorganic", "B", 0, 0, [
    { sym: "F", angleDeg: -90, lp: 3 },
    { sym: "F", angleDeg: 30, lp: 3 },
    { sym: "F", angleDeg: 150, lp: 3 }
  ], { notation: "AX₃", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar", idealAngle: 120, experimentalAngle: 120, stericNumber: 3, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Incomplete octet on B; symmetric trigonal planar geometry cancels B–F dipoles." }),

  buildStar("becl2", "Beryllium Chloride", "BeCl₂", "inorganic", "Be", 0, 0, [
    { sym: "Cl", angleDeg: 180, lp: 3 },
    { sym: "Cl", angleDeg: 0, lp: 3 }
  ], { notation: "AX₂", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180, stericNumber: 2, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Linear geometry cancels Be–Cl bond dipoles." }),

  buildStar("pcl5", "Phosphorus Pentachloride", "PCl₅", "inorganic", "P", 0, 0, [
    { sym: "Cl", angleDeg: -90, lp: 3 },
    { sym: "Cl", angleDeg: 90, lp: 3 },
    { sym: "Cl", angleDeg: 0, lp: 3 },
    { sym: "Cl", angleDeg: 150, lp: 3 },
    { sym: "Cl", angleDeg: 210, lp: 3 }
  ], { notation: "AX₅", electronGeometry: "Trigonal Bipyramidal", molecularGeometry: "Trigonal Bipyramidal", idealAngle: 90, experimentalAngle: 90, stericNumber: 5, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Symmetric trigonal bipyramidal geometry cancels all P–Cl dipoles." }),

  buildStar("sf6", "Sulfur Hexafluoride", "SF₆", "inorganic", "S", 0, 0, [
    { sym: "F", angleDeg: -90, lp: 3 },
    { sym: "F", angleDeg: 90, lp: 3 },
    { sym: "F", angleDeg: 0, lp: 3 },
    { sym: "F", angleDeg: 180, lp: 3 },
    { sym: "F", angleDeg: 45, lp: 3 },
    { sym: "F", angleDeg: 225, lp: 3 }
  ], { notation: "AX₆", electronGeometry: "Octahedral", molecularGeometry: "Octahedral", idealAngle: 90, experimentalAngle: 90, stericNumber: 6, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Symmetric octahedral geometry cancels all S–F dipoles." }),

  buildStar("sf4", "Sulfur Tetrafluoride", "SF₄", "inorganic", "S", 1, 0, [
    { sym: "F", angleDeg: -90, lp: 3 },
    { sym: "F", angleDeg: 90, lp: 3 },
    { sym: "F", angleDeg: 20, lp: 3 },
    { sym: "F", angleDeg: -20, lp: 3 }
  ], { notation: "AX₄E", electronGeometry: "Trigonal Bipyramidal", molecularGeometry: "Seesaw", idealAngle: 102, experimentalAngle: 101.6, stericNumber: 5, lonePairsOnCentral: 1 },
  { polar: true, dipoleMomentD: 0.63, explanation: "Equatorial lone pair creates an asymmetric seesaw shape." }),

  buildStar("clf3", "Chlorine Trifluoride", "ClF₃", "inorganic", "Cl", 2, 0, [
    { sym: "F", angleDeg: -90, lp: 3 },
    { sym: "F", angleDeg: 90, lp: 3 },
    { sym: "F", angleDeg: 0, lp: 3 }
  ], { notation: "AX₃E₂", electronGeometry: "Trigonal Bipyramidal", molecularGeometry: "T-Shaped", idealAngle: 90, experimentalAngle: 87.5, stericNumber: 5, lonePairsOnCentral: 2 },
  { polar: true, dipoleMomentD: 0.60, explanation: "Two equatorial lone pairs produce a polar T-shaped molecule." }),

  buildStar("xef2", "Xenon Difluoride", "XeF₂", "inorganic", "Xe", 3, 0, [
    { sym: "F", angleDeg: -90, lp: 3 },
    { sym: "F", angleDeg: 90, lp: 3 }
  ], { notation: "AX₂E₃", electronGeometry: "Trigonal Bipyramidal", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180, stericNumber: 5, lonePairsOnCentral: 3 },
  { polar: false, dipoleMomentD: 0, explanation: "Three equatorial lone pairs leave the two axial F atoms 180° apart." }),

  buildStar("xef4", "Xenon Tetrafluoride", "XeF₄", "inorganic", "Xe", 2, 0, [
    { sym: "F", angleDeg: 45, lp: 3 },
    { sym: "F", angleDeg: 135, lp: 3 },
    { sym: "F", angleDeg: 225, lp: 3 },
    { sym: "F", angleDeg: 315, lp: 3 }
  ], { notation: "AX₄E₂", electronGeometry: "Octahedral", molecularGeometry: "Square Planar", idealAngle: 90, experimentalAngle: 90, stericNumber: 6, lonePairsOnCentral: 2 },
  { polar: false, dipoleMomentD: 0, explanation: "Two axial lone pairs leave four F atoms in a symmetric square planar arrangement." }),

  // ================= ORGANIC & ADVANCED =================
  buildStar("c2h4", "Ethene", "C₂H₄", "organic", "C", 0, 0, [
    { sym: "C", angleDeg: 0, lp: 0, bondType: "double", order: 2 },
    { sym: "H", angleDeg: 120, lp: 0 },
    { sym: "H", angleDeg: 240, lp: 0 }
  ], { notation: "AX₃ (per C)", electronGeometry: "Trigonal Planar", molecularGeometry: "Trigonal Planar", idealAngle: 120, experimentalAngle: 121.3, stericNumber: 3, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Symmetric planar alkene." }),

  buildStar("c2h2", "Ethyne (Acetylene)", "C₂H₂", "organic", "C", 0, 0, [
    { sym: "C", angleDeg: 0, lp: 0, bondType: "triple", order: 3 },
    { sym: "H", angleDeg: 180, lp: 0 }
  ], { notation: "AX₂ (per C)", electronGeometry: "Linear", molecularGeometry: "Linear", idealAngle: 180, experimentalAngle: 180, stericNumber: 2, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Linear alkyne." }),

  buildStar("brf5", "Bromine Pentafluoride", "BrF₅", "advanced", "Br", 1, 0, [
    { sym: "F", angleDeg: -90, lp: 3 },
    { sym: "F", angleDeg: 0, lp: 3 },
    { sym: "F", angleDeg: 180, lp: 3 },
    { sym: "F", angleDeg: 45, lp: 3 },
    { sym: "F", angleDeg: 135, lp: 3 }
  ], { notation: "AX₅E", electronGeometry: "Octahedral", molecularGeometry: "Square Pyramidal", idealAngle: 90, experimentalAngle: 84.8, stericNumber: 6, lonePairsOnCentral: 1 },
  { polar: true, dipoleMomentD: 1.51, explanation: "One lone pair on Br creates an asymmetric square pyramidal geometry." }),

  buildStar("if7", "Iodine Heptafluoride", "IF₇", "advanced", "I", 0, 0, [
    { sym: "F", angleDeg: -90, lp: 3 },
    { sym: "F", angleDeg: 90, lp: 3 },
    { sym: "F", angleDeg: 0, lp: 3 },
    { sym: "F", angleDeg: 72, lp: 3 },
    { sym: "F", angleDeg: 144, lp: 3 },
    { sym: "F", angleDeg: 216, lp: 3 },
    { sym: "F", angleDeg: 288, lp: 3 }
  ], { notation: "AX₇", electronGeometry: "Pentagonal Bipyramidal", molecularGeometry: "Pentagonal Bipyramidal", idealAngle: 72, experimentalAngle: 72, stericNumber: 7, lonePairsOnCentral: 0 },
  { polar: false, dipoleMomentD: 0, explanation: "Symmetric pentagonal bipyramidal geometry." })
];

export function searchMolecules(query = "", { category = "all", resonanceOnly = false } = {}) {
  const q = String(query || "").trim().toLowerCase();
  return MOLECULE_LIBRARY.filter((m) => {
    if (category && category !== "all" && m.category !== category) return false;
    if (resonanceOnly && !m.hasResonance) return false;
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.formula.toLowerCase().includes(q) ||
      (m.vsepr?.notation || "").toLowerCase().includes(q) ||
      (m.vsepr?.molecularGeometry || "").toLowerCase().includes(q)
    );
  });
}
