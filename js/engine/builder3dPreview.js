import * as THREE from "../../assets/vendor/three-bundle.min.js";
import { getElement } from "../data/elementsData.js";
import { getDomainVectors } from "./geometryMath.js";
import { analyzeAtomVSEPR } from "./moleculeValidation.js";
import { computeLonePairAngles } from "./moleculeExport.js";
import { getActiveResonanceView } from "./resonanceEngine.js";

const UP = new THREE.Vector3(0, 1, 0);

function createLabelSprite(text, color = "#e8eeff") {
  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  ctx.font = '700 30px "Segoe UI", system-ui, sans-serif';
  const w = Math.min(148, Math.max(58, ctx.measureText(text).width + 24));
  const h = 42;
  const x = (canvas.width - w) / 2;
  const y = (canvas.height - h) / 2;

  ctx.fillStyle = "rgba(9, 14, 28, 0.85)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(77, 216, 255, 0.6)";
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.95, 0.38, 1);
  return sprite;
}

function createLonePairLobeGeometry() {
  const pts = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = 0.18 + t * 0.95;
    const r = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.34;
    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  return new THREE.LatheGeometry(pts, 20);
}

function disposeGroup(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (child.material.map) child.material.map.dispose();
      child.material.dispose();
    }
  }
}

/**
 * 3D Preview Viewport for Molecule Builder.
 * Derives directly from the shared MoleculeStore state.
 */
export class Builder3DPreview {
  constructor(container) {
    this.container = container;
    this.active = false;
    this.isFallback = false;
    this.showLabels = true;
    this.showLonePairs = true;
    this.styleMode = "ball-stick";
    this.yaw = 0.4;
    this.pitch = 0.25;
    this.zoomZ = 7.5;
    this.dragging = false;
    this.modeLabel = "Schematic 3D";
    this._lastMolecule = null;

    this._init();
  }

