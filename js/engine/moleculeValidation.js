import { getElement } from "../data/elementsData.js";
import { axe, findGeometry } from "../data/vseprData.js";

/**
 * Compute per-atom bonding and electron-count metrics from the shared molecule model.
 */
export function getAtomMetrics(molecule, atomId) {
  const atom = molecule.atoms.find((a) => a.id === atomId);
  if (!atom) return null;

  const el = getElement(atom.element);
  const connectedBonds = molecule.bonds.filter(
    (b) => b.atom1Id === atomId || b.atom2Id === atomId
  );

  let bondOrderSum = 0;
  const neighborIds = new Set();
  for (const b of connectedBonds) {
    bondOrderSum += Number(b.order) || 1;
    neighborIds.add(b.atom1Id === atomId ? b.atom2Id : b.atom1Id);
  }

  const bondedAtoms = neighborIds.size;
  const lonePairs = Number(atom.lonePairs) || 0;
  const unpaired = Number(atom.unpairedElectrons) || 0;
  const valenceShellElectrons = 2 * bondOrderSum + 2 * lonePairs + unpaired;
  const lewisFormalCharge =
    el.valence > 0 ? el.valence - (2 * lonePairs + unpaired + bondOrderSum) : null;

  return {
    atom,
    element: el,
    connectedBonds,
    bondedAtoms,
    bondOrderSum,
    lonePairs,
    unpaired,
    valenceShellElectrons,
    lewisFormalCharge
  };
}

/**
 * Non-blocking chemical validation for educational exploration.
 * Informs the user about valence, octets, formal charges, and bonding consistency
 * without preventing hypothetical or unconventional structures.
 */
