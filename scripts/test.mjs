import assert from "node:assert/strict";
import { GEOMETRIES, HYBRIDIZATIONS, axe, findGeometry, shapesOf, sub } from "../js/data/vseprData.js";
import { dot3, getDomainVectors, getUniqueAnglePairs } from "../js/engine/geometryMath.js";
import { evaluateAxeInput } from "../js/ui/geometrySection.js";
import { buildQuestionSet, makeQuizQuestion } from "../js/ui/quizSection.js";
import {
  renderEquatorialPreferenceDiagram,
  renderHeroProgressionDiagram,
  renderMoleculeSVG,
  renderMultipleBondDiagram,
  renderRepulsionHierarchyDiagram
} from "../js/ui/diagrams.js";
import { MoleculeStore, computeFormula, computeMolecularStats, getBondOrder } from "../js/engine/moleculeBuilder.js";
import { analyzeAtomVSEPR, computeMolecularPolarity, validateMolecule } from "../js/engine/moleculeValidation.js";
import { exportMoleculeSVG, parseMoleculeJSON, serializeMoleculeJSON } from "../js/engine/moleculeExport.js";
import { ELEMENTS, getElectronConfiguration, getElement, getElementBlock, getElementByZ, searchElements } from "../js/data/elementsData.js";
import { MOLECULE_LIBRARY, getMoleculeById, searchMolecules } from "../js/data/moleculeLibrary.js";
import {
  bondPairKey,
  computeAverageBondOrders,
  diffContributors,
  getActiveResonanceView,
  validateResonance
} from "../js/engine/resonanceEngine.js";

