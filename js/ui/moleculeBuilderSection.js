import { COMMON_ELEMENT_SYMBOLS, ELEMENT_CATEGORIES, ELEMENTS, getElement, searchElements } from "../data/elementsData.js";
import { LIBRARY_CATEGORIES, MOLECULE_LIBRARY, searchMolecules } from "../data/moleculeLibrary.js";
import { MoleculeStore, computeMolecularStats, getBondOrder } from "../engine/moleculeBuilder.js";
import { analyzeAtomVSEPR, computeMolecularPolarity, getAtomMetrics, validateMolecule } from "../engine/moleculeValidation.js";
import { diffContributors, getActiveResonanceView, validateResonance } from "../engine/resonanceEngine.js";
import {
  computeLonePairAngles,
  deleteSavedMoleculeFromStorage,
  exportMoleculePNG,
  exportMoleculeSVG,
  listSavedMolecules,
  parseMoleculeJSON,
  saveMoleculeToStorage,
  serializeMoleculeJSON,
  triggerFileDownload
} from "../engine/moleculeExport.js";
import { Builder3DPreview } from "../engine/builder3dPreview.js";
import { closeModal, flashButtonSuccess, openModal } from "./motion.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const TOOLS = [
  { id: "select", label: "Select", icon: "↖", title: "Select or drag atoms, bonds, and annotations" },
  { id: "atom", label: "Atom", icon: "⚛", title: "Click canvas to place atom; click atom to set element" },
  { id: "bond", label: "Bond", icon: "╱", title: "Click two atoms (or drag) to create or edit a bond" },
  { id: "lonepair", label: "Lone Pair", icon: "⋮", title: "Click an atom to add a lone pair (Shift+click removes)" },
  { id: "move", label: "Move Group", icon: "✥", title: "Drag an entire connected molecule fragment" },
  { id: "text", label: "Text", icon: "T", title: "Click canvas to add a text annotation" },
  { id: "delete", label: "Delete", icon: "✕", title: "Click any atom, bond, or annotation to remove it" },
  { id: "pan", label: "Pan", icon: "✋", title: "Drag canvas to pan view" }
];

