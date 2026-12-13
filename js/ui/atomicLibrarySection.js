import {
  ELEMENT_CATEGORIES,
  ELEMENTS,
  getElectronConfiguration,
  getElement,
  getElementBlock,
  getElementByZ,
  searchElements
} from "../data/elementsData.js";
import { LIBRARY_CATEGORIES, MOLECULE_LIBRARY, getMoleculeById, searchMolecules } from "../data/moleculeLibrary.js";
import { Builder3DPreview } from "../engine/builder3dPreview.js";
import { exportMoleculeSVG } from "../engine/moleculeExport.js";
import { analyzeAtomVSEPR, computeMolecularPolarity } from "../engine/moleculeValidation.js";
import { getActiveResonanceView } from "../engine/resonanceEngine.js";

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

export function initAtomicLibrarySection({ onOpenInBuilder } = {}) {
  const root = document.getElementById("atomic-library");
  if (!root) return { setActive: () => {} };

  const state = {
    subTab: "compounds", // "compounds" | "elements"
    query: "",
    category: "all",
    polarOnly: "all",
    resonanceOnly: false,
    elQuery: "",
    elCategory: "all",
    selectedCompoundId: null,
    selectedElementZ: null,
    viewMode: "2d", // "2d" | "3d"
    selectedCentralId: null,
    activeMol: null
  };

  let preview3d = null;

  root.innerHTML = `
    <div class="section-head al-head">
      <div>
        <span class="eyebrow">Comprehensive Chemical Reference &amp; Simulation</span>
        <h2 id="al-heading">Atomic Library — ${MOLECULE_LIBRARY.length} Verified Compounds &amp; 118 Elements</h2>
        <p class="lead">Explore inorganic molecules, polyatomic resonance ions, acids, bases, ionic lattices, organic functional groups, biomolecules, and all 118 periodic elements with interactive 2D/3D simulations.</p>
      </div>
      <div class="seg al-subtabs" role="tablist" aria-label="Atomic Library mode">
        <button type="button" class="al-tab-btn on" data-al-tab="compounds" aria-selected="true">Compounds &amp; Ions (${MOLECULE_LIBRARY.length})</button>
        <button type="button" class="al-tab-btn" data-al-tab="elements" aria-selected="false">118 Elements</button>
      </div>
    </div>

    <div id="alCatalogView">
      <div class="card al-filter-bar" id="alCompoundFilters">
        <input type="search" id="alSearchInput" class="al-search-input" placeholder="Search by name, formula (H2O, NO3-, SO4^2-), CAS, VSEPR (AX2E), or geometry..." aria-label="Search compounds">
        <select id="alCatSelect" aria-label="Filter by category"></select>
        <select id="alPolarSelect" aria-label="Filter by polarity">
          <option value="all">All Polarity</option>
          <option value="polar">Polar only</option>
          <option value="nonpolar">Nonpolar only</option>
        </select>
        <label class="al-check"><input type="checkbox" id="alResonanceCheck"> Resonance only</label>
        <button type="button" class="btn-sm" id="alResetFiltersBtn">Reset</button>
      </div>

      <div class="card al-filter-bar" id="alElementFilters" hidden>
        <input type="search" id="alElSearchInput" class="al-search-input" placeholder="Search 118 elements by name, symbol, or atomic number..." aria-label="Search elements">
        <select id="alElCatSelect" aria-label="Filter by element category"></select>
        <button type="button" class="btn-sm" id="alElResetBtn">Reset</button>
      </div>

      <div class="al-count-row">
        <span id="alResultCount" class="mu"></span>
      </div>

      <div id="alGrid" class="al-grid"></div>
    </div>

    <div id="alProfileView" hidden></div>
  `;

  const catSelect = root.querySelector("#alCatSelect");
  const elCatSelect = root.querySelector("#alElCatSelect");
  const searchInput = root.querySelector("#alSearchInput");
  const polarSelect = root.querySelector("#alPolarSelect");
  const resCheck = root.querySelector("#alResonanceCheck");
  const elSearchInput = root.querySelector("#alElSearchInput");
  const compoundFilters = root.querySelector("#alCompoundFilters");
  const elementFilters = root.querySelector("#alElementFilters");
  const resultCount = root.querySelector("#alResultCount");
  const grid = root.querySelector("#alGrid");
  const catalogView = root.querySelector("#alCatalogView");
  const profileView = root.querySelector("#alProfileView");

  catSelect.innerHTML = LIBRARY_CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join("");
  elCatSelect.innerHTML = ELEMENT_CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join("");

  function destroy3d() {
    if (preview3d) {
      preview3d.setActive(false);
      preview3d.dispose();
      preview3d = null;
    }
  }

  function renderCatalog() {
    if (state.subTab === "compounds") {
      const items = searchMolecules(state.query, {
        category: state.category,
        polarOnly: state.polarOnly,
        resonanceOnly: state.resonanceOnly
      });
      resultCount.textContent = `Showing ${items.length} of ${MOLECULE_LIBRARY.length} verified compounds`;
      if (!items.length) {
        grid.innerHTML = `<div class="card al-empty"><p>No compounds match your current search or filters.</p><button type="button" class="btn-primary btn-sm" id="alEmptyReset">Clear Filters</button></div>`;
        grid.querySelector("#alEmptyReset")?.addEventListener("click", resetCompoundFilters);
        return;
      }
      grid.innerHTML = items.map((m) => `
        <article class="card al-card" data-compound-id="${escapeHtml(m.id)}">
          <div class="al-card-top">
            <span class="mono al-formula">${escapeHtml(m.formula)}</span>
            <div class="al-badges">
              ${m.hasResonance ? `<span class="al-badge al-badge-res">Resonance</span>` : ""}
              ${m.isIonic ? `<span class="al-badge al-badge-ion">Ionic</span>` : ""}
              ${m.isMacromolecule ? `<span class="al-badge al-badge-bio">Multi-center</span>` : ""}
            </div>
          </div>
          <h3 class="al-card-title">${escapeHtml(m.name)}</h3>
          <p class="al-card-sub">${escapeHtml(m.vsepr?.molecularGeometry || m.category)}</p>
          <div class="al-card-meta">
            ${m.vsepr?.notation ? `<span class="tag">${escapeHtml(m.vsepr.notation)}</span>` : ""}
            <span class="tag">${m.polarity?.polar ? "Polar" : "Nonpolar"}</span>
            ${m.mass ? `<span class="tag">${m.mass} g/mol</span>` : ""}
          </div>
          <button type="button" class="btn-sm btn-primary al-open-btn" data-open-compound="${escapeHtml(m.id)}">Inspect Profile</button>
        </article>
      `).join("");
    } else {
      const items = searchElements(state.elQuery, state.elCategory);
      resultCount.textContent = `Showing ${items.length} of ${ELEMENTS.length} periodic elements`;
      if (!items.length) {
        grid.innerHTML = `<div class="card al-empty"><p>No elements match your search.</p></div>`;
        return;
      }
      grid.innerHTML = items.map((el) => `
        <article class="card al-card al-el-card" data-element-z="${el.z}">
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
    }
  }

  function renderElementProfile(z) {
    destroy3d();
    const el = getElementByZ(z);
    if (!el) return;
    catalogView.hidden = true;
    profileView.hidden = false;

    const config = getElectronConfiguration(el.z);
    const block = getElementBlock(el);
    const ox = (el.oxidationStates || []).length ? el.oxidationStates.join(", ") : "Not available";

    profileView.innerHTML = `
      <div class="al-profile-bar">
        <button type="button" class="btn-sm" id="alBackBtn">← Back to Atomic Library</button>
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
          <h3>Atomic &amp; Periodic Properties</h3>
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
          <p class="mu">Source: IUPAC / WebElements / PubChem periodic reference.</p>
        </div>
      </div>
    `;
    profileView.querySelector("#alBackBtn").addEventListener("click", closeProfile);
  }

  function renderCompoundProfile(id) {
    const entry = getMoleculeById(id);
    if (!entry) return;
    state.selectedCompoundId = id;
    state.activeMol = entry.build();
    state.selectedCentralId = state.activeMol.selectedCentralAtomId || state.activeMol.atoms[0]?.id || null;
    state.viewMode = "2d";

    catalogView.hidden = true;
    profileView.hidden = false;
    drawCompoundProfile(entry);
  }

  function drawCompoundProfile(entry) {
    destroy3d();
    const mol = state.activeMol;
    const activeView = getActiveResonanceView(mol);
    const theme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const svgMarkup = exportMoleculeSVG({ ...mol, atoms: activeView.atoms, bonds: activeView.bonds }, { theme });
    const polarity = computeMolecularPolarity(mol);
    const vseprLocal = state.selectedCentralId ? analyzeAtomVSEPR(mol, state.selectedCentralId) : { ok: false };

    const coordLabel =
      entry.coordSource === "theoretical-vsepr"
        ? "Theoretical VSEPR 3D geometry"
        : entry.coordSource === "ionic-lattice-schematic"
          ? "Ionic formula-unit schematic (not discrete covalent)"
          : "Schematic 2D/3D educational layout";

    const related = MOLECULE_LIBRARY.filter((m) => m.id !== entry.id && m.category === entry.category).slice(0, 4);

    let resonanceHtml = "";
    if (mol.resonance?.enabled && mol.resonance.contributors?.length) {
      const mode = mol.resonance.mode || "lewis";
      const idx = mol.resonance.activeIndex || 0;
      resonanceHtml = `
        <div class="card al-res-box">
          <div class="al-card-top">
            <h3>Resonance Exploration</h3>
            <span class="al-badge al-badge-res">${mol.resonance.contributors.length} Contributors</span>
          </div>
          <div class="seg" style="margin-bottom:8px;">
            <button type="button" class="btn-sm ${mode !== "hybrid" ? "on" : ""}" data-al-res-mode="lewis">Lewis Contributors</button>
            <button type="button" class="btn-sm ${mode === "hybrid" ? "on" : ""}" data-al-res-mode="hybrid">Resonance Hybrid</button>
          </div>
          ${
            mode !== "hybrid"
              ? `<div class="al-contrib-row">${mol.resonance.contributors
                  .map((c, i) => `<button type="button" class="btn-sm ${i === idx ? "on" : ""}" data-al-res-idx="${i}">${escapeHtml(c.label || `R${i + 1}`)}</button>`)
                  .join("")}</div>`
              : ""
          }
          <p class="mu" style="font-size:13px;margin:8px 0 0;">${escapeHtml(mol.resonance.hybrid?.explanation || "Electrons are delocalized across equivalent contributors.")}</p>
        </div>
      `;
    }

    profileView.innerHTML = `
      <div class="al-profile-bar">
        <button type="button" class="btn-sm" id="alBackBtn">← Back to Atomic Library</button>
        <div class="row">
          ${entry.supportsBuilder ? `<button type="button" class="btn-primary" id="alOpenBuilderBtn">Open in Molecule Builder</button>` : ""}
        </div>
      </div>

      <div class="card al-profile-hero">
        <div>
          <span class="eyebrow">${escapeHtml(entry.category)} · ${escapeHtml(entry.source)}</span>
          <h2>${escapeHtml(entry.name)} <span class="mono al-hero-formula">${escapeHtml(entry.formula)}</span></h2>
          ${entry.commonName ? `<p class="mu">Also known as: <strong>${escapeHtml(entry.commonName)}</strong></p>` : ""}
        </div>
        <div class="al-badges">
          ${entry.hasResonance ? `<span class="al-badge al-badge-res">Resonance</span>` : ""}
          ${entry.isIonic ? `<span class="al-badge al-badge-ion">Ionic Solid</span>` : ""}
          <span class="al-badge">${polarity.polar ? "Polar" : "Nonpolar"}</span>
        </div>
      </div>

      <div class="al-profile-grid">
        <div class="card al-sim-card">
          <div class="al-card-top">
            <h3>Interactive Structure (${state.viewMode.toUpperCase()})</h3>
            <div class="seg">
              <button type="button" class="btn-sm ${state.viewMode === "2d" ? "on" : ""}" id="alMode2d">2D Structure</button>
              <button type="button" class="btn-sm ${state.viewMode === "3d" ? "on" : ""}" id="alMode3d">3D Simulation</button>
            </div>
          </div>
          <div id="al2dBox" class="al-2d-box" ${state.viewMode === "3d" ? "hidden" : ""}>${svgMarkup}</div>
          <div id="al3dBox" class="al-3d-box" ${state.viewMode === "2d" ? "hidden" : ""}>
            <div id="al3dContainer" class="al-3d-container"></div>
            <div class="al-3d-toolbar">
              <button type="button" class="btn-sm" data-al-3dstyle="ball-stick">Ball &amp; Stick</button>
              <button type="button" class="btn-sm" data-al-3dstyle="space-filling">Space Filling</button>
              <button type="button" class="btn-sm" data-al-3dstyle="wireframe">Wireframe</button>
              <button type="button" class="btn-sm" id="al3dReset">Reset</button>
            </div>
          </div>
          <p class="mu" style="font-size:12px;margin:8px 0 0;">Coordinate model: <strong>${escapeHtml(coordLabel)}</strong></p>
        </div>

        <div class="stack">
          ${resonanceHtml}

          <div class="card">
            <h3>Chemical Identification</h3>
            <dl class="info-kv">
              <dt>Formula</dt><dd class="mono">${escapeHtml(entry.formula)}</dd>
              <dt>Molecular Mass</dt><dd>${entry.mass != null ? `${entry.mass} g/mol` : "Not available"}</dd>
              <dt>CAS Number</dt><dd class="mono">${na(entry.cas)}</dd>
              <dt>Net Charge</dt><dd>${entry.charge > 0 ? `+${entry.charge}` : entry.charge}</dd>
              <dt>Source</dt><dd>${escapeHtml(entry.source)}</dd>
            </dl>
          </div>

          <div class="card">
            <h3>VSEPR &amp; Molecular Geometry</h3>
            ${
              entry.isIonic || entry.isMacromolecule
                ? `<p class="mu" style="font-size:13.5px;">${escapeHtml(entry.vsepr?.multiCenterNote || entry.vsepr?.molecularGeometry || "Multi-center / extended structure.")}</p>`
                : ""
            }
            <div class="al-central-pick">
              <label for="alCentralAtomSelect">Inspect atom:</label>
              <select id="alCentralAtomSelect">
                ${mol.atoms.map((a) => `<option value="${a.id}" ${a.id === state.selectedCentralId ? "selected" : ""}>${a.element} (${a.id})</option>`).join("")}
              </select>
            </div>
            <dl class="info-kv">
              <dt>VSEPR Notation</dt><dd class="mono">${na(vseprLocal.ok ? vseprLocal.axeNotation : entry.vsepr?.notation)}</dd>
              <dt>Electron Geometry</dt><dd>${na(vseprLocal.ok ? vseprLocal.electronGeometry : entry.vsepr?.electronGeometry)}</dd>
              <dt>Molecular Geometry</dt><dd>${na(vseprLocal.ok ? vseprLocal.molecularGeometry : entry.vsepr?.molecularGeometry)}</dd>
              <dt>Ideal / Exp. Angle</dt><dd>${entry.vsepr?.idealAngle ?? "—"}° / ${entry.vsepr?.experimentalAngle != null ? `${entry.vsepr.experimentalAngle}°` : "Not available"}</dd>
              <dt>Hybridization</dt><dd class="mono">${na(entry.vsepr?.hybridization || (vseprLocal.ok ? vseprLocal.hybridization : null))}</dd>
            </dl>
          </div>

          <div class="card">
            <h3>Physical Properties &amp; Polarity</h3>
            <dl class="info-kv">
              <dt>Polarity</dt><dd><strong>${polarity.polar ? "Polar" : "Nonpolar"}</strong> — ${escapeHtml(polarity.explanation)}</dd>
              <dt>Dipole Moment</dt><dd>${entry.polarity?.dipoleMomentD != null ? `${entry.polarity.dipoleMomentD} D` : "Not available"}</dd>
              <dt>Physical State</dt><dd>${na(entry.properties?.state)}</dd>
              <dt>Melting Point</dt><dd>${na(entry.properties?.meltingPoint)}</dd>
              <dt>Boiling Point</dt><dd>${na(entry.properties?.boilingPoint)}</dd>
              <dt>Solubility</dt><dd>${na(entry.properties?.solubility)}</dd>
            </dl>
          </div>

          <div class="card">
            <h3>Educational Notes</h3>
            <p style="margin:0;">${escapeHtml(entry.education?.summary || "Explore the 2D/3D structure and VSEPR domains above.")}</p>
          </div>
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

    profileView.querySelector("#alBackBtn").addEventListener("click", closeProfile);
    profileView.querySelector("#alOpenBuilderBtn")?.addEventListener("click", () => {
      if (onOpenInBuilder) {
        const freshCopy = entry.build();
        onOpenInBuilder(freshCopy);
      }
    });
    profileView.querySelector("#alMode2d").addEventListener("click", () => {
      state.viewMode = "2d";
      drawCompoundProfile(entry);
    });
    profileView.querySelector("#alMode3d").addEventListener("click", () => {
      state.viewMode = "3d";
      drawCompoundProfile(entry);
      const container = profileView.querySelector("#al3dContainer");
      if (container) {
        preview3d = new Builder3DPreview(container);
        preview3d.setActive(true);
        preview3d.renderMolecule(state.activeMol);
      }
    });
    profileView.querySelectorAll("[data-al-3dstyle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!preview3d) return;
        preview3d.styleMode = btn.dataset.al3dstyle;
        preview3d.renderMolecule(state.activeMol);
      });
    });
    profileView.querySelector("#al3dReset")?.addEventListener("click", () => preview3d?.resetView());
    profileView.querySelector("#alCentralAtomSelect")?.addEventListener("change", (e) => {
      state.selectedCentralId = e.target.value;
      drawCompoundProfile(entry);
    });
    profileView.querySelectorAll("[data-al-res-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeMol.resonance.mode = btn.dataset.alResMode;
        drawCompoundProfile(entry);
      });
    });
    profileView.querySelectorAll("[data-al-res-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeMol.resonance.activeIndex = Number(btn.dataset.alResIdx) || 0;
        drawCompoundProfile(entry);
      });
    });
    profileView.querySelectorAll("[data-open-compound]").forEach((btn) => {
      btn.addEventListener("click", () => renderCompoundProfile(btn.dataset.openCompound));
    });
  }

  function closeProfile() {
    destroy3d();
    state.selectedCompoundId = null;
    state.selectedElementZ = null;
    profileView.hidden = true;
    catalogView.hidden = false;
  }

  function resetCompoundFilters() {
    state.query = "";
    state.category = "all";
    state.polarOnly = "all";
    state.resonanceOnly = false;
    searchInput.value = "";
    catSelect.value = "all";
    polarSelect.value = "all";
    resCheck.checked = false;
    renderCatalog();
  }

  root.querySelectorAll("[data-al-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.subTab = btn.dataset.alTab;
      root.querySelectorAll("[data-al-tab]").forEach((b) => {
        const on = b.dataset.alTab === state.subTab;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", String(on));
      });
      compoundFilters.hidden = state.subTab !== "compounds";
      elementFilters.hidden = state.subTab !== "elements";
      closeProfile();
      renderCatalog();
    });
  });

  searchInput.addEventListener("input", () => { state.query = searchInput.value; renderCatalog(); });
  catSelect.addEventListener("change", () => { state.category = catSelect.value; renderCatalog(); });
  polarSelect.addEventListener("change", () => { state.polarOnly = polarSelect.value; renderCatalog(); });
  resCheck.addEventListener("change", () => { state.resonanceOnly = resCheck.checked; renderCatalog(); });
  root.querySelector("#alResetFiltersBtn").addEventListener("click", resetCompoundFilters);

  elSearchInput.addEventListener("input", () => { state.elQuery = elSearchInput.value; renderCatalog(); });
  elCatSelect.addEventListener("change", () => { state.elCategory = elCatSelect.value; renderCatalog(); });
  root.querySelector("#alElResetBtn").addEventListener("click", () => {
    state.elQuery = "";
    state.elCategory = "all";
    elSearchInput.value = "";
    elCatSelect.value = "all";
    renderCatalog();
  });

  grid.addEventListener("click", (e) => {
    const compBtn = e.target.closest("[data-open-compound]");
    if (compBtn) {
      renderCompoundProfile(compBtn.dataset.openCompound);
      return;
    }
    const elBtn = e.target.closest("[data-open-element]");
    if (elBtn) {
      renderElementProfile(Number(elBtn.dataset.openElement));
    }
  });

  renderCatalog();

  return {
    setActive(isActive) {
      if (!isActive && preview3d) preview3d.setActive(false);
      else if (isActive && preview3d && state.viewMode === "3d") preview3d.setActive(true);
    },
    openCompound(id) {
      renderCompoundProfile(id);
    }
  };
}
