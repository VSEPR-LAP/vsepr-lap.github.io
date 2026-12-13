/**
 * Resonance Engine for VSEPR-LAP
 * Handles resonance contributors, weighted average bond orders,
 * hybrid formal charges, contributor diffing, and validation.
 */

import { getBondOrder } from "./moleculeBuilder.js";

export function bondPairKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

function getBondEndpoints(b) {
  return [b?.atom1Id || b?.from, b?.atom2Id || b?.to];
}

function getNormalizedWeights(contributors) {
  if (!contributors || contributors.length === 0) return [];
  const raw = contributors.map((c) => (typeof c.weight === "number" && c.weight > 0 ? c.weight : 1));
  const sum = raw.reduce((acc, w) => acc + w, 0);
  return sum > 0 ? raw.map((w) => w / sum) : raw.map(() => 1 / contributors.length);
}

/**
 * Compute weighted average bond orders across all resonance contributors.
 */
export function computeAverageBondOrders(contributors) {
  const result = new Map();
  if (!contributors || contributors.length === 0) return result;
  const weights = getNormalizedWeights(contributors);

  contributors.forEach((contrib, idx) => {
    const w = weights[idx];
    for (const bond of contrib.bonds || []) {
      const [u, v] = getBondEndpoints(bond);
      const key = bondPairKey(u, v);
      const order = getBondOrder(bond);
      result.set(key, (result.get(key) || 0) + order * w);
    }
  });

  for (const [key, val] of result.entries()) {
    result.set(key, Math.round(val * 100) / 100);
  }
  return result;
}

/**
 * Compute weighted average formal charges per atom across contributors.
 */
export function computeHybridFormalCharges(contributors) {
  const result = new Map();
  if (!contributors || contributors.length === 0) return result;
  const weights = getNormalizedWeights(contributors);

  contributors.forEach((contrib, idx) => {
    const w = weights[idx];
    for (const atom of contrib.atoms || []) {
      const fc = Number(atom.formalCharge) || 0;
      result.set(atom.id, (result.get(atom.id) || 0) + fc * w);
    }
  });

  for (const [id, val] of result.entries()) {
    result.set(id, Math.round(val * 100) / 100);
  }
  return result;
}

/**
 * Return the effective atoms and bonds for the current resonance mode:
 * - "lewis": active contributor
 * - "hybrid": averaged bond orders (delocalized/aromatic) and hybrid formal charges
 * - "comparison": returns active contributor for main canvas (UI renders side-by-side)
 */
export function getActiveResonanceView(molecule) {
  if (!molecule) return { atoms: [], bonds: [], mode: "lewis", activeContributor: null };
  const res = molecule.resonance;
  if (!res || !res.enabled || !Array.isArray(res.contributors) || res.contributors.length === 0) {
    return {
      atoms: molecule.atoms || [],
      bonds: molecule.bonds || [],
      mode: "lewis",
      activeContributor: null,
      averageBondOrders: new Map(),
      hybridCharges: new Map()
    };
  }

  const mode = res.mode || "lewis";
  const idx = Math.max(0, Math.min(res.activeIndex || 0, res.contributors.length - 1));
  const activeContributor = res.contributors[idx];
  const averageBondOrders = computeAverageBondOrders(res.contributors);
  const hybridCharges = computeHybridFormalCharges(res.contributors);

  if (mode === "hybrid") {
    const atoms = (molecule.atoms || []).map((atom) => {
      const hfc = hybridCharges.get(atom.id);
      return hfc !== undefined ? { ...atom, formalCharge: hfc } : atom;
    });
    const bonds = (molecule.bonds || []).map((bond) => {
      const [u, v] = getBondEndpoints(bond);
      const key = bondPairKey(u, v);
      const avgOrder = averageBondOrders.get(key);
      if (avgOrder !== undefined && !Number.isInteger(avgOrder)) {
        return {
          ...bond,
          type: bond.type === "aromatic" ? "aromatic" : "resonance",
          order: avgOrder
        };
      }
      return avgOrder !== undefined ? { ...bond, order: avgOrder } : bond;
    });
    return { atoms, bonds, mode, activeContributor, averageBondOrders, hybridCharges };
  }

  // Lewis or comparison mode: apply activeContributor overrides onto base atoms/bonds
  const atomOverrides = new Map((activeContributor.atoms || []).map((a) => [a.id, a]));
  const bondOverrides = new Map(
    (activeContributor.bonds || []).map((b) => {
      const [u, v] = getBondEndpoints(b);
      return [bondPairKey(u, v), b];
    })
  );

  const atoms = (molecule.atoms || []).map((atom) => {
    const ov = atomOverrides.get(atom.id);
    if (!ov) return atom;
    return {
      ...atom,
      formalCharge: ov.formalCharge !== undefined ? ov.formalCharge : atom.formalCharge,
      lonePairs: ov.lonePairs !== undefined ? ov.lonePairs : atom.lonePairs
    };
  });

  const bonds = (molecule.bonds || []).map((bond) => {
    const [u, v] = getBondEndpoints(bond);
    const ov = bondOverrides.get(bondPairKey(u, v));
    if (!ov) return bond;
    const order = getBondOrder(ov);
    const type = ov.type || (order === 2 ? "double" : order === 3 ? "triple" : order === 1.5 ? "resonance" : "single");
    return { ...bond, type, order };
  });

  return { atoms, bonds, mode, activeContributor, averageBondOrders, hybridCharges };
}

