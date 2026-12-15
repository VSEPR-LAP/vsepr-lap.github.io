import { getElement } from "../data/elementsData.js";
import { sub } from "../data/vseprData.js";

const BOND_TYPE_ORDER = {
  single: 1,
  double: 2,
  triple: 3,
  resonance: 1.5,
  aromatic: 1.5,
  coordinate: 1,
  ionic: 1,
  wedge: 1,
  dash: 1
};

export function getBondOrder(bond) {
  if (!bond) return 1;
  if (typeof bond.order === "number" && Number.isFinite(bond.order) && bond.order > 0) {
    return bond.order;
  }
  return BOND_TYPE_ORDER[bond.type] ?? 1;
}

let nextUid = 1;
function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${(nextUid++).toString(36)}`;
}

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function createEmptyMolecule(name = "Untitled Molecule") {
  return {
    id: uid("mol"),
    name,
    atoms: [],
    bonds: [],
    annotations: [],
    selectedCentralAtomId: null,
    selectedAtomId: null,
    selectedBondId: null,
    selectedAnnotationId: null,
    view: {
      zoom: 1,
      panX: 0,
      panY: 0,
      snapToGrid: false,
      showLonePairs: true,
      showPolarity: false,
      mode: "2d"
    },
    resonance: {
      enabled: false,
      mode: "lewis",
      activeIndex: 0,
      contributors: [],
      hybrid: null
    },
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  };
}

/**
 * Compute Hill-system molecular formula (C first, then H if C present, then alphabetical)
 * plus total formal charge badge.
 */
export function computeFormula(molecule) {
  if (!molecule || !molecule.atoms.length) return "—";
  const counts = new Map();
  let totalCharge = 0;

  for (const atom of molecule.atoms) {
    const sym = atom.element || "X";
    counts.set(sym, (counts.get(sym) || 0) + 1);
    totalCharge += Number(atom.formalCharge) || 0;
  }

  const keys = [...counts.keys()];
  const ordered = [];
  if (counts.has("C")) {
    ordered.push("C");
    if (counts.has("H")) ordered.push("H");
    for (const k of keys.sort()) {
      if (k !== "C" && k !== "H") ordered.push(k);
    }
  } else {
    for (const k of keys.sort()) ordered.push(k);
  }

  let formula = ordered
    .map((sym) => {
      const n = counts.get(sym);
      return sym + (n > 1 ? sub(n) : "");
    })
    .join("");

  if (totalCharge !== 0) {
    const abs = Math.abs(totalCharge);
    const supDigits = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
    const sup = abs > 1 ? String(abs).replace(/\d/g, (d) => supDigits[d] || d) : "";
    formula += sup + (totalCharge > 0 ? "⁺" : "⁻");
  }

  return formula;
}

/**
 * Aggregate molecule-wide statistics derived directly from the shared model.
 */
export function computeMolecularStats(molecule) {
  const atoms = molecule?.atoms || [];
  const bonds = molecule?.bonds || [];

  let totalFormalCharge = 0;
  let totalLonePairs = 0;
  let totalUnpaired = 0;

  for (const a of atoms) {
    totalFormalCharge += Number(a.formalCharge) || 0;
    totalLonePairs += Number(a.lonePairs) || 0;
    totalUnpaired += Number(a.unpairedElectrons) || 0;
  }

  const bondDistribution = {
    single: 0,
    double: 0,
    triple: 0,
    coordinate: 0,
    wedge: 0,
    dash: 0
  };

  for (const b of bonds) {
    const t = b.type || (b.order === 2 ? "double" : b.order === 3 ? "triple" : "single");
    if (bondDistribution[t] !== undefined) {
      bondDistribution[t] += 1;
    } else {
      bondDistribution.single += 1;
    }
  }

  return {
    atomCount: atoms.length,
    bondCount: bonds.length,
    formula: computeFormula(molecule),
    totalFormalCharge,
    totalLonePairs,
    totalUnpaired,
    bondDistribution
  };
}

/**
 * Centralized shared molecular data store with Undo/Redo and pub/sub notifications.
 */
export class MoleculeStore {
  constructor(initialMolecule = null) {
    this.molecule = initialMolecule ? cloneData(initialMolecule) : createEmptyMolecule();
    this.history = [];
    this.future = [];
    this.maxHistory = 60;
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(reason = "update") {
    this.molecule.metadata.updatedAt = new Date().toISOString();
    for (const fn of this.listeners) {
      fn(this.molecule, reason);
    }
  }

  _snapshot() {
    return cloneData({
      name: this.molecule.name,
      atoms: this.molecule.atoms,
      bonds: this.molecule.bonds,
      annotations: this.molecule.annotations,
      selectedCentralAtomId: this.molecule.selectedCentralAtomId,
      selectedAtomId: this.molecule.selectedAtomId,
      selectedBondId: this.molecule.selectedBondId,
      selectedAnnotationId: this.molecule.selectedAnnotationId
    });
  }

  _pushHistory() {
    this.history.push(this._snapshot());
    if (this.history.length > this.maxHistory) this.history.shift();
    this.future = [];
  }

  _restoreSnapshot(snap) {
    this.molecule.name = snap.name;
    this.molecule.atoms = cloneData(snap.atoms);
    this.molecule.bonds = cloneData(snap.bonds);
    this.molecule.annotations = cloneData(snap.annotations || []);
    this.molecule.selectedCentralAtomId = snap.selectedCentralAtomId;
    this.molecule.selectedAtomId = snap.selectedAtomId;
    this.molecule.selectedBondId = snap.selectedBondId;
    this.molecule.selectedAnnotationId = snap.selectedAnnotationId;
  }

  canUndo() {
    return this.history.length > 0;
  }

  canRedo() {
    return this.future.length > 0;
  }

  undo() {
    if (!this.canUndo()) return false;
    this.future.push(this._snapshot());
    const prev = this.history.pop();
    this._restoreSnapshot(prev);
    this.notify("undo");
    return true;
  }

  redo() {
    if (!this.canRedo()) return false;
    this.history.push(this._snapshot());
    const next = this.future.pop();
    this._restoreSnapshot(next);
    this.notify("redo");
    return true;
  }

  getAtom(atomId) {
    return this.molecule.atoms.find((a) => a.id === atomId) || null;
  }

  getBond(bondId) {
    return this.molecule.bonds.find((b) => b.id === bondId) || null;
  }

  getBondBetween(atom1Id, atom2Id) {
    return (
      this.molecule.bonds.find(
        (b) =>
          (b.atom1Id === atom1Id && b.atom2Id === atom2Id) ||
          (b.atom1Id === atom2Id && b.atom2Id === atom1Id)
      ) || null
    );
  }

  getAtomBonds(atomId) {
    return this.molecule.bonds.filter((b) => b.atom1Id === atomId || b.atom2Id === atomId);
  }

  getConnectedComponent(startAtomId) {
    const visited = new Set();
    const queue = [startAtomId];
    while (queue.length) {
      const curr = queue.shift();
      if (visited.has(curr)) continue;
      visited.add(curr);
      for (const b of this.getAtomBonds(curr)) {
        const other = b.atom1Id === curr ? b.atom2Id : b.atom1Id;
        if (!visited.has(other)) queue.push(other);
      }
    }
    return visited;
  }

  snapCoord(val) {
    if (!this.molecule.view.snapToGrid) return Math.round(val * 10) / 10;
    return Math.round(val / 24) * 24;
  }

  setName(name) {
    this.molecule.name = (name || "").trim() || "Untitled Molecule";
    this.notify("meta");
  }

  setView(patch) {
    Object.assign(this.molecule.view, patch);
    this.notify("view");
  }

  selectAtom(atomId) {
    this.molecule.selectedAtomId = atomId || null;
    this.molecule.selectedBondId = null;
    this.molecule.selectedAnnotationId = null;
    this.notify("selection");
  }

  selectBond(bondId) {
    this.molecule.selectedBondId = bondId || null;
    this.molecule.selectedAtomId = null;
    this.molecule.selectedAnnotationId = null;
    this.notify("selection");
  }

  selectAnnotation(annId) {
    this.molecule.selectedAnnotationId = annId || null;
    this.molecule.selectedAtomId = null;
    this.molecule.selectedBondId = null;
    this.notify("selection");
  }

  clearSelection() {
    this.molecule.selectedAtomId = null;
    this.molecule.selectedBondId = null;
    this.molecule.selectedAnnotationId = null;
    this.notify("selection");
  }

  setCentralAtom(atomId) {
    this.molecule.selectedCentralAtomId = atomId && this.getAtom(atomId) ? atomId : null;
    this.notify("central");
  }

  addAtom({ element = "C", x = 320, y = 220, z = 0, formalCharge = 0, isotope = null, lonePairs = 0, unpairedElectrons = 0 } = {}) {
    this._pushHistory();
    const el = getElement(element);
    const atom = {
      id: uid("a"),
      element: el.sym,
      x: this.snapCoord(x),
      y: this.snapCoord(y),
      z: Number(z) || 0,
      formalCharge: Number(formalCharge) || 0,
      isotope: isotope ? Number(isotope) : null,
      lonePairs: Math.max(0, Math.min(6, Number(lonePairs) || 0)),
      lonePairAngles: [],
      unpairedElectrons: Math.max(0, Math.min(4, Number(unpairedElectrons) || 0))
    };
    this.molecule.atoms.push(atom);
    this.molecule.selectedAtomId = atom.id;
    this.molecule.selectedBondId = null;
    this.molecule.selectedAnnotationId = null;
    if (!this.molecule.selectedCentralAtomId) {
      this.molecule.selectedCentralAtomId = atom.id;
    }
    this.notify("atom-add");
    return atom;
  }

  updateAtom(atomId, patch, { recordHistory = true } = {}) {
    const atom = this.getAtom(atomId);
    if (!atom) return null;
    if (recordHistory) this._pushHistory();
    if (patch.element !== undefined) atom.element = getElement(patch.element).sym;
    if (patch.x !== undefined) atom.x = Number(patch.x);
    if (patch.y !== undefined) atom.y = Number(patch.y);
    if (patch.z !== undefined) atom.z = Number(patch.z);
    if (patch.formalCharge !== undefined) atom.formalCharge = Math.max(-4, Math.min(4, Number(patch.formalCharge) || 0));
    if (patch.isotope !== undefined) atom.isotope = patch.isotope ? Number(patch.isotope) : null;
    if (patch.lonePairs !== undefined) {
      atom.lonePairs = Math.max(0, Math.min(6, Number(patch.lonePairs) || 0));
    }
    if (patch.lonePairAngles !== undefined) {
      atom.lonePairAngles = Array.isArray(patch.lonePairAngles) ? [...patch.lonePairAngles] : [];
    }
    if (patch.unpairedElectrons !== undefined) {
      atom.unpairedElectrons = Math.max(0, Math.min(4, Number(patch.unpairedElectrons) || 0));
    }
    this.notify("atom-update");
    return atom;
  }

  beginMoveBatch() {
    this._pushHistory();
  }

  moveAtoms(moves) {
    for (const { id, x, y } of moves) {
      const atom = this.getAtom(id);
      if (atom) {
        atom.x = x;
        atom.y = y;
      }
    }
    this.notify("atom-move");
  }

  deleteAtom(atomId) {
    const idx = this.molecule.atoms.findIndex((a) => a.id === atomId);
    if (idx === -1) return false;
    this._pushHistory();
    this.molecule.atoms.splice(idx, 1);
    this.molecule.bonds = this.molecule.bonds.filter(
      (b) => b.atom1Id !== atomId && b.atom2Id !== atomId
    );
    if (this.molecule.selectedAtomId === atomId) this.molecule.selectedAtomId = null;
    if (this.molecule.selectedCentralAtomId === atomId) {
      this.molecule.selectedCentralAtomId = this.autoPickCentralAtomId();
    }
    if (this.molecule.selectedBondId && !this.getBond(this.molecule.selectedBondId)) {
      this.molecule.selectedBondId = null;
    }
    this.notify("atom-delete");
    return true;
  }

  addOrUpdateBond(atom1Id, atom2Id, type = "single") {
    if (!atom1Id || !atom2Id || atom1Id === atom2Id) return null;
    if (!this.getAtom(atom1Id) || !this.getAtom(atom2Id)) return null;

    const existing = this.getBondBetween(atom1Id, atom2Id);
    const order = BOND_TYPE_ORDER[type] || 1;
    const stereo = type === "wedge" ? "wedge" : type === "dash" ? "dash" : "none";

    this._pushHistory();
    if (existing) {
      existing.type = type;
      existing.order = order;
      existing.stereo = stereo;
      existing.direction = type === "coordinate" ? `${atom1Id}->${atom2Id}` : null;
      this.molecule.selectedBondId = existing.id;
      this.molecule.selectedAtomId = null;
      this.notify("bond-update");
      return existing;
    }

    const bond = {
      id: uid("b"),
      atom1Id,
      atom2Id,
      order,
      type,
      direction: type === "coordinate" ? `${atom1Id}->${atom2Id}` : null,
      stereo
    };
    this.molecule.bonds.push(bond);
    this.molecule.selectedBondId = bond.id;
    this.molecule.selectedAtomId = null;
    this.notify("bond-add");
    return bond;
  }

  updateBond(bondId, patch) {
    const bond = this.getBond(bondId);
    if (!bond) return null;
    this._pushHistory();
    if (patch.type !== undefined) {
      bond.type = patch.type;
      bond.order = BOND_TYPE_ORDER[patch.type] || 1;
      bond.stereo = patch.type === "wedge" ? "wedge" : patch.type === "dash" ? "dash" : "none";
      if (patch.type === "coordinate" && !bond.direction) {
        bond.direction = `${bond.atom1Id}->${bond.atom2Id}`;
      } else if (patch.type !== "coordinate") {
        bond.direction = null;
      }
    }
    if (patch.order !== undefined) bond.order = Math.max(1, Math.min(3, Number(patch.order) || 1));
    if (patch.direction !== undefined) bond.direction = patch.direction;
    if (patch.reverseDirection) {
      const tmp = bond.atom1Id;
      bond.atom1Id = bond.atom2Id;
      bond.atom2Id = tmp;
      if (bond.type === "coordinate") {
        bond.direction = `${bond.atom1Id}->${bond.atom2Id}`;
      }
    }
    this.notify("bond-update");
    return bond;
  }

  deleteBond(bondId) {
    const idx = this.molecule.bonds.findIndex((b) => b.id === bondId);
    if (idx === -1) return false;
    this._pushHistory();
    this.molecule.bonds.splice(idx, 1);
    if (this.molecule.selectedBondId === bondId) this.molecule.selectedBondId = null;
    this.notify("bond-delete");
    return true;
  }

  addAnnotation({ text = "Note", x = 320, y = 120 } = {}) {
    this._pushHistory();
    const ann = {
      id: uid("t"),
      text: String(text || "Note"),
      x: this.snapCoord(x),
      y: this.snapCoord(y)
    };
    this.molecule.annotations.push(ann);
    this.molecule.selectedAnnotationId = ann.id;
    this.molecule.selectedAtomId = null;
    this.molecule.selectedBondId = null;
    this.notify("annotation-add");
    return ann;
  }

  updateAnnotation(annId, patch, { recordHistory = true } = {}) {
    const ann = this.molecule.annotations.find((a) => a.id === annId);
    if (!ann) return null;
    if (recordHistory) this._pushHistory();
    if (patch.text !== undefined) ann.text = String(patch.text);
    if (patch.x !== undefined) ann.x = Number(patch.x);
    if (patch.y !== undefined) ann.y = Number(patch.y);
    this.notify("annotation-update");
    return ann;
  }

  deleteAnnotation(annId) {
    const idx = this.molecule.annotations.findIndex((a) => a.id === annId);
    if (idx === -1) return false;
    this._pushHistory();
    this.molecule.annotations.splice(idx, 1);
    if (this.molecule.selectedAnnotationId === annId) this.molecule.selectedAnnotationId = null;
    this.notify("annotation-delete");
    return true;
  }

  clear() {
    if (!this.molecule.atoms.length && !this.molecule.bonds.length && !this.molecule.annotations.length) {
      return;
    }
    this._pushHistory();
    this.molecule.atoms = [];
    this.molecule.bonds = [];
    this.molecule.annotations = [];
    this.molecule.selectedCentralAtomId = null;
    this.molecule.selectedAtomId = null;
    this.molecule.selectedBondId = null;
    this.molecule.selectedAnnotationId = null;
    this.notify("clear");
  }

  loadMolecule(data, { resetHistory = true } = {}) {
    if (!data || !Array.isArray(data.atoms) || !Array.isArray(data.bonds)) {
      throw new Error("Invalid molecule data: atoms and bonds arrays are required.");
    }
    if (!resetHistory) this._pushHistory();
    else {
      this.history = [];
      this.future = [];
    }
    const base = createEmptyMolecule(data.name || "Loaded Molecule");
    base.id = data.id || base.id;
    base.atoms = cloneData(data.atoms);
    base.bonds = cloneData(data.bonds);
    base.annotations = cloneData(data.annotations || []);
    base.selectedCentralAtomId = data.selectedCentralAtomId || this.autoPickCentralAtomIdFromAtoms(base.atoms, base.bonds);
    base.view = { ...base.view, ...(data.view || {}) };
    this.molecule = base;
    this.notify("load");
  }

  autoPickCentralAtomId() {
    return this.autoPickCentralAtomIdFromAtoms(this.molecule.atoms, this.molecule.bonds);
  }

  autoPickCentralAtomIdFromAtoms(atoms, bonds) {
    if (!atoms.length) return null;
    let bestId = atoms[0].id;
    let bestScore = -1;
    for (const a of atoms) {
      const deg = bonds.filter((b) => b.atom1Id === a.id || b.atom2Id === a.id).length;
      const nonHBonus = a.element !== "H" ? 0.5 : 0;
      const score = deg + nonHBonus;
      if (score > bestScore) {
        bestScore = score;
        bestId = a.id;
      }
    }
    return bestId;
  }

  /**
   * Improve 2D layout without altering connectivity, bond orders, or lone pairs.
   * Uses a deterministic force-directed relaxation centered on the canvas.
   */
  autoArrange(centerX = 360, centerY = 230) {
    const atoms = this.molecule.atoms;
    const bonds = this.molecule.bonds;
    if (atoms.length === 0) return;

    this._pushHistory();

    if (atoms.length === 1) {
      atoms[0].x = centerX;
      atoms[0].y = centerY;
      this.notify("arrange");
      return;
    }

    const idealLen = 88;
    const pos = new Map();
    atoms.forEach((a, idx) => {
      // Break exact overlap if any
      const jitterX = (idx % 3 - 1) * 4;
      const jitterY = (Math.floor(idx / 3) % 3 - 1) * 4;
      pos.set(a.id, { x: a.x + jitterX, y: a.y + jitterY, vx: 0, vy: 0 });
    });

    // If all atoms are clustered very tightly, seed on a circle first
    const xs = atoms.map((a) => a.x);
    const ys = atoms.map((a) => a.y);
    const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    if (span < 20) {
      atoms.forEach((a, i) => {
        const ang = (i * 2 * Math.PI) / atoms.length;
        pos.set(a.id, {
          x: centerX + Math.cos(ang) * idealLen,
          y: centerY + Math.sin(ang) * idealLen,
          vx: 0,
          vy: 0
        });
      });
    }

    const adj = new Map(atoms.map((a) => [a.id, []]));
    for (const b of bonds) {
      adj.get(b.atom1Id)?.push(b.atom2Id);
      adj.get(b.atom2Id)?.push(b.atom1Id);
    }

    // 140 iterations of spring-embedder + angular separation
    for (let iter = 0; iter < 140; iter++) {
      const forces = new Map(atoms.map((a) => [a.id, { fx: 0, fy: 0 }]));

      // Pairwise electrostatic repulsion
      for (let i = 0; i < atoms.length; i++) {
        for (let j = i + 1; j < atoms.length; j++) {
          const a = atoms[i];
          const b = atoms[j];
          const pa = pos.get(a.id);
          const pb = pos.get(b.id);
          let dx = pb.x - pa.x;
          let dy = pb.y - pa.y;
          let d2 = dx * dx + dy * dy;
          if (d2 < 1) {
            dx = 1;
            dy = 0.5;
            d2 = 1.25;
          }
          const d = Math.sqrt(d2);
          const rep = 4200 / d2;
          const fx = (rep * dx) / d;
          const fy = (rep * dy) / d;
          forces.get(a.id).fx -= fx;
          forces.get(a.id).fy -= fy;
          forces.get(b.id).fx += fx;
          forces.get(b.id).fy += fy;
        }
      }

      // Bond spring attraction to idealLen
      for (const b of bonds) {
        const pa = pos.get(b.atom1Id);
        const pb = pos.get(b.atom2Id);
        if (!pa || !pb) continue;
        const dx = pb.x - pa.x;
        const dy = pb.y - pa.y;
        const d = Math.hypot(dx, dy) || 1;
        const stretch = (d - idealLen) * 0.14;
        const fx = (stretch * dx) / d;
        const fy = (stretch * dy) / d;
        forces.get(b.atom1Id).fx += fx;
        forces.get(b.atom1Id).fy += fy;
        forces.get(b.atom2Id).fx -= fx;
        forces.get(b.atom2Id).fy -= fy;
      }

      // Gentle pull toward canvas center so disconnected fragments stay visible
      for (const a of atoms) {
        const pa = pos.get(a.id);
        forces.get(a.id).fx += (centerX - pa.x) * 0.015;
        forces.get(a.id).fy += (centerY - pa.y) * 0.015;
      }

      const damping = 0.65;
      for (const a of atoms) {
        const p = pos.get(a.id);
        const f = forces.get(a.id);
        p.vx = (p.vx + f.fx) * damping;
        p.vy = (p.vy + f.fy) * damping;
        const step = Math.hypot(p.vx, p.vy);
        if (step > 24) {
          p.vx = (p.vx / step) * 24;
          p.vy = (p.vy / step) * 24;
        }
        p.x += p.vx;
        p.y += p.vy;
      }
    }

    // Recenter centroid exactly at (centerX, centerY)
    let cx = 0;
    let cy = 0;
    for (const a of atoms) {
      const p = pos.get(a.id);
      cx += p.x;
      cy += p.y;
    }
    cx /= atoms.length;
    cy /= atoms.length;

    for (const a of atoms) {
      const p = pos.get(a.id);
      a.x = Math.round((p.x - cx + centerX) * 10) / 10;
      a.y = Math.round((p.y - cy + centerY) * 10) / 10;
    }

    this.notify("arrange");
  }
}
