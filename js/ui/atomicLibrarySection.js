import {
  ELEMENT_CATEGORIES,
  ELEMENTS,
  getElectronConfiguration,
  getElementBlock,
  getElementByZ,
  getElementThermalData,
  searchElements
} from "../data/elementsData.js";
import {
  LIBRARY_CATEGORIES,
  MOLECULE_LIBRARY,
  getAvailableGeometries,
  getMoleculeById,
  searchMolecules
} from "../data/moleculeLibrary.js";
import { Builder3DPreview } from "../engine/builder3dPreview.js";
import {
  exportMoleculePNG,
  exportMoleculeSVG,
  serializeMoleculeJSON,
  triggerFileDownload
} from "../engine/moleculeExport.js";
import { analyzeAtomVSEPR, computeMolecularPolarity } from "../engine/moleculeValidation.js";
import { diffContributors, getActiveResonanceView } from "../engine/resonanceEngine.js";

const STORAGE_FAVS = "vsepr-al-favorites-v1";
const STORAGE_RECENT = "vsepr-al-recent-v1";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function na(val) {
  if (val === null || val === undefined || val === "") return "Not available";
  return escapeHtml(String(val));
}

function loadIdList(key) {
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((id) => Boolean(getMoleculeById(id))) : [];
  } catch {
    return [];
  }
}

function saveIdList(key, arr) {
  try {
    localStorage.setItem(key, JSON.stringify(arr));
  } catch {
    // Ignore storage quota errors
  }
}

function getDailyMolecule() {
  const candidates = MOLECULE_LIBRARY.filter((m) => !m.isIonic && m.vsepr?.molecularGeometry && m.education?.summary);
  if (!candidates.length) return MOLECULE_LIBRARY[0];
  const now = new Date();
  const daySeed = now.getUTCFullYear() * 372 + (now.getUTCMonth() + 1) * 31 + now.getUTCDate();
  return candidates[daySeed % candidates.length];
}