export function validateMolecule(molecule) {
  const warnings = [];
  const atoms = molecule?.atoms || [];
  const bonds = molecule?.bonds || [];

  if (!atoms.length) {
    return {
      status: "empty",
      summary: "No atoms on canvas yet. Place atoms and connect bonds to begin analysis.",
      warnings: []
    };
  }

  const atomIds = new Set(atoms.map((a) => a.id));

  // Check bond integrity
  for (const b of bonds) {
    if (!atomIds.has(b.atom1Id) || !atomIds.has(b.atom2Id)) {
      warnings.push({
        level: "error",
        atomId: null,
        bondId: b.id,
        title: "Inconsistent bond reference",
        message: `Bond ${b.id} references a missing atom.`
      });
    } else if (b.atom1Id === b.atom2Id) {
      warnings.push({
        level: "error",
        atomId: b.atom1Id,
        bondId: b.id,
        title: "Self-loop bond",
        message: "A chemical bond cannot connect an atom to itself."
      });
    }
  }

  for (const atom of atoms) {
    const m = getAtomMetrics(molecule, atom.id);
    if (!m) continue;
    const { element: el, bondedAtoms, bondOrderSum, lonePairs, unpaired, valenceShellElectrons, lewisFormalCharge } = m;
    const label = `${el.sym}${atom.formalCharge ? (atom.formalCharge > 0 ? `+${atom.formalCharge}` : atom.formalCharge) : ""}`;

    // Hydrogen / Helium duet rules
    if (el.sym === "H" && bondOrderSum > 1) {
      warnings.push({
        level: "warn",
        atomId: atom.id,
        title: `Unusual valence on ${label}`,
        message: `Hydrogen typically forms 1 bond (duet rule), but currently has total bond order ${bondOrderSum}.`
      });
    } else if (el.sym === "H" && lonePairs > 0 && atom.formalCharge >= 0) {
      warnings.push({
        level: "info",
        atomId: atom.id,
        title: `Lone pair on ${label}`,
        message: `Neutral hydrogen does not normally carry lone pairs (hydride H⁻ has formal charge -1).`
      });
    }

    // Period 2 octet checks (C, N, O, F)
    if (el.period === 2 && el.z >= 6 && el.z <= 9) {
      if (valenceShellElectrons > 8) {
        warnings.push({
          level: "warn",
          atomId: atom.id,
          title: `Exceeded octet on ${label}`,
          message: `${el.name} (Period 2) has ${valenceShellElectrons} valence-shell electrons; second-row elements cannot normally exceed 8 electrons.`
        });
      } else if (valenceShellElectrons < 8 && (bondedAtoms > 0 || lonePairs > 0)) {
        warnings.push({
          level: "info",
          atomId: atom.id,
          title: `Incomplete octet on ${label}`,
          message: `${el.name} currently has ${valenceShellElectrons} valence-shell electrons (< 8). Add bonds or lone pairs if an octet is intended.`
        });
      }
    } else if (el.period >= 3 && el.maxOctet && valenceShellElectrons > el.maxOctet) {
      warnings.push({
        level: "warn",
        atomId: atom.id,
        title: `Unusual electron count on ${label}`,
        message: `${el.name} has ${valenceShellElectrons} valence-shell electrons, exceeding typical main-group limits.`
      });
    }

    // Unusual neutral valence
    if (
      atom.formalCharge === 0 &&
      el.normalValences.length > 0 &&
      bondedAtoms > 0 &&
      !el.normalValences.includes(bondOrderSum) &&
      el.sym !== "H"
    ) {
      warnings.push({
        level: "info",
        atomId: atom.id,
        title: `Unconventional valence on ${label}`,
        message: `Neutral ${el.name} commonly has bond-order sum ${el.normalValences.join(" or ")}, but currently has ${bondOrderSum}.`
      });
    }

    // Formal charge consistency check for main-group nonmetals
    if (
      lewisFormalCharge !== null &&
      el.category !== "transition" &&
      (bondedAtoms > 0 || lonePairs > 0) &&
      atom.formalCharge !== lewisFormalCharge
    ) {
      warnings.push({
        level: "info",
        atomId: atom.id,
        title: `Formal charge note on ${label}`,
        message: `Based on ${el.valence} valence electrons, ${bondOrderSum} bonding electron pairs, and ${lonePairs} lone pair(s), the Lewis formal charge would be ${lewisFormalCharge > 0 ? `+${lewisFormalCharge}` : lewisFormalCharge} (currently set to ${atom.formalCharge > 0 ? `+${atom.formalCharge}` : atom.formalCharge}).`
      });
    }

    if (Math.abs(atom.formalCharge) >= 2) {
      warnings.push({
        level: "info",
        atomId: atom.id,
        title: `High formal charge on ${label}`,
        message: `Formal charge of ${atom.formalCharge > 0 ? `+${atom.formalCharge}` : atom.formalCharge} is uncommon in simple neutral molecules.`
      });
    }

    if (unpaired > 0) {
      warnings.push({
        level: "info",
        atomId: atom.id,
        title: `Radical / unpaired electron on ${label}`,
        message: `${label} has ${unpaired} unpaired electron(s). Standard closed-shell VSEPR tables may be approximate for radicals.`
      });
    }
  }

  if (atoms.length > 1 && bonds.length === 0) {
    warnings.push({
      level: "info",
      atomId: null,
      title: "Disconnected atoms",
      message: "Atoms are not yet connected by chemical bonds. Use the Bond tool to connect them."
    });
  }

  const hasErrors = warnings.some((w) => w.level === "error");
  const hasWarns = warnings.some((w) => w.level === "warn");

  return {
    status: hasErrors ? "error" : hasWarns ? "warning" : warnings.length ? "note" : "valid",
    summary: hasWarns
      ? "Structure drawn with chemical plausibility warnings (experimentation remains enabled)."
      : warnings.length
        ? "Structure drawn; see educational chemical notes below."
        : "Structure is chemically consistent with standard valence and octet guidelines.",
    warnings
  };
}

/**
 * Analyze VSEPR geometry for a selected central atom using the existing
 * VSEPR-LAP dataset (vseprData.js) without duplicating classification tables.
 */
