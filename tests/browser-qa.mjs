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

  const homeCheck = await client.eval(`(() => ({
    title: document.title,
    activeId: document.querySelector(".lab-section.on")?.id,
    homeCardCount: document.querySelectorAll("#homeCards .card").length,
    heroSvg: Boolean(document.querySelector("#homeHeroDiagram svg"))
  }))()`);
  if (consoleErrors.length || failedRequests.length) {
    console.error("Early errors:", { consoleErrors, failedRequests });
  }
  assert.equal(homeCheck.activeId, "home");
  assert.equal(homeCheck.homeCardCount, 5);
  assert.equal(homeCheck.heroSvg, true);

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
  const glossaryTheme = await client.eval(`(() => {
    document.querySelector('.nav-btn[data-t="glossary"]').click();
    const terms = document.querySelectorAll("#glossaryGrid .card").length;
    const toggleBtn = document.getElementById("themeToggle");
    const themeAttr = document.documentElement.getAttribute("data-theme");
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const mainWidth = document.querySelector("main").getBoundingClientRect().width;
    const indicatorReady = document.getElementById("navIndicator")?.classList.contains("is-ready");
    return { terms, toggleRemoved: toggleBtn === null, themeAttr, bodyBg, mainWidth, indicatorReady };
  })()`);
  assert.equal(glossaryTheme.terms, 10);
  assert.equal(glossaryTheme.toggleRemoved, true, "Light Lab theme toggle must be completely removed");
  assert.equal(glossaryTheme.themeAttr, null, "Light Lab data-theme attribute must not be set");
  assert.equal(glossaryTheme.bodyBg, "rgb(17, 26, 20)", "Body background must use Dark Lab #111A14");
  assert.ok(glossaryTheme.mainWidth >= 1260 && glossaryTheme.mainWidth <= 1452, `Main width on 1440px should expand up to 1450px, got ${glossaryTheme.mainWidth}`);
  assert.equal(glossaryTheme.indicatorReady, true, "Sliding active navigation indicator should be active on desktop");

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

  // 8. Responsive checks across Desktop, Tablet, Mobile
  for (const vp of [
    { name: "desktop", width: 1440, height: 900, mobile: false },
    { name: "tablet", width: 768, height: 1024, mobile: false },
    { name: "mobile", width: 390, height: 844, mobile: true }
  ]) {
    await client.send("Emulation.setDeviceMetricsOverride", {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: 1,
      mobile: vp.mobile
    });
    await delay(160);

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
        assert.ok(
          metrics.wrapRect.width >= 280 && metrics.wrapRect.width <= vp.width && metrics.wrapRect.height >= 260,
          `3D wrap dimensions invalid on ${vp.name}: ${metrics.wrapRect.width}x${metrics.wrapRect.height}`
        );
      }
    }

    if (vp.name === "mobile") {
      const mobileMenuCheck = await client.eval(`(() => {
        const toggle = document.getElementById("navMenuToggle");
        const navTabs = document.getElementById("navTabs");
        toggle.click();
        const opened = navTabs.classList.contains("is-open");
        document.querySelector('.nav-btn[data-t="home"]').click();
        const closedAfterNav = !navTabs.classList.contains("is-open");
        return { opened, closedAfterNav };
      })()`);
      assert.equal(mobileMenuCheck.opened, true, "Mobile menu toggle should open navigation drawer");
      assert.equal(mobileMenuCheck.closedAfterNav, true, "Mobile navigation drawer should close after selecting a section");
    }
  }

  // 9. Scroll chrome & prefers-reduced-motion verification
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  await client.eval(`window.scrollTo(0, 320)`);
  await delay(120);
  const scrollCheck = await client.eval(`(() => ({
    headerScrolled: document.getElementById("siteHeader").classList.contains("is-scrolled"),
    progressVisible: document.getElementById("scrollProgress").classList.contains("is-visible")
  }))()`);
  assert.equal(scrollCheck.headerScrolled, true, "Sticky header should compact on scroll");
  assert.equal(scrollCheck.progressVisible, true, "Scroll progress indicator should become visible on scroll");

  await client.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  });
  await delay(80);
  const reducedMotionCheck = await client.eval(`(() => {
    const heroAnim = getComputedStyle(document.querySelector(".hero-panel"), "::before").animationName;
    const matchesQuery = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return { heroAnim, matchesQuery };
  })()`);
  assert.equal(reducedMotionCheck.matchesQuery, true);
  assert.equal(reducedMotionCheck.heroAnim, "none", "Hero ambient animation must stop when prefers-reduced-motion is reduce");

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