  _init() {
    try {
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
      this.camera.position.z = this.zoomZ;

      this.group = new THREE.Group();
      this.scene.add(this.group);

      this.scene.add(new THREE.AmbientLight(0xffffff, 0.62));
      this.scene.add(new THREE.HemisphereLight(0xaad4ff, 0x1b2342, 0.45));
      const key = new THREE.DirectionalLight(0xffffff, 0.95);
      key.position.set(4, 6, 5);
      this.scene.add(key);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.container.appendChild(this.renderer.domElement);

      this._bindPointer(this.renderer.domElement);
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.container);
      this.resize();
      this._animate();
    } catch (_err) {
      this.isFallback = true;
      this.fallbackBox = document.createElement("div");
      this.fallbackBox.className = "mb-3d-fallback";
      this.fallbackBox.textContent = "WebGL 3D preview is unavailable in this browser environment.";
      this.container.appendChild(this.fallbackBox);
    }
  }

  _bindPointer(dom) {
    dom.style.touchAction = "none";
    const pointers = new Map();
    let lastPinchDist = 0;

    dom.addEventListener("pointerdown", (e) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.dragging = true;
      dom.setPointerCapture?.(e.pointerId);
    });

    dom.addEventListener("pointermove", (e) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;

      if (pointers.size === 2) {
        const other = Array.from(pointers.entries()).find(([id]) => id !== e.pointerId)?.[1];
        if (other) {
          const dist = Math.hypot(e.clientX - other.x, e.clientY - other.y);
          if (lastPinchDist > 0) {
            this.zoomZ = Math.max(3.2, Math.min(18, this.zoomZ - (dist - lastPinchDist) * 0.028));
            if (this.camera) this.camera.position.z = this.zoomZ;
          }
          lastPinchDist = dist;
        }
      } else if (this.dragging) {
        this.yaw += (e.clientX - prev.x) * 0.01;
        this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch + (e.clientY - prev.y) * 0.01));
      }

      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });

    const end = (e) => {
      pointers.delete(e.pointerId);
      lastPinchDist = 0;
      if (pointers.size === 0) this.dragging = false;
    };
    dom.addEventListener("pointerup", end);
    dom.addEventListener("pointercancel", end);
    dom.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.zoomZ = Math.max(3.2, Math.min(18, this.zoomZ + (e.deltaY > 0 ? 0.6 : -0.6)));
        this.camera.position.z = this.zoomZ;
      },
      { passive: false }
    );
  }

  setActive(isActive) {
    this.active = isActive;
    if (isActive) {
      this.resize();
      if (this._lastMolecule) this.renderMolecule(this._lastMolecule);
    }
  }

  resetView() {
    this.yaw = 0.4;
    this.pitch = 0.25;
    this.zoomZ = 7.5;
    if (this.camera) this.camera.position.z = this.zoomZ;
  }

  zoomBy(delta) {
    this.zoomZ = Math.max(3.2, Math.min(18, this.zoomZ + delta));
    if (this.camera) this.camera.position.z = this.zoomZ;
  }

  resize() {
    if (this.isFallback || !this.renderer) return;
    const w = Math.max(240, this.container.clientWidth || 500);
    const h = Math.max(240, this.container.clientHeight || 400);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  _animate() {
    this._raf = requestAnimationFrame(() => this._animate());
    if (!this.active || this.isFallback) return;
    this.group.rotation.y = this.yaw;
    this.group.rotation.x = this.pitch;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.active = false;
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.group) {
      disposeGroup(this.group);
    }
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.domElement?.remove();
      this.renderer = null;
    }
    if (this.fallbackBox) {
      this.fallbackBox.remove();
      this.fallbackBox = null;
    }
  }

  /**
   * Decide whether molecule is a single-center VSEPR system or multi-center schematic,
   * and build 3D positions accordingly.
   */
  renderMolecule(molecule) {
    this._lastMolecule = molecule;
    if (this.isFallback || !this.group) return;

    disposeGroup(this.group);
    const activeView = getActiveResonanceView(molecule);
    const atoms = activeView.atoms || [];
    const bonds = activeView.bonds || [];
    if (!atoms.length) {
      this.modeLabel = "Empty Canvas";
      return;
    }

    const centralId = molecule.selectedCentralAtomId || atoms[0].id;
    const vsepr = analyzeAtomVSEPR(molecule, centralId);

    // Check if every non-central atom is only bonded to the central atom (single-center VSEPR)
    let isSingleCenter = false;
    if (vsepr.ok && atoms.length === vsepr.X + 1) {
      isSingleCenter = bonds.every((b) => b.atom1Id === centralId || b.atom2Id === centralId);
    }

    const positions = new Map();
    const lonePairVectors = []; // { origin: Vector3, dir: Vector3 }

    if (isSingleCenter) {
      this.modeLabel = `VSEPR 3D Model (${vsepr.axeNotation} · ${vsepr.molecularGeometry})`;
      const vectors = getDomainVectors(vsepr.geometry, "observed");
      const bondVecs = vectors.filter((v) => v.role === "bond");
      const lpVecs = vectors.filter((v) => v.role === "lone");

      positions.set(centralId, new THREE.Vector3(0, 0, 0));
      const centralBonds = bonds.filter((b) => b.atom1Id === centralId || b.atom2Id === centralId);
      const bondLen = 2.05;

      centralBonds.forEach((b, idx) => {
        const otherId = b.atom1Id === centralId ? b.atom2Id : b.atom1Id;
        const vec = bondVecs[idx]?.dir || [1, 0, 0];
        positions.set(otherId, new THREE.Vector3(vec[0] * bondLen, vec[1] * bondLen, vec[2] * bondLen));
      });

      if (this.showLonePairs) {
        for (const lv of lpVecs) {
          lonePairVectors.push({
            origin: new THREE.Vector3(0, 0, 0),
            dir: new THREE.Vector3(lv.dir[0], lv.dir[1], lv.dir[2]).normalize()
          });
        }
      }
    } else {
      this.modeLabel = "Schematic 3D Representation (from 2D layout)";
      // Center and scale 2D coords to 3D space
      let cx = 0;
      let cy = 0;
      for (const a of atoms) {
        cx += a.x;
        cy += a.y;
      }
      cx /= atoms.length;
      cy /= atoms.length;

      const scale = 1 / 42;
      for (const a of atoms) {
        let zVal = (Number(a.z) || 0) * scale;
        // Apply subtle stereo Z-offset for wedge/dash bonds
        for (const b of bonds) {
          if (b.atom2Id === a.id && b.type === "wedge") zVal += 0.65;
          if (b.atom2Id === a.id && b.type === "dash") zVal -= 0.65;
        }
        positions.set(a.id, new THREE.Vector3((a.x - cx) * scale, -(a.y - cy) * scale, zVal));
      }

      if (this.showLonePairs) {
        for (const a of atoms) {
          const lpCount = Number(a.lonePairs) || 0;
          if (!lpCount) continue;
          const origin = positions.get(a.id);
          const angles = computeLonePairAngles(a, bonds, atoms);
          for (let i = 0; i < lpCount; i++) {
            const ang = angles[i] ?? 0;
            const dir = new THREE.Vector3(Math.cos(ang), -Math.sin(ang), 0.15).normalize();
            lonePairVectors.push({ origin, dir });
          }
        }
      }
    }

    // Render atoms
    for (const a of atoms) {
      const pos = positions.get(a.id);
      if (!pos) continue;
      const el = getElement(a.element);
      const isCentral = a.id === centralId;
      const baseRadius = a.element === "H" ? 0.28 : isCentral ? 0.44 : 0.36;
      const vdwScale = el.vdwRadius ? el.vdwRadius / 150 : 1.05;
      const radius =
        this.styleMode === "space-filling"
          ? Math.max(0.75, Math.min(1.6, vdwScale))
          : this.styleMode === "wireframe"
            ? 0.14
            : baseRadius;

      const geo = new THREE.SphereGeometry(radius, 24, 24);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(el.color || "#4dd8ff"),
        roughness: 0.32,
        metalness: 0.12,
        wireframe: this.styleMode === "wireframe"
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      this.group.add(mesh);

      if (this.showLabels) {
        const charge =
          a.formalCharge && a.formalCharge !== 0
            ? `${a.formalCharge > 0 ? "+" : ""}${a.formalCharge}`
            : "";
        const sprite = createLabelSprite(`${a.element}${charge}`);
        sprite.position.set(pos.x, pos.y + radius + 0.3, pos.z);
        this.group.add(sprite);
      }
    }

    // Render bonds
    const bondMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.4,
      metalness: 0.18
    });

    for (const b of bonds) {
      const p1 = positions.get(b.atom1Id);
      const p2 = positions.get(b.atom2Id);
      if (!p1 || !p2) continue;

      const diff = new THREE.Vector3().subVectors(p2, p1);
      const len = diff.length();
      if (len < 0.05) continue;

      const dir = diff.clone().normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(UP, dir);
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);

      const order = Number(b.order) || 1;
      const isFractional = b.type === "resonance" || b.type === "aromatic" || (order > 1 && !Number.isInteger(order));
      const perp = new THREE.Vector3(1, 0, 0);
      if (Math.abs(dir.dot(perp)) > 0.9) perp.set(0, 0, 1);
      perp.crossVectors(dir, perp).normalize();

      if (isFractional) {
        const geo1 = new THREE.CylinderGeometry(0.06, 0.06, len, 14);
        const cyl1 = new THREE.Mesh(geo1, bondMat.clone());
        cyl1.quaternion.copy(quat);
        cyl1.position.copy(mid).addScaledVector(perp, -0.07);
        this.group.add(cyl1);

        // Secondary dashed-style delocalized segments
        const resMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.75,
          roughness: 0.3
        });
        const segments = 5;
        const segLen = (len / segments) * 0.55;
        for (let s = 0; s < segments; s++) {
          const t = (s + 0.5) / segments - 0.5;
          const geo2 = new THREE.CylinderGeometry(0.045, 0.045, segLen, 12);
          const cyl2 = new THREE.Mesh(geo2, resMat);
          cyl2.quaternion.copy(quat);
          cyl2.position.copy(mid).addScaledVector(dir, t * len).addScaledVector(perp, 0.07);
          this.group.add(cyl2);
        }
      } else {
        const offsets =
          order === 1 ? [0] : order === 2 ? [-0.08, 0.08] : [-0.11, 0, 0.11];
        const cylRadius =
          this.styleMode === "wireframe" ? 0.032 : order === 1 ? 0.075 : 0.052;

        for (const off of offsets) {
          const geo = new THREE.CylinderGeometry(cylRadius, cylRadius, len, 14);
          const cyl = new THREE.Mesh(geo, bondMat.clone());
          cyl.quaternion.copy(quat);
          cyl.position.copy(mid).addScaledVector(perp, off);
          this.group.add(cyl);
        }
      }
    }

    // Render lone-pair lobes
    if (lonePairVectors.length) {
      const lobeGeo = createLonePairLobeGeometry();
      const lobeMat = new THREE.MeshStandardMaterial({
        color: 0xa678ff,
        transparent: true,
        opacity: 0.48,
        roughness: 0.25
      });
      for (const lp of lonePairVectors) {
        const lobe = new THREE.Mesh(lobeGeo.clone(), lobeMat.clone());
        lobe.position.copy(lp.origin);
        lobe.quaternion.setFromUnitVectors(UP, lp.dir);
        this.group.add(lobe);
      }
    }
  }
}