export function analyzeAtomVSEPR(molecule, atomId) {
  const targetId = atomId || molecule?.selectedCentralAtomId;
  if (!molecule || !targetId) {
    return {
      ok: false,
      reason: "no-atom",
      message: "Select an atom on the canvas to analyze its local VSEPR geometry."
    };
  }

  const m = getAtomMetrics(molecule, targetId);
  if (!m) {
    return {
      ok: false,
      reason: "missing-atom",
      message: "Selected central atom is no longer present in the molecule."
    };
  }

  const X = m.bondedAtoms;
  const E = m.lonePairs;
  const SN = X + E;
  const atomLabel = m.element.sym;

  if (X === 0) {
    return {
      ok: false,
      reason: "no-bonds",
      atomLabel,
      X,
      E,
      SN,
      message: `${atomLabel} has 0 bonded atoms. At least 2 electron domains (with bonded atoms) are required for VSEPR molecular geometry.`
    };
  }

  if (X === 1 && SN <= 2) {
    return {
      ok: false,
      reason: "terminal",
      atomLabel,
      X,
      E,
      SN,
      axeNotation: axe(X, E),
      message: `${atomLabel} has only 1 bonded neighbor (terminal / diatomic site). Any two-atom pair is trivially linear; select a central atom bonded to 2 or more atoms for VSEPR shape prediction.`
    };
  }

  if (SN < 2 || SN > 6) {
    return {
      ok: false,
      reason: "out-of-range",
      atomLabel,
      X,
      E,
      SN,
      axeNotation: axe(X, E),
      message: `Steric number is ${SN} (X=${X}, E=${E}). Standard VSEPR-LAP classification covers steric numbers 2 to 6; geometry for SN=${SN} is outside this model's scope.`
    };
  }

  const geom = findGeometry(X, E);
  if (!geom) {
    return {
      ok: false,
      reason: "unsupported-combination",
      atomLabel,
      X,
      E,
      SN,
      axeNotation: axe(X, E),
      message: `${axe(X, E)} (X=${X}, E=${E}, SN=${SN}) does not correspond to a standard VSEPR geometry in this model. Verify lone-pair count or bonding domains.`
    };
  }

  const limitations = [];
  if (m.unpaired > 0) {
    limitations.push(
      `This atom has ${m.unpaired} unpaired electron(s); standard AXₙEₘ VSEPR assumes paired electron domains, so actual angles may differ.`
    );
  }
  if (m.element.category === "transition") {
    limitations.push(
      `${m.element.name} is a transition metal; d-orbital effects and ligand sterics often override main-group VSEPR predictions.`
    );
  }

  return {
    ok: true,
    atomId: targetId,
    atomLabel,
    X,
    E,
    SN,
    axeNotation: axe(X, E),
    electronGeometry: geom.electronGeometry,
    molecularGeometry: geom.molecularGeometry,
    idealAngles: geom.idealAngles,
    observedAngles: geom.angles,
    observedNote: geom.observedNote,
    hybridization: geom.hybridization,
    why: geom.why,
    compressionNote: geom.compressionNote,
    geometry: geom,
    limitations
  };
}

/**
 * Compute molecular polarity from Pauling electronegativity differences and 2D/3D bond geometry.
 * Respects explicit validated polarity metadata if present on the molecule.
 */
export function computeMolecularPolarity(molecule) {
  if (!molecule || !Array.isArray(molecule.atoms) || molecule.atoms.length === 0) {
    return { polar: false, netMagnitude: 0, bondDipoles: [], explanation: "No atoms present." };
  }
  if (molecule.polarity && typeof molecule.polarity.polar === "boolean") {
    return {
      polar: molecule.polarity.polar,
      netMagnitude: molecule.polarity.dipoleMomentD ?? (molecule.polarity.polar ? 1 : 0),
      bondDipoles: [],
      explanation: molecule.polarity.explanation || (molecule.polarity.polar ? "Polar molecule." : "Nonpolar molecule.")
    };
  }

  const atomMap = new Map(molecule.atoms.map((a) => [a.id, a]));
  let sumX = 0, sumY = 0, sumZ = 0;
  const bondDipoles = [];

  for (const b of molecule.bonds || []) {
    const a1 = atomMap.get(b.atom1Id);
    const a2 = atomMap.get(b.atom2Id);
    if (!a1 || !a2) continue;
    const en1 = getElement(a1.element).en;
    const en2 = getElement(a2.element).en;
    if (en1 == null || en2 == null) continue;
    const dEn = en2 - en1;
    const dx = (a2.x || 0) - (a1.x || 0);
    const dy = (a2.y || 0) - (a1.y || 0);
    const dz = (a2.z || 0) - (a1.z || 0);
    const len = Math.hypot(dx, dy, dz) || 1;
    sumX += (dx / len) * dEn;
    sumY += (dy / len) * dEn;
    sumZ += (dz / len) * dEn;
    if (Math.abs(dEn) >= 0.4) {
      bondDipoles.push({ bondId: b.id, from: dEn > 0 ? a1.id : a2.id, to: dEn > 0 ? a2.id : a1.id, dEn: Math.abs(dEn) });
    }
  }

  const netMagnitude = Math.round(Math.hypot(sumX, sumY, sumZ) * 100) / 100;
  const polar = netMagnitude >= 0.25;
  const explanation = polar
    ? `Net dipole vector magnitude ${netMagnitude} (asymmetric polar bonds or lone pairs).`
    : bondDipoles.length > 0
      ? "Contains polar bonds, but symmetric geometry cancels the bond dipoles."
      : "No significant electronegativity differences; nonpolar.";

  return { polar, netMagnitude, bondDipoles, explanation };
}
