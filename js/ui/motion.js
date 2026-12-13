/**
 * Centralized UI Motion & Interaction Controller
 * Handles scroll progress, sticky header, sliding nav indicator,
 * mobile nav drawer, scroll-reveal IntersectionObserver, modal transitions,
 * and once-per-session brand introduction.
 */

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion() {
  return Boolean(
    typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

/**
 * Initialize top slim scroll progress bar and sticky header compaction.
 */
export function initScrollChrome() {
  const header = document.getElementById("siteHeader");
  const progress = document.getElementById("scrollProgress");
  if (!header && !progress) return () => {};

  let rafPending = false;

  const update = () => {
    rafPending = false;
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) {
      header.classList.toggle("is-scrolled", y > 16);
    }
    if (progress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      progress.style.setProperty("--scroll-p", ratio.toFixed(4));
      progress.classList.toggle("is-visible", y > 24 && docHeight > 80);
    }
  };

  const onScroll = () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();

  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
  };
}

/**
 * Sliding lime-green active navigation indicator + mobile menu drawer.
 */
export function initAnimatedNavigation({ onSelectSection } = {}) {
  const navTabs = document.getElementById("navTabs");
  const indicator = document.getElementById("navIndicator");
  const menuBtn = document.getElementById("navMenuToggle");
  const menuLabel = document.getElementById("navMobileCurrent");
  if (!navTabs) {
    return {
      updateIndicator: () => {},
      closeMobileMenu: () => {}
    };
  }

  function isMobileLayout() {
    return window.innerWidth <= 980;
  }

  function updateIndicator() {
    const activeBtn = navTabs.querySelector(".nav-btn.on");
    if (menuLabel && activeBtn) {
      menuLabel.textContent = activeBtn.textContent.trim();
    }

    if (!indicator || isMobileLayout() || !activeBtn) {
      navTabs.classList.remove("has-indicator");
      if (indicator) indicator.classList.remove("is-ready");
      return;
    }

    const left = activeBtn.offsetLeft;
    const width = activeBtn.offsetWidth;
    if (width <= 0) return;

    navTabs.classList.add("has-indicator");
    indicator.style.width = `${width}px`;
    indicator.style.transform = `translate3d(${left}px, 0, 0)`;
    indicator.classList.add("is-ready");
  }

  function setMobileOpen(open) {
    if (!menuBtn) return;
    navTabs.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.classList.toggle("is-open", open);
  }

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const next = !navTabs.classList.contains("is-open");
      setMobileOpen(next);
    });
  }

  document.addEventListener("click", (e) => {
    if (!isMobileLayout()) return;
    if (!navTabs.classList.contains("is-open")) return;
    if (!e.target.closest("#navTabs") && !e.target.closest("#navMenuToggle")) {
      closeMobileMenu();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navTabs.classList.contains("is-open")) {
      closeMobileMenu();
      menuBtn?.focus();
    }
  });

  navTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".nav-btn[data-t]");
    if (!btn) return;
    if (isMobileLayout()) closeMobileMenu();
    if (onSelectSection) onSelectSection(btn.dataset.t);
  });

  window.addEventListener("resize", () => {
    if (!isMobileLayout()) closeMobileMenu();
    requestAnimationFrame(updateIndicator);
  });

  requestAnimationFrame(updateIndicator);

  return {
    updateIndicator,
    closeMobileMenu
  };
}

/**
 * Trigger smooth outgoing fade + incoming upward entrance when switching sections.
 */
export function triggerSectionTransition(prevEl, nextEl) {
  if (prefersReducedMotion()) return;

  document.querySelectorAll(".lab-section.is-leaving").forEach((el) => {
    el.classList.remove("is-leaving");
  });

  if (prevEl && prevEl !== nextEl) {
    prevEl.classList.add("is-leaving");
    setTimeout(() => prevEl.classList.remove("is-leaving"), 200);
  }

  if (nextEl) {
    nextEl.classList.remove("is-entering");
    void nextEl.offsetWidth;
    nextEl.classList.add("is-entering");
  }
}

/**
 * Smooth number-counting animation for hero statistics when visible.
 */
