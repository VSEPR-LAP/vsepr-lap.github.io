import { getElement } from "../data/elementsData.js";

const STORAGE_KEY = "vsepr-builder-molecules-v1";
const MAX_SAVED = 24;

function getStorage() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch (_ignored) {}
  return null;
}

export function listSavedMolecules() {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_ignored) {
    return [];
  }
}

export function saveMoleculeToStorage(molecule) {
  const storage = getStorage();
  if (!storage || !molecule) return [];
  const list = listSavedMolecules().filter((item) => item.id !== molecule.id);
  const entry = {
    id: molecule.id,
    name: molecule.name || "Untitled Molecule",
    updatedAt: new Date().toISOString(),
    atomCount: molecule.atoms.length,
    bondCount: molecule.bonds.length,
    data: JSON.parse(JSON.stringify(molecule))
  };
  list.unshift(entry);
  const trimmed = list.slice(0, MAX_SAVED);
  storage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  return trimmed;
}

export function deleteSavedMoleculeFromStorage(id) {
  const storage = getStorage();
  if (!storage) return [];
  const next = listSavedMolecules().filter((item) => item.id !== id);
  storage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function serializeMoleculeJSON(molecule) {
  return JSON.stringify(
    {
      format: "vsepr-lab-molecule",
      version: 2,
      exportedAt: new Date().toISOString(),
      molecule
    },
    null,
    2
  );
}

export function parseMoleculeJSON(jsonText) {
  const parsed = typeof jsonText === "string" ? JSON.parse(jsonText) : jsonText;
  const mol = parsed && parsed.molecule && typeof parsed.molecule === "object" ? parsed.molecule : parsed;
  if (!mol || !Array.isArray(mol.atoms)) {
    throw new Error("Invalid molecule JSON: missing atoms array.");
  }

  // Support both internal format (bonds with atom1Id/atom2Id) and extended schema (bonds/resonanceStructures with from/to, atoms[].position)
  const atomIds = new Set();
  const normalizedAtoms = mol.atoms.map((a, idx) => {
    const id = a.id || `a_${idx + 1}`;
    atomIds.add(id);
    const pos = Array.isArray(a.position) ? a.position : null;
    return {
      ...a,
      id,
      element: a.element || "C",
      x: typeof a.x === "number" ? a.x : pos ? 320 + pos[0] * 60 : 320 + idx * 60,
      y: typeof a.y === "number" ? a.y : pos ? 200 - pos[1] * 60 : 200,
      z: typeof a.z === "number" ? a.z : pos ? pos[2] * 60 : 0,
      formalCharge: Number(a.formalCharge) || 0,
      lonePairs: typeof a.lonePairs === "number" ? a.lonePairs : 0
    };
  });

  const rawBonds = Array.isArray(mol.bonds)
    ? mol.bonds
    : Array.isArray(mol.resonanceStructures) && mol.resonanceStructures[0]?.bonds
      ? mol.resonanceStructures[0].bonds
      : [];

  const normalizedBonds = rawBonds.map((b, idx) => {
    const atom1Id = b.atom1Id || b.from;
    const atom2Id = b.atom2Id || b.to;
    if (!atomIds.has(atom1Id) || !atomIds.has(atom2Id)) {
      throw new Error(`Invalid bond reference in JSON: ${atom1Id} -> ${atom2Id}`);
    }
    const order = typeof b.order === "number" ? b.order : b.type === "double" ? 2 : b.type === "triple" ? 3 : b.type === "resonance" || b.type === "aromatic" ? 1.5 : 1;
    const type = b.type || (order === 2 ? "double" : order === 3 ? "triple" : !Number.isInteger(order) ? "resonance" : "single");
    return {
      ...b,
      id: b.id || `b_${idx + 1}`,
      atom1Id,
      atom2Id,
      type,
      order
    };
  });

  let resonance = mol.resonance;
  if (!resonance && Array.isArray(mol.resonanceStructures) && mol.resonanceStructures.length > 0) {
    resonance = {
      enabled: true,
      mode: "lewis",
      activeIndex: 0,
      contributors: mol.resonanceStructures.map((rs, idx) => ({
        id: rs.id || `R${idx + 1}`,
        label: rs.label || `Contributor ${idx + 1}`,
        weight: rs.weight ?? 1 / mol.resonanceStructures.length,
        atoms: rs.atoms || [],
        bonds: (rs.bonds || []).map((b) => ({
          from: b.from || b.atom1Id,
          to: b.to || b.atom2Id,
          order: b.order ?? 1,
          type: b.type
        }))
      })),
      hybrid: mol.resonanceHybrid || { delocalized: true }
    };
  }

  return {
    ...mol,
    atoms: normalizedAtoms,
    bonds: normalizedBonds,
    selectedCentralAtomId: mol.selectedCentralAtomId || mol.centralAtom || normalizedAtoms[0]?.id || null,
    resonance: resonance || { enabled: false, mode: "lewis", activeIndex: 0, contributors: [], hybrid: null }
  };
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Compute optimal lone-pair / unpaired-electron radial angles around an atom,
 * avoiding directions occupied by existing bonds.
 */
export function computeLonePairAngles(atom, bonds, allAtoms) {
  const atomMap = new Map(allAtoms.map((a) => [a.id, a]));
  const bondAngles = [];
  for (const b of bonds) {
    if (b.atom1Id !== atom.id && b.atom2Id !== atom.id) continue;
    const otherId = b.atom1Id === atom.id ? b.atom2Id : b.atom1Id;
    const other = atomMap.get(otherId);
    if (!other) continue;
    bondAngles.push(Math.atan2(other.y - atom.y, other.x - atom.x));
  }

  const totalDots = (Number(atom.lonePairs) || 0) + (Number(atom.unpairedElectrons) || 0);
  if (totalDots === 0) return [];

  const custom = Array.isArray(atom.lonePairAngles) ? atom.lonePairAngles : [];
  if (custom.length >= totalDots) {
    return custom.slice(0, totalDots);
  }

  // If no bonds, distribute evenly starting from top (-PI/2)
  if (bondAngles.length === 0) {
    return Array.from({ length: totalDots }, (_, i) => -Math.PI / 2 + (i * 2 * Math.PI) / totalDots);
  }

  // Find largest angular gaps between bonds
  const sorted = [...bondAngles].sort((a, b) => a - b);
  const gaps = [];
  for (let i = 0; i < sorted.length; i++) {
    const a1 = sorted[i];
    const a2 = i + 1 < sorted.length ? sorted[i + 1] : sorted[0] + 2 * Math.PI;
    gaps.push({ start: a1, span: a2 - a1 });
  }
  gaps.sort((a, b) => b.span - a.span);

  const result = [];
  const mainGap = gaps[0];
  for (let i = 0; i < totalDots; i++) {
    if (custom[i] !== undefined && Number.isFinite(custom[i])) {
      result.push(custom[i]);
    } else {
      const frac = (i + 1) / (totalDots + 1);
      result.push(mainGap.start + mainGap.span * frac);
    }
  }
  return result;
}

/**
 * Generate a self-contained SVG string representing the entire molecule.
 * Preserves atom labels, charges, isotopes, bond orders, coordinate/wedge/dash bonds,
 * lone pairs (2 dots), unpaired electrons, and text annotations.
 */
export function exportMoleculeSVG(molecule, { background = "#0b1123", theme = "dark" } = {}) {
  const atoms = molecule?.atoms || [];
  const bonds = molecule?.bonds || [];
  const annotations = molecule?.annotations || [];

  const isLight = theme === "light";
  const bg = background || (isLight ? "#f3f6fb" : "#0b1123");
  const strokeMain = isLight ? "#1e293b" : "#cbd5e1";
  const textMain = isLight ? "#0f172a" : "#e8eeff";
  const lpColor = isLight ? "#6d28d9" : "#a678ff";

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const a of atoms) {
    minX = Math.min(minX, a.x - 48);
    minY = Math.min(minY, a.y - 48);
    maxX = Math.max(maxX, a.x + 48);
    maxY = Math.max(maxY, a.y + 48);
  }
  for (const ann of annotations) {
    minX = Math.min(minX, ann.x - 60);
    minY = Math.min(minY, ann.y - 24);
    maxX = Math.max(maxX, ann.x + 120);
    maxY = Math.max(maxY, ann.y + 24);
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = 640;
    maxY = 400;
  }

  const width = Math.max(320, Math.round(maxX - minX));
  const height = Math.max(220, Math.round(maxY - minY));
  const atomMap = new Map(atoms.map((a) => [a.id, a]));

  const bondSvg = bonds
    .map((b) => {
      const a1 = atomMap.get(b.atom1Id);
      const a2 = atomMap.get(b.atom2Id);
      if (!a1 || !a2) return "";
      const dx = a2.x - a1.x;
      const dy = a2.y - a1.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      const pad = 18;
      const x1 = a1.x + ux * pad;
      const y1 = a1.y + uy * pad;
      const x2 = a2.x - ux * pad;
      const y2 = a2.y - uy * pad;

      if (b.type === "resonance" || b.type === "aromatic" || (typeof b.order === "number" && !Number.isInteger(b.order))) {
        const off = 4;
        const orderLabel = typeof b.order === "number" ? b.order.toFixed(2).replace(/\.?0+$/, "") : "1.5";
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        return `<line x1="${x1 + nx * off}" y1="${y1 + ny * off}" x2="${x2 + nx * off}" y2="${y2 + ny * off}" stroke="${strokeMain}" stroke-width="2.5" stroke-linecap="round"/>
                <line x1="${x1 - nx * off}" y1="${y1 - ny * off}" x2="${x2 - nx * off}" y2="${y2 - ny * off}" stroke="${strokeMain}" stroke-width="2.2" stroke-dasharray="5 4" stroke-linecap="round"/>
                <text x="${mx}" y="${my - 6}" fill="#38bdf8" font-family="sans-serif" font-size="10" font-weight="700" text-anchor="middle">${orderLabel}</text>`;
      }
      if (b.type === "ionic") {
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${strokeMain}" stroke-width="2.2" stroke-dasharray="3 5" stroke-linecap="round"/>`;
      }
      if (b.type === "double" || b.order === 2) {
        const off = 4;
        return `<line x1="${x1 + nx * off}" y1="${y1 + ny * off}" x2="${x2 + nx * off}" y2="${y2 + ny * off}" stroke="${strokeMain}" stroke-width="2.5" stroke-linecap="round"/>
                <line x1="${x1 - nx * off}" y1="${y1 - ny * off}" x2="${x2 - nx * off}" y2="${y2 - ny * off}" stroke="${strokeMain}" stroke-width="2.5" stroke-linecap="round"/>`;
      }
      if (b.type === "triple" || b.order === 3) {
        const off = 5.5;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${strokeMain}" stroke-width="2.2" stroke-linecap="round"/>
                <line x1="${x1 + nx * off}" y1="${y1 + ny * off}" x2="${x2 + nx * off}" y2="${y2 + ny * off}" stroke="${strokeMain}" stroke-width="2.2" stroke-linecap="round"/>
                <line x1="${x1 - nx * off}" y1="${y1 - ny * off}" x2="${x2 - nx * off}" y2="${y2 - ny * off}" stroke="${strokeMain}" stroke-width="2.2" stroke-linecap="round"/>`;
      }
      if (b.type === "coordinate") {
        const ax = x2 - ux * 8;
        const ay = y2 - uy * 8;
        return `<line x1="${x1}" y1="${y1}" x2="${ax}" y2="${ay}" stroke="${strokeMain}" stroke-width="2.5" stroke-linecap="round"/>
                <polygon points="${x2},${y2} ${ax + nx * 5},${ay + ny * 5} ${ax - nx * 5},${ay - ny * 5}" fill="${strokeMain}"/>`;
      }
      if (b.type === "wedge") {
        return `<polygon points="${x1},${y1} ${x2 + nx * 6},${y2 + ny * 6} ${x2 - nx * 6},${y2 - ny * 6}" fill="${strokeMain}"/>`;
      }
      if (b.type === "dash") {
        const steps = 6;
        let lines = "";
        for (let i = 1; i <= steps; i++) {
          const t = i / (steps + 1);
          const cx = x1 + (x2 - x1) * t;
          const cy = y1 + (y2 - y1) * t;
          const half = 1.5 + t * 4.5;
          lines += `<line x1="${cx + nx * half}" y1="${cy + ny * half}" x2="${cx - nx * half}" y2="${cy - ny * half}" stroke="${strokeMain}" stroke-width="2"/>`;
        }
        return lines;
      }
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${strokeMain}" stroke-width="2.6" stroke-linecap="round"/>`;
    })
    .join("\n");

  const atomSvg = atoms
    .map((a) => {
      const el = getElement(a.element);
      const angles = computeLonePairAngles(a, bonds, atoms);
      const lpCount = Number(a.lonePairs) || 0;
      let dotsSvg = "";
      angles.forEach((ang, idx) => {
        const dist = 25;
        const cx = a.x + Math.cos(ang) * dist;
        const cy = a.y + Math.sin(ang) * dist;
        if (idx < lpCount) {
          const tx = -Math.sin(ang) * 3.8;
          const ty = Math.cos(ang) * 3.8;
          dotsSvg += `<circle cx="${cx + tx}" cy="${cy + ty}" r="2.6" fill="${lpColor}"/>
                      <circle cx="${cx - tx}" cy="${cy - ty}" r="2.6" fill="${lpColor}"/>`;
        } else {
          dotsSvg += `<circle cx="${cx}" cy="${cy}" r="2.8" fill="#fbbf24"/>`;
        }
      });

      const chargeText =
        a.formalCharge && a.formalCharge !== 0
          ? `${Math.abs(a.formalCharge) > 1 ? Math.abs(a.formalCharge) : ""}${a.formalCharge > 0 ? "+" : "−"}`
          : "";

      return `<g>
        ${dotsSvg}
        <circle cx="${a.x}" cy="${a.y}" r="16" fill="${isLight ? "#ffffff" : "#151e38"}" stroke="${el.color}" stroke-width="2.4"/>
        <text x="${a.x}" y="${a.y + 5}" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="14" font-weight="700" fill="${textMain}">${escapeXml(a.element)}</text>
        ${a.isotope ? `<text x="${a.x - 14}" y="${a.y - 12}" text-anchor="end" font-family="Segoe UI, sans-serif" font-size="10" font-weight="600" fill="${textMain}">${escapeXml(a.isotope)}</text>` : ""}
        ${chargeText ? `<text x="${a.x + 15}" y="${a.y - 11}" text-anchor="start" font-family="Segoe UI, sans-serif" font-size="11" font-weight="700" fill="#ff9f43">${escapeXml(chargeText)}</text>` : ""}
      </g>`;
    })
    .join("\n");

  const annSvg = annotations
    .map(
      (ann) =>
        `<text x="${ann.x}" y="${ann.y}" font-family="Segoe UI, sans-serif" font-size="13" font-weight="600" fill="${textMain}">${escapeXml(ann.text)}</text>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${width} ${height}" width="${width}" height="${height}">
  <rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="${bg}"/>
  <g>${bondSvg}</g>
  <g>${atomSvg}</g>
  <g>${annSvg}</g>
</svg>`;
}

export function triggerFileDownload(filename, blobOrText, mimeType = "text/plain") {
  const blob =
    blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportMoleculePNG(molecule, filename, options = {}) {
  const svgText = exportMoleculeSVG(molecule, options);
  const svgBlob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob((pngBlob) => {
        if (!pngBlob) {
          reject(new Error("Failed to encode PNG"));
          return;
        }
        triggerFileDownload(filename, pngBlob, "image/png");
        resolve();
      }, "image/png");
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}
