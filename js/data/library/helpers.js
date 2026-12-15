/**
 * Shared builders and schema helpers for the VSEPR-LAP Atomic Library.
 */

export function makeAtom(id, element, x, y, z = 0, formalCharge = 0, lonePairs = 0) {
  return { id, element, x, y, z, formalCharge, lonePairs };
}

export function makeBond(id, atom1Id, atom2Id, type = "single", order = 1) {
  return { id, atom1Id, atom2Id, type, order };
}

export function normalizeFormula(str) {
  const map = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9", "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁺": "+", "⁻": "-" };
  return String(str || "")
    .replace(/[₀-₉⁰-⁹¹²³⁺⁻]/g, (ch) => map[ch] || ch)
    .replace(/[\s^]+/g, "")
    .toLowerCase()
    .trim();
}

export function buildStar({
  id,
  name,
  commonName = null,
  aliases = [],
  formula,
  mass = null,
  cas = null,
  category,
  tags = [],
  charge = 0,
  centralSym,
  centralLP = 0,
  centralFC = 0,
  ligands = [],
  vsepr = {},
  polarity = {},
  properties = {},
  education = {},
  resonance = null,
  source = "PubChem / NIST / IUPAC",
  coordSource = "theoretical-vsepr"
}) {
  return {
    id,
    name,
    commonName,
    aliases,
    formula,
    normalizedFormula: normalizeFormula(formula),
    mass,
    cas,
    category,
    tags: Array.from(new Set([category, ...tags])),
    charge,
    isIonic: false,
    isMacromolecule: false,
    isMultiCenter: false,
    supports3D: true,
    supportsBuilder: true,
    vsepr,
    polarity,
    properties,
    education,
    source,
    coordSource,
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

/**
 * Build a multi-atom schematic entry from explicit atom/bond lists (e.g., organics, rings, biomolecules).
 */
export function buildCustom({
  id,
  name,
  commonName = null,
  aliases = [],
  formula,
  mass = null,
  cas = null,
  category,
  tags = [],
  charge = 0,
  isIonic = false,
  isMacromolecule = false,
  isMultiCenter = true,
  supports3D = true,
  supportsBuilder = true,
  vsepr = {},
  polarity = {},
  properties = {},
  education = {},
  resonance = null,
  source = "PubChem / NIST / IUPAC",
  coordSource = "schematic-2d",
  atomsFn,
  bondsFn,
  centralAtomId = "a1"
}) {
  return {
    id,
    name,
    commonName,
    aliases,
    formula,
    normalizedFormula: normalizeFormula(formula),
    mass,
    cas,
    category,
    tags: Array.from(new Set([category, ...tags])),
    charge,
    isIonic,
    isMacromolecule,
    isMultiCenter,
    supports3D,
    supportsBuilder,
    vsepr,
    polarity,
    properties,
    education,
    source,
    coordSource,
    hasResonance: Boolean(resonance && resonance.enabled),
    build() {
      const atoms = atomsFn ? atomsFn() : [];
      const bonds = bondsFn ? bondsFn() : [];
      return {
        id,
        name,
        formula,
        atoms,
        bonds,
        annotations: [],
        selectedCentralAtomId: atoms[0]?.id ? (atoms.some((a) => a.id === centralAtomId) ? centralAtomId : atoms[0].id) : null,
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

/**
 * Helper to generate a linear carbon backbone + attached hydrogens/functional groups.
 */
export function makeAlkane(id, name, formula, mass, cas, nCarbons, bp, mp, tags = []) {
  return buildCustom({
    id,
    name,
    formula,
    mass,
    cas,
    category: "hydrocarbon",
    tags: ["organic", "hydrocarbon", "alkane", ...tags],
    isMultiCenter: nCarbons > 1,
    vsepr: {
      notation: nCarbons === 1 ? "AX₄" : "AX₄ (per C)",
      electronGeometry: "Tetrahedral",
      molecularGeometry: "Tetrahedral (sp³ carbons)",
      idealAngle: 109.5,
      experimentalAngle: 109.5,
      stericNumber: 4,
      lonePairsOnCentral: 0,
      hybridization: "sp³"
    },
    polarity: { polar: false, dipoleMomentD: 0, explanation: "Nonpolar C–C and nearly nonpolar C–H bonds in symmetric/saturated hydrocarbon." },
    properties: { state: nCarbons <= 4 ? "Gas (25 °C)" : "Liquid (25 °C)", meltingPoint: mp, boilingPoint: bp, solubility: "Insoluble in water; soluble in nonpolar solvents" },
    education: { summary: `${name} is a saturated alkane with ${nCarbons} sp³-hybridized carbon atom(s) and tetrahedral 109.5° local geometry.` },
    atomsFn() {
      const atoms = [];
      const startX = 320 - ((nCarbons - 1) * 52) / 2;
      for (let i = 0; i < nCarbons; i++) {
        const x = startX + i * 52;
        const y = 200 + (i % 2 === 0 ? -10 : 10);
        atoms.push(makeAtom(`c${i + 1}`, "C", x, y, 0, 0, 0));
      }
      return atoms;
    },
    bondsFn() {
      const bonds = [];
      for (let i = 0; i < nCarbons - 1; i++) {
        bonds.push(makeBond(`b${i + 1}`, `c${i + 1}`, `c${i + 2}`, "single", 1));
      }
      return bonds;
    },
    centralAtomId: "c1"
  });
}

/**
 * Helper for ionic solids / salts (explicitly marked as extended ionic lattice, not discrete covalent VSEPR).
 */
export function makeIonicSalt({
  id,
  name,
  commonName = null,
  formula,
  mass,
  cas = null,
  cation,
  anion,
  mp = "Not available",
  bp = "Not available",
  solubility = "Soluble in water",
  state = "Crystalline solid (25 °C)",
  notes = "",
  tags = []
}) {
  return buildCustom({
    id,
    name,
    commonName,
    formula,
    mass,
    cas,
    category: "ionic",
    tags: ["ionic", "salt", ...tags],
    isIonic: true,
    isMultiCenter: true,
    supports3D: true,
    supportsBuilder: true,
    coordSource: "ionic-lattice-schematic",
    vsepr: {
      notation: "Ionic Lattice",
      electronGeometry: "Extended Ionic Crystal",
      molecularGeometry: "Not applicable (ionic lattice)",
      idealAngle: null,
      experimentalAngle: null,
      stericNumber: null,
      lonePairsOnCentral: null,
      multiCenterNote: `${name} forms an extended 3D ionic crystal lattice rather than discrete covalent molecules; VSEPR applies only to any polyatomic ion subunit.`
    },
    polarity: { polar: true, dipoleMomentD: null, explanation: "Ionic compound composed of discrete cations and anions held by electrostatic attraction." },
    properties: { state, meltingPoint: mp, boilingPoint: bp, solubility, notes },
    education: { summary: `${name} (${formula}) is an ionic solid consisting of ${cation.sym}${cation.chargeLabel} cations and ${anion.sym}${anion.chargeLabel} anions in a crystal lattice.` },
    atomsFn() {
      return [
        makeAtom("a1", cation.el, 255, 200, 0, cation.fc, 0),
        makeAtom("a2", anion.el, 385, 200, 0, anion.fc, anion.lp ?? 4)
      ];
    },
    bondsFn() {
      return [makeBond("b1", "a1", "a2", "ionic", 1)];
    },
    centralAtomId: "a1"
  });
}
