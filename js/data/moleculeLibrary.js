/**
 * Unified Atomic Library & Compound Registry for VSEPR-LAP.
 * Aggregates modular verified datasets with lazy structure builders,
 * normalized formula search, chemical class tags (oxides, hydrides, halides),
 * geometry filtering, and sorting.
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
  { id: "inorganic", label: "Inorganic Molecules" },
  { id: "resonance", label: "Polyatomic Ions & Resonance" },
  { id: "acid_base", label: "Acids & Bases" },
  { id: "ionic", label: "Salts & Ionic Solids" },
  { id: "oxide", label: "Oxides" },
  { id: "hydride", label: "Hydrides" },
  { id: "halide", label: "Halides" },
  { id: "hydrocarbon", label: "Hydrocarbons" },
  { id: "alcohol_ether", label: "Alcohols & Ethers" },
  { id: "carbonyl", label: "Carbonyls" },
  { id: "carboxylic_deriv", label: "Carboxylic Acids & Derivatives" },
  { id: "functional", label: "Functional Groups" },
  { id: "biomolecule", label: "Biomolecules" },
  { id: "aromatic_advanced", label: "Aromatic & Advanced" }
];

const OXIDE_IDS = new Set(["h2o", "co2", "so2", "so3", "no", "no2", "n2o", "n2o4", "co", "mgo", "al2o3", "h2o2"]);
const HYDRIDE_IDS = new Set(["h2o", "nh3", "ch4", "h2s", "hcl", "hf", "hbr", "hi", "ph3", "sih4", "n2h4"]);
const HALIDE_IDS = new Set([
  "hcl", "hf", "hbr", "hi", "pcl3", "pcl5", "sf4", "sf6", "clf3", "brf5", "if7",
  "xef2", "xef4", "xef6", "bf3", "bcl3", "becl2", "sicl4", "ccl4", "pf5", "nf3",
  "of2", "nacl", "kcl", "mgcl2", "cacl2", "lif", "kbr", "ki", "bacl2", "fecl3",
  "alcl3", "brf3", "clf5", "sf5cl", "socl2", "pocl3", "cocl2", "xeof4"
]);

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

  const extraTags = [];
  if (OXIDE_IDS.has(entry.id)) extraTags.push("oxide");
  if (HYDRIDE_IDS.has(entry.id)) extraTags.push("hydride");
  if (HALIDE_IDS.has(entry.id)) extraTags.push("halide");
  if (extraTags.length) {
    entry.tags = Array.from(new Set([...(entry.tags || []), ...extraTags]));
  }
  return true;
});

const BY_ID = new Map(MOLECULE_LIBRARY.map((m) => [m.id, m]));

export function getMoleculeById(id) {
  return BY_ID.get(id) || null;
}

export function getAvailableGeometries() {
  const set = new Set();
  for (const m of MOLECULE_LIBRARY) {
    const g = m.vsepr?.molecularGeometry;
    if (g && !g.includes("(") && !g.includes("Not applicable")) {
      set.add(g);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function searchMolecules(
  query = "",
  { category = "all", tag = "all", resonanceOnly = false, polarOnly = "all", geometry = "all", sortBy = "default" } = {}
) {
  const qRaw = String(query || "").trim().toLowerCase();
  const qNorm = normalizeFormula(qRaw);

  const filtered = MOLECULE_LIBRARY.filter((m) => {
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
    if (geometry && geometry !== "all") {
      const mg = (m.vsepr?.molecularGeometry || "").toLowerCase();
      if (!mg.includes(geometry.toLowerCase())) return false;
    }

    if (!qRaw) return true;
    return (
      m.name.toLowerCase().includes(qRaw) ||
      (m.commonName && m.commonName.toLowerCase().includes(qRaw)) ||
      (m.aliases && m.aliases.some((a) => a.toLowerCase().includes(qRaw))) ||
      m.formula.toLowerCase().includes(qRaw) ||
      (qNorm && m.normalizedFormula && m.normalizedFormula.includes(qNorm)) ||
      (m.cas && m.cas.toLowerCase().includes(qRaw)) ||
      (m.vsepr?.notation && m.vsepr.notation.toLowerCase().includes(qRaw)) ||
      (m.vsepr?.molecularGeometry && m.vsepr.molecularGeometry.toLowerCase().includes(qRaw)) ||
      (m.vsepr?.electronGeometry && m.vsepr.electronGeometry.toLowerCase().includes(qRaw)) ||
      (Array.isArray(m.tags) && m.tags.some((t) => t.toLowerCase().includes(qRaw)))
    );
  });

  if (sortBy === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === "name-desc") {
    filtered.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sortBy === "mass-asc") {
    filtered.sort((a, b) => (a.mass ?? 9999) - (b.mass ?? 9999));
  } else if (sortBy === "mass-desc") {
    filtered.sort((a, b) => (b.mass ?? 0) - (a.mass ?? 0));
  } else if (qRaw) {
    // Rank exact formula or exact name matches first
    filtered.sort((a, b) => {
      const aExact = (a.normalizedFormula === qNorm || a.name.toLowerCase() === qRaw) ? 0 : 1;
      const bExact = (b.normalizedFormula === qNorm || b.name.toLowerCase() === qRaw) ? 0 : 1;
      return aExact - bExact;
    });
  }

  return filtered;
}
