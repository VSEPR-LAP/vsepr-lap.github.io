/**
 * Unified Atomic Library & Compound Registry for VSEPR-LAP.
 * Aggregates modular verified datasets with lazy structure builders,
 * normalized formula search, and multi-tag filtering.
 */

import { INORGANIC_COMPOUNDS } from "./library/inorganicData.js";
import { IONS_RESONANCE_COMPOUNDS } from "./library/ionsResonanceData.js";
import { ACIDS_BASES_IONIC } from "./library/acidsBasesIonicData.js";
import { ORGANIC_COMPOUNDS } from "./library/organicData.js";
import { BIOMOLECULES_AND_ADVANCED } from "./library/biomoleculesAdvancedData.js";
import { EXTRA_COMPOUNDS } from "./library/extraCompoundsData.js";
import { normalizeFormula } from "./library/helpers.js";

export const LIBRARY_CATEGORIES = [
  { id: "all", label: "All Compounds" },
  { id: "inorganic", label: "Basic Inorganic" },
  { id: "resonance", label: "Polyatomic Ions & Resonance" },
  { id: "acid_base", label: "Acids & Bases" },
  { id: "ionic", label: "Salts & Ionic Solids" },
  { id: "hydrocarbon", label: "Hydrocarbons" },
  { id: "alcohol_ether", label: "Alcohols & Ethers" },
  { id: "carbonyl", label: "Carbonyls (Aldehydes & Ketones)" },
  { id: "carboxylic_deriv", label: "Carboxylic Acids & Derivatives" },
  { id: "functional", label: "Functional Groups" },
  { id: "biomolecule", label: "Biomolecules" },
  { id: "aromatic_advanced", label: "Aromatic & Advanced" }
];

const ALL_RAW = [
  ...INORGANIC_COMPOUNDS,
  ...IONS_RESONANCE_COMPOUNDS,
  ...ACIDS_BASES_IONIC,
  ...ORGANIC_COMPOUNDS,
  ...BIOMOLECULES_AND_ADVANCED,
  ...EXTRA_COMPOUNDS
];

const SEEN_IDS = new Set();
export const MOLECULE_LIBRARY = ALL_RAW.filter((entry) => {
  if (!entry || !entry.id || SEEN_IDS.has(entry.id)) return false;
  SEEN_IDS.add(entry.id);
  return true;
});

const BY_ID = new Map(MOLECULE_LIBRARY.map((m) => [m.id, m]));

export function getMoleculeById(id) {
  return BY_ID.get(id) || null;
}

export function searchMolecules(query = "", { category = "all", tag = "all", resonanceOnly = false, polarOnly = "all" } = {}) {
  const qRaw = String(query || "").trim().toLowerCase();
  const qNorm = normalizeFormula(qRaw);

  return MOLECULE_LIBRARY.filter((m) => {
    if (category && category !== "all") {
      const matchesCat = m.category === category || (Array.isArray(m.tags) && m.tags.includes(category));
      if (!matchesCat) return false;
    }
    if (tag && tag !== "all") {
      if (!Array.isArray(m.tags) || !m.tags.includes(tag)) return false;
    }
    if (resonanceOnly && !m.hasResonance) return false;
    if (polarOnly === "polar" && !m.polarity?.polar) return false;
    if (polarOnly === "nonpolar" && m.polarity?.polar) return false;

    if (!qRaw) return true;
    return (
      m.name.toLowerCase().includes(qRaw) ||
      (m.commonName && m.commonName.toLowerCase().includes(qRaw)) ||
      (m.aliases && m.aliases.some((a) => a.toLowerCase().includes(qRaw))) ||
      m.formula.toLowerCase().includes(qRaw) ||
      (m.normalizedFormula && m.normalizedFormula.includes(qNorm)) ||
      (m.cas && m.cas.toLowerCase().includes(qRaw)) ||
      (m.vsepr?.notation && m.vsepr.notation.toLowerCase().includes(qRaw)) ||
      (m.vsepr?.molecularGeometry && m.vsepr.molecularGeometry.toLowerCase().includes(qRaw)) ||
      (Array.isArray(m.tags) && m.tags.some((t) => t.toLowerCase().includes(qRaw)))
    );
  });
}