export function animateStatCounters(root = document) {
  const counters = root.querySelectorAll("[data-count-target]");
  if (!counters.length) return;

  const runCount = (el) => {
    if (el.dataset.counted === "1") return;
    el.dataset.counted = "1";
    const target = Number(el.dataset.countTarget);
    if (!Number.isFinite(target)) return;

    if (prefersReducedMotion()) {
      el.textContent = String(target);
      return;
    }

    const duration = 520;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = String(target);
    };
    requestAnimationFrame(tick);
  };

  if (typeof IntersectionObserver === "undefined" || prefersReducedMotion()) {
    counters.forEach(runCount);
    return;
  }

  const obs = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        runCount(entry.target);
        obs.unobserve(entry.target);
      }
    },
    { threshold: 0.2 }
  );

  counters.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < (window.innerHeight || 900) && rect.bottom > 0) {
      runCount(el);
    } else {
      obs.observe(el);
    }
  });
}

/**
 * Once-per-browser-session brand mark intro animation.
 */
export function playBrandIntroOnce() {
  if (prefersReducedMotion()) return;
  try {
    if (sessionStorage.getItem("vsepr-brand-intro-v1")) return;
    sessionStorage.setItem("vsepr-brand-intro-v1", "1");
  } catch {
    // Proceed gracefully if storage is restricted
  }

  const brand = document.querySelector(".brand");
  if (brand) {
    brand.classList.add("is-brand-intro");
    setTimeout(() => brand.classList.remove("is-brand-intro"), 900);
  }
}

/**
 * IntersectionObserver scroll-reveal controller.
 * Safely reveals elements once; never hides content permanently.
 */
export function createRevealObserver() {
  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    return {
      observeContainer: () => {},
      disconnect: () => {}
    };
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        el.classList.remove("reveal-pending");
        el.classList.add("is-revealed");
        observer.unobserve(el);
      }
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );

  function observeContainer(root = document) {
    const targets = root.querySelectorAll("[data-reveal]:not(.is-revealed)");
    let staggerIndex = 0;
    const vh = window.innerHeight || 900;

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      // Elements already visible above the fold appear immediately or with micro-stagger
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        el.classList.remove("reveal-pending");
        el.classList.add("is-revealed");
        return;
      }
      const delayMs = Math.min(staggerIndex, 5) * 60;
      staggerIndex += 1;
      el.style.setProperty("--reveal-delay", `${delayMs}ms`);
      el.classList.add("reveal-ready", "reveal-pending");
      observer.observe(el);
    });
  }

  return {
    observeContainer,
    disconnect: () => observer.disconnect()
  };
}

/**
 * Accessible animated modal open/close helper with focus restoration & scroll lock.
 */
const modalOpenerMap = new WeakMap();
const modalTimerMap = new WeakMap();

export function openModal(modalEl, focusSelector) {
  if (!modalEl) return;
  const pendingTimer = modalTimerMap.get(modalEl);
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    modalTimerMap.delete(modalEl);
  }

  if (document.activeElement && document.activeElement instanceof HTMLElement) {
    modalOpenerMap.set(modalEl, document.activeElement);
  }

  modalEl.classList.remove("is-closing");
  modalEl.hidden = false;
  document.body.style.overflow = "hidden";

  if (prefersReducedMotion()) {
    modalEl.classList.add("is-open");
  } else {
    requestAnimationFrame(() => {
      modalEl.classList.add("is-open");
    });
  }

  const focusTarget = focusSelector
    ? modalEl.querySelector(focusSelector)
    : modalEl.querySelector("input, select, button");
  if (focusTarget && typeof focusTarget.focus === "function") {
    requestAnimationFrame(() => focusTarget.focus({ preventScroll: true }));
  }
}

export function closeModal(modalEl) {
  if (!modalEl || modalEl.hidden) return;
  const pendingTimer = modalTimerMap.get(modalEl);
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    modalTimerMap.delete(modalEl);
  }

  const finalize = () => {
    modalEl.hidden = true;
    modalEl.classList.remove("is-open", "is-closing");
    // Only unlock body scroll if no other modal remains open
    const anyOpen = document.querySelector(".mb-modal:not([hidden])");
    if (!anyOpen) {
      document.body.style.overflow = "";
    }
    const opener = modalOpenerMap.get(modalEl);
    if (opener && opener.isConnected && typeof opener.focus === "function") {
      opener.focus({ preventScroll: true });
    }
  };

  if (prefersReducedMotion()) {
    finalize();
    return;
  }

  modalEl.classList.remove("is-open");
  modalEl.classList.add("is-closing");
  const timer = setTimeout(finalize, 230);
  modalTimerMap.set(modalEl, timer);
}

/**
 * Subtle brief success feedback on action buttons (e.g., Save, Copy).
 */
export function flashButtonSuccess(btn) {
  if (!btn) return;
  btn.classList.add("is-success");
  setTimeout(() => btn.classList.remove("is-success"), 750);
}