export function initAtomicLibrarySection({ onOpenInBuilder, onContentRendered } = {}) {
  const root = document.getElementById("atomic-library");
  if (!root) return { setActive: () => {} };

  const state = {
    section: "compounds", // "elements" | "compounds" | "explorer" | "compare"
    query: "",
    category: "all",
    polarOnly: "all",
    geometry: "all",
    resonanceOnly: false,
    favoritesOnly: false,
    sortBy: "default",
    elQuery: "",
    elCategory: "all",
    selectedCompoundId: "h2o",
    selectedElementZ: null,
    viewMode: "2d", // "2d" | "3d"
    style3d: "ball-stick", // "ball-stick" | "space-filling" | "wireframe"
    showLabels3d: true,
    showLp3d: true,
    selectedCentralId: null,
    activeMol: null,
    favorites: loadIdList(STORAGE_FAVS),
    recent: loadIdList(STORAGE_RECENT),
    compareIds: ["h2o", "co2"]
  };

  let preview3d = null;
  let compare3dInstances = [];
  const geometries = getAvailableGeometries();

  root.innerHTML = `
    <div class="section-head al-head">
      <div>
        <span class="eyebrow">Scientific Reference &amp; Molecular Explorer</span>
        <h2 id="al-heading">Atomic Library — ${MOLECULE_LIBRARY.length} Verified Compounds &amp; 118 Elements</h2>
        <p class="lead">Browse verified compounds, explore 118 periodic elements, inspect 2D/3D simulations, analyze VSEPR &amp; resonance, and compare molecules side by side.</p>
      </div>
      <div class="seg al-subtabs" role="tablist" aria-label="Atomic Library sections">
        <button type="button" class="al-tab-btn on" data-al-section="compounds" aria-selected="true">Compounds Library (${MOLECULE_LIBRARY.length})</button>
        <button type="button" class="al-tab-btn" data-al-section="elements" aria-selected="false">Elements (118)</button>
        <button type="button" class="al-tab-btn" data-al-section="explorer" aria-selected="false">Molecular Explorer</button>
        <button type="button" class="al-tab-btn" data-al-section="compare" aria-selected="false">Compare (<span id="alCompareCount">2</span>)</button>
      </div>
    </div>

    <!-- SECTION B: COMPOUNDS LIBRARY -->
    <div id="alCompoundsPane">
      <div class="al-highlights-grid" id="alHighlights"></div>

      <div class="card al-filter-panel">
        <div class="al-search-row">
          <div class="al-search-wrap">
            <input type="search" id="alSearchInput" class="al-search-input" placeholder="Search name, formula (H2O, NO3-, SO4^2-, NH4+), CAS, VSEPR (AX2E), geometry..." aria-label="Search compounds" autocomplete="off">
            <button type="button" class="al-clear-btn" id="alClearSearchBtn" title="Clear search" aria-label="Clear search" hidden>✕</button>
            <div id="alAutocomplete" class="al-autocomplete" hidden role="listbox" aria-label="Search suggestions"></div>
          </div>
          <button type="button" class="btn-sm al-mobile-filter-toggle" id="alMobileFilterToggle" aria-expanded="false" aria-controls="alFilterControls">
            Filters <span class="al-filter-badge" id="alFilterBadge" hidden>0</span>
          </button>
          <button type="button" class="btn-sm" id="alResetFiltersBtn">Clear All Filters</button>
        </div>

        <div class="al-cat-chips" id="alCatChips" role="group" aria-label="Quick category filter"></div>

        <div class="al-filter-controls" id="alFilterControls">
          <select id="alCatSelect" aria-label="Filter by chemical category"></select>
          <select id="alGeomSelect" aria-label="Filter by molecular geometry">
            <option value="all">All Geometries</option>
            ${geometries.map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join("")}
          </select>
          <select id="alPolarSelect" aria-label="Filter by polarity">
            <option value="all">All Polarity</option>
            <option value="polar">Polar only</option>
            <option value="nonpolar">Nonpolar only</option>
          </select>
          <select id="alSortSelect" aria-label="Sort compounds">
            <option value="default">Sort: Relevance</option>
            <option value="name-asc">Name (A → Z)</option>
            <option value="name-desc">Name (Z → A)</option>
            <option value="mass-asc">Mass (Low → High)</option>
            <option value="mass-desc">Mass (High → Low)</option>
          </select>
          <label class="al-check"><input type="checkbox" id="alResonanceCheck"> Resonance only</label>
          <label class="al-check"><input type="checkbox" id="alFavOnlyCheck"> Favorites only</label>
        </div>

        <div id="alActiveFilters" class="al-active-filters" hidden></div>
      </div>

      <div class="al-count-row">
        <span id="alResultCount" class="mu"></span>
      </div>
      <div id="alCompoundsGrid" class="al-grid"></div>
    </div>

    <!-- SECTION A: 118 ELEMENTS -->
    <div id="alElementsPane" hidden>
      <div class="card al-filter-panel">
        <div class="al-filter-controls">
          <input type="search" id="alElSearchInput" class="al-search-input" placeholder="Search 118 elements by name, symbol, or atomic number (1–118)..." aria-label="Search elements">
          <select id="alElCatSelect" aria-label="Filter by element category"></select>
          <button type="button" class="btn-sm" id="alElResetBtn">Reset</button>
        </div>
      </div>
      <div class="al-count-row">
        <span id="alElCount" class="mu"></span>
      </div>
      <div id="alElementsGrid" class="al-grid"></div>
      <div id="alElementProfileBox" hidden></div>
    </div>

    <!-- SECTION C: MOLECULAR EXPLORER -->
    <div id="alExplorerPane" hidden></div>

    <!-- SECTION D: COMPARE MOLECULES -->
    <div id="alComparePane" hidden></div>
  `;

  // DOM refs
  const compoundsPane = root.querySelector("#alCompoundsPane");
  const elementsPane = root.querySelector("#alElementsPane");
  const explorerPane = root.querySelector("#alExplorerPane");
  const comparePane = root.querySelector("#alComparePane");
  const highlightsBox = root.querySelector("#alHighlights");
  const catSelect = root.querySelector("#alCatSelect");
  const geomSelect = root.querySelector("#alGeomSelect");
  const polarSelect = root.querySelector("#alPolarSelect");
  const sortSelect = root.querySelector("#alSortSelect");
  const searchInput = root.querySelector("#alSearchInput");
  const clearSearchBtn = root.querySelector("#alClearSearchBtn");
  const autocompleteBox = root.querySelector("#alAutocomplete");
  const resCheck = root.querySelector("#alResonanceCheck");
  const favOnlyCheck = root.querySelector("#alFavOnlyCheck");
  const activeFiltersBox = root.querySelector("#alActiveFilters");
  const catChipsBox = root.querySelector("#alCatChips");
  const mobileFilterToggle = root.querySelector("#alMobileFilterToggle");
  const filterControlsBox = root.querySelector("#alFilterControls");
  const filterBadge = root.querySelector("#alFilterBadge");
  const resultCount = root.querySelector("#alResultCount");
  const compoundsGrid = root.querySelector("#alCompoundsGrid");
  const elSearchInput = root.querySelector("#alElSearchInput");
  const elCatSelect = root.querySelector("#alElCatSelect");
  const elCount = root.querySelector("#alElCount");
  const elementsGrid = root.querySelector("#alElementsGrid");
  const elementProfileBox = root.querySelector("#alElementProfileBox");
  const compareCountSpan = root.querySelector("#alCompareCount");

  catSelect.innerHTML = LIBRARY_CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join("");
  elCatSelect.innerHTML = ELEMENT_CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join("");

  if (catChipsBox) {
    catChipsBox.innerHTML = LIBRARY_CATEGORIES.map(
      (c) =>
        `<button type="button" class="al-cat-chip ${c.id === state.category ? "on" : ""}" data-al-cat-chip="${escapeHtml(c.id)}" aria-pressed="${c.id === state.category}">${escapeHtml(c.label)}</button>`
    ).join("");
    catChipsBox.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-al-cat-chip]");
      if (!btn) return;
      state.category = btn.dataset.alCatChip;
      catSelect.value = state.category;
      syncCatChips();
      renderCompoundsPane();
    });
  }

  function syncCatChips() {
    if (!catChipsBox) return;
    catChipsBox.querySelectorAll("[data-al-cat-chip]").forEach((btn) => {
      const on = btn.dataset.alCatChip === state.category;
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  if (mobileFilterToggle && filterControlsBox) {
    mobileFilterToggle.addEventListener("click", () => {
      const open = !filterControlsBox.classList.contains("is-mobile-open");
      filterControlsBox.classList.toggle("is-mobile-open", open);
      mobileFilterToggle.setAttribute("aria-expanded", String(open));
      mobileFilterToggle.classList.toggle("on", open);
    });
  }

  function destroy3d() {
    if (preview3d) {
      preview3d.setActive(false);
      preview3d.dispose();
      preview3d = null;
    }
  }

  function destroyCompare3d() {
    for (const p of compare3dInstances) {
      p.setActive(false);
      p.dispose();
    }
    compare3dInstances = [];
  }

  function setSection(sec) {
    state.section = sec;
    root.querySelectorAll("[data-al-section]").forEach((btn) => {
      const on = btn.dataset.alSection === sec;
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-selected", String(on));
    });
    compoundsPane.hidden = sec !== "compounds";
    elementsPane.hidden = sec !== "elements";
    explorerPane.hidden = sec !== "explorer";
    comparePane.hidden = sec !== "compare";

    if (sec !== "explorer") destroy3d();
    if (sec !== "compare") destroyCompare3d();

    if (sec === "compounds") renderCompoundsPane();
    else if (sec === "elements") renderElementsPane();
    else if (sec === "explorer") renderExplorerPane();
    else if (sec === "compare") renderComparePane();
  }

  function isFav(id) {
    return state.favorites.includes(id);
  }

  function toggleFavorite(id) {
    if (!getMoleculeById(id)) return;
    if (isFav(id)) {
      state.favorites = state.favorites.filter((x) => x !== id);
    } else {
      state.favorites = [id, ...state.favorites.filter((x) => x !== id)];
    }
    saveIdList(STORAGE_FAVS, state.favorites);
    if (state.section === "compounds") renderCompoundsPane();
    if (state.section === "explorer") renderExplorerPane();
  }

  function recordRecent(id) {
    if (!getMoleculeById(id)) return;
    state.recent = [id, ...state.recent.filter((x) => x !== id)].slice(0, 8);
    saveIdList(STORAGE_RECENT, state.recent);
  }

  function toggleCompare(id) {
    if (!getMoleculeById(id)) return;
    if (state.compareIds.includes(id)) {
      if (state.compareIds.length > 1) {
        state.compareIds = state.compareIds.filter((x) => x !== id);
      }
    } else {
      state.compareIds = [...state.compareIds, id].slice(-4);
    }
    compareCountSpan.textContent = String(state.compareIds.length);
    if (state.section === "compounds") renderCompoundsPane();
    if (state.section === "explorer") renderExplorerPane();
    if (state.section === "compare") renderComparePane();
  }

  function renderHighlights() {
    const motd = getDailyMolecule();
    const recentItems = state.recent.map((id) => getMoleculeById(id)).filter(Boolean);
    const favItems = state.favorites.map((id) => getMoleculeById(id)).filter(Boolean);

    highlightsBox.innerHTML = `
      <div class="card al-motd-card">
        <div class="al-card-top">
          <span class="eyebrow">Molecule of the Day</span>
          <span class="mono al-formula">${escapeHtml(motd.formula)}</span>
        </div>
        <h3>${escapeHtml(motd.name)}</h3>
        <p class="mu" style="font-size:13px;margin:0 0 8px;">${escapeHtml(motd.education?.summary || "")}</p>
        <div class="al-card-meta">
          ${motd.vsepr?.molecularGeometry ? `<span class="tag">${escapeHtml(motd.vsepr.molecularGeometry)}</span>` : ""}
          <button type="button" class="btn-sm btn-primary" data-open-compound="${escapeHtml(motd.id)}">Open Profile</button>
        </div>
      </div>

      <div class="card al-history-card">
        <div class="al-card-top">
          <span class="eyebrow">Recently Viewed &amp; Favorites</span>
          ${recentItems.length ? `<button type="button" class="btn-sm" id="alClearRecentBtn">Clear History</button>` : ""}
        </div>
        <div class="al-chip-list">
          ${
            recentItems.length
              ? recentItems.map((m) => `<button type="button" class="btn-sm" data-open-compound="${escapeHtml(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.formula)})</button>`).join("")
              : `<span class="mu" style="font-size:13px;">Open any compound to build your recent history.</span>`
          }
        </div>
        <div class="al-fav-strip">
          <strong style="font-size:12.5px;">Favorites (${favItems.length}):</strong>
          ${
            favItems.length
              ? favItems.slice(0, 6).map((m) => `<button type="button" class="btn-sm" data-open-compound="${escapeHtml(m.id)}">★ ${escapeHtml(m.formula)}</button>`).join("")
              : `<span class="mu" style="font-size:12.5px;">Click ★ on any card to bookmark.</span>`
          }
        </div>
      </div>
    `;
  }

  function renderActiveFilterChips() {
    syncCatChips();
    const chips = [];
    if (state.query.trim()) chips.push({ key: "query", label: `Search: "${state.query.trim()}"` });
    if (state.category !== "all") {
      const catLabel = LIBRARY_CATEGORIES.find((c) => c.id === state.category)?.label || state.category;
      chips.push({ key: "category", label: `Category: ${catLabel}` });
    }
    if (state.geometry !== "all") chips.push({ key: "geometry", label: `Geometry: ${state.geometry}` });
    if (state.polarOnly !== "all") chips.push({ key: "polarOnly", label: `Polarity: ${state.polarOnly}` });
    if (state.resonanceOnly) chips.push({ key: "resonanceOnly", label: "Resonance only" });
    if (state.favoritesOnly) chips.push({ key: "favoritesOnly", label: "Favorites only" });

    if (filterBadge) {
      const extraCount = [
        state.geometry !== "all",
        state.polarOnly !== "all",
        state.resonanceOnly,
        state.favoritesOnly,
        state.sortBy !== "default"
      ].filter(Boolean).length;
      filterBadge.textContent = String(extraCount);
      filterBadge.hidden = extraCount === 0;
    }

    if (!chips.length) {
      activeFiltersBox.hidden = true;
      activeFiltersBox.innerHTML = "";
      return;
    }
    activeFiltersBox.hidden = false;
    activeFiltersBox.innerHTML = chips
      .map((c) => `<button type="button" class="al-filter-chip" data-remove-filter="${c.key}">${escapeHtml(c.label)} <span aria-hidden="true">✕</span></button>`)
      .join("");
  }

  function renderCompoundsPane() {
    renderHighlights();
    renderActiveFilterChips();
    clearSearchBtn.hidden = !state.query.trim();

    let items = searchMolecules(state.query, {
      category: state.category,
      polarOnly: state.polarOnly,
      resonanceOnly: state.resonanceOnly,
      geometry: state.geometry,
      sortBy: state.sortBy
    });

    if (state.favoritesOnly) {
      items = items.filter((m) => isFav(m.id));
    }

    resultCount.textContent = `Showing ${items.length} of ${MOLECULE_LIBRARY.length} unique verified compounds`;
    compoundsGrid.dataset.count = String(items.length);
    if (!items.length) {
      compoundsGrid.innerHTML = `<div class="card al-empty"><p>No compounds match your current search or active filters.</p><button type="button" class="btn-primary btn-sm" id="alEmptyResetBtn">Clear All Filters</button></div>`;
      return;
    }

    compoundsGrid.innerHTML = items.map((m) => {
      const fav = isFav(m.id);
      const inCmp = state.compareIds.includes(m.id);
      return `
        <article class="card al-card al-clickable-card" data-compound-id="${escapeHtml(m.id)}" tabindex="0">
          <div class="al-card-top">
            <span class="mono al-formula">${escapeHtml(m.formula)}</span>
            <div class="al-card-actions-mini">
              <button type="button" class="al-icon-btn ${fav ? "on" : ""}" data-toggle-fav="${escapeHtml(m.id)}" title="${fav ? "Remove favorite" : "Add to favorites"}" aria-pressed="${fav}">${fav ? "★" : "☆"}</button>
              <button type="button" class="al-icon-btn ${inCmp ? "on" : ""}" data-toggle-cmp="${escapeHtml(m.id)}" title="${inCmp ? "In comparison" : "Add to compare"}" aria-pressed="${inCmp}">⇄</button>
            </div>
          </div>
          <h3 class="al-card-title">${escapeHtml(m.name)}</h3>
          <p class="al-card-sub">${escapeHtml(m.vsepr?.molecularGeometry || m.category)}</p>
          <div class="al-card-meta">
            ${m.vsepr?.notation ? `<span class="tag">${escapeHtml(m.vsepr.notation)}</span>` : ""}
            <span class="tag">${m.polarity?.polar ? "Polar" : "Nonpolar"}</span>
            ${m.hasResonance ? `<span class="al-badge al-badge-res">Resonance</span>` : ""}
            ${m.isIonic ? `<span class="al-badge al-badge-ion">Ionic</span>` : ""}
          </div>
          <button type="button" class="btn-sm btn-primary al-open-btn" data-open-compound="${escapeHtml(m.id)}">Explore Molecule</button>
        </article>
      `;
    }).join("");
    onContentRendered?.(compoundsGrid);
  }

  function renderAutocomplete() {
    const q = searchInput.value.trim();
    if (!q) {
      autocompleteBox.hidden = true;
      autocompleteBox.innerHTML = "";
      return;
    }
    const matches = searchMolecules(q).slice(0, 7);
    if (!matches.length) {
      autocompleteBox.hidden = true;
      return;
    }
    autocompleteBox.hidden = false;
    autocompleteBox.innerHTML = matches
      .map(
        (m) => `<button type="button" class="al-ac-item" data-ac-id="${escapeHtml(m.id)}" role="option">
          <span><strong>${escapeHtml(m.name)}</strong> <span class="mono al-formula">${escapeHtml(m.formula)}</span></span>
          <span class="mu" style="font-size:12px;">${escapeHtml(m.category)}</span>
        </button>`
      )
      .join("");
  }

  function renderElementsPane() {
    if (state.selectedElementZ) {
      const el = getElementByZ(state.selectedElementZ);
      if (el) {
        elementsGrid.hidden = true;
        elementProfileBox.hidden = false;
        const config = getElectronConfiguration(el.z);
        const block = getElementBlock(el);
        const ox = (el.oxidationStates || []).length ? el.oxidationStates.join(", ") : "Not available";
        const thermal = getElementThermalData(el.z);

        elementProfileBox.innerHTML = `
          <div class="al-profile-bar">
            <button type="button" class="btn-sm" id="alElBackBtn">← Back to 118 Elements</button>
          </div>
          <div class="card al-profile-hero">
            <div class="al-el-badge-lg" style="border-color:${el.color};color:${el.color}">${escapeHtml(el.sym)}</div>
            <div>
              <span class="eyebrow">Element Z = ${el.z} · ${escapeHtml(el.category)}</span>
              <h2>${escapeHtml(el.name)} (${escapeHtml(el.sym)})</h2>
              <p class="mu">Electron configuration: <span class="mono">${escapeHtml(config)}</span></p>
            </div>
          </div>
          <div class="grid-2">
            <div class="card">
              <h3>Atomic &amp; Physical Properties</h3>
              <dl class="info-kv">
                <dt>Atomic Number (Z)</dt><dd>${el.z}</dd>
                <dt>Relative Atomic Mass</dt><dd>${el.mass != null ? `${el.mass} u` : "Not available"}</dd>
                <dt>Group / Period / Block</dt><dd>Group ${el.group} · Period ${el.period} · ${block}-block</dd>
                <dt>Category</dt><dd>${escapeHtml(el.category)}</dd>
                <dt>Valence Electrons</dt><dd>${el.valence}</dd>
                <dt>Electronegativity (Pauling)</dt><dd>${el.en != null ? el.en : "Not available"}</dd>
                <dt>Common Oxidation States</dt><dd>${escapeHtml(ox)}</dd>
                <dt>Covalent Radius</dt><dd>${el.covalentRadius != null ? `${el.covalentRadius} pm` : "Not available"}</dd>
                <dt>Van der Waals Radius</dt><dd>${el.vdwRadius != null ? `${el.vdwRadius} pm` : "Not available"}</dd>
                <dt>Melting Point</dt><dd>${escapeHtml(thermal.mp)}</dd>
                <dt>Boiling Point</dt><dd>${escapeHtml(thermal.bp)}</dd>
              </dl>
            </div>
            <div class="card">
              <h3>Bonding &amp; VSEPR Context</h3>
              <p>${
                el.category === "transition" || el.category === "lanthanide" || el.category === "actinide"
                  ? `${escapeHtml(el.name)} is a ${escapeHtml(el.category)} element. Its bonding frequently involves d/f orbitals, variable oxidation states, and coordination geometries beyond main-group VSEPR.`
                  : el.category === "noble"
                    ? `${escapeHtml(el.name)} is a noble gas with a filled valence shell; heavier noble gases (Kr, Xe) can form hypervalent fluorides and oxides.`
                    : `${escapeHtml(el.name)} participates in covalent and/or ionic bonding with typical valence ${el.valence} and max octet capacity ${el.maxOctet} electrons.`
              }</p>
              <p class="mu">Source: IUPAC / NIST / WebElements periodic reference.</p>
            </div>
          </div>
        `;
        return;
      }
    }

    elementsGrid.hidden = false;
    elementProfileBox.hidden = true;
    const items = searchElements(state.elQuery, state.elCategory);
    elCount.textContent = `Showing ${items.length} of ${ELEMENTS.length} periodic elements`;
    elementsGrid.dataset.count = String(items.length);
    if (!items.length) {
      elementsGrid.innerHTML = `<div class="card al-empty"><p>No elements match your search.</p></div>`;
      return;
    }
    elementsGrid.innerHTML = items.map((el) => `
      <article class="card al-card al-clickable-card al-el-card" data-element-z="${el.z}" tabindex="0">
        <div class="al-card-top">
          <span class="mono al-z">Z = ${el.z}</span>
          <span class="tag">${escapeHtml(el.category)}</span>
        </div>
        <div class="al-el-hero">
          <span class="al-el-sym" style="color:${el.color}">${escapeHtml(el.sym)}</span>
          <div>
            <h3 class="al-card-title">${escapeHtml(el.name)}</h3>
            <div class="mu" style="font-size:12.5px;">${el.mass ?? "—"} u · Group ${el.group}, Period ${el.period} (${getElementBlock(el)}-block)</div>
          </div>
        </div>
        <button type="button" class="btn-sm btn-primary al-open-btn" data-open-element="${el.z}">Element Profile</button>
      </article>
    `).join("");
    onContentRendered?.(elementsGrid);
  }

  function ensure3dPreview() {
    if (state.viewMode !== "3d" || !state.activeMol) return;
    const container = explorerPane.querySelector("#al3dContainer");
    const box = explorerPane.querySelector("#al3dBox");
    if (!container) return;
    let skeleton = null;
    if (box) {
      skeleton = document.createElement("div");
      skeleton.className = "al-3d-skeleton";
      skeleton.setAttribute("aria-hidden", "true");
      box.appendChild(skeleton);
    }
    destroy3d();
    preview3d = new Builder3DPreview(container);
    preview3d.styleMode = state.style3d;
    preview3d.showLabels = state.showLabels3d;
    preview3d.showLonePairs = state.showLp3d;
    preview3d.setActive(true);
    preview3d.renderMolecule(state.activeMol);
    if (skeleton) {
      requestAnimationFrame(() => {
        skeleton.classList.add("is-done");
        setTimeout(() => skeleton.remove(), 220);
      });
    }
  }

  function openCompound(id) {
    const entry = getMoleculeById(id);
    if (!entry) return;
    state.selectedCompoundId = id;
    state.activeMol = entry.build();
    state.selectedCentralId = state.activeMol.selectedCentralAtomId || state.activeMol.atoms[0]?.id || null;
    state.activeMol.selectedCentralAtomId = state.selectedCentralId;
    state.viewMode = "2d";
    state.style3d = "ball-stick";
    recordRecent(id);
    setSection("explorer");
  }

  function renderExplorerPane() {
    destroy3d();
    const entry = getMoleculeById(state.selectedCompoundId) || MOLECULE_LIBRARY[0];
    if (!entry) return;
    if (!state.activeMol || state.activeMol.id !== entry.id) {
      state.activeMol = entry.build();
      state.selectedCentralId = state.activeMol.selectedCentralAtomId || state.activeMol.atoms[0]?.id || null;
    }

    const mol = state.activeMol;
    mol.selectedCentralAtomId = state.selectedCentralId;
    const activeView = getActiveResonanceView(mol);
    const svgMarkup = exportMoleculeSVG({ ...mol, atoms: activeView.atoms, bonds: activeView.bonds }, { theme: "dark" });
    const polarity = computeMolecularPolarity(mol);
    const vseprLocal = state.selectedCentralId ? analyzeAtomVSEPR(mol, state.selectedCentralId) : { ok: false };
    const fav = isFav(entry.id);
    const inCmp = state.compareIds.includes(entry.id);

    const coordLabel =
      entry.coordSource === "theoretical-vsepr"
        ? "Theoretical VSEPR 3D geometry"
        : entry.coordSource === "ionic-lattice-schematic"
          ? "Ionic formula-unit schematic (not discrete covalent)"
          : "Schematic 2D/3D educational representation";

    const related = MOLECULE_LIBRARY.filter((m) => m.id !== entry.id && m.category === entry.category).slice(0, 4);

    let resonanceHtml = "";
    if (mol.resonance?.enabled && mol.resonance.contributors?.length) {
      const mode = mol.resonance.mode || "lewis";
      const idx = mol.resonance.activeIndex || 0;
      const diff = mol.resonance.contributors.length >= 2
        ? diffContributors(mol.resonance.contributors[0], mol.resonance.contributors[idx === 0 ? 1 : idx])
        : null;
      resonanceHtml = `
        <section class="card">
          <div class="al-card-top">
            <h3>Resonance &amp; Delocalization</h3>
            <span class="al-badge al-badge-res">${mol.resonance.contributors.length} Contributors</span>
          </div>
          <div class="seg" style="margin-bottom:8px;">
            <button type="button" class="btn-sm ${mode !== "hybrid" ? "on" : ""}" data-al-res-mode="lewis">Lewis Contributors</button>
            <button type="button" class="btn-sm ${mode === "hybrid" ? "on" : ""}" data-al-res-mode="hybrid">Resonance Hybrid</button>
          </div>
          ${
            mode !== "hybrid"
              ? `<div class="al-contrib-row">${mol.resonance.contributors
                  .map((c, i) => `<button type="button" class="btn-sm ${i === idx ? "on" : ""}" data-al-res-idx="${i}">${escapeHtml(c.label || `R${i + 1}`)}${c.weight ? ` (${Math.round(c.weight * 100)}%)` : ""}</button>`)
                  .join("")}</div>`
              : ""
          }
          ${diff ? `<p class="mu" style="font-size:12.5px;margin:8px 0 0;">Delocalized changes: ${diff.changedBondKeys.size} bond(s), ${diff.changedAtomIds.size} formal charge/LP site(s).</p>` : ""}
          <p class="mu" style="font-size:13px;margin:6px 0 0;">${escapeHtml(mol.resonance.hybrid?.explanation || "Electrons are delocalized across contributors.")}</p>
        </section>
      `;
    }

    explorerPane.innerHTML = `
      <div class="al-profile-bar">
        <button type="button" class="btn-sm" id="alBackToCatalogBtn">← Back to Compounds Library</button>
        <div class="row">
          <button type="button" class="btn-sm ${fav ? "on" : ""}" id="alExpFavBtn" aria-pressed="${fav}">${fav ? "★ Favorited" : "☆ Favorite"}</button>
          <button type="button" class="btn-sm ${inCmp ? "on" : ""}" id="alExpCmpBtn" aria-pressed="${inCmp}">${inCmp ? "✓ In Compare" : "⇄ Compare"}</button>
          <button type="button" class="btn-sm" id="alExpJsonBtn">Export JSON</button>
          <button type="button" class="btn-sm" id="alExpSvgBtn">SVG</button>
          <button type="button" class="btn-sm" id="alExpPngBtn">PNG</button>
          ${entry.supportsBuilder ? `<button type="button" class="btn-primary" id="alOpenBuilderBtn">Open in Molecule Builder</button>` : ""}
        </div>
      </div>

      <div class="card al-profile-hero">
        <div>
          <span class="eyebrow">${escapeHtml(entry.category)} · ${escapeHtml(entry.source)}</span>
          <h2>${escapeHtml(entry.name)} <span class="mono al-hero-formula">${escapeHtml(entry.formula)}</span></h2>
          ${entry.commonName ? `<p class="mu" style="margin:0;">Also known as: <strong>${escapeHtml(entry.commonName)}</strong></p>` : ""}
        </div>
        <div class="al-badges">
          ${entry.hasResonance ? `<span class="al-badge al-badge-res">Resonance</span>` : ""}
          ${entry.isIonic ? `<span class="al-badge al-badge-ion">Ionic Solid</span>` : ""}
          <span class="al-badge">${polarity.polar ? "Polar" : "Nonpolar"}</span>
        </div>
      </div>

      <!-- Compact Summary Cards -->
      <div class="al-stat-strip">
        <div class="card al-stat-card"><span class="mu">Formula</span><strong class="mono">${escapeHtml(entry.formula)}</strong></div>
        <div class="card al-stat-card"><span class="mu">Molecular Mass</span><strong>${entry.mass != null ? `${entry.mass} g/mol` : "Not available"}</strong></div>
        <div class="card al-stat-card"><span class="mu">Geometry</span><strong>${na(vseprLocal.ok ? vseprLocal.molecularGeometry : entry.vsepr?.molecularGeometry)}</strong></div>
        <div class="card al-stat-card"><span class="mu">Polarity</span><strong>${polarity.polar ? "Polar" : "Nonpolar"}</strong></div>
        <div class="card al-stat-card"><span class="mu">Resonance</span><strong>${entry.hasResonance ? `${mol.resonance.contributors.length} contributors` : "None"}</strong></div>
        <div class="card al-stat-card"><span class="mu">CAS Number</span><strong class="mono">${na(entry.cas)}</strong></div>
      </div>

      <div class="al-profile-grid">
        <div class="card al-sim-card">
          <div class="al-card-top">
            <h3>Structure &amp; 3D Simulation</h3>
            <div class="seg">
              <button type="button" class="btn-sm ${state.viewMode === "2d" ? "on" : ""}" id="alMode2d">2D Structure</button>
              <button type="button" class="btn-sm ${state.viewMode === "3d" ? "on" : ""}" id="alMode3d">3D Model</button>
            </div>
          </div>
          <div id="al2dBox" class="al-2d-box" ${state.viewMode === "3d" ? "hidden" : ""}>${svgMarkup}</div>
          <div id="al3dBox" class="al-3d-box" ${state.viewMode === "2d" ? "hidden" : ""}>
            <div id="al3dContainer" class="al-3d-container"></div>
            <div class="al-3d-toolbar">
              <button type="button" class="btn-sm ${state.style3d === "ball-stick" ? "on" : ""}" data-al-3dstyle="ball-stick">Ball &amp; Stick</button>
              <button type="button" class="btn-sm ${state.style3d === "space-filling" ? "on" : ""}" data-al-3dstyle="space-filling">Space Filling</button>
              <button type="button" class="btn-sm ${state.style3d === "wireframe" ? "on" : ""}" data-al-3dstyle="wireframe">Wireframe</button>
              ${entry.hasResonance ? `<button type="button" class="btn-sm ${mol.resonance?.mode === "hybrid" ? "on" : ""}" id="al3dHybridBtn">Resonance Hybrid</button>` : ""}
              <button type="button" class="btn-sm ${state.showLabels3d ? "on" : ""}" id="al3dLabelsBtn">Labels</button>
              <button type="button" class="btn-sm ${state.showLp3d ? "on" : ""}" id="al3dLpBtn">Lone Pairs</button>
              <button type="button" class="btn-sm" id="al3dZoomIn">+</button>
              <button type="button" class="btn-sm" id="al3dZoomOut">−</button>
              <button type="button" class="btn-sm" id="al3dReset">Reset</button>
            </div>
          </div>
          <p class="mu" style="font-size:12px;margin:8px 0 0;">Coordinate provenance: <strong>${escapeHtml(coordLabel)}</strong></p>
        </div>

        <div class="stack">
          ${resonanceHtml}

          <section class="card">
            <h3>VSEPR Geometry &amp; Bonding</h3>
            ${
              entry.isIonic || entry.isMacromolecule
                ? `<p class="mu" style="font-size:13px;">${escapeHtml(entry.vsepr?.multiCenterNote || entry.vsepr?.molecularGeometry || "")}</p>`
                : ""
            }
            <div class="al-central-pick">
              <label for="alCentralAtomSelect">Central / local atom:</label>
              <select id="alCentralAtomSelect">
                ${mol.atoms.map((a) => `<option value="${a.id}" ${a.id === state.selectedCentralId ? "selected" : ""}>${a.element} (${a.id})</option>`).join("")}
              </select>
            </div>
            <dl class="info-kv">
              <dt>VSEPR Notation</dt><dd class="mono">${na(vseprLocal.ok ? vseprLocal.axeNotation : entry.vsepr?.notation)}</dd>
              <dt>Bonding / Lone Pairs</dt><dd>${vseprLocal.ok ? `${vseprLocal.X} bonding · ${vseprLocal.E} lone pair(s) (SN = ${vseprLocal.SN})` : "See local structure"}</dd>
              <dt>Electron Geometry</dt><dd>${na(vseprLocal.ok ? vseprLocal.electronGeometry : entry.vsepr?.electronGeometry)}</dd>
              <dt>Molecular Geometry</dt><dd>${na(vseprLocal.ok ? vseprLocal.molecularGeometry : entry.vsepr?.molecularGeometry)}</dd>
              <dt>Ideal / Exp. Angle</dt><dd>${entry.vsepr?.idealAngle ?? "—"}° / ${entry.vsepr?.experimentalAngle != null ? `${entry.vsepr.experimentalAngle}°` : "Not available"}</dd>
              <dt>Hybridization</dt><dd class="mono">${na(entry.vsepr?.hybridization || (vseprLocal.ok ? vseprLocal.hybridization : null))}</dd>
            </dl>
          </section>

          <section class="card">
            <h3>Polarity &amp; Physical Properties</h3>
            <dl class="info-kv">
              <dt>Overall Polarity</dt><dd><strong>${polarity.polar ? "Polar" : "Nonpolar"}</strong> — ${escapeHtml(polarity.explanation)}</dd>
              <dt>Dipole Moment</dt><dd>${entry.polarity?.dipoleMomentD != null ? `${entry.polarity.dipoleMomentD} D` : "Not available"}</dd>
              <dt>Physical State</dt><dd>${na(entry.properties?.state)}</dd>
              <dt>Melting Point</dt><dd>${na(entry.properties?.meltingPoint)}</dd>
              <dt>Boiling Point</dt><dd>${na(entry.properties?.boilingPoint)}</dd>
              <dt>Solubility</dt><dd>${na(entry.properties?.solubility)}</dd>
            </dl>
          </section>

          <details class="card" open>
            <summary><strong>Educational Overview &amp; References</strong></summary>
            <p style="margin:8px 0 6px;">${escapeHtml(entry.education?.summary || "Explore the 2D/3D geometry and bonding domains above.")}</p>
            <p class="mu" style="font-size:12.5px;margin:0;">Source: ${escapeHtml(entry.source)} · Provenance: ${escapeHtml(coordLabel)}</p>
          </details>
        </div>
      </div>

      ${
        related.length
          ? `<div class="card" style="margin-top:16px;">
              <h3>Related Compounds</h3>
              <div class="al-related-row">
                ${related.map((r) => `<button type="button" class="btn-sm" data-open-compound="${escapeHtml(r.id)}">${escapeHtml(r.name)} (${escapeHtml(r.formula)})</button>`).join("")}
              </div>
            </div>`
          : ""
      }
    `;

    if (state.viewMode === "3d") {
      ensure3dPreview();
    }
    onContentRendered?.(explorerPane);
  }

  function renderComparePane() {
    destroyCompare3d();
    const entries = state.compareIds.map((id) => getMoleculeById(id)).filter(Boolean);

    const optionsHtml = (selectedId) =>
      MOLECULE_LIBRARY.map((m) => `<option value="${escapeHtml(m.id)}" ${m.id === selectedId ? "selected" : ""}>${escapeHtml(m.name)} (${escapeHtml(m.formula)})</option>`).join("");

    comparePane.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="al-card-top">
          <div>
            <h3>Compare Molecules Side by Side</h3>
            <p class="mu" style="margin:0;font-size:13.5px;">Select 2 to 4 molecules to compare geometry, bond angles, hybridization, polarity, and resonance.</p>
          </div>
          ${entries.length < 4 ? `<button type="button" class="btn-sm btn-primary" id="alCmpAddBtn">+ Add Molecule</button>` : ""}
        </div>
        <div class="al-cmp-selectors">
          ${entries
            .map(
              (m, idx) => `<div class="al-cmp-sel-item">
                <select data-cmp-slot="${idx}" aria-label="Select molecule ${idx + 1}">${optionsHtml(m.id)}</select>
                ${entries.length > 2 ? `<button type="button" class="btn-sm" data-cmp-remove="${idx}" title="Remove">✕</button>` : ""}
              </div>`
            )
            .join("")}
        </div>
      </div>

      <div class="al-cmp-visual-grid">
        ${entries
          .map((m) => {
            const mol = m.build();
            const av = getActiveResonanceView(mol);
            const svg = exportMoleculeSVG({ ...mol, atoms: av.atoms, bonds: av.bonds }, { theme: "dark" });
            return `<div class="card al-cmp-vis-card">
              <div class="al-card-top">
                <strong>${escapeHtml(m.name)} <span class="mono al-formula">${escapeHtml(m.formula)}</span></strong>
                <button type="button" class="btn-sm" data-open-compound="${escapeHtml(m.id)}">Open Profile</button>
              </div>
              <div class="al-2d-box al-2d-box-sm">${svg}</div>
            </div>`;
          })
          .join("")}
      </div>

      <div class="card table-wrap" style="margin-top:16px;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Property</th>
              ${entries.map((m) => `<th>${escapeHtml(m.name)} (<span class="mono">${escapeHtml(m.formula)}</span>)</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            <tr><td>Molecular Mass</td>${entries.map((m) => `<td>${m.mass != null ? `${m.mass} g/mol` : "Not available"}</td>`).join("")}</tr>
            <tr><td>VSEPR Notation</td>${entries.map((m) => `<td class="mono">${na(m.vsepr?.notation)}</td>`).join("")}</tr>
            <tr><td>Electron Geometry</td>${entries.map((m) => `<td>${na(m.vsepr?.electronGeometry)}</td>`).join("")}</tr>
            <tr><td>Molecular Geometry</td>${entries.map((m) => `<td>${na(m.vsepr?.molecularGeometry)}</td>`).join("")}</tr>
            <tr><td>Ideal / Exp. Angles</td>${entries.map((m) => `<td>${m.vsepr?.idealAngle ?? "—"}° / ${m.vsepr?.experimentalAngle != null ? `${m.vsepr.experimentalAngle}°` : "Not available"}</td>`).join("")}</tr>
            <tr><td>Hybridization</td>${entries.map((m) => `<td class="mono">${na(m.vsepr?.hybridization)}</td>`).join("")}</tr>
            <tr><td>Molecular Polarity</td>${entries.map((m) => `<td><strong>${m.polarity?.polar ? "Polar" : "Nonpolar"}</strong>${m.polarity?.dipoleMomentD != null ? ` (${m.polarity.dipoleMomentD} D)` : ""}</td>`).join("")}</tr>
            <tr><td>Resonance</td>${entries.map((m) => `<td>${m.hasResonance ? "Yes (delocalized)" : "No"}</td>`).join("")}</tr>
            <tr><td>Category</td>${entries.map((m) => `<td>${escapeHtml(m.category)}</td>`).join("")}</tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function resetAllFilters() {
    state.query = "";
    state.category = "all";
    state.geometry = "all";
    state.polarOnly = "all";
    state.resonanceOnly = false;
    state.favoritesOnly = false;
    state.sortBy = "default";
    searchInput.value = "";
    catSelect.value = "all";
    geomSelect.value = "all";
    polarSelect.value = "all";
    sortSelect.value = "default";
    resCheck.checked = false;
    favOnlyCheck.checked = false;
    autocompleteBox.hidden = true;
    renderCompoundsPane();
  }

  // Event delegation on root so dynamic re-renders NEVER lose handlers!
  root.addEventListener("click", (e) => {
    const secBtn = e.target.closest("[data-al-section]");
    if (secBtn) {
      setSection(secBtn.dataset.alSection);
      return;
    }
    const favBtn = e.target.closest("[data-toggle-fav]");
    if (favBtn) {
      e.stopPropagation();
      toggleFavorite(favBtn.dataset.toggleFav);
      return;
    }
    const cmpBtn = e.target.closest("[data-toggle-cmp]");
    if (cmpBtn) {
      e.stopPropagation();
      toggleCompare(cmpBtn.dataset.toggleCmp);
      return;
    }
    const openCompBtn = e.target.closest("[data-open-compound]");
    if (openCompBtn) {
      openCompound(openCompBtn.dataset.openCompound);
      return;
    }
    const acBtn = e.target.closest("[data-ac-id]");
    if (acBtn) {
      autocompleteBox.hidden = true;
      openCompound(acBtn.dataset.acId);
      return;
    }
    const openElBtn = e.target.closest("[data-open-element]");
    if (openElBtn) {
      state.selectedElementZ = Number(openElBtn.dataset.openElement);
      renderElementsPane();
      return;
    }
    const cardComp = e.target.closest(".al-clickable-card[data-compound-id]");
    if (cardComp) {
      openCompound(cardComp.dataset.compoundId);
      return;
    }
    const cardEl = e.target.closest(".al-clickable-card[data-element-z]");
    if (cardEl) {
      state.selectedElementZ = Number(cardEl.dataset.elementZ);
      renderElementsPane();
      return;
    }
    const rmChip = e.target.closest("[data-remove-filter]");
    if (rmChip) {
      const k = rmChip.dataset.removeFilter;
      if (k === "query") { state.query = ""; searchInput.value = ""; }
      if (k === "category") { state.category = "all"; catSelect.value = "all"; }
      if (k === "geometry") { state.geometry = "all"; geomSelect.value = "all"; }
      if (k === "polarOnly") { state.polarOnly = "all"; polarSelect.value = "all"; }
      if (k === "resonanceOnly") { state.resonanceOnly = false; resCheck.checked = false; }
      if (k === "favoritesOnly") { state.favoritesOnly = false; favOnlyCheck.checked = false; }
      renderCompoundsPane();
      return;
    }
    if (e.target.closest("#alClearRecentBtn")) {
      state.recent = [];
      saveIdList(STORAGE_RECENT, []);
      renderHighlights();
      return;
    }
    if (e.target.closest("#alEmptyResetBtn") || e.target.closest("#alResetFiltersBtn")) {
      resetAllFilters();
      return;
    }
    if (e.target.closest("#alElBackBtn")) {
      state.selectedElementZ = null;
      renderElementsPane();
      return;
    }
    if (e.target.closest("#alBackToCatalogBtn")) {
      setSection("compounds");
      return;
    }
    if (e.target.closest("#alOpenBuilderBtn")) {
      const entry = getMoleculeById(state.selectedCompoundId);
      if (entry && onOpenInBuilder) {
        const freshCopy = entry.build();
        if (state.selectedCentralId) freshCopy.selectedCentralAtomId = state.selectedCentralId;
        onOpenInBuilder(freshCopy);
      }
      return;
    }
    if (e.target.closest("#alExpFavBtn")) {
      toggleFavorite(state.selectedCompoundId);
      return;
    }
    if (e.target.closest("#alExpCmpBtn")) {
      toggleCompare(state.selectedCompoundId);
      return;
    }
    if (e.target.closest("#alExpJsonBtn") && state.activeMol) {
      triggerFileDownload(`${state.activeMol.id || "molecule"}.json`, serializeMoleculeJSON(state.activeMol), "application/json");
      return;
    }
    if (e.target.closest("#alExpSvgBtn") && state.activeMol) {
      const av = getActiveResonanceView(state.activeMol);
      triggerFileDownload(`${state.activeMol.id || "molecule"}.svg`, exportMoleculeSVG({ ...state.activeMol, atoms: av.atoms, bonds: av.bonds }, { theme: "dark" }), "image/svg+xml");
      return;
    }
    if (e.target.closest("#alExpPngBtn") && state.activeMol) {
      const av = getActiveResonanceView(state.activeMol);
      exportMoleculePNG({ ...state.activeMol, atoms: av.atoms, bonds: av.bonds }, `${state.activeMol.id || "molecule"}.png`, { theme: "dark" });
      return;
    }
    if (e.target.closest("#alMode2d")) {
      state.viewMode = "2d";
      renderExplorerPane();
      return;
    }
    if (e.target.closest("#alMode3d")) {
      state.viewMode = "3d";
      renderExplorerPane();
      return;
    }
    const styleBtn = e.target.closest("[data-al-3dstyle]");
    if (styleBtn && preview3d) {
      state.style3d = styleBtn.dataset.al3dstyle;
      preview3d.styleMode = state.style3d;
      preview3d.renderMolecule(state.activeMol);
      explorerPane.querySelectorAll("[data-al-3dstyle]").forEach((b) => b.classList.toggle("on", b.dataset.al3dstyle === state.style3d));
      return;
    }
    if (e.target.closest("#al3dHybridBtn") && state.activeMol?.resonance) {
      state.activeMol.resonance.mode = state.activeMol.resonance.mode === "hybrid" ? "lewis" : "hybrid";
      renderExplorerPane();
      return;
    }
    if (e.target.closest("#al3dLabelsBtn") && preview3d) {
      state.showLabels3d = !state.showLabels3d;
      preview3d.showLabels = state.showLabels3d;
      preview3d.renderMolecule(state.activeMol);
      e.target.closest("#al3dLabelsBtn").classList.toggle("on", state.showLabels3d);
      return;
    }
    if (e.target.closest("#al3dLpBtn") && preview3d) {
      state.showLp3d = !state.showLp3d;
      preview3d.showLonePairs = state.showLp3d;
      preview3d.renderMolecule(state.activeMol);
      e.target.closest("#al3dLpBtn").classList.toggle("on", state.showLp3d);
      return;
    }
    if (e.target.closest("#al3dZoomIn") && preview3d) {
      preview3d.zoomBy(-0.8);
      return;
    }
    if (e.target.closest("#al3dZoomOut") && preview3d) {
      preview3d.zoomBy(0.8);
      return;
    }
    if (e.target.closest("#al3dReset") && preview3d) {
      preview3d.resetView();
      return;
    }
    const resModeBtn = e.target.closest("[data-al-res-mode]");
    if (resModeBtn && state.activeMol?.resonance) {
      state.activeMol.resonance.mode = resModeBtn.dataset.alResMode;
      renderExplorerPane();
      return;
    }
    const resIdxBtn = e.target.closest("[data-al-res-idx]");
    if (resIdxBtn && state.activeMol?.resonance) {
      state.activeMol.resonance.activeIndex = Number(resIdxBtn.dataset.alResIdx) || 0;
      renderExplorerPane();
      return;
    }
    if (e.target.closest("#alCmpAddBtn")) {
      const next = MOLECULE_LIBRARY.find((m) => !state.compareIds.includes(m.id));
      if (next) {
        state.compareIds.push(next.id);
        compareCountSpan.textContent = String(state.compareIds.length);
        renderComparePane();
      }
      return;
    }
    const rmCmp = e.target.closest("[data-cmp-remove]");
    if (rmCmp) {
      const idx = Number(rmCmp.dataset.cmpRemove);
      if (state.compareIds.length > 2) {
        state.compareIds.splice(idx, 1);
        compareCountSpan.textContent = String(state.compareIds.length);
        renderComparePane();
      }
    }
  });

  root.addEventListener("change", (e) => {
    if (e.target.id === "alCentralAtomSelect" && state.activeMol) {
      state.selectedCentralId = e.target.value;
      state.activeMol.selectedCentralAtomId = e.target.value;
      renderExplorerPane();
      return;
    }
    const cmpSlot = e.target.closest("[data-cmp-slot]");
    if (cmpSlot) {
      const idx = Number(cmpSlot.dataset.cmpSlot);
      state.compareIds[idx] = cmpSlot.value;
      renderComparePane();
    }
  });

  // Search, autocomplete & filter inputs
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    renderAutocomplete();
    renderCompoundsPane();
  });
  searchInput.addEventListener("blur", () => {
    setTimeout(() => { autocompleteBox.hidden = true; }, 160);
  });
  clearSearchBtn.addEventListener("click", () => {
    state.query = "";
    searchInput.value = "";
    autocompleteBox.hidden = true;
    renderCompoundsPane();
    searchInput.focus();
  });

  catSelect.addEventListener("change", () => { state.category = catSelect.value; renderCompoundsPane(); });
  geomSelect.addEventListener("change", () => { state.geometry = geomSelect.value; renderCompoundsPane(); });
  polarSelect.addEventListener("change", () => { state.polarOnly = polarSelect.value; renderCompoundsPane(); });
  sortSelect.addEventListener("change", () => { state.sortBy = sortSelect.value; renderCompoundsPane(); });
  resCheck.addEventListener("change", () => { state.resonanceOnly = resCheck.checked; renderCompoundsPane(); });
  favOnlyCheck.addEventListener("change", () => { state.favoritesOnly = favOnlyCheck.checked; renderCompoundsPane(); });

  elSearchInput.addEventListener("input", () => { state.elQuery = elSearchInput.value; state.selectedElementZ = null; renderElementsPane(); });
  elCatSelect.addEventListener("change", () => { state.elCategory = elCatSelect.value; state.selectedElementZ = null; renderElementsPane(); });
  root.querySelector("#alElResetBtn").addEventListener("click", () => {
    state.elQuery = "";
    state.elCategory = "all";
    state.selectedElementZ = null;
    elSearchInput.value = "";
    elCatSelect.value = "all";
    renderElementsPane();
  });

  renderCompoundsPane();

  return {
    setActive(isActive) {
      if (!isActive) {
        destroy3d();
        destroyCompare3d();
      } else if (state.section === "explorer" && state.viewMode === "3d") {
        ensure3dPreview();
      }
    },
    openCompound(id) {
      openCompound(id);
    }
  };
}