const BOND_TYPES = [
  { id: "single", label: "Single", symbol: "—" },
  { id: "double", label: "Double", symbol: "=" },
  { id: "triple", label: "Triple", symbol: "≡" },
  { id: "resonance", label: "Resonance (1.5)", symbol: "≍" },
  { id: "aromatic", label: "Aromatic", symbol: "⌬" },
  { id: "coordinate", label: "Dative", symbol: "→" },
  { id: "ionic", label: "Ionic", symbol: "⋯" },
  { id: "wedge", label: "Wedge", symbol: "▶" },
  { id: "dash", label: "Dash", symbol: "⋮" }
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Create a starter water molecule only if the user clicks "Load Example" or starts fresh.
 * Default canvas starts clean or with a helpful empty-state prompt so users can draw freely.
 */
export function initMoleculeBuilderSection() {
  const root = document.getElementById("builder");
  if (!root) return { setActive: () => {} };

  const store = new MoleculeStore();

  const uiState = {
    tool: "atom",
    element: "C",
    bondType: "single",
    bondSourceAtomId: null,
    viewMode: "2d", // '2d' | '3d'
    vseprRequested: false,
    mobileTab: "canvas" // 'tools' | 'canvas' | 'analysis'
  };

  // Build workspace DOM structure
  root.innerHTML = `
    <div class="section-head mb-header">
      <div>
        <span class="eyebrow">Interactive Molecular Editor</span>
        <h2 id="builder-heading">Molecule Builder — Design, Analyze, and Explore Your Own Molecules</h2>
        <p class="mu">Draw conventional or hypothetical molecules freely, edit lone pairs and formal charges, run live chemical validation and VSEPR analysis, inspect in 3D, and export.</p>
      </div>
    </div>

    <!-- Mobile Workspace Switcher -->
    <div class="mb-mobile-tabs" role="tablist" aria-label="Molecule Builder panels">
      <button type="button" class="mb-mob-tab" data-mb-tab="tools">Tools</button>
      <button type="button" class="mb-mob-tab on" data-mb-tab="canvas">Canvas / 3D</button>
      <button type="button" class="mb-mob-tab" data-mb-tab="analysis">Properties &amp; VSEPR</button>
    </div>

    <div class="mb-workspace" data-active-mobile-tab="canvas">
      <!-- LEFT PANEL: BUILDING TOOLS -->
      <aside class="mb-panel mb-left card" aria-label="Molecular building tools">
        <div class="mb-tool-group">
          <div class="mb-group-title">Tools</div>
          <div class="mb-tool-grid" id="mbToolGrid"></div>
        </div>

        <div class="mb-tool-group">
          <div class="mb-group-title">
            <span>Elements</span>
            <button type="button" class="btn-sm mb-mini-btn" id="mbOpenPeriodicBtn">Periodic Table</button>
          </div>
          <div class="mb-element-grid" id="mbElementGrid"></div>
        </div>

        <div class="mb-tool-group">
          <div class="mb-group-title">Bond Type</div>
          <div class="mb-bond-grid" id="mbBondGrid"></div>
        </div>

        <div class="mb-tool-group">
          <div class="mb-group-title">Lone Pairs &amp; Electrons</div>
          <div class="mb-lp-actions">
            <button type="button" class="btn-sm" id="mbAddLpBtn" title="Add lone pair to selected atom">+ Lone Pair</button>
            <button type="button" class="btn-sm" id="mbRemLpBtn" title="Remove lone pair from selected atom">− Lone Pair</button>
            <button type="button" class="btn-sm" id="mbRotLpBtn" title="Rotate lone pair positions">↻ Rotate LP</button>
            <button type="button" class="btn-sm" id="mbAddRadBtn" title="Toggle unpaired electron on selected atom">• Unpaired e⁻</button>
          </div>
        </div>

        <div class="mb-tool-group">
          <div class="mb-group-title">Canvas Actions</div>
          <div class="mb-action-grid">
            <button type="button" class="btn-sm" id="mbUndoBtn" title="Undo (Ctrl+Z)">↶ Undo</button>
            <button type="button" class="btn-sm" id="mbRedoBtn" title="Redo (Ctrl+Y)">↷ Redo</button>
            <button type="button" class="btn-sm" id="mbGridBtn" aria-pressed="false">Grid Snap: Off</button>
            <button type="button" class="btn-sm" id="mbArrangeBtn" title="Improve 2D layout without changing connectivity">✨ Auto Arrange</button>
            <button type="button" class="btn-sm" id="mbClearBtn">🗑 Clear Canvas</button>
          </div>
        </div>
      </aside>

      <!-- CENTER PANEL: MOLECULAR DRAWING CANVAS & 3D PREVIEW -->
      <section class="mb-panel mb-center" aria-label="Molecular drawing canvas and 3D preview">
        <div class="mb-topbar card">
          <div class="mb-name-wrap">
            <label for="mbMolName" class="sr-only">Molecule name</label>
            <input id="mbMolName" type="text" class="mb-name-input" value="Untitled Molecule" aria-label="Molecule name">
          </div>

          <div class="mb-file-actions">
            <button type="button" class="btn-sm" id="mbNewBtn" title="Create new empty structure">New</button>
            <button type="button" class="btn-sm btn-primary" id="mbOpenLibraryBtn" title="Browse predefined molecules and resonance compounds">Library</button>
            <button type="button" class="btn-sm" id="mbSaveBtn" title="Save to browser storage">Save</button>
            <button type="button" class="btn-sm" id="mbLoadBtn" title="Load saved or recent structures">Load / Recent</button>
            <button type="button" class="btn-sm" id="mbImportJsonBtn" title="Import molecule JSON file">Import JSON</button>
            <input type="file" id="mbImportFileInput" accept=".json,application/json" class="sr-only">
            <div class="mb-export-group">
              <button type="button" class="btn-sm" id="mbExportJsonBtn">JSON</button>
              <button type="button" class="btn-sm" id="mbExportSvgBtn">SVG</button>
              <button type="button" class="btn-sm" id="mbExportPngBtn">PNG</button>
            </div>
          </div>

          <div class="seg mb-view-toggle" role="group" aria-label="Visualization mode">
            <button type="button" id="mbMode2dBtn" class="on" aria-pressed="true">2D Drawing</button>
            <button type="button" id="mbMode3dBtn" aria-pressed="false">3D Preview</button>
          </div>
        </div>

        <div class="mb-stage-wrap card">
          <!-- 2D SVG Canvas -->
          <div id="mb2dStage" class="mb-2d-stage">
            <svg id="mbSvgCanvas" class="mb-svg-canvas" viewBox="0 0 720 460" role="img" aria-label="Interactive 2D molecular drawing canvas">
              <defs>
                <pattern id="mbGridPattern" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" stroke-width="0.6" opacity="0.16" />
                </pattern>
              </defs>
              <g id="mbWorldGroup">
                <rect id="mbGridRect" x="-2000" y="-2000" width="4000" height="4000" fill="url(#mbGridPattern)" opacity="0" />
                <g id="mbLayerBonds"></g>
                <g id="mbLayerPreview"></g>
                <g id="mbLayerAtoms"></g>
                <g id="mbLayerAnnotations"></g>
              </g>
            </svg>

            <div class="mb-empty-hint" id="mbEmptyHint">
              <strong>Click anywhere on the canvas</strong> to place an atom (<span id="mbHintEl">C</span>), or load a quick starter:
              <div class="mb-starter-row">
                <button type="button" class="btn-sm" data-mb-starter="H2O">H₂O</button>
                <button type="button" class="btn-sm" data-mb-starter="NH3">NH₃</button>
                <button type="button" class="btn-sm" data-mb-starter="CH4">CH₄</button>
                <button type="button" class="btn-sm" data-mb-starter="CO2">CO₂</button>
                <button type="button" class="btn-sm" data-mb-starter="BF3">BF₃</button>
              </div>
            </div>

            <div class="mb-canvas-hud">
              <span id="mbStatusHint" class="mb-status-pill">Tool: Atom (C) · Click canvas to place</span>
              <div class="mb-zoom-controls">
                <button type="button" class="btn-sm" id="mbPolarityBtn" aria-pressed="false" title="Toggle bond dipole vectors">Dipoles: Off</button>
                <button type="button" class="btn-sm" id="mbZoomOutBtn" aria-label="Zoom out">−</button>
                <span id="mbZoomLabel" class="mono">100%</span>
                <button type="button" class="btn-sm" id="mbZoomInBtn" aria-label="Zoom in">+</button>
                <button type="button" class="btn-sm" id="mbZoomResetBtn">Reset</button>
              </div>
            </div>
          </div>

          <!-- 3D Preview Stage -->
          <div id="mb3dStage" class="mb-3d-stage" hidden>
            <div id="mb3dContainer" class="mb-3d-container"></div>
            <div class="stage-badge" id="mb3dBadge">Schematic 3D Representation</div>
            <div class="mb-3d-controls">
              <button type="button" class="btn-sm" id="mb3dStyleBtn" aria-pressed="false">Style: Ball &amp; Stick</button>
              <button type="button" class="btn-sm" id="mb3dLabelsBtn" aria-pressed="true">Labels: On</button>
              <button type="button" class="btn-sm" id="mb3dLpBtn" aria-pressed="true">Lone Pairs: On</button>
              <button type="button" class="btn-sm" id="mb3dResetBtn">Reset View</button>
            </div>
          </div>
        </div>
      </section>

      <!-- RIGHT PANEL: PROPERTIES, VALIDATION, VSEPR & EDUCATION -->
      <aside class="mb-panel mb-right stack" aria-label="Molecular properties and VSEPR analysis">
        <div class="card mb-card" id="mbSummaryCard">
          <h3>Molecular Overview</h3>
          <div id="mbSummaryContent"></div>
        </div>

        <div class="card mb-card" id="mbInspectorCard">
          <h3>Selected Object</h3>
          <div id="mbInspectorContent"></div>
        </div>

        <div class="card mb-card" id="mbResonanceCard">
          <div class="mb-card-head">
            <h3>Resonance &amp; Delocalization</h3>
            <span id="mbResonanceBadge" class="mb-pill"></span>
          </div>
          <div id="mbResonanceContent" aria-live="polite"></div>
        </div>

        <div class="card mb-card" id="mbVseprCard">
          <div class="mb-card-head">
            <h3>VSEPR Analysis</h3>
            <button type="button" class="btn-primary btn-sm" id="mbAnalyzeVseprBtn">Analyze VSEPR Geometry</button>
          </div>
          <div class="mb-central-row">
            <label for="mbCentralSelect">Central atom:</label>
            <select id="mbCentralSelect"></select>
          </div>
          <div id="mbVseprContent" aria-live="polite"></div>
        </div>

        <div class="card mb-card" id="mbValidationCard">
          <h3>Chemical Validation</h3>
          <div id="mbValidationContent" aria-live="polite"></div>
        </div>

        <div class="card mb-card" id="mbEduCard">
          <details open>
            <summary><strong>Educational Assistant</strong></summary>
            <div id="mbEduContent" class="mb-edu-body"></div>
          </details>
        </div>
      </aside>
    </div>

    <!-- Mobile Sticky Bottom Tool Dock -->
    <div class="mb-mobile-dock" id="mbMobileDock" role="toolbar" aria-label="Quick mobile drawing tools">
      <button type="button" class="mb-dock-btn on" data-mb-dock-tool="atom" aria-label="Place atom tool"><span>⚛</span><small>Atom</small></button>
      <button type="button" class="mb-dock-btn" data-mb-dock-tool="bond" aria-label="Draw bond tool"><span>╱</span><small>Bond</small></button>
      <button type="button" class="mb-dock-btn" data-mb-dock-tool="select" aria-label="Select and drag tool"><span>↖</span><small>Select</small></button>
      <button type="button" class="mb-dock-btn" data-mb-dock-tool="delete" aria-label="Delete tool"><span>✕</span><small>Delete</small></button>
      <button type="button" class="mb-dock-btn" id="mbDockUndoBtn" aria-label="Undo"><span>↶</span><small>Undo</small></button>
      <button type="button" class="mb-dock-btn" data-mb-tab="tools" aria-label="Open tools drawer"><span>☰</span><small>Tools</small></button>
      <button type="button" class="mb-dock-btn" data-mb-tab="analysis" aria-label="Open properties and VSEPR"><span>◈</span><small>VSEPR</small></button>
    </div>

    <!-- Periodic Table Modal (All 118 Elements) -->
    <div id="mbPeriodicModal" class="mb-modal" hidden role="dialog" aria-modal="true" aria-labelledby="mbPeriodicTitle">
      <div class="mb-modal-backdrop" data-close-modal="periodic"></div>
      <div class="mb-modal-dialog mb-modal-wide card">
        <div class="mb-modal-head">
          <h3 id="mbPeriodicTitle">Periodic Table of Elements (1–118)</h3>
          <button type="button" class="btn-sm" data-close-modal="periodic">Close</button>
        </div>
        <div class="mb-modal-filters">
          <input type="search" id="mbPtSearch" class="mb-search-input" placeholder="Search by name, symbol, or atomic number..." aria-label="Search elements">
          <select id="mbPtCategory" aria-label="Filter by element category"></select>
        </div>
        <div class="mb-ptable-grid" id="mbPeriodicGrid"></div>
        <div class="mb-pt-details" id="mbPtDetails">Hover or select an element to inspect its chemical properties.</div>
      </div>
    </div>

    <!-- Compound Library Modal -->
    <div id="mbLibraryModal" class="mb-modal" hidden role="dialog" aria-modal="true" aria-labelledby="mbLibraryTitle">
      <div class="mb-modal-backdrop" data-close-modal="library"></div>
      <div class="mb-modal-dialog mb-modal-wide card">
        <div class="mb-modal-head">
          <h3 id="mbLibraryTitle">Molecule &amp; Compound Library</h3>
          <button type="button" class="btn-sm" data-close-modal="library">Close</button>
        </div>
        <div class="mb-modal-filters">
          <input type="search" id="mbLibSearch" class="mb-search-input" placeholder="Search by name, formula, VSEPR (e.g. AX2E), or geometry..." aria-label="Search compounds">
          <select id="mbLibCategory" aria-label="Filter by compound category"></select>
          <label class="mb-check-label"><input type="checkbox" id="mbLibResonanceOnly"> Resonance only</label>
        </div>
        <div class="mb-library-list" id="mbLibraryList"></div>
      </div>
    </div>

    <!-- Saved Molecules Modal -->
    <div id="mbSavedModal" class="mb-modal" hidden role="dialog" aria-modal="true" aria-labelledby="mbSavedTitle">
      <div class="mb-modal-backdrop" data-close-modal="saved"></div>
      <div class="mb-modal-dialog card">
        <div class="mb-modal-head">
          <h3 id="mbSavedTitle">Saved &amp; Recent Molecules (Browser Storage)</h3>
          <button type="button" class="btn-sm" data-close-modal="saved">Close</button>
        </div>
        <div id="mbSavedList" class="mb-saved-list"></div>
      </div>
    </div>
  `;

  // DOM refs
  const workspace = root.querySelector(".mb-workspace");
  const toolGrid = root.querySelector("#mbToolGrid");
  const elementGrid = root.querySelector("#mbElementGrid");
  const bondGrid = root.querySelector("#mbBondGrid");
  const svgCanvas = root.querySelector("#mbSvgCanvas");
  const worldGroup = root.querySelector("#mbWorldGroup");
  const gridRect = root.querySelector("#mbGridRect");
  const layerBonds = root.querySelector("#mbLayerBonds");
  const layerPreview = root.querySelector("#mbLayerPreview");
  const layerAtoms = root.querySelector("#mbLayerAtoms");
  const layerAnnotations = root.querySelector("#mbLayerAnnotations");
  const emptyHint = root.querySelector("#mbEmptyHint");
  const hintEl = root.querySelector("#mbHintEl");
  const statusHint = root.querySelector("#mbStatusHint");
  const zoomLabel = root.querySelector("#mbZoomLabel");
  const molNameInput = root.querySelector("#mbMolName");
  const undoBtn = root.querySelector("#mbUndoBtn");
  const redoBtn = root.querySelector("#mbRedoBtn");
  const gridBtn = root.querySelector("#mbGridBtn");
  const stage2d = root.querySelector("#mb2dStage");
  const stage3d = root.querySelector("#mb3dStage");
  const mode2dBtn = root.querySelector("#mbMode2dBtn");
  const mode3dBtn = root.querySelector("#mbMode3dBtn");
  const badge3d = root.querySelector("#mb3dBadge");
  const summaryContent = root.querySelector("#mbSummaryContent");
  const inspectorContent = root.querySelector("#mbInspectorContent");
  const centralSelect = root.querySelector("#mbCentralSelect");
  const vseprContent = root.querySelector("#mbVseprContent");
  const validationContent = root.querySelector("#mbValidationContent");
  const eduContent = root.querySelector("#mbEduContent");
  const periodicModal = root.querySelector("#mbPeriodicModal");
  const periodicGrid = root.querySelector("#mbPeriodicGrid");
  const ptSearchInput = root.querySelector("#mbPtSearch");
  const ptCategorySelect = root.querySelector("#mbPtCategory");
  const ptDetails = root.querySelector("#mbPtDetails");
  const libraryModal = root.querySelector("#mbLibraryModal");
  const libraryList = root.querySelector("#mbLibraryList");
  const libSearchInput = root.querySelector("#mbLibSearch");
  const libCategorySelect = root.querySelector("#mbLibCategory");
  const libResonanceOnly = root.querySelector("#mbLibResonanceOnly");
  const resonanceBadge = root.querySelector("#mbResonanceBadge");
  const resonanceContent = root.querySelector("#mbResonanceContent");
  const polarityBtn = root.querySelector("#mbPolarityBtn");
  const style3dBtn = root.querySelector("#mb3dStyleBtn");
  const savedModal = root.querySelector("#mbSavedModal");
  const savedList = root.querySelector("#mbSavedList");

  if (ptCategorySelect) {
    ptCategorySelect.innerHTML = ELEMENT_CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("");
  }
  if (libCategorySelect) {
    libCategorySelect.innerHTML = LIBRARY_CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("");
  }

  const preview3d = new Builder3DPreview(root.querySelector("#mb3dContainer"));

  function setStatus(msg) {
    if (statusHint) statusHint.textContent = msg;
  }

  function renderToolbars() {
    toolGrid.innerHTML = TOOLS.map(
      (t) =>
        `<button type="button" class="btn-sm mb-tool-btn ${uiState.tool === t.id ? "on" : ""}" data-mb-tool="${t.id}" title="${escapeHtml(t.title)}" aria-pressed="${uiState.tool === t.id}">
          <span class="mb-tool-ico" aria-hidden="true">${t.icon}</span>
          <span>${t.label}</span>
        </button>`
    ).join("");

    elementGrid.innerHTML = COMMON_ELEMENT_SYMBOLS.map((sym) => {
      const el = getElement(sym);
      const active = uiState.element === sym;
      return `<button type="button" class="btn-sm mb-el-btn ${active ? "on" : ""}" data-mb-el="${sym}" title="${el.name} (Z=${el.z})" aria-pressed="${active}">
        <span class="mb-el-dot" style="background:${el.color}"></span>${sym}
      </button>`;
    }).join("");

    bondGrid.innerHTML = BOND_TYPES.map(
      (b) =>
        `<button type="button" class="btn-sm mb-bond-btn ${uiState.bondType === b.id ? "on" : ""}" data-mb-bond="${b.id}" aria-pressed="${uiState.bondType === b.id}">
          <span class="mono">${b.symbol}</span> ${b.label}
        </button>`
    ).join("");

    if (hintEl) hintEl.textContent = uiState.element;
    const activeTool = TOOLS.find((t) => t.id === uiState.tool);
    if (activeTool) {
      let extra = "";
      if (uiState.tool === "atom") extra = ` (${uiState.element})`;
      if (uiState.tool === "bond") extra = ` (${uiState.bondType})`;
      setStatus(`Tool: ${activeTool.label}${extra} · ${activeTool.title}`);
    }
  }

  function showElementDetails(el) {
    if (!ptDetails || !el) return;
    const ox = (el.oxidationStates || []).join(", ") || "—";
    const en = el.en != null ? el.en : "—";
    const cov = el.covalentRadius != null ? `${el.covalentRadius} pm` : "—";
    const vdw = el.vdwRadius != null ? `${el.vdwRadius} pm` : "—";
    const vseprNote = el.category === "transition" || el.category === "lanthanide" || el.category === "actinide"
      ? " · <em>d/f-block: coordination &amp; VSEPR exceptions apply</em>"
      : "";
    ptDetails.innerHTML = `<strong>${el.name} (${el.sym}, Z=${el.z})</strong> · Mass: ${el.mass ?? "—"} u · Category: ${el.category} · Valence e⁻: ${el.valence} · EN: ${en} · Ox. states: ${ox} · Cov/vdW r: ${cov} / ${vdw}${vseprNote}`;
  }

  function renderPeriodicTable() {
    const query = ptSearchInput ? ptSearchInput.value : "";
    const cat = ptCategorySelect ? ptCategorySelect.value : "all";
    const matched = new Set(searchElements(query, cat).map((e) => e.z));
    const isFiltering = Boolean(query.trim()) || (cat && cat !== "all");

    periodicGrid.innerHTML = ELEMENTS.map((el) => {
      const isSelected = uiState.element === el.sym;
      const isMatch = matched.has(el.z);
      let row = el.period;
      let col = el.group;
      if (el.z >= 57 && el.z <= 71) {
        row = 9;
        col = el.z - 57 + 4;
      } else if (el.z >= 89 && el.z <= 103) {
        row = 10;
        col = el.z - 89 + 4;
      }
      const dimClass = isFiltering && !isMatch ? "dimmed" : "";
      return `<button type="button" class="mb-pt-cell ${isSelected ? "on" : ""} ${dimClass}" data-pt-sym="${el.sym}" style="grid-column:${col};grid-row:${row};" title="${el.name} (Z=${el.z})">
        <span class="mb-pt-z">${el.z}</span>
        <strong class="mb-pt-sym" style="color:${el.color}">${el.sym}</strong>
      </button>`;
    }).join("");
    showElementDetails(getElement(uiState.element));
  }

  function renderLibraryList() {
    if (!libraryList) return;
    const query = libSearchInput ? libSearchInput.value : "";
    const category = libCategorySelect ? libCategorySelect.value : "all";
    const resonanceOnly = Boolean(libResonanceOnly && libResonanceOnly.checked);
    const items = searchMolecules(query, { category, resonanceOnly });
    if (!items.length) {
      libraryList.innerHTML = `<p class="mu">No matching compounds found.</p>`;
      return;
    }
    libraryList.innerHTML = items.map((m) => `
      <div class="mb-lib-item">
        <div class="mb-lib-info">
          <div class="mb-lib-title">
            <strong>${escapeHtml(m.name)}</strong>
            <span class="mono mb-lib-formula">${escapeHtml(m.formula)}</span>
            ${m.hasResonance ? `<span class="mb-pill mb-pill-res">Resonance</span>` : ""}
          </div>
          <div class="mb-lib-meta">
            ${m.vsepr?.notation ? `<span class="mono">${escapeHtml(m.vsepr.notation)}</span> · ` : ""}
            ${escapeHtml(m.vsepr?.molecularGeometry || "")}
            ${m.vsepr?.experimentalAngle ? ` · ${m.vsepr.experimentalAngle}°` : ""}
            · ${m.polarity?.polar ? "Polar" : "Nonpolar"}
          </div>
        </div>
        <button type="button" class="btn-sm btn-primary" data-load-lib="${m.id}">Load</button>
      </div>
    `).join("");
  }

  function clientToWorld(clientX, clientY) {
    const rect = svgCanvas.getBoundingClientRect();
    const vb = svgCanvas.viewBox.baseVal;
    const sx = ((clientX - rect.left) / rect.width) * vb.width;
    const sy = ((clientY - rect.top) / rect.height) * vb.height;
    const { zoom, panX, panY } = store.molecule.view;
    return {
      x: (sx - panX) / zoom,
      y: (sy - panY) / zoom
    };
  }

  function render2DCanvas() {
    const mol = store.molecule;
    const { zoom, panX, panY, snapToGrid } = mol.view;
    worldGroup.setAttribute("transform", `translate(${panX}, ${panY}) scale(${zoom})`);
    gridRect.setAttribute("opacity", snapToGrid ? "1" : "0.28");
    zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    gridBtn.textContent = `Grid Snap: ${snapToGrid ? "On" : "Off"}`;
    gridBtn.setAttribute("aria-pressed", String(snapToGrid));

    emptyHint.hidden = mol.atoms.length > 0 || mol.annotations.length > 0;

    const activeView = getActiveResonanceView(mol);
    const activeAtoms = activeView.atoms;
    const activeBonds = activeView.bonds;
    const atomMap = new Map(activeAtoms.map((a) => [a.id, a]));
    layerBonds.innerHTML = "";
    layerAtoms.innerHTML = "";
    layerAnnotations.innerHTML = "";

    // Render bonds
    for (const b of activeBonds) {
      const a1 = atomMap.get(b.atom1Id);
      const a2 = atomMap.get(b.atom2Id);
      if (!a1 || !a2) continue;

      const g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", `mb-bond-g ${mol.selectedBondId === b.id ? "selected" : ""}`);
      g.dataset.bondId = b.id;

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

      // Invisible wide hit target
      const hit = document.createElementNS(SVG_NS, "line");
      hit.setAttribute("x1", a1.x);
      hit.setAttribute("y1", a1.y);
      hit.setAttribute("x2", a2.x);
      hit.setAttribute("y2", a2.y);
      hit.setAttribute("stroke", "transparent");
      hit.setAttribute("stroke-width", "16");
      g.appendChild(hit);

      const addLine = (lx1, ly1, lx2, ly2, w = 2.6, dash = "", extraClass = "") => {
        const ln = document.createElementNS(SVG_NS, "line");
        ln.setAttribute("x1", lx1);
        ln.setAttribute("y1", ly1);
        ln.setAttribute("x2", lx2);
        ln.setAttribute("y2", ly2);
        ln.setAttribute("stroke-width", String(w));
        ln.setAttribute("stroke-linecap", "round");
        if (dash) ln.setAttribute("stroke-dasharray", dash);
        ln.setAttribute("class", `mb-bond-stroke ${extraClass}`.trim());
        g.appendChild(ln);
      };

      const orderVal = getBondOrder(b);
      if (b.type === "resonance" || b.type === "aromatic" || !Number.isInteger(orderVal)) {
        const off = 4;
        addLine(x1 + nx * off, y1 + ny * off, x2 + nx * off, y2 + ny * off, 2.5);
        addLine(x1 - nx * off, y1 - ny * off, x2 - nx * off, y2 - ny * off, 2.2, "5 4", "mb-bond-resonance");
        const ordLabel = document.createElementNS(SVG_NS, "text");
        ordLabel.setAttribute("x", String((x1 + x2) / 2));
        ordLabel.setAttribute("y", String((y1 + y2) / 2 - 7));
        ordLabel.setAttribute("text-anchor", "middle");
        ordLabel.setAttribute("class", "mb-bond-order-label");
        ordLabel.textContent = orderVal.toFixed(2).replace(/\.?0+$/, "");
        g.appendChild(ordLabel);
      } else if (b.type === "ionic") {
        addLine(x1, y1, x2, y2, 2.2, "3 5", "mb-bond-ionic");
      } else if (b.type === "double" || b.order === 2) {
        const off = 4;
        addLine(x1 + nx * off, y1 + ny * off, x2 + nx * off, y2 + ny * off, 2.4);
        addLine(x1 - nx * off, y1 - ny * off, x2 - nx * off, y2 - ny * off, 2.4);
      } else if (b.type === "triple" || b.order === 3) {
        const off = 5.5;
        addLine(x1, y1, x2, y2, 2.1);
        addLine(x1 + nx * off, y1 + ny * off, x2 + nx * off, y2 + ny * off, 2.1);
        addLine(x1 - nx * off, y1 - ny * off, x2 - nx * off, y2 - ny * off, 2.1);
      } else if (b.type === "coordinate") {
        const ax = x2 - ux * 8;
        const ay = y2 - uy * 8;
        addLine(x1, y1, ax, ay, 2.5);
        const poly = document.createElementNS(SVG_NS, "polygon");
        poly.setAttribute("points", `${x2},${y2} ${ax + nx * 5},${ay + ny * 5} ${ax - nx * 5},${ay - ny * 5}`);
        poly.setAttribute("class", "mb-bond-fill");
        g.appendChild(poly);
      } else if (b.type === "wedge") {
        const poly = document.createElementNS(SVG_NS, "polygon");
        poly.setAttribute("points", `${x1},${y1} ${x2 + nx * 6},${y2 + ny * 6} ${x2 - nx * 6},${y2 - ny * 6}`);
        poly.setAttribute("class", "mb-bond-fill");
        g.appendChild(poly);
      } else if (b.type === "dash") {
        for (let i = 1; i <= 6; i++) {
          const t = i / 7;
          const cx = x1 + (x2 - x1) * t;
          const cy = y1 + (y2 - y1) * t;
          const half = 1.5 + t * 4.5;
          addLine(cx + nx * half, cy + ny * half, cx - nx * half, cy - ny * half, 2);
        }
      } else {
        addLine(x1, y1, x2, y2, 2.8);
      }

      layerBonds.appendChild(g);
    }

    // Render bond dipole arrows if polarity visualization is enabled
    if (mol.view.showPolarity) {
      const polarityInfo = computeMolecularPolarity({ ...mol, atoms: activeAtoms, bonds: activeBonds });
      for (const bd of polarityInfo.bondDipoles) {
        const fromA = atomMap.get(bd.from);
        const toA = atomMap.get(bd.to);
        if (!fromA || !toA) continue;
        const dx = toA.x - fromA.x;
        const dy = toA.y - fromA.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len;
        const nx = -uy, ny = ux;
        const off = 14;
        const sx = fromA.x + ux * 20 + nx * off;
        const sy = fromA.y + uy * 20 + ny * off;
        const ex = toA.x - ux * 20 + nx * off;
        const ey = toA.y - uy * 20 + ny * off;
        const dip = document.createElementNS(SVG_NS, "line");
        dip.setAttribute("x1", sx);
        dip.setAttribute("y1", sy);
        dip.setAttribute("x2", ex);
        dip.setAttribute("y2", ey);
        dip.setAttribute("stroke", "#f59e0b");
        dip.setAttribute("stroke-width", "2");
        dip.setAttribute("class", "mb-dipole-arrow");
        layerBonds.appendChild(dip);
        const head = document.createElementNS(SVG_NS, "polygon");
        const ax = ex - ux * 6, ay = ey - uy * 6;
        head.setAttribute("points", `${ex},${ey} ${ax + nx * 4},${ay + ny * 4} ${ax - nx * 4},${ay - ny * 4}`);
        head.setAttribute("fill", "#f59e0b");
        layerBonds.appendChild(head);
      }
    }

    // Render atoms + lone pairs
    for (const a of activeAtoms) {
      const el = getElement(a.element);
      const isSelected = mol.selectedAtomId === a.id || uiState.bondSourceAtomId === a.id;
      const isCentral = mol.selectedCentralAtomId === a.id;

      const g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", `mb-atom-g ${isSelected ? "selected" : ""} ${isCentral ? "central" : ""}`);
      g.dataset.atomId = a.id;

      // Lone pairs (2 dots) and unpaired electrons
      if (mol.view.showLonePairs) {
        const angles = computeLonePairAngles(a, activeBonds, activeAtoms);
        const lpCount = Number(a.lonePairs) || 0;
        angles.forEach((ang, idx) => {
          const dist = 26;
          const cx = a.x + Math.cos(ang) * dist;
          const cy = a.y + Math.sin(ang) * dist;
          if (idx < lpCount) {
            const tx = -Math.sin(ang) * 3.8;
            const ty = Math.cos(ang) * 3.8;
            for (const s of [1, -1]) {
              const dot = document.createElementNS(SVG_NS, "circle");
              dot.setAttribute("cx", cx + tx * s);
              dot.setAttribute("cy", cy + ty * s);
              dot.setAttribute("r", "2.8");
              dot.setAttribute("class", "mb-lp-dot");
              g.appendChild(dot);
            }
          } else {
            const dot = document.createElementNS(SVG_NS, "circle");
            dot.setAttribute("cx", cx);
            dot.setAttribute("cy", cy);
            dot.setAttribute("r", "3");
            dot.setAttribute("class", "mb-rad-dot");
            g.appendChild(dot);
          }
        });
      }

      if (isCentral) {
        const ring = document.createElementNS(SVG_NS, "circle");
        ring.setAttribute("cx", a.x);
        ring.setAttribute("cy", a.y);
        ring.setAttribute("r", "21");
        ring.setAttribute("class", "mb-central-ring");
        g.appendChild(ring);
      }

      const circle = document.createElementNS(SVG_NS, "circle");
      circle.setAttribute("cx", a.x);
      circle.setAttribute("cy", a.y);
      circle.setAttribute("r", "16");
      circle.setAttribute("stroke", el.color);
      circle.setAttribute("class", "mb-atom-circle");
      g.appendChild(circle);

      const text = document.createElementNS(SVG_NS, "text");
      text.setAttribute("x", a.x);
      text.setAttribute("y", a.y + 5);
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("class", "mb-atom-label");
      text.textContent = a.element;
      g.appendChild(text);

      if (a.isotope) {
        const iso = document.createElementNS(SVG_NS, "text");
        iso.setAttribute("x", a.x - 14);
        iso.setAttribute("y", a.y - 12);
        iso.setAttribute("text-anchor", "end");
        iso.setAttribute("class", "mb-atom-iso");
        iso.textContent = String(a.isotope);
        g.appendChild(iso);
      }

      if (a.formalCharge && a.formalCharge !== 0) {
        const ch = document.createElementNS(SVG_NS, "text");
        ch.setAttribute("x", a.x + 15);
        ch.setAttribute("y", a.y - 11);
        ch.setAttribute("text-anchor", "start");
        ch.setAttribute("class", "mb-atom-charge");
        const abs = Math.abs(a.formalCharge);
        ch.textContent = `${abs > 1 ? abs : ""}${a.formalCharge > 0 ? "+" : "−"}`;
        g.appendChild(ch);
      }

      layerAtoms.appendChild(g);
    }

    // Render annotations
    for (const ann of mol.annotations) {
      const g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", `mb-ann-g ${mol.selectedAnnotationId === ann.id ? "selected" : ""}`);
      g.dataset.annId = ann.id;
      const t = document.createElementNS(SVG_NS, "text");
      t.setAttribute("x", ann.x);
      t.setAttribute("y", ann.y);
      t.setAttribute("class", "mb-ann-text");
      t.textContent = ann.text;
      g.appendChild(t);
      layerAnnotations.appendChild(g);
    }
  }

  function renderRightPanel() {
    const mol = store.molecule;
    const stats = computeMolecularStats(mol);

    // 1. Summary
    const distParts = Object.entries(stats.bondDistribution)
      .filter(([, count]) => count > 0)
      .map(([type, count]) => `<span class="tag">${count} ${type}</span>`)
      .join(" ");

    const polarity = computeMolecularPolarity(mol);
    summaryContent.innerHTML = `
      <dl class="info-kv mb-kv">
        <dt>Formula</dt><dd><strong class="mono">${escapeHtml(stats.formula)}</strong></dd>
        <dt>Atoms / Bonds</dt><dd>${stats.atomCount} atoms · ${stats.bondCount} bonds</dd>
        <dt>Formal Charge</dt><dd>${stats.totalFormalCharge > 0 ? `+${stats.totalFormalCharge}` : stats.totalFormalCharge}</dd>
        <dt>Total Lone Pairs</dt><dd>${stats.totalLonePairs}${stats.totalUnpaired ? ` (${stats.totalUnpaired} unpaired e⁻)` : ""}</dd>
        <dt>Polarity</dt><dd><strong>${polarity.polar ? "Polar" : "Nonpolar"}</strong> <span class="mu" style="font-size:12px;">(${escapeHtml(polarity.explanation)})</span></dd>
      </dl>
      ${distParts ? `<div class="row" style="margin-top:8px;">${distParts}</div>` : ""}
    `;

    // Render Resonance & Delocalization Panel
    if (resonanceContent) {
      const res = mol.resonance;
      if (!res || !res.enabled || !res.contributors?.length) {
        if (resonanceBadge) resonanceBadge.textContent = "Localized";
        resonanceContent.innerHTML = `
          <p class="mu" style="font-size:13px;margin:0 0 8px;">No resonance contributors active. Load a resonance molecule from <strong>Library</strong> (e.g., O₃, NO₃⁻, CO₃²⁻, Benzene) or use the <strong>Resonance (1.5)</strong> bond tool.</p>
        `;
      } else {
        const mode = res.mode || "lewis";
        const idx = Math.max(0, Math.min(res.activeIndex || 0, res.contributors.length - 1));
        if (resonanceBadge) resonanceBadge.textContent = `${res.contributors.length} Contributors`;

        const modeBtns = [
          { id: "lewis", label: "Lewis Structure" },
          { id: "comparison", label: "Comparison" },
          { id: "hybrid", label: "Resonance Hybrid" }
        ].map((m) => `<button type="button" class="btn-sm ${mode === m.id ? "on" : ""}" data-res-mode="${m.id}">${m.label}</button>`).join("");

        const contribBtns = res.contributors.map((c, i) => {
          const w = c.weight ? ` (${Math.round(c.weight * 100)}%)` : "";
          return `<button type="button" class="btn-sm ${i === idx ? "on" : ""}" data-res-idx="${i}">${escapeHtml(c.label || `R${i + 1}`)}${w}</button>`;
        }).join("");

        let comparisonHtml = "";
        if (mode === "comparison" && res.contributors.length >= 2) {
          const c0 = res.contributors[0];
          const c1 = res.contributors[idx === 0 ? 1 : idx];
          const diff = diffContributors(c0, c1);
          comparisonHtml = `
            <div class="mb-res-compare">
              <div class="mb-res-compare-col">
                <strong>${escapeHtml(c0.label || "R1")}</strong>
                <div class="mu" style="font-size:12px;">${(c0.bonds || []).map((b) => `${b.from}–${b.to}: order ${b.order ?? 1}`).join(" · ")}</div>
              </div>
              <div class="mb-res-arrow" title="Electron delocalization">⇄</div>
              <div class="mb-res-compare-col">
                <strong>${escapeHtml(c1.label || "R2")}</strong>
                <div class="mu" style="font-size:12px;">${(c1.bonds || []).map((b) => `${b.from}–${b.to}: order ${b.order ?? 1}`).join(" · ")}</div>
              </div>
            </div>
            <p class="mu" style="font-size:12px;margin:6px 0 0;">Changed between contributors: <strong>${diff.changedBondKeys.size}</strong> bond(s), <strong>${diff.changedAtomIds.size}</strong> atom(s) formal charge/LP. Resonance structures represent electron delocalization in one real hybrid—the molecule does not flip back and forth.</p>
          `;
        }

        const resCheck = validateResonance(mol);
        resonanceContent.innerHTML = `
          <div class="seg mb-res-modes" role="group" aria-label="Resonance visualization mode">${modeBtns}</div>
          ${mode !== "hybrid" ? `<div class="mb-res-contribs">${contribBtns}</div>` : ""}
          ${comparisonHtml}
          ${res.hybrid?.explanation ? `<div class="callout info" style="margin-top:8px;font-size:12.5px;">${escapeHtml(res.hybrid.explanation)}</div>` : ""}
          ${!resCheck.valid ? `<div class="callout warn" style="margin-top:6px;font-size:12px;">${escapeHtml(resCheck.errors.join(" "))}</div>` : ""}
        `;
      }
    }

    // 2. Selected Object Inspector
    const selAtom = mol.selectedAtomId ? store.getAtom(mol.selectedAtomId) : null;
    const selBond = mol.selectedBondId ? store.getBond(mol.selectedBondId) : null;
    const selAnn = mol.selectedAnnotationId
      ? mol.annotations.find((a) => a.id === mol.selectedAnnotationId)
      : null;

    if (selAtom) {
      const m = getAtomMetrics(mol, selAtom.id);
      const isCentral = mol.selectedCentralAtomId === selAtom.id;
      inspectorContent.innerHTML = `
        <div class="row" style="justify-content:space-between;margin-bottom:8px;">
          <strong>Atom: ${escapeHtml(m.element.name)} (${escapeHtml(selAtom.element)}, Z=${m.element.z})</strong>
          <button type="button" class="btn-sm ${isCentral ? "on" : ""}" id="mbSetCentralBtn">${isCentral ? "★ Central Atom" : "Set as Central"}</button>
        </div>
        <div class="mb-insp-grid">
          <label>Element
            <select id="mbInspElement">
              ${ELEMENTS.map((el) => `<option value="${el.sym}" ${el.sym === selAtom.element ? "selected" : ""}>${el.sym} — ${el.name}</option>`).join("")}
            </select>
          </label>
          <label>Formal Charge
            <div class="mb-stepper-mini">
              <button type="button" class="btn-sm" id="mbChargeMinus">−</button>
              <span class="mono">${selAtom.formalCharge > 0 ? `+${selAtom.formalCharge}` : selAtom.formalCharge}</span>
              <button type="button" class="btn-sm" id="mbChargePlus">+</button>
            </div>
          </label>
          <label>Lone Pairs
            <div class="mb-stepper-mini">
              <button type="button" class="btn-sm" id="mbInspLpMinus">−</button>
              <span class="mono">${selAtom.lonePairs}</span>
              <button type="button" class="btn-sm" id="mbInspLpPlus">+</button>
            </div>
          </label>
          <label>Isotope (Mass #)
            <input type="number" id="mbInspIsotope" min="1" max="300" placeholder="Default" value="${selAtom.isotope || ""}">
          </label>
          <label>Unpaired e⁻
            <div class="mb-stepper-mini">
              <button type="button" class="btn-sm" id="mbRadMinus">−</button>
              <span class="mono">${selAtom.unpairedElectrons || 0}</span>
              <button type="button" class="btn-sm" id="mbRadPlus">+</button>
            </div>
          </label>
          <div>
            <span class="mu" style="font-size:12px;">Connected bonds: <strong>${m.bondedAtoms}</strong> (order sum ${m.bondOrderSum})</span>
          </div>
        </div>
      `;

      inspectorContent.querySelector("#mbSetCentralBtn")?.addEventListener("click", () => {
        store.setCentralAtom(selAtom.id);
      });
      inspectorContent.querySelector("#mbInspElement")?.addEventListener("change", (e) => {
        store.updateAtom(selAtom.id, { element: e.target.value });
      });
      inspectorContent.querySelector("#mbChargeMinus")?.addEventListener("click", () => {
        store.updateAtom(selAtom.id, { formalCharge: selAtom.formalCharge - 1 });
      });
      inspectorContent.querySelector("#mbChargePlus")?.addEventListener("click", () => {
        store.updateAtom(selAtom.id, { formalCharge: selAtom.formalCharge + 1 });
      });
      inspectorContent.querySelector("#mbInspLpMinus")?.addEventListener("click", () => {
        store.updateAtom(selAtom.id, { lonePairs: selAtom.lonePairs - 1 });
      });
      inspectorContent.querySelector("#mbInspLpPlus")?.addEventListener("click", () => {
        store.updateAtom(selAtom.id, { lonePairs: selAtom.lonePairs + 1 });
      });
      inspectorContent.querySelector("#mbRadMinus")?.addEventListener("click", () => {
        store.updateAtom(selAtom.id, { unpairedElectrons: (selAtom.unpairedElectrons || 0) - 1 });
      });
      inspectorContent.querySelector("#mbRadPlus")?.addEventListener("click", () => {
        store.updateAtom(selAtom.id, { unpairedElectrons: (selAtom.unpairedElectrons || 0) + 1 });
      });
      inspectorContent.querySelector("#mbInspIsotope")?.addEventListener("change", (e) => {
        const v = e.target.value ? Number(e.target.value) : null;
        store.updateAtom(selAtom.id, { isotope: v });
      });
    } else if (selBond) {
      const a1 = store.getAtom(selBond.atom1Id);
      const a2 = store.getAtom(selBond.atom2Id);
      inspectorContent.innerHTML = `
        <div class="row" style="justify-content:space-between;margin-bottom:8px;">
          <strong>Bond: ${escapeHtml(a1?.element || "?")} — ${escapeHtml(a2?.element || "?")}</strong>
          <button type="button" class="btn-sm" id="mbDelBondBtn">Delete Bond</button>
        </div>
        <div class="mb-insp-grid">
          <label>Bond Type
            <select id="mbInspBondType">
              ${BOND_TYPES.map((bt) => `<option value="${bt.id}" ${bt.id === selBond.type ? "selected" : ""}>${bt.label} (${bt.symbol})</option>`).join("")}
            </select>
          </label>
          <div>
            <span class="mu" style="font-size:12.5px;">Bond order: <strong>${selBond.order}</strong></span>
            ${selBond.type === "coordinate" ? `<button type="button" class="btn-sm" id="mbRevDirBtn" style="margin-top:6px;">Reverse Arrow Direction</button>` : ""}
          </div>
        </div>
      `;
      inspectorContent.querySelector("#mbInspBondType")?.addEventListener("change", (e) => {
        store.updateBond(selBond.id, { type: e.target.value });
      });
      inspectorContent.querySelector("#mbDelBondBtn")?.addEventListener("click", () => {
        store.deleteBond(selBond.id);
      });
      inspectorContent.querySelector("#mbRevDirBtn")?.addEventListener("click", () => {
        store.updateBond(selBond.id, { reverseDirection: true });
      });
    } else if (selAnn) {
      inspectorContent.innerHTML = `
        <label>Annotation Text
          <input type="text" id="mbInspAnnText" value="${escapeHtml(selAnn.text)}">
        </label>
        <button type="button" class="btn-sm" id="mbDelAnnBtn" style="margin-top:8px;">Delete Annotation</button>
      `;
      inspectorContent.querySelector("#mbInspAnnText")?.addEventListener("change", (e) => {
        store.updateAnnotation(selAnn.id, { text: e.target.value });
      });
      inspectorContent.querySelector("#mbDelAnnBtn")?.addEventListener("click", () => {
        store.deleteAnnotation(selAnn.id);
      });
    } else {
      inspectorContent.innerHTML = `<p class="mu" style="margin:0;font-size:13.5px;">Click any atom, bond, or annotation on the canvas to inspect or edit its properties.</p>`;
    }

    // 3. Central atom selector & VSEPR Analysis
    centralSelect.innerHTML = mol.atoms.length
      ? mol.atoms
          .map(
            (a, idx) =>
              `<option value="${a.id}" ${a.id === mol.selectedCentralAtomId ? "selected" : ""}>${a.element} #${idx + 1}${a.formalCharge ? ` (${a.formalCharge > 0 ? `+${a.formalCharge}` : a.formalCharge})` : ""}</option>`
          )
          .join("")
      : `<option value="">— No atoms —</option>`;

    const vsepr = analyzeAtomVSEPR(mol, mol.selectedCentralAtomId);
    if (!mol.atoms.length) {
      vseprContent.innerHTML = `<p class="mu" style="margin:6px 0 0;font-size:13.5px;">Build a molecule and select a central atom to compute its VSEPR geometry.</p>`;
    } else if (!vsepr.ok) {
      vseprContent.innerHTML = `<div class="callout warn" style="margin-top:8px;font-size:13px;">${escapeHtml(vsepr.message)}</div>`;
    } else {
      vseprContent.innerHTML = `
        <div class="row" style="margin:8px 0 6px;">
          <span class="big">${escapeHtml(vsepr.axeNotation)}</span>
          <span class="tag">${escapeHtml(vsepr.hybridization)}</span>
          <span class="tag amber">SN = ${vsepr.SN} (${vsepr.X}X + ${vsepr.E}E)</span>
        </div>
        <dl class="info-kv mb-kv">
          <dt>Electron geometry</dt><dd>${escapeHtml(vsepr.electronGeometry)}</dd>
          <dt>Molecular geometry</dt><dd><strong>${escapeHtml(vsepr.molecularGeometry)}</strong></dd>
          <dt>Idealized angles</dt><dd class="mono">${escapeHtml(vsepr.idealAngles)}</dd>
          <dt>Observed (typical)</dt><dd class="mono">${escapeHtml(vsepr.observedNote)}</dd>
        </dl>
        <p style="margin:8px 0 4px;font-size:13.5px;">${escapeHtml(vsepr.why)}</p>
        <p class="mu" style="margin:0;font-size:12.5px;">${escapeHtml(vsepr.compressionNote)}</p>
        ${vsepr.limitations.map((l) => `<div class="callout warn" style="margin-top:8px;font-size:12.5px;">${escapeHtml(l)}</div>`).join("")}
        <p class="mu" style="margin:8px 0 0;font-size:12px;"><em>Note: Idealized VSEPR predictions are theoretical models; experimental bond angles depend on substituent electronegativity and sterics.</em></p>
      `;
    }

    // 4. Chemical Validation
    const val = validateMolecule(mol);
    if (val.status === "empty") {
      validationContent.innerHTML = `<p class="mu" style="margin:0;font-size:13.5px;">${escapeHtml(val.summary)}</p>`;
    } else {
      validationContent.innerHTML = `
        <p style="margin:0 0 8px;font-size:13px;"><strong>Status:</strong> ${escapeHtml(val.summary)}</p>
        ${val.warnings
          .slice(0, 6)
          .map(
            (w) =>
              `<div class="mb-val-item mb-val-${w.level}">
                <strong>${escapeHtml(w.title)}:</strong> ${escapeHtml(w.message)}
              </div>`
          )
          .join("")}
      `;
    }

    // 5. Contextual Educational Assistant
    if (vsepr.ok) {
      eduContent.innerHTML = `
        <p><strong>${escapeHtml(vsepr.atomLabel)}</strong> has <strong>${vsepr.X}</strong> bonding domain(s) and <strong>${vsepr.E}</strong> lone pair(s) (Steric Number = ${vsepr.SN}).</p>
        <p>Multiple bonds (double/triple) count as <strong>1 bonding domain</strong> because all shared electrons lie along the same internuclear axis.</p>
        <p>${vsepr.E > 0 ? "Because lone pairs are held by only one nucleus, their electron clouds spread wider and compress adjacent bond angles below the idealized electron-domain angle." : "With 0 lone pairs on the central atom, electron-domain geometry and molecular geometry are identical."}</p>
      `;
    } else {
      eduContent.innerHTML = `
        <p><strong>Quick Guide:</strong></p>
        <ul class="objectives-list" style="font-size:13px;">
          <li><strong>Bonding Domain (X):</strong> Any single, double, triple, or coordinate bond to a neighbor atom counts as 1 domain.</li>
          <li><strong>Lone Pair (E):</strong> A non-bonding pair of two dots on the central atom.</li>
          <li><strong>Steric Number:</strong> <span class="mono">SN = X + E</span> determines the electron-domain geometry.</li>
          <li><strong>Validation vs. Drawing:</strong> Warnings inform you about octets and formal charges without blocking experimental structures.</li>
        </ul>
      `;
    }
  }

  function syncAll() {
    const mol = store.molecule;
    if (document.activeElement !== molNameInput) {
      molNameInput.value = mol.name;
    }
    undoBtn.disabled = !store.canUndo();
    redoBtn.disabled = !store.canRedo();
    render2DCanvas();
    renderRightPanel();
    preview3d.renderMolecule(mol);
    if (badge3d) badge3d.textContent = preview3d.modeLabel;
  }

  store.subscribe(syncAll);

  // Starter molecules
  function loadStarter(key) {
    if (key === "H2O") {
      store.loadMolecule({
        name: "Water (H₂O)",
        atoms: [
          { id: "a1", element: "O", x: 360, y: 210, z: 0, formalCharge: 0, isotope: null, lonePairs: 2, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a2", element: "H", x: 290, y: 270, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a3", element: "H", x: 430, y: 270, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 }
        ],
        bonds: [
          { id: "b1", atom1Id: "a1", atom2Id: "a2", order: 1, type: "single", direction: null, stereo: "none" },
          { id: "b2", atom1Id: "a1", atom2Id: "a3", order: 1, type: "single", direction: null, stereo: "none" }
        ],
        selectedCentralAtomId: "a1"
      });
    } else if (key === "NH3") {
      store.loadMolecule({
        name: "Ammonia (NH₃)",
        atoms: [
          { id: "a1", element: "N", x: 360, y: 205, z: 0, formalCharge: 0, isotope: null, lonePairs: 1, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a2", element: "H", x: 280, y: 265, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a3", element: "H", x: 360, y: 285, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a4", element: "H", x: 440, y: 265, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 }
        ],
        bonds: [
          { id: "b1", atom1Id: "a1", atom2Id: "a2", order: 1, type: "single", direction: null, stereo: "none" },
          { id: "b2", atom1Id: "a1", atom2Id: "a3", order: 1, type: "wedge", direction: null, stereo: "wedge" },
          { id: "b3", atom1Id: "a1", atom2Id: "a4", order: 1, type: "dash", direction: null, stereo: "dash" }
        ],
        selectedCentralAtomId: "a1"
      });
    } else if (key === "CH4") {
      store.loadMolecule({
        name: "Methane (CH₄)",
        atoms: [
          { id: "a1", element: "C", x: 360, y: 225, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a2", element: "H", x: 360, y: 140, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a3", element: "H", x: 285, y: 270, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a4", element: "H", x: 360, y: 310, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a5", element: "H", x: 435, y: 270, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 }
        ],
        bonds: [
          { id: "b1", atom1Id: "a1", atom2Id: "a2", order: 1, type: "single", direction: null, stereo: "none" },
          { id: "b2", atom1Id: "a1", atom2Id: "a3", order: 1, type: "single", direction: null, stereo: "none" },
          { id: "b3", atom1Id: "a1", atom2Id: "a4", order: 1, type: "wedge", direction: null, stereo: "wedge" },
          { id: "b4", atom1Id: "a1", atom2Id: "a5", order: 1, type: "dash", direction: null, stereo: "dash" }
        ],
        selectedCentralAtomId: "a1"
      });
    } else if (key === "CO2") {
      store.loadMolecule({
        name: "Carbon Dioxide (CO₂)",
        atoms: [
          { id: "a1", element: "C", x: 360, y: 225, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a2", element: "O", x: 260, y: 225, z: 0, formalCharge: 0, isotope: null, lonePairs: 2, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a3", element: "O", x: 460, y: 225, z: 0, formalCharge: 0, isotope: null, lonePairs: 2, lonePairAngles: [], unpairedElectrons: 0 }
        ],
        bonds: [
          { id: "b1", atom1Id: "a1", atom2Id: "a2", order: 2, type: "double", direction: null, stereo: "none" },
          { id: "b2", atom1Id: "a1", atom2Id: "a3", order: 2, type: "double", direction: null, stereo: "none" }
        ],
        selectedCentralAtomId: "a1"
      });
    } else if (key === "BF3") {
      store.loadMolecule({
        name: "Boron Trifluoride (BF₃)",
        atoms: [
          { id: "a1", element: "B", x: 360, y: 230, z: 0, formalCharge: 0, isotope: null, lonePairs: 0, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a2", element: "F", x: 360, y: 140, z: 0, formalCharge: 0, isotope: null, lonePairs: 3, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a3", element: "F", x: 282, y: 275, z: 0, formalCharge: 0, isotope: null, lonePairs: 3, lonePairAngles: [], unpairedElectrons: 0 },
          { id: "a4", element: "F", x: 438, y: 275, z: 0, formalCharge: 0, isotope: null, lonePairs: 3, lonePairAngles: [], unpairedElectrons: 0 }
        ],
        bonds: [
          { id: "b1", atom1Id: "a1", atom2Id: "a2", order: 1, type: "single", direction: null, stereo: "none" },
          { id: "b2", atom1Id: "a1", atom2Id: "a3", order: 1, type: "single", direction: null, stereo: "none" },
          { id: "b3", atom1Id: "a1", atom2Id: "a4", order: 1, type: "single", direction: null, stereo: "none" }
        ],
        selectedCentralAtomId: "a1"
      });
    }
  }

  // Canvas pointer & multi-touch interactions (supports 1-finger draw/drag & 2-finger pinch-zoom/pan)
  let dragState = null;
  const activePointers = new Map();
  let pinchState = null;

  svgCanvas.addEventListener("pointerdown", (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2) {
      // Transition cleanly into two-finger pinch-to-zoom + pan without creating accidental atoms
      dragState = null;
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      pinchState = {
        startDist: Math.max(10, dist),
        startZoom: store.molecule.view.zoom,
        startMidX: midX,
        startMidY: midY,
        origPanX: store.molecule.view.panX,
        origPanY: store.molecule.view.panY
      };
      return;
    }

    const atomEl = e.target.closest("[data-atom-id]");
    const bondEl = e.target.closest("[data-bond-id]");
    const annEl = e.target.closest("[data-ann-id]");
    const worldPt = clientToWorld(e.clientX, e.clientY);

    if (uiState.tool === "pan" || e.button === 1) {
      dragState = {
        kind: "pan",
        startX: e.clientX,
        startY: e.clientY,
        origPanX: store.molecule.view.panX,
        origPanY: store.molecule.view.panY
      };
      svgCanvas.setPointerCapture?.(e.pointerId);
      return;
    }

    if (uiState.tool === "delete") {
      if (atomEl) store.deleteAtom(atomEl.dataset.atomId);
      else if (bondEl) store.deleteBond(bondEl.dataset.bondId);
      else if (annEl) store.deleteAnnotation(annEl.dataset.annId);
      return;
    }

    if (uiState.tool === "lonepair") {
      if (atomEl) {
        const atom = store.getAtom(atomEl.dataset.atomId);
        if (atom) {
          store.selectAtom(atom.id);
          const delta = e.shiftKey ? -1 : 1;
          store.updateAtom(atom.id, { lonePairs: atom.lonePairs + delta });
        }
      }
      return;
    }

    if (uiState.tool === "text") {
      if (annEl) {
        const ann = store.molecule.annotations.find((x) => x.id === annEl.dataset.annId);
        if (ann) {
          store.selectAnnotation(ann.id);
          const next = window.prompt("Edit annotation text:", ann.text);
          if (next !== null) store.updateAnnotation(ann.id, { text: next });
        }
      } else {
        const txt = window.prompt("Enter annotation text:", "Lone pair repulsion");
        if (txt && txt.trim()) {
          store.addAnnotation({ text: txt.trim(), x: worldPt.x, y: worldPt.y });
        }
      }
      return;
    }

    if (uiState.tool === "bond") {
      if (atomEl) {
        const clickedId = atomEl.dataset.atomId;
        if (!uiState.bondSourceAtomId) {
          uiState.bondSourceAtomId = clickedId;
          store.selectAtom(clickedId);
          dragState = { kind: "bond-preview", fromId: clickedId };
          render2DCanvas();
        } else if (uiState.bondSourceAtomId === clickedId) {
          uiState.bondSourceAtomId = null;
          render2DCanvas();
        } else {
          store.addOrUpdateBond(uiState.bondSourceAtomId, clickedId, uiState.bondType);
          uiState.bondSourceAtomId = null;
        }
      } else if (bondEl) {
        store.updateBond(bondEl.dataset.bondId, { type: uiState.bondType });
        uiState.bondSourceAtomId = null;
      } else {
        uiState.bondSourceAtomId = null;
        store.clearSelection();
      }
      return;
    }

    if (uiState.tool === "atom") {
      if (atomEl) {
        const id = atomEl.dataset.atomId;
        const existing = store.getAtom(id);
        if (existing && existing.element !== uiState.element) {
          store.updateAtom(id, { element: uiState.element });
        } else {
          store.selectAtom(id);
        }
        return;
      }
      if (!bondEl && !annEl) {
        store.addAtom({ element: uiState.element, x: worldPt.x, y: worldPt.y });
      }
      return;
    }

    // Select or Move tool
    if (atomEl) {
      const id = atomEl.dataset.atomId;
      store.selectAtom(id);
      const idsToMove =
        uiState.tool === "move" || e.shiftKey
          ? [...store.getConnectedComponent(id)]
          : [id];
      const orig = idsToMove.map((aid) => {
        const a = store.getAtom(aid);
        return { id: aid, x: a.x, y: a.y };
      });
      dragState = {
        kind: "atoms",
        startWorld: worldPt,
        orig,
        moved: false
      };
      svgCanvas.setPointerCapture?.(e.pointerId);
    } else if (bondEl) {
      store.selectBond(bondEl.dataset.bondId);
    } else if (annEl) {
      const id = annEl.dataset.annId;
      store.selectAnnotation(id);
      const ann = store.molecule.annotations.find((x) => x.id === id);
      if (ann) {
        dragState = { kind: "ann", id, startWorld: worldPt, origX: ann.x, origY: ann.y, moved: false };
      }
    } else {
      store.clearSelection();
    }
  });

  svgCanvas.addEventListener("pointermove", (e) => {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pinchState && activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const rect = svgCanvas.getBoundingClientRect();
      const vb = svgCanvas.viewBox.baseVal;
      const scaleX = rect.width ? vb.width / rect.width : 1;
      const scaleY = rect.height ? vb.height / rect.height : 1;
      const nextZoom = Math.max(0.35, Math.min(2.8, pinchState.startZoom * (dist / pinchState.startDist)));
      store.setView({
        zoom: nextZoom,
        panX: pinchState.origPanX + (midX - pinchState.startMidX) * scaleX,
        panY: pinchState.origPanY + (midY - pinchState.startMidY) * scaleY
      });
      return;
    }

    if (!dragState) return;
    if (dragState.kind === "pan") {
      const rect = svgCanvas.getBoundingClientRect();
      const vb = svgCanvas.viewBox.baseVal;
      const scaleX = vb.width / rect.width;
      const scaleY = vb.height / rect.height;
      store.setView({
        panX: dragState.origPanX + (e.clientX - dragState.startX) * scaleX,
        panY: dragState.origPanY + (e.clientY - dragState.startY) * scaleY
      });
      return;
    }

    const pt = clientToWorld(e.clientX, e.clientY);
    if (dragState.kind === "bond-preview") {
      const fromAtom = store.getAtom(dragState.fromId);
      if (fromAtom) {
        layerPreview.innerHTML = `<line x1="${fromAtom.x}" y1="${fromAtom.y}" x2="${pt.x}" y2="${pt.y}" stroke="#4dd8ff" stroke-width="2.5" stroke-dasharray="5 4" />`;
      }
      return;
    }

    if (dragState.kind === "atoms") {
      const dx = pt.x - dragState.startWorld.x;
      const dy = pt.y - dragState.startWorld.y;
      if (!dragState.moved && Math.hypot(dx, dy) > 2) {
        dragState.moved = true;
        store.beginMoveBatch();
      }
      if (dragState.moved) {
        store.moveAtoms(
          dragState.orig.map((o) => ({
            id: o.id,
            x: store.snapCoord(o.x + dx),
            y: store.snapCoord(o.y + dy)
          }))
        );
      }
      return;
    }

    if (dragState.kind === "ann") {
      const dx = pt.x - dragState.startWorld.x;
      const dy = pt.y - dragState.startWorld.y;
      if (!dragState.moved && Math.hypot(dx, dy) > 2) {
        dragState.moved = true;
      }
      if (dragState.moved) {
        store.updateAnnotation(
          dragState.id,
          { x: store.snapCoord(dragState.origX + dx), y: store.snapCoord(dragState.origY + dy) },
          { recordHistory: false }
        );
      }
    }
  });

  const finishCanvasPointer = (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) {
      pinchState = null;
    }
    if (dragState?.kind === "bond-preview") {
      layerPreview.innerHTML = "";
      const atomEl = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-atom-id]");
      if (atomEl && atomEl.dataset.atomId !== dragState.fromId) {
        store.addOrUpdateBond(dragState.fromId, atomEl.dataset.atomId, uiState.bondType);
        uiState.bondSourceAtomId = null;
      }
    }
    dragState = null;
  };

  svgCanvas.addEventListener("pointerup", finishCanvasPointer);
  svgCanvas.addEventListener("pointercancel", finishCanvasPointer);

  svgCanvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    const nextZoom = Math.max(0.35, Math.min(2.8, store.molecule.view.zoom * factor));
    store.setView({ zoom: nextZoom });
  }, { passive: false });

  // Toolbar clicks
  toolGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mb-tool]");
    if (!btn) return;
    uiState.tool = btn.dataset.mbTool;
    uiState.bondSourceAtomId = null;
    layerPreview.innerHTML = "";
    renderToolbars();
  });

  elementGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mb-el]");
    if (!btn) return;
    uiState.element = btn.dataset.mbEl;
    if (uiState.tool !== "atom") uiState.tool = "atom";
    renderToolbars();
  });

  bondGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mb-bond]");
    if (!btn) return;
    uiState.bondType = btn.dataset.mbBond;
    uiState.tool = "bond";
    if (store.molecule.selectedBondId) {
      store.updateBond(store.molecule.selectedBondId, { type: uiState.bondType });
    }
    renderToolbars();
  });

  // Lone pair quick actions
  root.querySelector("#mbAddLpBtn").addEventListener("click", () => {
    const id = store.molecule.selectedAtomId || store.molecule.selectedCentralAtomId;
    const atom = id ? store.getAtom(id) : null;
    if (atom) store.updateAtom(atom.id, { lonePairs: atom.lonePairs + 1 });
  });
  root.querySelector("#mbRemLpBtn").addEventListener("click", () => {
    const id = store.molecule.selectedAtomId || store.molecule.selectedCentralAtomId;
    const atom = id ? store.getAtom(id) : null;
    if (atom) store.updateAtom(atom.id, { lonePairs: atom.lonePairs - 1 });
  });
  root.querySelector("#mbRotLpBtn").addEventListener("click", () => {
    const id = store.molecule.selectedAtomId || store.molecule.selectedCentralAtomId;
    const atom = id ? store.getAtom(id) : null;
    if (!atom || !atom.lonePairs) return;
    const current = computeLonePairAngles(atom, store.molecule.bonds, store.molecule.atoms);
    const rotated = current.map((ang) => ang + Math.PI / 6);
    store.updateAtom(atom.id, { lonePairAngles: rotated });
  });
  root.querySelector("#mbAddRadBtn").addEventListener("click", () => {
    const id = store.molecule.selectedAtomId || store.molecule.selectedCentralAtomId;
    const atom = id ? store.getAtom(id) : null;
    if (atom) {
      store.updateAtom(atom.id, { unpairedElectrons: atom.unpairedElectrons ? 0 : 1 });
    }
  });

  // Canvas actions
  undoBtn.addEventListener("click", () => store.undo());
  redoBtn.addEventListener("click", () => store.redo());
  gridBtn.addEventListener("click", () => {
    store.setView({ snapToGrid: !store.molecule.view.snapToGrid });
  });
  root.querySelector("#mbArrangeBtn").addEventListener("click", () => {
    store.autoArrange(360, 230);
  });
  root.querySelector("#mbClearBtn").addEventListener("click", () => {
    store.clear();
  });

  // Zoom controls
  root.querySelector("#mbZoomInBtn").addEventListener("click", () => {
    store.setView({ zoom: Math.min(2.8, store.molecule.view.zoom * 1.15) });
  });
  root.querySelector("#mbZoomOutBtn").addEventListener("click", () => {
    store.setView({ zoom: Math.max(0.35, store.molecule.view.zoom * 0.85) });
  });
  root.querySelector("#mbZoomResetBtn").addEventListener("click", () => {
    store.setView({ zoom: 1, panX: 0, panY: 0 });
  });

  // Starters
  emptyHint.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mb-starter]");
    if (btn) loadStarter(btn.dataset.mbStarter);
  });

  // Name & File actions
  molNameInput.addEventListener("change", () => store.setName(molNameInput.value));
  root.querySelector("#mbNewBtn").addEventListener("click", () => {
    store.loadMolecule({ name: "Untitled Molecule", atoms: [], bonds: [], annotations: [] });
  });

  root.querySelector("#mbSaveBtn").addEventListener("click", () => {
    store.setName(molNameInput.value);
    saveMoleculeToStorage(store.molecule);
    flashButtonSuccess(root.querySelector("#mbSaveBtn"));
    setStatus(`Saved "${store.molecule.name}" to browser storage.`);
  });

  function renderSavedModal() {
    const items = listSavedMolecules();
    if (!items.length) {
      savedList.innerHTML = `<p class="mu">No saved molecules yet. Click <strong>Save</strong> to store your current structure in this browser.</p>`;
      return;
    }
    savedList.innerHTML = items
      .map(
        (item) => `
        <div class="mb-saved-item">
          <div>
            <strong>${escapeHtml(item.name)}</strong>
            <div class="mu" style="font-size:12px;">${item.atomCount} atoms · ${item.bondCount} bonds · ${new Date(item.updatedAt).toLocaleString()}</div>
          </div>
          <div class="row">
            <button type="button" class="btn-primary btn-sm" data-load-id="${escapeHtml(item.id)}">Load</button>
            <button type="button" class="btn-sm" data-del-id="${escapeHtml(item.id)}">Delete</button>
          </div>
        </div>`
      )
      .join("");
  }

  root.querySelector("#mbLoadBtn").addEventListener("click", () => {
    renderSavedModal();
    openModal(savedModal, "[data-close-modal]");
  });

  savedList.addEventListener("click", (e) => {
    const loadBtn = e.target.closest("[data-load-id]");
    const delBtn = e.target.closest("[data-del-id]");
    if (loadBtn) {
      const found = listSavedMolecules().find((x) => x.id === loadBtn.dataset.loadId);
      if (found?.data) {
        store.loadMolecule(found.data);
        closeModal(savedModal);
      }
    } else if (delBtn) {
      deleteSavedMoleculeFromStorage(delBtn.dataset.delId);
      renderSavedModal();
    }
  });

  // JSON Import / Export, SVG Export, PNG Export
  const importInput = root.querySelector("#mbImportFileInput");
  root.querySelector("#mbImportJsonBtn").addEventListener("click", () => importInput.click());
  importInput.addEventListener("change", async () => {
    const file = importInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const mol = parseMoleculeJSON(text);
      store.loadMolecule(mol);
      setStatus(`Imported "${store.molecule.name}".`);
    } catch (err) {
      setStatus(`Import failed: ${err.message}`);
    } finally {
      importInput.value = "";
    }
  });

  const safeSlug = () =>
    (store.molecule.name || "molecule").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "molecule";

  root.querySelector("#mbExportJsonBtn").addEventListener("click", () => {
    triggerFileDownload(`${safeSlug()}.json`, serializeMoleculeJSON(store.molecule), "application/json");
  });
  root.querySelector("#mbExportSvgBtn").addEventListener("click", () => {
    triggerFileDownload(`${safeSlug()}.svg`, exportMoleculeSVG(store.molecule, { theme: "dark" }), "image/svg+xml");
  });
  root.querySelector("#mbExportPngBtn").addEventListener("click", async () => {
    await exportMoleculePNG(store.molecule, `${safeSlug()}.png`, { theme: "dark" });
  });

  // 2D / 3D Mode Switch
  function setViewMode(mode) {
    uiState.viewMode = mode;
    const is3d = mode === "3d";
    stage2d.hidden = is3d;
    stage3d.hidden = !is3d;
    mode2dBtn.classList.toggle("on", !is3d);
    mode3dBtn.classList.toggle("on", is3d);
    mode2dBtn.setAttribute("aria-pressed", String(!is3d));
    mode3dBtn.setAttribute("aria-pressed", String(is3d));
    preview3d.setActive(is3d);
    if (is3d) {
      preview3d.renderMolecule(store.molecule);
      badge3d.textContent = preview3d.modeLabel;
    }
  }

  mode2dBtn.addEventListener("click", () => setViewMode("2d"));
  mode3dBtn.addEventListener("click", () => setViewMode("3d"));

  root.querySelector("#mb3dResetBtn").addEventListener("click", () => preview3d.resetView());
  root.querySelector("#mb3dLabelsBtn").addEventListener("click", (e) => {
    preview3d.showLabels = !preview3d.showLabels;
    e.currentTarget.textContent = `Labels: ${preview3d.showLabels ? "On" : "Off"}`;
    e.currentTarget.setAttribute("aria-pressed", String(preview3d.showLabels));
    preview3d.renderMolecule(store.molecule);
  });
  root.querySelector("#mb3dLpBtn").addEventListener("click", (e) => {
    preview3d.showLonePairs = !preview3d.showLonePairs;
    e.currentTarget.textContent = `Lone Pairs: ${preview3d.showLonePairs ? "On" : "Off"}`;
    e.currentTarget.setAttribute("aria-pressed", String(preview3d.showLonePairs));
    preview3d.renderMolecule(store.molecule);
  });

  if (style3dBtn) {
    style3dBtn.addEventListener("click", () => {
      preview3d.styleMode = preview3d.styleMode === "space-filling" ? "ball-stick" : "space-filling";
      const isSF = preview3d.styleMode === "space-filling";
      style3dBtn.textContent = `Style: ${isSF ? "Space-Filling" : "Ball & Stick"}`;
      style3dBtn.setAttribute("aria-pressed", String(isSF));
      preview3d.renderMolecule(store.molecule);
    });
  }

  if (polarityBtn) {
    polarityBtn.addEventListener("click", () => {
      const next = !store.molecule.view.showPolarity;
      store.setView({ showPolarity: next });
      polarityBtn.textContent = `Dipoles: ${next ? "On" : "Off"}`;
      polarityBtn.setAttribute("aria-pressed", String(next));
    });
  }

  // Resonance controls
  if (resonanceContent) {
    resonanceContent.addEventListener("click", (e) => {
      const modeBtn = e.target.closest("[data-res-mode]");
      if (modeBtn && store.molecule.resonance) {
        store.molecule.resonance.mode = modeBtn.dataset.resMode;
        syncAll();
        return;
      }
      const idxBtn = e.target.closest("[data-res-idx]");
      if (idxBtn && store.molecule.resonance) {
        store.molecule.resonance.activeIndex = Number(idxBtn.dataset.resIdx) || 0;
        syncAll();
      }
    });
  }

  // Compound Library modal
  const openLibBtn = root.querySelector("#mbOpenLibraryBtn");
  if (openLibBtn && libraryModal) {
    openLibBtn.addEventListener("click", () => {
      renderLibraryList();
      openModal(libraryModal, "#mbLibSearch");
    });
    if (libSearchInput) libSearchInput.addEventListener("input", renderLibraryList);
    if (libCategorySelect) libCategorySelect.addEventListener("change", renderLibraryList);
    if (libResonanceOnly) libResonanceOnly.addEventListener("change", renderLibraryList);
    libraryList.addEventListener("click", (e) => {
      const loadBtn = e.target.closest("[data-load-lib]");
      if (!loadBtn) return;
      const entry = MOLECULE_LIBRARY.find((m) => m.id === loadBtn.dataset.loadLib);
      if (!entry) return;
      store.loadMolecule(entry.build());
      closeModal(libraryModal);
      uiState.vseprRequested = true;
      syncAll();
      setStatus(`Loaded ${entry.name} (${entry.formula})`);
    });
  }

  // VSEPR central atom & Analyze button
  centralSelect.addEventListener("change", (e) => {
    store.setCentralAtom(e.target.value);
  });
  root.querySelector("#mbAnalyzeVseprBtn").addEventListener("click", () => {
    uiState.vseprRequested = true;
    renderRightPanel();
  });

  // Periodic table modal
  root.querySelector("#mbOpenPeriodicBtn").addEventListener("click", () => {
    renderPeriodicTable();
    openModal(periodicModal, "#mbPtSearch");
  });
  if (ptSearchInput) ptSearchInput.addEventListener("input", renderPeriodicTable);
  if (ptCategorySelect) ptCategorySelect.addEventListener("change", renderPeriodicTable);
  periodicGrid.addEventListener("mouseover", (e) => {
    const cell = e.target.closest("[data-pt-sym]");
    if (cell) showElementDetails(getElement(cell.dataset.ptSym));
  });
  periodicGrid.addEventListener("click", (e) => {
    const cell = e.target.closest("[data-pt-sym]");
    if (!cell) return;
    uiState.element = cell.dataset.ptSym;
    uiState.tool = "atom";
    closeModal(periodicModal);
    renderToolbars();
  });

  root.addEventListener("click", (e) => {
    const closeTarget = e.target.closest("[data-close-modal]");
    if (!closeTarget) return;
    if (closeTarget.dataset.closeModal === "periodic") closeModal(periodicModal);
    if (closeTarget.dataset.closeModal === "saved") closeModal(savedModal);
    if (closeTarget.dataset.closeModal === "library" && libraryModal) closeModal(libraryModal);
  });

  // Mobile panel tabs & bottom tool dock
  const mobileDock = root.querySelector("#mbMobileDock");
  const syncMobileDock = () => {
    if (!mobileDock) return;
    mobileDock.querySelectorAll("[data-mb-dock-tool]").forEach((b) => {
      b.classList.toggle("on", uiState.mobileTab === "canvas" && b.dataset.mbDockTool === uiState.tool);
    });
    const dockUndo = mobileDock.querySelector("#mbDockUndoBtn");
    if (dockUndo) dockUndo.disabled = !store.canUndo();
  };

  const setMobileTab = (tab) => {
    uiState.mobileTab = tab;
    workspace.setAttribute("data-active-mobile-tab", tab);
    root.querySelectorAll("[data-mb-tab]").forEach((b) => b.classList.toggle("on", b.dataset.mbTab === tab));
    syncMobileDock();
    if (tab === "canvas" && uiState.viewMode === "3d") {
      preview3d.resize();
    }
  };

  root.querySelectorAll("[data-mb-tab]").forEach((btn) => {
    btn.addEventListener("click", () => setMobileTab(btn.dataset.mbTab));
  });

  if (mobileDock) {
    mobileDock.addEventListener("click", (e) => {
      const toolBtn = e.target.closest("[data-mb-dock-tool]");
      if (toolBtn) {
        uiState.tool = toolBtn.dataset.mbDockTool;
        uiState.bondSourceAtomId = null;
        layerPreview.innerHTML = "";
        setMobileTab("canvas");
        renderToolbars();
        syncMobileDock();
        return;
      }
      if (e.target.closest("#mbDockUndoBtn")) {
        store.undo();
        syncMobileDock();
      }
    });
    store.subscribe(syncMobileDock);
  }

  // Keyboard shortcuts when builder section is active
  window.addEventListener("keydown", (e) => {
    if (!root.classList.contains("on")) return;

    if (e.key === "Escape") {
      uiState.bondSourceAtomId = null;
      layerPreview.innerHTML = "";
      closeModal(periodicModal);
      closeModal(savedModal);
      if (libraryModal) closeModal(libraryModal);
      store.clearSelection();
      return;
    }

    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) store.redo();
      else store.undo();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
      e.preventDefault();
      store.redo();
    } else if (e.key === "Delete" || e.key === "Backspace") {
      if (store.molecule.selectedAtomId) store.deleteAtom(store.molecule.selectedAtomId);
      else if (store.molecule.selectedBondId) store.deleteBond(store.molecule.selectedBondId);
      else if (store.molecule.selectedAnnotationId) store.deleteAnnotation(store.molecule.selectedAnnotationId);
    }
  });

  renderToolbars();
  syncAll();

  return {
    setActive(isActive) {
      if (isActive && uiState.viewMode === "3d") {
        preview3d.setActive(true);
      } else if (!isActive) {
        preview3d.setActive(false);
      }
    },
    store
  };
}
