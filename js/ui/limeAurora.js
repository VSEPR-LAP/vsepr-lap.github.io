/**
 * Lime Aurora Interactive Background & Cursor-Reactive Lighting Controller
 *
 * Manages:
 * - Smoothed primary lime spotlight (~135ms lag) & slower trailing ambient halo (~340ms lag)
 * - Graceful pointer-exit fade & clean re-entry without stale corner glow
 * - Section-aware lighting intensity via body[data-section]
 * - Delegated cursor-reactive card borders & subtle hero illumination
 * - Visibility pause, touch-only static ambient fallback, and prefers-reduced-motion compliance
 */

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const FINE_POINTER_QUERY = "(any-hover: hover) and (any-pointer: fine)";
const TOUCH_ONLY_QUERY = "(hover: none) and (pointer: coarse)";

const SPOTLIGHT_TAU_SEC = 0.135;
const HALO_TAU_SEC = 0.34;
const SETTLE_THRESHOLD_PX = 0.35;

export const AURORA_CARD_SELECTOR = [
  "#home .grid-2 > .card",
  "#homeCards > .card",
  ".home-feature-card",
  "#theory .grid-2 > .card",
  "#hybCards > .card",
  "#geometry .grid-2 > .card",
  ".shape-card",
  ".ref-card",
  "#glossaryGrid > .card",
  ".al-motd-card",
  ".al-history-card",
  "#alCompoundsGrid > .al-card",
  "#alElementsGrid > .al-el-card",
  ".al-cmp-vis-card"
].join(", ");

function addMqListener(mq, fn) {
  if (!mq) return () => {};
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }
  if (typeof mq.addListener === "function") {
    mq.addListener(fn);
    return () => mq.removeListener(fn);
  }
  return () => {};
}

