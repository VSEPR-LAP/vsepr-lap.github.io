import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startStaticServer } from "../scripts/preview.mjs";

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
];

const chromeExe = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!chromeExe) {
  throw new Error("Could not find Chrome or Edge executable for headless QA.");
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        for (const fn of this.listeners.get(msg.method)) fn(msg.params);
      }
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (res.exceptionDetails) {
      throw new Error(
        `Page eval error: ${res.exceptionDetails.text} ${JSON.stringify(res.exceptionDetails.exception)}`
      );
    }
    return res.result?.value;
  }

  close() {
    this.ws.close();
  }
}

const userDataDir = mkdtempSync(join(tmpdir(), "vsepr-qa-"));
const { server, baseUrl } = await startStaticServer({
  serveDir: "dist",
  port: 0,
  mountPrefix: ""
});

const debugPort = 9333 + Math.floor(Math.random() * 400);
const chrome = spawn(
  chromeExe,
  [
    "--headless=new",
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--enable-webgl",
    "--ignore-gpu-blocklist",
    "--window-size=1440,900",
    "about:blank"
  ],
  { stdio: "ignore" }
);

let client;
try {
  let targetWs;
  for (let i = 0; i < 40; i++) {
    try {
      const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((r) => r.json());
      const page = list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) {
        targetWs = page.webSocketDebuggerUrl;
        break;
      }
    } catch (_e) {}
    await delay(150);
  }
  assert.ok(targetWs, "Chrome DevTools endpoint failed to start");

  client = new CdpClient(targetWs);
  await client.connect();

  const consoleErrors = [];
  const failedRequests = [];

  await client.send("Runtime.enable");
  await client.send("Page.enable");
  await client.send("Network.enable");

  client.on("Runtime.consoleAPICalled", (p) => {
    if (p.type === "error") {
      consoleErrors.push(p.args.map((a) => a.value || a.description).join(" "));
    }
  });
  client.on("Runtime.exceptionThrown", (p) => {
    consoleErrors.push(p.exceptionDetails?.text || "Uncaught exception");
  });
  client.on("Network.responseReceived", (p) => {
    if (p.response.status >= 400 && !p.response.url.includes("favicon.ico")) {
      failedRequests.push(`${p.response.status} ${p.response.url}`);
    }
  });

  // 1. Load from domain root / (https://vsepr-lap.github.io/)
  await client.send("Page.navigate", { url: baseUrl });
  for (let attempt = 0; attempt < 20; attempt++) {
    await delay(250);
    const ready = await client.eval(`document.querySelectorAll("#homeCards .card").length > 0`);
    if (ready) break;
  }

  // Wait briefly for the 520ms hero stat count-up animation to complete
  await delay(650);
  const homeCheck = await client.eval(`(() => {
    const navTabs = document.getElementById("navTabs");
    const ind = document.getElementById("navIndicator");
    return {
      title: document.title,
      brandText: document.querySelector(".brand-text")?.textContent?.trim(),
      activeId: document.querySelector(".lab-section.on")?.id,
      homeCardCount: document.querySelectorAll("#homeCards .card").length,
      heroFeatureCount: document.querySelectorAll(".home-feature-card").length,
      heroSvg: Boolean(document.querySelector("#homeHeroDiagram svg")),
      statCompounds: document.getElementById("statCompounds")?.textContent,
      statElements: document.getElementById("statElements")?.textContent,
      statGeometries: document.getElementById("statGeometries")?.textContent,
      navOverflow: navTabs.scrollWidth > navTabs.clientWidth + 2,
      initialIndTransform: getComputedStyle(ind).transform
    };
  })()`);
  if (consoleErrors.length || failedRequests.length) {
    console.error("Early errors:", { consoleErrors, failedRequests });
  }
  assert.ok(homeCheck.title.includes("VSEPR-LAP"), "Title should use VSEPR-LAP brand");
  assert.equal(homeCheck.brandText, "VSEPR-LAP", "Header brand must consistently say VSEPR-LAP");
  assert.equal(homeCheck.activeId, "home");
  assert.equal(homeCheck.homeCardCount, 5);
  assert.equal(homeCheck.heroFeatureCount, 4);
  assert.equal(homeCheck.heroSvg, true);
  assert.equal(homeCheck.statCompounds, "213");
  assert.equal(homeCheck.statElements, "118");
  assert.equal(homeCheck.statGeometries, "13");
  assert.equal(homeCheck.navOverflow, false, "Desktop navigation must not overflow horizontally at 1440px");

  // 2. Click sp3 card -> Theory section -> Knowledge Check -> View NH3 in 3D Lab
  const theoryCheck = await client.eval(`(() => {
    document.querySelector('[data-hyb-jump="sp³"]').click();
    const expanded = document.getElementById("hc-sp³").classList.contains("open");
    document.querySelector('#hc-sp³ [data-guess="4"]').click();
    const fb = document.querySelector('#hc-sp³ .kcheck-fb').textContent;
    document.querySelector('#hc-sp³ [data-view-idx="4"]').click();
    return {
      expanded,
      fb,
      activeAfterView: document.querySelector(".lab-section.on")?.id,
      badge: document.getElementById("stageBadge").textContent
    };
  })()`);
  assert.equal(theoryCheck.expanded, true);
  assert.ok(theoryCheck.fb.includes("Correct!"));
  assert.equal(theoryCheck.activeAfterView, "lab");
  assert.ok(theoryCheck.badge.includes("AX₃E") && theoryCheck.badge.includes("Trigonal Pyramidal"));

  await delay(300);

  // 3. Verify 3D WebGL/fallback stage, controls, steppers, and keyboard accessibility
  const labCheck = await client.eval(`(() => {
    const wrap = document.getElementById("wrap");
    const wrapRect = wrap.getBoundingClientRect();
    const hasCanvas = Boolean(wrap.querySelector("canvas"));
    const hasFallback = Boolean(wrap.querySelector("svg.fallback-svg"));

    document.getElementById("mEl").click();
    const elDisabledLP = document.getElementById("bLP").disabled;
    const elBadge = document.getElementById("stageBadge").textContent;

    document.getElementById("mMo").click();
    document.getElementById("bLP").click();
    const lpText = document.getElementById("bLP").textContent;

    document.getElementById("aIdl").click();
    const idlBadge = document.getElementById("stageBadge").textContent;
    document.getElementById("aObs").click();

    // NH3 (X=3, E=1) -> E+ -> ClF3 (X=3, E=2) -> X- -> H2O (X=2, E=2)
    document.getElementById("labEPlus").click();
    const clf3Badge = document.getElementById("stageBadge").textContent;
    document.getElementById("labXMinus").click();
    const h2oBadge = document.getElementById("stageBadge").textContent;

    // Test keyboard rotation & auto-rotate toggle
    wrap.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    wrap.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true }));
    wrap.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    const autoAfterSpace = document.getElementById("bAuto").textContent;
    wrap.dispatchEvent(new KeyboardEvent("keydown", { key: "r", bubbles: true }));

    // Test CO2 double-bond toggle visibility
    const vs = document.getElementById("vs");
    vs.value = "0";
    vs.dispatchEvent(new Event("change"));
    const multDisplay = document.getElementById("bMult").style.display;

    return {
      wrapW: wrapRect.width,
      wrapH: wrapRect.height,
      hasCanvas,
      hasFallback,
      elDisabledLP,
      elBadge,
      lpText,
      idlBadge,
      clf3Badge,
      h2oBadge,
      autoAfterSpace,
      multDisplay
    };
  })()`);
  assert.ok(labCheck.wrapW > 280 && labCheck.wrapH > 240);
  assert.ok(labCheck.hasCanvas || labCheck.hasFallback, "Must render WebGL canvas or interactive SVG");
  assert.equal(labCheck.elDisabledLP, true);
  assert.ok(labCheck.elBadge.includes("Tetrahedral (Electron Domains)"));
  assert.ok(labCheck.lpText.includes("on"));
  assert.ok(labCheck.idlBadge.includes("Idealized Angles"));
  assert.ok(labCheck.clf3Badge.includes("T-shaped"));
  assert.ok(labCheck.h2oBadge.includes("Bent"));
  assert.ok(labCheck.autoAfterSpace.includes("off"));
  assert.equal(labCheck.multDisplay, "");

  // 4. Electron vs Molecular + AXE Calculator + Adaptive Shape Cards
  const geomCheck = await client.eval(`(() => {
    document.querySelector('.nav-btn[data-t="geometry"]').click();
    const cn = document.getElementById("cn");
    const ce = document.getElementById("ce");
    cn.value = "4";
    ce.value = "2";
    document.getElementById("cgo").click();
    const calcText = document.getElementById("cout").textContent;
    const calcHasPreview = Boolean(document.querySelector("#cout .calc-preview-svg svg"));
    document.querySelector('#shapeDomainFilter [data-dom="3"]').click();
    const threeDomCountAttr = document.getElementById("shapeCards").dataset.count;
    const twoCards = document.querySelectorAll("#shapeCards .card").length;
    const shapeRects = Array.from(document.querySelectorAll("#shapeCards .card")).map((c) => c.getBoundingClientRect());
    const twoCardsBalanced = shapeRects.length === 2 && shapeRects[0].width >= 380 && shapeRects[0].left > 120;
    document.querySelector('#shapeDomainFilter [data-dom="5"]').click();
    const fiveCards = document.querySelectorAll("#shapeCards .card").length;
    const shapeSvgs = document.querySelectorAll("#shapeCards .shape-svg-box svg").length;
    return { calcText, calcHasPreview, threeDomCountAttr, twoCards, twoCardsBalanced, fiveCards, shapeSvgs };
  })()`);
  assert.ok(geomCheck.calcText.includes("Square Planar"));
  assert.equal(geomCheck.calcHasPreview, true, "AXE calculator should display molecular SVG preview");
  assert.equal(geomCheck.threeDomCountAttr, "2");
  assert.equal(geomCheck.twoCards, 2);
  assert.equal(geomCheck.twoCardsBalanced, true, "2 filtered Molecular Shapes cards should be balanced and centered");
  assert.equal(geomCheck.fiveCards, 4);
  assert.equal(geomCheck.shapeSvgs, 4, "Filtered Molecular Shape cards should render SVG previews");

  // 5. Reference section + Comparison Table
  const refCheck = await client.eval(`(() => {
    document.querySelector('.nav-btn[data-t="reference"]').click();
    const allRef = document.querySelectorAll("#refCards .ref-card").length;
    const ts = document.getElementById("ts");
    ts.value = "Seesaw";
    ts.dispatchEvent(new Event("input"));
    const rows = document.querySelectorAll("#tb tr").length;
    const rowText = document.querySelector("#tb tr").textContent;
    return { allRef, rows, rowText };
  })()`);
  assert.equal(refCheck.allRef, 13);
  assert.equal(refCheck.rows, 1);
  assert.ok(refCheck.rowText.includes("SF₄"));

  // 6. Full 20-question Practice Quiz flow
  const quizCheck = await client.eval(`(() => {
    document.querySelector('.nav-btn[data-t="practice"]').click();
    const cnt = document.getElementById("quizCount");
    cnt.value = "20";
    cnt.dispatchEvent(new Event("change"));
    let visualCount = 0;
    for (let i = 0; i < 20; i++) {
      if (document.querySelector(".quiz-visual svg")) visualCount++;
      const opt = document.querySelector("#quizOptions .opt");
      opt.click();
      document.getElementById("nx").click();
    }
    return {
      endText: document.getElementById("qbox").textContent,
      hasTable: Boolean(document.querySelector("#qbox table")),
      visualCount
    };
  })()`);
  assert.ok(quizCheck.endText.includes("/ 20"));
  assert.equal(quizCheck.hasTable, true);
  assert.ok(quizCheck.visualCount >= 1, "At least one visual identification question rendered with SVG");

  // 7. Glossary, Dark Lab Only verification, Desktop Layout Width, Sliding Indicator, and hash routing (#reference)
  const glossaryTheme = await client.eval(`(async () => {
    const ind = document.getElementById("navIndicator");
    const beforeTransform = getComputedStyle(ind).transform;
    document.querySelector('.nav-btn[data-t="glossary"]').click();
    await new Promise((r) => setTimeout(r, 320));
    const afterTransform = getComputedStyle(ind).transform;
    const terms = document.querySelectorAll("#glossaryGrid .card").length;
    const toggleBtn = document.getElementById("themeToggle");
    const themeAttr = document.documentElement.getAttribute("data-theme");
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const mainWidth = document.querySelector("main").getBoundingClientRect().width;
    const indicatorReady = ind?.classList.contains("is-ready");
    return { terms, toggleRemoved: toggleBtn === null, themeAttr, bodyBg, mainWidth, indicatorReady, moved: beforeTransform !== afterTransform };
  })()`);
  assert.equal(glossaryTheme.terms, 10);
  assert.equal(glossaryTheme.toggleRemoved, true, "Light Lab theme toggle must be completely removed");
  assert.equal(glossaryTheme.themeAttr, null, "Light Lab data-theme attribute must not be set");
  assert.equal(glossaryTheme.bodyBg, "rgb(17, 26, 20)", "Body background must use Dark Lab #111A14");
  assert.ok(glossaryTheme.mainWidth >= 1260 && glossaryTheme.mainWidth <= 1522, `Main width on 1440px should expand up to 1520px, got ${glossaryTheme.mainWidth}`);
  assert.equal(glossaryTheme.indicatorReady, true, "Sliding active navigation indicator should be active on desktop");
  assert.equal(glossaryTheme.moved, true, "Sliding navigation indicator transform must move when switching tabs");

  await client.send("Page.navigate", { url: `${baseUrl}#reference` });
  await delay(500);
  const hashCheck = await client.eval(`document.querySelector(".lab-section.on")?.id`);
  assert.equal(hashCheck, "reference");

  // 7B. Molecule Builder E2E checks
  const builderCheck = await client.eval(`(async () => {
    document.querySelector('.nav-btn[data-t="builder"]').click();
    const active = document.querySelector(".lab-section.on")?.id;
    // Load H2O starter
    document.querySelector('[data-mb-starter="H2O"]').click();
    const summaryH2O = document.getElementById("mbSummaryContent").textContent;
    const vseprH2O = document.getElementById("mbVseprContent").textContent;
    // Save to localStorage
    document.getElementById("mbSaveBtn").click();
    // Test Auto Arrange
    document.getElementById("mbArrangeBtn").click();
    // Switch to 3D Preview and back to 2D
    document.getElementById("mbMode3dBtn").click();
    const badge3d = document.getElementById("mb3dBadge").textContent;
    document.getElementById("mbMode2dBtn").click();
    // Test Clear + Undo
    document.getElementById("mbClearBtn").click();
    const afterClearAtoms = document.querySelectorAll("#mbLayerAtoms .mb-atom-g").length;
    document.getElementById("mbUndoBtn").click();
    const afterUndoAtoms = document.querySelectorAll("#mbLayerAtoms .mb-atom-g").length;
    // Test animated Periodic Table modal open & Escape close
    document.getElementById("mbOpenPeriodicBtn").click();
    await new Promise((r) => setTimeout(r, 80));
    const modalOpened = !document.getElementById("mbPeriodicModal").hidden;
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await new Promise((r) => setTimeout(r, 280));
    const modalClosed = document.getElementById("mbPeriodicModal").hidden;

    return { active, summaryH2O, vseprH2O, badge3d, afterClearAtoms, afterUndoAtoms, modalOpened, modalClosed };
  })()`);
  assert.equal(builderCheck.active, "builder");
  assert.ok(builderCheck.summaryH2O.includes("H₂O"), "Formula should show H₂O");
  assert.ok(builderCheck.vseprH2O.includes("AX₂E₂") && builderCheck.vseprH2O.includes("Bent"), "VSEPR should identify Bent AX₂E₂");
  assert.ok(builderCheck.badge3d.includes("VSEPR 3D Model"), "3D badge should identify VSEPR 3D Model");
  assert.equal(builderCheck.afterClearAtoms, 0);
  assert.equal(builderCheck.afterUndoAtoms, 3);
  assert.equal(builderCheck.modalOpened, true, "Periodic modal should open cleanly");
  assert.equal(builderCheck.modalClosed, true, "Periodic modal should close on Escape");

  // 7b. Strict Atomic Library E2E interaction & state verification
  const alCheck = await client.eval(`(async () => {
    document.querySelector('.nav-btn[data-t="atomic-library"]').click();
    await new Promise((r) => setTimeout(r, 80));

    const cardsBefore = document.querySelectorAll("#alCompoundsGrid .al-card").length;
    const motdTitle = document.querySelector(".al-motd-card h3")?.textContent || "";

    // Normalized search + autocomplete + clear search
    const search = document.getElementById("alSearchInput");
    search.value = "SO4^2-";
    search.dispatchEvent(new Event("input"));
    const cardsSo4 = document.querySelectorAll("#alCompoundsGrid .al-card").length;
    const acCount = document.querySelectorAll("#alAutocomplete .al-ac-item").length;
    document.getElementById("alClearSearchBtn").click();
    const cardsAfterClear = document.querySelectorAll("#alCompoundsGrid .al-card").length;

    // Combined filters (oxide + polar) + chip removal + reset
    const cat = document.getElementById("alCatSelect");
    cat.value = "oxide";
    cat.dispatchEvent(new Event("change"));
    const polar = document.getElementById("alPolarSelect");
    polar.value = "polar";
    polar.dispatchEvent(new Event("change"));
    const oxidePolarCount = document.querySelectorAll("#alCompoundsGrid .al-card").length;
    const chipsCount = document.querySelectorAll("#alActiveFilters .al-filter-chip").length;
    document.getElementById("alResetFiltersBtn").click();
    const afterResetCount = document.querySelectorAll("#alCompoundsGrid .al-card").length;

    // Favorite toggle + card click opens Explorer
    document.querySelector('[data-toggle-fav="h2o"]').click();
    const favActive = document.querySelector('[data-toggle-fav="h2o"]').classList.contains("on");
    document.querySelector('.al-clickable-card[data-compound-id="o3"]').click();
    await new Promise((r) => setTimeout(r, 80));
    const explorerTitle = document.querySelector("#alExplorerPane h2")?.textContent || "";

    // Switch to 3D, change style, change resonance contributor & central atom WHILE in 3D mode, then click Back!
    document.getElementById("alMode3d").click();
    await new Promise((r) => setTimeout(r, 100));
    const canvas3dBefore = Boolean(document.querySelector("#al3dContainer canvas"));
    document.querySelector('[data-al-3dstyle="space-filling"]').click();
    const sfActive = document.querySelector('[data-al-3dstyle="space-filling"]').classList.contains("on");
    document.querySelector('[data-al-res-idx="1"]').click();
    await new Promise((r) => setTimeout(r, 80));
    const canvas3dAfterRes = Boolean(document.querySelector("#al3dContainer canvas"));
    const centralSel = document.getElementById("alCentralAtomSelect");
    centralSel.value = centralSel.options[1].value;
    centralSel.dispatchEvent(new Event("change"));
    await new Promise((r) => setTimeout(r, 80));
    const canvas3dAfterVsepr = Boolean(document.querySelector("#al3dContainer canvas"));

    // Back button AFTER 3D was active (regression test for previous dispose() bug!)
    document.getElementById("alBackToCatalogBtn").click();
    await new Promise((r) => setTimeout(r, 60));
    const backToCatalogOk = !document.getElementById("alCompoundsPane").hidden;

    // Open in Molecule Builder
    document.querySelector('.al-clickable-card[data-compound-id="o3"]').click();
    await new Promise((r) => setTimeout(r, 60));
    document.getElementById("alOpenBuilderBtn").click();
    await new Promise((r) => setTimeout(r, 60));
    const builderSectionOn = document.getElementById("builder").classList.contains("on");
    const builderAtoms = document.querySelectorAll("#mbLayerAtoms .mb-atom-g").length;

    // Elements (118) + Element Profile + Back
    document.querySelector('.nav-btn[data-t="atomic-library"]').click();
    document.querySelector('[data-al-section="elements"]').click();
    const elCards = document.querySelectorAll("#alElementsGrid .al-el-card").length;
    document.querySelector('.al-clickable-card[data-element-z="79"]').click();
    const goldTitle = document.querySelector("#alElementProfileBox h2")?.textContent || "";
    const goldText = document.querySelector("#alElementProfileBox")?.textContent || "";
    document.getElementById("alElBackBtn").click();
    const elGridRestored = !document.getElementById("alElementsGrid").hidden;

    // Compare Molecules
    document.querySelector('[data-al-section="compare"]').click();
    const cmpColsInitial = document.querySelectorAll("#alComparePane table thead th").length - 1;
    document.getElementById("alCmpAddBtn").click();
    const cmpColsAfterAdd = document.querySelectorAll("#alComparePane table thead th").length - 1;
    document.querySelector('[data-cmp-remove="2"]').click();
    const cmpColsAfterRemove = document.querySelectorAll("#alComparePane table thead th").length - 1;

    return {
      cardsBefore, motdTitle, cardsSo4, acCount, cardsAfterClear,
      oxidePolarCount, chipsCount, afterResetCount, favActive, explorerTitle,
      canvas3dBefore, sfActive, canvas3dAfterRes, canvas3dAfterVsepr, backToCatalogOk,
      builderSectionOn, builderAtoms, elCards, goldTitle, goldHasThermal: goldText.includes("1064.18"),
      elGridRestored, cmpColsInitial, cmpColsAfterAdd, cmpColsAfterRemove
    };
  })()`);

  assert.ok(alCheck.cardsBefore >= 200, `Expected >=200 cards in Atomic Library, got ${alCheck.cardsBefore}`);
  assert.ok(alCheck.motdTitle.length > 0, "Molecule of the Day must render a title");
  assert.ok(alCheck.cardsSo4 >= 1, "Normalized SO4^2- search should match");
  assert.ok(alCheck.acCount >= 1, "Autocomplete suggestions should appear");
  assert.equal(alCheck.cardsAfterClear, alCheck.cardsBefore, "Clear search should restore all cards");
  assert.ok(alCheck.oxidePolarCount >= 1 && alCheck.oxidePolarCount < alCheck.cardsBefore, "Combined oxide+polar filter should narrow results");
  assert.equal(alCheck.chipsCount, 2, "Active filter chips should reflect 2 active filters");
  assert.equal(alCheck.afterResetCount, alCheck.cardsBefore, "Reset filters should restore all cards");
  assert.equal(alCheck.favActive, true, "Favorite button should toggle on");
  assert.ok(alCheck.explorerTitle.includes("Ozone"), "Clicking card should open Ozone explorer");
  assert.equal(alCheck.canvas3dBefore, true, "3D WebGL canvas should initialize in Atomic Library");
  assert.equal(alCheck.sfActive, true, "Space Filling 3D style button should become active");
  assert.equal(alCheck.canvas3dAfterRes, true, "3D canvas should persist after switching resonance contributor");
  assert.equal(alCheck.canvas3dAfterVsepr, true, "3D canvas should persist after changing central atom");
  assert.equal(alCheck.backToCatalogOk, true, "Back button must work cleanly after 3D mode");
  assert.equal(alCheck.builderSectionOn, true, "Open in Molecule Builder should navigate to Builder");
  assert.equal(alCheck.builderAtoms, 3, "Ozone should load 3 atoms in Builder");
  assert.equal(alCheck.elCards, 118, "Elements section should render all 118 elements");
  assert.ok(alCheck.goldTitle.includes("Gold"), "Gold profile should open");
  assert.equal(alCheck.goldHasThermal, true, "Gold profile should display melting point");
  assert.equal(alCheck.elGridRestored, true, "Element Back button should restore element grid");
  assert.equal(alCheck.cmpColsInitial, 2);
  assert.equal(alCheck.cmpColsAfterAdd, 3);
  assert.equal(alCheck.cmpColsAfterRemove, 2);

  // 8. Responsive checks across Desktop, Tablet (768x1024), All Mobile Sizes & Landscape
  for (const vp of [
    { name: "desktop-1920", width: 1920, height: 1080, mobile: false },
    { name: "desktop-1600", width: 1600, height: 900, mobile: false },
    { name: "desktop-1440", width: 1440, height: 900, mobile: false },
    { name: "tablet", width: 768, height: 1024, mobile: false },
    { name: "mobile-430", width: 430, height: 932, mobile: true },
    { name: "mobile", width: 390, height: 844, mobile: true },
    { name: "mobile-375", width: 375, height: 812, mobile: true },
    { name: "mobile-360", width: 360, height: 800, mobile: true },
    { name: "mobile-320", width: 320, height: 568, mobile: true },
    { name: "mobile-landscape", width: 844, height: 390, mobile: true }
  ]) {
    await client.send("Emulation.setDeviceMetricsOverride", {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: 1,
      mobile: vp.mobile
    });
    await delay(140);

    if (vp.name === "desktop-1920") {
      const w1920 = await client.eval(`document.querySelector("main").getBoundingClientRect().width`);
      assert.ok(w1920 >= 1500 && w1920 <= 1522, `Expected ~1520px max-width on 1920px desktop, got ${w1920}`);
    }

    for (const sec of ["home", "theory", "geometry", "lab", "builder", "atomic-library", "reference", "practice", "glossary"]) {
      const metrics = await client.eval(`(() => {
        document.querySelector('.nav-btn[data-t="${sec}"]').click();
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const r = "${sec}" === "lab" ? document.getElementById("wrap").getBoundingClientRect() : null;
        const wrapRect = r ? { width: r.width, height: r.height } : null;
        return { sw, iw, wrapRect };
      })()`);
      assert.ok(
        metrics.sw <= metrics.iw + 1,
        `Horizontal overflow on ${vp.name} in #${sec}: scrollWidth=${metrics.sw} > innerWidth=${metrics.iw}`
      );
      if (metrics.wrapRect) {
        const minW = vp.width <= 340 ? 260 : 280;
        const minH = vp.height <= 420 ? 210 : 260;
        assert.ok(
          metrics.wrapRect.width >= minW && metrics.wrapRect.width <= vp.width && metrics.wrapRect.height >= minH,
          `3D wrap dimensions invalid on ${vp.name}: ${metrics.wrapRect.width}x${metrics.wrapRect.height}`
        );
      }
    }

    if (vp.name === "mobile" || vp.name === "tablet" || vp.name === "mobile-320") {
      const drawerCheck = await client.eval(`(() => {
        const toggle = document.getElementById("navMenuToggle");
        const navTabs = document.getElementById("navTabs");
        toggle.click();
        const opened = navTabs.classList.contains("is-open");
        document.querySelector('.nav-btn[data-t="home"]').click();
        const closedAfterNav = !navTabs.classList.contains("is-open");
        return { opened, closedAfterNav };
      })()`);
      assert.equal(drawerCheck.opened, true, `${vp.name} menu toggle should open navigation drawer`);
      assert.equal(drawerCheck.closedAfterNav, true, `${vp.name} navigation drawer should close after selecting a section`);
    }

    if (vp.name === "mobile") {
      const mobileFeaturesCheck = await client.eval(`(() => {
        // Atomic Library mobile chips & filter drawer
        document.querySelector('.nav-btn[data-t="atomic-library"]').click();
        const chipCount = document.querySelectorAll("#alCatChips .al-cat-chip").length;
        const toggleBtn = document.getElementById("alMobileFilterToggle");
        const controls = document.getElementById("alFilterControls");
        toggleBtn.click();
        const filterDrawerOpened = controls.classList.contains("is-mobile-open");
        toggleBtn.click();

        // Molecule Builder mobile dock & touch atom placement
        document.querySelector('.nav-btn[data-t="builder"]').click();
        const dockVisible = getComputedStyle(document.getElementById("mbMobileDock")).display !== "none";
        document.querySelector('#mbMobileDock [data-mb-dock-tool="atom"]').click();
        const svg = document.getElementById("mbSvgCanvas");
        const beforeAtoms = document.querySelectorAll("#mbLayerAtoms [data-atom-id]").length;
        const r = svg.getBoundingClientRect();
        svg.dispatchEvent(new PointerEvent("pointerdown", {
          pointerId: 1,
          pointerType: "touch",
          clientX: r.left + r.width * 0.3,
          clientY: r.top + r.height * 0.3,
          bubbles: true
        }));
        svg.dispatchEvent(new PointerEvent("pointerup", {
          pointerId: 1,
          pointerType: "touch",
          clientX: r.left + r.width * 0.3,
          clientY: r.top + r.height * 0.3,
          bubbles: true
        }));
        const afterAtoms = document.querySelectorAll("#mbLayerAtoms [data-atom-id]").length;

        // 3D Lab touch-action check
        document.querySelector('.nav-btn[data-t="lab"]').click();
        const labTouchAction = getComputedStyle(document.getElementById("wrap")).touchAction;

        return { chipCount, filterDrawerOpened, dockVisible, beforeAtoms, afterAtoms, labTouchAction };
      })()`);
      assert.ok(mobileFeaturesCheck.chipCount >= 5, "Atomic Library should render scrollable category chips");
      assert.equal(mobileFeaturesCheck.filterDrawerOpened, true, "Mobile Atomic Library filter drawer should toggle open");
      assert.equal(mobileFeaturesCheck.dockVisible, true, "Molecule Builder mobile bottom dock must be visible on mobile");
      assert.equal(mobileFeaturesCheck.afterAtoms, mobileFeaturesCheck.beforeAtoms + 1, "Touch tap on 2D canvas should place an atom");
      assert.equal(mobileFeaturesCheck.labTouchAction, "none", "3D Lab container must set touch-action: none to avoid scroll conflicts");
    }
  }

  // 9. Scroll chrome, Lime Aurora interactive lighting & prefers-reduced-motion verification
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  await client.eval(`window.scrollTo(0, 320)`);
  await delay(120);
  const scrollCheck = await client.eval(`(() => {
    const navInner = document.querySelector(".site-header .nav-inner");
    const cs = getComputedStyle(navInner);
    return {
      headerScrolled: document.getElementById("siteHeader").classList.contains("is-scrolled"),
      progressVisible: document.getElementById("scrollProgress").classList.contains("is-visible"),
      glassBackdrop: cs.backdropFilter || cs.webkitBackdropFilter || "",
      glassRadius: parseFloat(cs.borderTopLeftRadius)
    };
  })()`);
  assert.equal(scrollCheck.headerScrolled, true, "Sticky header should compact on scroll");
  assert.equal(scrollCheck.progressVisible, true, "Scroll progress indicator should become visible on scroll");
  assert.ok(scrollCheck.glassBackdrop.includes("blur"), `Liquid Glass nav should apply backdrop-filter blur, got "${scrollCheck.glassBackdrop}"`);
  assert.ok(scrollCheck.glassRadius >= 14, `Liquid Glass nav should be rounded, got radius ${scrollCheck.glassRadius}`);

  // 9B. Lime Aurora interactive spotlight, trailing halo, pointer exit/return, hero & card borders, section-aware intensity
  await client.eval(`(() => {
    document.querySelector('.nav-btn[data-t="home"]').click();
    window.scrollTo(0, 0);
  })()`);
  await delay(120);

  const auroraBaseCheck = await client.eval(`(() => {
    const el = document.getElementById("limeAurora");
    const cs = getComputedStyle(el);
    const navBtn = document.querySelector('.nav-btn[data-t="atomic-library"]');
    const r = navBtn.getBoundingClientRect();
    const hitEl = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return {
      exists: Boolean(el),
      pointerEvents: cs.pointerEvents,
      zIndex: cs.zIndex,
      mode: el.dataset.auroraMode,
      navClickable: hitEl === navBtn || navBtn.contains(hitEl),
      homeIntensity: getComputedStyle(el).getPropertyValue("--aurora-section-spot").trim()
    };
  })()`);
  assert.equal(auroraBaseCheck.exists, true, "Lime Aurora background element must exist");
  assert.equal(auroraBaseCheck.pointerEvents, "none", "Lime Aurora must never intercept pointer events");
  assert.equal(auroraBaseCheck.zIndex, "0", "Lime Aurora must remain behind main content");
  assert.equal(auroraBaseCheck.mode, "interactive", "Desktop fine pointer should enable interactive Lime Aurora");
  assert.equal(auroraBaseCheck.navClickable, true, "Navigation button must remain directly clickable");
  assert.equal(auroraBaseCheck.homeIntensity, "1", "Home section must use full Lime Aurora intensity");

  // Move pointer to initial position inside hero and verify hero + trailing halo
  await client.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 240, y: 220 });
  await delay(400);
  await client.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1020, y: 540 });
  await delay(45);

  const auroraLagCheck = await client.eval(`(() => {
    const el = document.getElementById("limeAurora");
    const spotX = parseFloat(el.style.getPropertyValue("--aurora-x"));
    const haloX = parseFloat(el.style.getPropertyValue("--halo-x"));
    const spotVis = el.style.getPropertyValue("--aurora-spot-vis");
    return { spotX, haloX, spotVis };
  })()`);
  assert.equal(auroraLagCheck.spotVis, "1", "Primary spotlight must become visible when pointer moves inside viewport");
  assert.ok(
    auroraLagCheck.spotX > 240 && auroraLagCheck.spotX < 1020,
    `Spotlight should smoothly interpolate toward target (got spotX=${auroraLagCheck.spotX})`
  );
  assert.ok(
    auroraLagCheck.haloX < auroraLagCheck.spotX,
    `Secondary halo (${auroraLagCheck.haloX}) must trail more slowly behind primary spotlight (${auroraLagCheck.spotX})`
  );

  // Wait for smooth interpolation to settle
  await delay(900);
  const settledX = await client.eval(`parseFloat(document.getElementById("limeAurora").style.getPropertyValue("--aurora-x"))`);
  assert.ok(Math.abs(settledX - 1020) <= 2, `Spotlight should settle smoothly at target 1020, got ${settledX}`);

  // Pointer exit fades spotlight and preserves subtle ambient halo; re-entry snaps cleanly to entry point
  await client.eval(`document.documentElement.dispatchEvent(new MouseEvent("mouseleave", { bubbles: false }))`);
  await delay(80);
  const exitCheck = await client.eval(`(() => {
    const el = document.getElementById("limeAurora");
    return {
      spotVis: el.style.getPropertyValue("--aurora-spot-vis"),
      haloVis: el.style.getPropertyValue("--aurora-halo-vis")
    };
  })()`);
  assert.equal(exitCheck.spotVis, "0", "Main spotlight must fade out on pointer exit");
  assert.equal(exitCheck.haloVis, "0.42", "Subtle ambient halo must remain on pointer exit");

  await client.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 320, y: 260 });
  await delay(40);
  const reentryX = await client.eval(`parseFloat(document.getElementById("limeAurora").style.getPropertyValue("--aurora-x"))`);
  assert.ok(reentryX >= 315 && reentryX <= 330, `Spotlight re-entry should restore at new cursor position ~320, got ${reentryX}`);

  // Hero lighting & cursor-reactive card borders
  const heroCoords = await client.eval(`(() => {
    const hero = document.querySelector(".hero-panel").getBoundingClientRect();
    return {
      hx: Math.round(hero.left + hero.width * 0.65),
      hy: Math.round(hero.top + hero.height * 0.45)
    };
  })()`);
  await client.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: heroCoords.hx, y: heroCoords.hy });
  await delay(50);
  const heroGlowActive = await client.eval(`document.querySelector(".hero-panel").classList.contains("is-hero-glow")`);
  assert.equal(heroGlowActive, true, "Homepage hero should activate cursor-reactive lighting on pointer move");

  const cardCoords = await client.eval(`(() => {
    const card = document.querySelector("#homeCards .card");
    card.scrollIntoView({ behavior: "instant", block: "center" });
    const r = card.getBoundingClientRect();
    return {
      cx: Math.round(r.left + r.width * 0.5),
      cy: Math.round(r.top + r.height * 0.5)
    };
  })()`);
  await delay(80);
  await client.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: cardCoords.cx, y: cardCoords.cy });
  await delay(60);
  const cardGlowActive = await client.eval(`(() => {
    const card = document.querySelector("#homeCards .card");
    return {
      hasClass: card.classList.contains("is-card-glow"),
      mx: card.style.getPropertyValue("--card-mx"),
      my: card.style.getPropertyValue("--card-my")
    };
  })()`);
  assert.equal(cardGlowActive.hasClass, true, "Eligible card should activate cursor-reactive border glow on pointer move");
  assert.ok(cardGlowActive.mx.endsWith("px") && cardGlowActive.my.endsWith("px"), "Card pointer coords should be set in px");

  // Move pointer away from card and verify glow clears
  await client.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 12, y: 120 });
  await delay(50);
  const cardGlowCleared = await client.eval(`!document.querySelector("#homeCards .card").classList.contains("is-card-glow")`);
  assert.equal(cardGlowCleared, true, "Card glow must clear when pointer leaves card");

  // Section-aware lighting intensity across Atomic Library, 3D Lab, Molecule Builder
  const sectionIntensities = await client.eval(`(() => {
    const out = {};
    const el = document.getElementById("limeAurora");
    for (const sec of ["home", "atomic-library", "lab", "builder"]) {
      document.querySelector('.nav-btn[data-t="' + sec + '"]').click();
      out[sec] = parseFloat(getComputedStyle(el).getPropertyValue("--aurora-section-spot"));
    }
    document.querySelector('.nav-btn[data-t="home"]').click();
    return out;
  })()`);
  assert.equal(sectionIntensities.home, 1);
  assert.ok(sectionIntensities["atomic-library"] < sectionIntensities.home, "Atomic Library intensity must be lower than Home");
  assert.ok(sectionIntensities.lab < sectionIntensities["atomic-library"], "3D Lab intensity must be restrained");
  assert.ok(sectionIntensities.builder < sectionIntensities.lab, "Molecule Builder workspace intensity must be minimal");

  // Touch-only mobile static ambient check (touch pointermove must not trigger desktop spotlight)
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true
  });
  await client.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await delay(80);
  await client.eval(`window.dispatchEvent(new PointerEvent("pointermove", { pointerType: "touch", clientX: 180, clientY: 200 }))`);
  await delay(60);
  const touchCheck = await client.eval(`(() => {
    const el = document.getElementById("limeAurora");
    return {
      spotVis: el.style.getPropertyValue("--aurora-spot-vis"),
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth
    };
  })()`);
  assert.notEqual(touchCheck.spotVis, "1", "Touch pointer events must not activate desktop cursor spotlight");
  assert.ok(touchCheck.sw <= touchCheck.iw + 1, "Mobile viewport must have no horizontal overflow");
  await client.send("Emulation.setTouchEmulationEnabled", { enabled: false });
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  await delay(80);

  await client.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  });
  await delay(80);
  const reducedMotionCheck = await client.eval(`(() => {
    const heroAnim = getComputedStyle(document.querySelector(".hero-panel"), "::before").animationName;
    const auroraEl = document.getElementById("limeAurora");
    const ambientAnim = getComputedStyle(auroraEl.querySelector(".lime-aurora-ambient")).animationName;
    const spotlightDisplay = getComputedStyle(auroraEl.querySelector(".lime-aurora-spotlight")).display;
    const matchesQuery = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return {
      heroAnim,
      ambientAnim,
      spotlightDisplay,
      auroraMode: auroraEl.dataset.auroraMode,
      matchesQuery
    };
  })()`);
  assert.equal(reducedMotionCheck.matchesQuery, true);
  assert.equal(reducedMotionCheck.heroAnim, "none", "Hero ambient animation must stop when prefers-reduced-motion is reduce");
  assert.equal(reducedMotionCheck.ambientAnim, "none", "Lime Aurora ambient animation must stop under reduced motion");
  assert.equal(reducedMotionCheck.spotlightDisplay, "none", "Lime Aurora spotlight must be hidden under reduced motion");
  assert.equal(reducedMotionCheck.auroraMode, "reduced", "Lime Aurora controller must switch to reduced mode");

  assert.deepEqual(failedRequests, [], `Unexpected HTTP >= 400 responses: ${failedRequests.join(", ")}`);
  assert.deepEqual(consoleErrors, [], `Unexpected browser console errors: ${consoleErrors.join(" | ")}`);

  console.log(
    `Browser E2E & responsive QA passed (3D mode: ${labCheck.hasCanvas ? "WebGL" : "SVG fallback"}) under ${baseUrl}`
  );
} finally {
  if (client) client.close();
  const exited = new Promise((resolve) => chrome.once("exit", resolve));
  chrome.kill();
  await Promise.race([exited, delay(2000)]);
  server.close();
  try {
    rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch (_ignored) {}
}