/**
 * Identify which atoms and bonds change between two resonance contributors.
 */
export function diffContributors(c1, c2) {
  const changedAtomIds = new Set();
  const changedBondKeys = new Set();
  if (!c1 || !c2) return { changedAtomIds, changedBondKeys };

  const a1 = new Map((c1.atoms || []).map((a) => [a.id, a]));
  const a2 = new Map((c2.atoms || []).map((a) => [a.id, a]));
  for (const [id, atom1] of a1.entries()) {
    const atom2 = a2.get(id);
    if (!atom2 || atom1.formalCharge !== atom2.formalCharge || atom1.lonePairs !== atom2.lonePairs) {
      changedAtomIds.add(id);
    }
  }

  const b1 = new Map((c1.bonds || []).map((b) => [bondPairKey(b.from, b.to), getBondOrder(b)]));
  const b2 = new Map((c2.bonds || []).map((b) => [bondPairKey(b.from, b.to), getBondOrder(b)]));
  for (const [key, ord1] of b1.entries()) {
    if (b2.get(key) !== ord1) {
      changedBondKeys.add(key);
    }
  }

  return { changedAtomIds, changedBondKeys };
}

/**
 * Validate resonance contributors for scientific consistency:
 * - Same bond connectivity across contributors
 * - Same total formal charge across contributors
 */
export function validateResonance(molecule) {
  const errors = [];
  const warnings = [];
  const res = molecule?.resonance;
  if (!res || !res.enabled || !Array.isArray(res.contributors) || res.contributors.length === 0) {
    return { valid: true, errors, warnings };
  }

  const baseKeys = new Set((molecule.bonds || []).map((b) => {
    const [u, v] = getBondEndpoints(b);
    return bondPairKey(u, v);
  }));
  let expectedCharge = null;

  res.contributors.forEach((contrib, idx) => {
    const label = contrib.label || `Contributor ${idx + 1}`;
    const cKeys = new Set((contrib.bonds || []).map((b) => {
      const [u, v] = getBondEndpoints(b);
      return bondPairKey(u, v);
    }));
    for (const k of baseKeys) {
      if (!cKeys.has(k)) {
        warnings.push(`${label} is missing bond connectivity ${k}.`);
      }
    }
    const totalCharge = (contrib.atoms || []).reduce((sum, a) => sum + (Number(a.formalCharge) || 0), 0);
    if (expectedCharge === null) {
      expectedCharge = totalCharge;
    } else if (totalCharge !== expectedCharge) {
      errors.push(`${label} has total formal charge ${totalCharge}, expected ${expectedCharge}.`);
    }
  });

  return { valid: errors.length === 0, errors, warnings };
}