export function initLimeAurora({ initialSection = "home" } = {}) {
  const auroraEl = document.getElementById("limeAurora");
  document.body.dataset.section = initialSection;

  if (!auroraEl || typeof window === "undefined") {
    return {
      setSection(sectionId) {
        document.body.dataset.section = sectionId || "home";
      },
      destroy() {}
    };
  }

  // Prevent duplicate initialization & listener leaks
  if (typeof auroraEl.__limeAuroraDestroy === "function") {
    auroraEl.__limeAuroraDestroy();
  }

  const reducedMq = window.matchMedia ? window.matchMedia(REDUCED_MOTION_QUERY) : null;
  const finePointerMq = window.matchMedia ? window.matchMedia(FINE_POINTER_QUERY) : null;
  const touchOnlyMq = window.matchMedia ? window.matchMedia(TOUCH_ONLY_QUERY) : null;

  const restingX = () => (window.innerWidth || 1440) * 0.54;
  const restingY = () => (window.innerHeight || 900) * 0.34;

  let targetX = restingX();
  let targetY = restingY();
  let spotX = targetX;
  let spotY = targetY;
  let haloX = targetX;
  let haloY = targetY;

  let pointerInside = false;
  let detectedMousePointer = false;
  let lastPointerX = targetX;
  let lastPointerY = targetY;
  let rafId = null;
  let lastTs = 0;

  let activeCard = null;
  let activeHero = null;
  let cardCoordsDirty = false;
  let heroCoordsDirty = false;

  const isReducedMotion = () => Boolean(reducedMq && reducedMq.matches);
  const hasFinePointer = () => {
    if (detectedMousePointer) return true;
    if (finePointerMq && finePointerMq.matches) return true;
    if (touchOnlyMq && touchOnlyMq.matches) return false;
    return true;
  };
  const isInteractiveEnabled = () => !isReducedMotion() && hasFinePointer();

  function writeAuroraPositions() {
    auroraEl.style.setProperty("--aurora-x", `${spotX.toFixed(1)}px`);
    auroraEl.style.setProperty("--aurora-y", `${spotY.toFixed(1)}px`);
    auroraEl.style.setProperty("--halo-x", `${haloX.toFixed(1)}px`);
    auroraEl.style.setProperty("--halo-y", `${haloY.toFixed(1)}px`);
  }

  function clearActiveCard() {
    if (activeCard) {
      activeCard.classList.remove("is-card-glow");
      activeCard = null;
    }
    cardCoordsDirty = false;
  }

  function clearHeroGlow() {
    if (activeHero) {
      activeHero.classList.remove("is-hero-glow");
      activeHero.style.setProperty("--hero-glow-vis", "0");
      activeHero = null;
    }
    heroCoordsDirty = false;
  }

  function cancelFrame() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTs = 0;
  }

  function syncModeAttribute() {
    if (isReducedMotion()) {
      auroraEl.dataset.auroraMode = "reduced";
      cancelFrame();
      pointerInside = false;
      auroraEl.style.setProperty("--aurora-spot-vis", "0");
      auroraEl.style.setProperty("--aurora-halo-vis", "0");
      clearActiveCard();
      clearHeroGlow();
    } else if (!hasFinePointer()) {
      auroraEl.dataset.auroraMode = "static-touch";
      cancelFrame();
      pointerInside = false;
      auroraEl.style.setProperty("--aurora-spot-vis", "0");
      auroraEl.style.setProperty("--aurora-halo-vis", "0.55");
      clearActiveCard();
      clearHeroGlow();
    } else {
      auroraEl.dataset.auroraMode = "interactive";
      if (!pointerInside) {
        auroraEl.style.setProperty("--aurora-spot-vis", "0");
        auroraEl.style.setProperty("--aurora-halo-vis", "0.42");
      }
    }
  }

  function tick(ts) {
    rafId = null;
    if (!isInteractiveEnabled() || document.hidden) {
      lastTs = 0;
      return;
    }

    const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 0.016;
    lastTs = ts;

    const alphaSpot = 1 - Math.exp(-dt / SPOTLIGHT_TAU_SEC);
    const alphaHalo = 1 - Math.exp(-dt / HALO_TAU_SEC);

    spotX += (targetX - spotX) * alphaSpot;
    spotY += (targetY - spotY) * alphaSpot;
    haloX += (targetX - haloX) * alphaHalo;
    haloY += (targetY - haloY) * alphaHalo;

    writeAuroraPositions();

    if (cardCoordsDirty && activeCard && activeCard.isConnected) {
      const rect = activeCard.getBoundingClientRect();
      activeCard.style.setProperty("--card-mx", `${(lastPointerX - rect.left).toFixed(1)}px`);
      activeCard.style.setProperty("--card-my", `${(lastPointerY - rect.top).toFixed(1)}px`);
      activeCard.classList.add("is-card-glow");
      cardCoordsDirty = false;
    }

    if (heroCoordsDirty && activeHero && activeHero.isConnected) {
      const rect = activeHero.getBoundingClientRect();
      activeHero.style.setProperty("--hero-mx", `${(lastPointerX - rect.left).toFixed(1)}px`);
      activeHero.style.setProperty("--hero-my", `${(lastPointerY - rect.top).toFixed(1)}px`);
      activeHero.style.setProperty("--hero-glow-vis", "1");
      activeHero.classList.add("is-hero-glow");
      heroCoordsDirty = false;
    }

    const spotDist = Math.hypot(targetX - spotX, targetY - spotY);
    const haloDist = Math.hypot(targetX - haloX, targetY - haloY);

    if (spotDist < SETTLE_THRESHOLD_PX && haloDist < SETTLE_THRESHOLD_PX) {
      spotX = targetX;
      spotY = targetY;
      haloX = targetX;
      haloY = targetY;
      writeAuroraPositions();
      lastTs = 0;
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  function ensureTicking() {
    if (rafId === null && isInteractiveEnabled() && !document.hidden) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function handlePointerMove(e) {
    if (e.pointerType === "touch") {
      if (pointerInside || auroraEl.style.getPropertyValue("--aurora-spot-vis") === "1") {
        pointerInside = false;
        auroraEl.style.setProperty("--aurora-spot-vis", "0");
        clearActiveCard();
        clearHeroGlow();
      }
      return;
    }
    if (isReducedMotion() || document.hidden) return;

    // On hybrid touchscreen devices, unlock interactive mode as soon as a mouse or pen moves
    if (!detectedMousePointer && (e.pointerType === "mouse" || e.pointerType === "pen")) {
      detectedMousePointer = true;
      if (auroraEl.dataset.auroraMode !== "interactive") {
        syncModeAttribute();
      }
    }

    if (!isInteractiveEnabled()) return;

    const x = e.clientX;
    const y = e.clientY;
    lastPointerX = x;
    lastPointerY = y;
    targetX = x;
    targetY = y;

    if (!pointerInside) {
      pointerInside = true;
      // Start primary spotlight at entry point so glow never lingers at a stale corner
      spotX = x;
      spotY = y;
      writeAuroraPositions();
      auroraEl.style.setProperty("--aurora-spot-vis", "1");
      auroraEl.style.setProperty("--aurora-halo-vis", "1");
    }

    const targetEl = e.target instanceof Element ? e.target : null;
    const nextCard = targetEl ? targetEl.closest(AURORA_CARD_SELECTOR) : null;
    if (activeCard !== nextCard) {
      clearActiveCard();
      activeCard = nextCard;
    }
    if (activeCard) {
      cardCoordsDirty = true;
    }

    const nextHero = targetEl ? targetEl.closest(".hero-panel") : null;
    if (activeHero !== nextHero) {
      clearHeroGlow();
      activeHero = nextHero;
    }
    if (activeHero) {
      heroCoordsDirty = true;
    }

    ensureTicking();
  }

  function handlePointerExit() {
    if (!pointerInside) return;
    pointerInside = false;
    auroraEl.style.setProperty("--aurora-spot-vis", "0");
    if (isInteractiveEnabled()) {
      auroraEl.style.setProperty("--aurora-halo-vis", "0.42");
      targetX = restingX();
      targetY = restingY();
      ensureTicking();
    }
    clearActiveCard();
    clearHeroGlow();
  }

  function handleDocPointerLeave(e) {
    if (e.pointerType === "touch") return;
    if (!e.relatedTarget) {
      handlePointerExit();
    }
  }

  function handleDocPointerOut(e) {
    if (e.pointerType === "touch") return;
    if (activeCard && (!e.relatedTarget || !activeCard.contains(e.relatedTarget))) {
      clearActiveCard();
    }
    if (activeHero && (!e.relatedTarget || !activeHero.contains(e.relatedTarget))) {
      clearHeroGlow();
    }
    if (!e.relatedTarget) {
      handlePointerExit();
    }
  }

  function handleVisibilityChange() {
    const hidden = Boolean(document.hidden);
    document.body.classList.toggle("is-aurora-paused", hidden);
    if (hidden) {
      cancelFrame();
    } else if (pointerInside && isInteractiveEnabled()) {
      ensureTicking();
    }
  }

  function handleResize() {
    if (!pointerInside) {
      targetX = restingX();
      targetY = restingY();
      spotX = targetX;
      spotY = targetY;
      haloX = targetX;
      haloY = targetY;
      writeAuroraPositions();
    }
  }

  writeAuroraPositions();
  syncModeAttribute();
  handleVisibilityChange();

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", handleDocPointerLeave, { passive: true });
  document.documentElement.addEventListener("mouseleave", handlePointerExit, { passive: true });
  document.addEventListener("pointerout", handleDocPointerOut, { passive: true });
  window.addEventListener("blur", handlePointerExit);
  window.addEventListener("resize", handleResize, { passive: true });
  document.addEventListener("visibilitychange", handleVisibilityChange);

  const unsubReduced = addMqListener(reducedMq, syncModeAttribute);
  const unsubFine = addMqListener(finePointerMq, () => {
    if (finePointerMq && !finePointerMq.matches) detectedMousePointer = false;
    syncModeAttribute();
  });
  const unsubTouchOnly = addMqListener(touchOnlyMq, () => {
    if (touchOnlyMq && touchOnlyMq.matches) detectedMousePointer = false;
    syncModeAttribute();
  });

  const destroy = () => {
    cancelFrame();
    clearActiveCard();
    clearHeroGlow();
    window.removeEventListener("pointermove", handlePointerMove);
    document.documentElement.removeEventListener("pointerleave", handleDocPointerLeave);
    document.documentElement.removeEventListener("mouseleave", handlePointerExit);
    document.removeEventListener("pointerout", handleDocPointerOut);
    window.removeEventListener("blur", handlePointerExit);
    window.removeEventListener("resize", handleResize);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    unsubReduced();
    unsubFine();
    unsubTouchOnly();
    if (auroraEl.__limeAuroraDestroy === destroy) {
      delete auroraEl.__limeAuroraDestroy;
    }
  };
  auroraEl.__limeAuroraDestroy = destroy;

  return {
    setSection(sectionId) {
      document.body.dataset.section = sectionId || "home";
      if (activeCard && !activeCard.closest(".lab-section.on")) {
        clearActiveCard();
      }
      if (activeHero && !activeHero.closest(".lab-section.on")) {
        clearHeroGlow();
      }
    },
    destroy
  };
}