const approx = (actual, expected, tol = 0.25, msg = "") => {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg}: expected ~${expected}, got ${actual}`
  );
};

// 1. Chemistry dataset integrity
assert.equal(GEOMETRIES.length, 13, "Expected all 13 VSEPR geometries");
assert.equal(Object.keys(HYBRIDIZATIONS).length, 5, "Expected 5 hybridization families");

for (const g of GEOMETRIES) {
  assert.equal(g.bonding + g.lone, g.stericNumber, `Steric number mismatch for ${g.example}`);
  assert.ok(HYBRIDIZATIONS[g.hybridization], `Missing hybridization metadata for ${g.hybridization}`);
  assert.equal(
    HYBRIDIZATIONS[g.hybridization].dom,
    g.stericNumber,
    `Domain count mismatch for ${g.example}`
  );
  assert.equal(
    HYBRIDIZATIONS[g.hybridization].eg,
    g.electronGeometry,
    `Electron geometry mismatch for ${g.example}`
  );
}

// 2. Subscript and AXE notation
assert.equal(sub(2), "₂");
assert.equal(axe(2, 0), "AX₂");
assert.equal(axe(3, 1), "AX₃E");
assert.equal(axe(2, 3), "AX₂E₃");
assert.equal(shapesOf("sp³d").length, 4, "sp3d should have 4 geometries");
assert.equal(shapesOf("sp³d²").length, 3, "sp3d2 should have 3 geometries");

// 3. 3D Domain vector & angle accuracy (ideal & observed)
for (const g of GEOMETRIES) {
  for (const model of ["ideal", "observed"]) {
    const vecs = getDomainVectors(g, model);
    assert.equal(vecs.length, g.stericNumber, `Vector count mismatch for ${g.example} (${model})`);
    assert.equal(
      vecs.filter((v) => v.role === "bond").length,
      g.bonding,
      `Bond vector count mismatch for ${g.example}`
    );
    assert.equal(
      vecs.filter((v) => v.role === "lone").length,
      g.lone,
      `Lone pair vector count mismatch for ${g.example}`
    );
    for (const v of vecs) {
      approx(Math.hypot(...v.dir), 1, 1e-6, `Non-unit vector in ${g.example}`);
    }
  }
}

const angleDeg = (a, b) => (Math.acos(Math.max(-1, Math.min(1, dot3(a, b)))) * 180) / Math.PI;

// Check specific observed physical bond angles
{
  const ch4 = getDomainVectors(findGeometry(4, 0), "observed");
  approx(angleDeg(ch4[0].dir, ch4[1].dir), 109.47, 0.2, "CH4 tetrahedral angle");

  const nh3 = getDomainVectors(findGeometry(3, 1), "observed");
  approx(angleDeg(nh3[0].dir, nh3[1].dir), 107.3, 0.15, "NH3 H-N-H angle");

  const h2o = getDomainVectors(findGeometry(2, 2), "observed");
  approx(angleDeg(h2o[0].dir, h2o[1].dir), 104.5, 0.15, "H2O H-O-H angle");

  const so2 = getDomainVectors(findGeometry(2, 1), "observed");
  approx(angleDeg(so2[0].dir, so2[1].dir), 119.0, 0.15, "SO2 O-S-O angle");

  const sf4 = getDomainVectors(findGeometry(4, 1), "observed");
  approx(angleDeg(sf4[0].dir, sf4[1].dir), 173.0, 0.2, "SF4 axial-axial angle");
  approx(angleDeg(sf4[2].dir, sf4[3].dir), 101.6, 0.2, "SF4 eq-eq angle");

  const clf3 = getDomainVectors(findGeometry(3, 2), "observed");
  approx(angleDeg(clf3[0].dir, clf3[2].dir), 87.5, 0.2, "ClF3 ax-eq angle");
  approx(angleDeg(clf3[0].dir, clf3[1].dir), 175.0, 0.2, "ClF3 ax-ax angle");

  const xef2 = getDomainVectors(findGeometry(2, 3), "observed");
  approx(angleDeg(xef2[0].dir, xef2[1].dir), 180.0, 0.1, "XeF2 linear angle");

  const brf5 = getDomainVectors(findGeometry(5, 1), "observed");
  approx(angleDeg(brf5[4].dir, brf5[0].dir), 84.8, 0.2, "BrF5 ax-basal angle");

  const xef4 = getDomainVectors(findGeometry(4, 2), "observed");
  approx(angleDeg(xef4[0].dir, xef4[2].dir), 90.0, 0.1, "XeF4 adjacent square planar angle");
  approx(angleDeg(xef4[0].dir, xef4[1].dir), 180.0, 0.1, "XeF4 opposite square planar angle");
}

// Check unique angle pair label computation
{
  const ch4Geom = findGeometry(4, 0);
  const ch4Vecs = getDomainVectors(ch4Geom, "ideal");
  const pairs = getUniqueAnglePairs(ch4Vecs, [0, 1, 2, 3], 3);
  assert.equal(pairs.length, 1);
  assert.equal(pairs[0].labelText, "109.5°");
}

// 4. AXE Calculator validation
assert.equal(evaluateAxeInput(4, 1).geometry.molecularGeometry, "Seesaw");
assert.equal(evaluateAxeInput(4, 2).geometry.molecularGeometry, "Square Planar");
assert.equal(evaluateAxeInput(1, 0).ok, false);
assert.equal(evaluateAxeInput(5, 2).ok, false);
assert.equal(evaluateAxeInput(1.5, 1).ok, false);

// 5. Quiz generation checks
const fullQuiz = buildQuestionSet({ count: 20, scope: "all" });
assert.equal(fullQuiz.length, 20, "Full quiz should return 20 questions");
for (const q of fullQuiz) {
  assert.equal(q.options.length, 4, `Question should have 4 options: ${q.q}`);
  assert.equal(new Set(q.options).size, 4, `Options must be unique: ${q.q}`);
  assert.ok(q.options.includes(q.correct), `Correct answer must be in options: ${q.q}`);
}

for (let t = 0; t <= 5; t++) {
  const sampleQ = makeQuizQuestion(GEOMETRIES[7], t);
  assert.equal(sampleQ.options.length, 4);
  assert.ok(sampleQ.options.includes(sampleQ.correct));
}

// 6. SVG diagram generation sanity
for (const g of GEOMETRIES) {
  const svg = renderMoleculeSVG(g);
  assert.ok(svg.startsWith("<svg") && svg.includes("</svg>"), `SVG invalid for ${g.example}`);
}
assert.ok(renderHeroProgressionDiagram().includes("104.5°"));
assert.ok(renderRepulsionHierarchyDiagram().includes("Lone Pair"));
assert.ok(renderMultipleBondDiagram().includes("Double bond"));
assert.ok(renderEquatorialPreferenceDiagram().includes("Equatorial LP"));

// 7. Molecule Builder: Store, Undo/Redo, Auto Arrange, Formula, Validation, VSEPR, Export
{
  const store = new MoleculeStore();
  const o = store.addAtom({ element: "O", x: 100, y: 100, lonePairs: 2 });
  const h1 = store.addAtom({ element: "H", x: 50, y: 150 });
  const h2 = store.addAtom({ element: "H", x: 150, y: 150 });
  store.addOrUpdateBond(o.id, h1.id, "single");
  store.addOrUpdateBond(o.id, h2.id, "single");
  store.setCentralAtom(o.id);

  assert.equal(computeFormula(store.molecule), "H₂O");
  const stats = computeMolecularStats(store.molecule);
  assert.equal(stats.atomCount, 3);
  assert.equal(stats.bondCount, 2);
  assert.equal(stats.totalLonePairs, 2);

  const h2oVsepr = analyzeAtomVSEPR(store.molecule, o.id);
  assert.equal(h2oVsepr.ok, true);
  assert.equal(h2oVsepr.axeNotation, "AX₂E₂");
  assert.equal(h2oVsepr.electronGeometry, "Tetrahedral");
  assert.equal(h2oVsepr.molecularGeometry, "Bent");
  assert.equal(h2oVsepr.observedAngles, "≈104.5°");

  // Undo & Redo
  assert.equal(store.undo(), true);
  assert.equal(store.molecule.bonds.length, 1);
  assert.equal(store.redo(), true);
  assert.equal(store.molecule.bonds.length, 2);

  // Auto Arrange preserves connectivity & lone pairs
  store.autoArrange(360, 230);
  assert.equal(store.molecule.atoms.length, 3);
  assert.equal(store.molecule.bonds.length, 2);
  assert.equal(store.getAtom(o.id).lonePairs, 2);

  // JSON & SVG export round-trip
  const json = serializeMoleculeJSON(store.molecule);
  const parsed = parseMoleculeJSON(json);
  assert.equal(parsed.atoms.length, 3);
  assert.equal(parsed.bonds.length, 2);
  const svg = exportMoleculeSVG(store.molecule);
  assert.ok(svg.includes("<svg") && svg.includes(">O<") && svg.includes(">H<"));

  // Delete atom cascades bonds
  store.deleteAtom(h2.id);
  assert.equal(store.molecule.atoms.length, 2);
  assert.equal(store.molecule.bonds.length, 1);
}

// 8. VSEPR Analysis for NH3, CH4, CO2, BF3 & unconventional structure
{
  const checkVsepr = (setupFn, expectedAxe, expectedMolGeom, expectedElecGeom) => {
    const s = new MoleculeStore();
    const centralId = setupFn(s);
    const res = analyzeAtomVSEPR(s.molecule, centralId);
    assert.equal(res.ok, true, `Expected VSEPR ok for ${expectedAxe}`);
    assert.equal(res.axeNotation, expectedAxe);
    assert.equal(res.molecularGeometry, expectedMolGeom);
    assert.equal(res.electronGeometry, expectedElecGeom);
  };

  // NH3
  checkVsepr((s) => {
    const n = s.addAtom({ element: "N", lonePairs: 1 });
    for (let i = 0; i < 3; i++) s.addOrUpdateBond(n.id, s.addAtom({ element: "H" }).id, "single");
    return n.id;
  }, "AX₃E", "Trigonal Pyramidal", "Tetrahedral");

  // CH4
  checkVsepr((s) => {
    const c = s.addAtom({ element: "C", lonePairs: 0 });
    for (let i = 0; i < 4; i++) s.addOrUpdateBond(c.id, s.addAtom({ element: "H" }).id, "single");
    return c.id;
  }, "AX₄", "Tetrahedral", "Tetrahedral");

  // CO2 (double bonds count as 1 domain each)
  checkVsepr((s) => {
    const c = s.addAtom({ element: "C", lonePairs: 0 });
    s.addOrUpdateBond(c.id, s.addAtom({ element: "O", lonePairs: 2 }).id, "double");
    s.addOrUpdateBond(c.id, s.addAtom({ element: "O", lonePairs: 2 }).id, "double");
    return c.id;
  }, "AX₂", "Linear", "Linear");

  // BF3
  checkVsepr((s) => {
    const b = s.addAtom({ element: "B", lonePairs: 0 });
    for (let i = 0; i < 3; i++) s.addOrUpdateBond(b.id, s.addAtom({ element: "F", lonePairs: 3 }).id, "single");
    return b.id;
  }, "AX₃", "Trigonal Planar", "Trigonal Planar");

  // Unconventional hypothetical structure: C with 5 bonds (not blocked, emits warning)
  const hypo = new MoleculeStore();
  const c = hypo.addAtom({ element: "C" });
  for (let i = 0; i < 5; i++) hypo.addOrUpdateBond(c.id, hypo.addAtom({ element: "H" }).id, "single");
  assert.equal(hypo.molecule.atoms.length, 6);
  const val = validateMolecule(hypo.molecule);
  assert.equal(val.status, "warning");
  assert.ok(val.warnings.some((w) => w.title.includes("Exceeded octet")));
}

// 9. 118-element periodic table validation
{
  assert.equal(ELEMENTS.length, 118, "ELEMENTS must contain all 118 elements");
  const seenZ = new Set();
  const seenSym = new Set();
  for (const el of ELEMENTS) {
    assert.ok(!seenZ.has(el.z), `Duplicate Z: ${el.z}`);
    assert.ok(!seenSym.has(el.sym), `Duplicate symbol: ${el.sym}`);
    seenZ.add(el.z);
    seenSym.add(el.sym);
  }
  assert.equal(getElementByZ(118)?.sym, "Og");
  assert.equal(getElement("Au").z, 79);
  assert.ok(searchElements("gold", "transition").some((e) => e.sym === "Au"));
  assert.ok(searchElements("", "lanthanide").length === 15);
  assert.ok(searchElements("", "actinide").length === 15);
}

// 10. Resonance engine, compound library, polarity & extended JSON
{
  const expectedResonanceOrders = {
    o3: 1.5,
    no3_minus: 1.33,
    co3_2minus: 1.33,
    no2_minus: 1.5,
    c6h6: 1.5,
    so4_2minus: 1.5,
    po4_3minus: 1.25
  };

  for (const [id, expectedOrder] of Object.entries(expectedResonanceOrders)) {
    const entry = MOLECULE_LIBRARY.find((m) => m.id === id);
    assert.ok(entry, `Missing library entry: ${id}`);
    const mol = entry.build();
    assert.ok(mol.resonance?.enabled, `${id} should have resonance enabled`);
    const check = validateResonance(mol);
    assert.ok(check.valid, `${id} resonance validation failed: ${check.errors.join(", ")}`);

    const avgOrders = computeAverageBondOrders(mol.resonance.contributors);
    mol.resonance.mode = "hybrid";
    const hybridView = getActiveResonanceView(mol);
    const hasExpected = hybridView.bonds.some((b) => Math.abs(getBondOrder(b) - expectedOrder) < 0.02);
    assert.ok(hasExpected, `${id} hybrid should have bond order ~${expectedOrder}`);
    assert.ok(avgOrders.size > 0);
  }

  // Diff contributors on O3
  const o3 = MOLECULE_LIBRARY.find((m) => m.id === "o3").build();
  const diff = diffContributors(o3.resonance.contributors[0], o3.resonance.contributors[1]);
  assert.equal(diff.changedBondKeys.size, 2);
  assert.equal(diff.changedAtomIds.size, 2);

  // Polarity checks
  assert.equal(computeMolecularPolarity(MOLECULE_LIBRARY.find((m) => m.id === "h2o").build()).polar, true);
  assert.equal(computeMolecularPolarity(MOLECULE_LIBRARY.find((m) => m.id === "co2").build()).polar, false);
  assert.equal(computeMolecularPolarity(MOLECULE_LIBRARY.find((m) => m.id === "xef4").build()).polar, false);
  assert.equal(computeMolecularPolarity(MOLECULE_LIBRARY.find((m) => m.id === "sf4").build()).polar, true);

  // Extended JSON schema import (ozone-style resonanceStructures + position)
  const extJson = JSON.stringify({
    molecule: "O3",
    name: "Ozone",
    centralAtom: "O1",
    atoms: [
      { id: "O1", element: "O", formalCharge: 1, lonePairs: 1, position: [0, 0, 0] },
      { id: "O2", element: "O", formalCharge: 0, lonePairs: 2, position: [1.16, 0.73, 0] },
      { id: "O3", element: "O", formalCharge: -1, lonePairs: 3, position: [-1.16, 0.73, 0] }
    ],
    resonanceStructures: [
      { id: "R1", bonds: [{ from: "O1", to: "O2", order: 2 }, { from: "O1", to: "O3", order: 1 }] },
      { id: "R2", bonds: [{ from: "O1", to: "O2", order: 1 }, { from: "O1", to: "O3", order: 2 }] }
    ],
    resonanceHybrid: { bondOrder: 1.5, delocalized: true }
  });
  const parsedExt = parseMoleculeJSON(extJson);
  assert.equal(parsedExt.atoms.length, 3);
  assert.equal(parsedExt.resonance.contributors.length, 2);
  assert.equal(parsedExt.resonance.enabled, true);

  // Invalid bond reference must throw
  assert.throws(() => parseMoleculeJSON({ atoms: [{ id: "a1", element: "O" }], bonds: [{ from: "a1", to: "missing", order: 1 }] }));

  // SVG export of resonance hybrid
  o3.resonance.mode = "hybrid";
  const hybridSvg = exportMoleculeSVG({ ...o3, bonds: getActiveResonanceView(o3).bonds });
  assert.ok(hybridSvg.includes("1.5"), "Hybrid SVG should display 1.5 bond order");
  assert.ok(searchMolecules("ozone", { resonanceOnly: true }).some((m) => m.id === "o3"));
}

// 11. Phase 1 Atomic Library Quality Gate (150+ unique compounds, normalized search, 118 elements config)
{
  assert.ok(MOLECULE_LIBRARY.length >= 150, `Expected >= 150 unique compounds, got ${MOLECULE_LIBRARY.length}`);
  const seen = new Set();
  for (const entry of MOLECULE_LIBRARY) {
    assert.ok(!seen.has(entry.id), `Duplicate ID: ${entry.id}`);
    seen.add(entry.id);
    const built = entry.build();
    assert.ok(built.atoms.length > 0, `Built molecule ${entry.id} has no atoms`);
  }

  const requiredIds = [
    "h2o", "nh3", "ch4", "co2", "bf3", "o3", "no3_minus", "no2_minus",
    "co3_2minus", "so3", "so4_2minus", "c6h6", "glucose", "sf4", "xef4", "if7"
  ];
  for (const id of requiredIds) {
    assert.ok(getMoleculeById(id), `Missing required Atomic Library compound: ${id}`);
  }

  // Normalized formula search
  assert.ok(searchMolecules("H2O").some((m) => m.id === "h2o"));
  assert.ok(searchMolecules("CO2").some((m) => m.id === "co2"));
  assert.ok(searchMolecules("NO3-").some((m) => m.id === "no3_minus"));
  assert.ok(searchMolecules("SO4^2-").some((m) => m.id === "so4_2minus"));
  assert.ok(searchMolecules("NH4+").some((m) => m.id === "nh4_plus"));

  // Electron configurations & blocks for all 118 elements
  for (const el of ELEMENTS) {
    const cfg = getElectronConfiguration(el.z);
    assert.ok(cfg && cfg !== "Not available", `Missing electron config for Z=${el.z}`);
    assert.notEqual(getElementBlock(el), "—", `Missing block for Z=${el.z}`);
  }
}

console.log("All VSEPR Lab unit & scientific accuracy tests passed!");
