import { initTheoryAndHome } from "./ui/theorySection.js";
import { initGeometrySection } from "./ui/geometrySection.js";
import { initLabSection } from "./ui/labSection.js";
import { initMoleculeBuilderSection } from "./ui/moleculeBuilderSection.js";
import { initAtomicLibrarySection } from "./ui/atomicLibrarySection.js";
import { initReferenceAndGlossary } from "./ui/referenceSection.js";
import { initQuizSection } from "./ui/quizSection.js";
import {
  animateStatCounters,
  createRevealObserver,
  initAnimatedNavigation,
  initScrollChrome,
  playBrandIntroOnce,
  triggerSectionTransition
} from "./ui/motion.js";
import { initLimeAurora } from "./ui/limeAurora.js";

const VALID_SECTIONS = new Set([
  "home",
  "theory",
  "geometry",
  "lab",
  "builder",
  "atomic-library",
  "reference",
  "practice",
  "glossary"
]);

function enforceDarkLab() {
  document.documentElement.removeAttribute("data-theme");
  try {
    localStorage.removeItem("vsepr-theme");
  } catch (_ignored) {}
}

function bootstrap() {
  enforceDarkLab();
  initScrollChrome();
  playBrandIntroOnce();

  const initialHashSection = window.location.hash.replace(/^#/, "").trim();
  const limeAurora = initLimeAurora({
    initialSection: VALID_SECTIONS.has(initialHashSection) ? initialHashSection : "home"
  });

  const revealObserver = createRevealObserver();
  const labApi = initLabSection();
  const builderApi = initMoleculeBuilderSection();
  const atomicLibraryApi = initAtomicLibrarySection({
    onOpenInBuilder(moleculeCopy) {
      if (builderApi && builderApi.store) {
        builderApi.store.loadMolecule(moleculeCopy);
        navigate("builder");
      }
    },
    onContentRendered(container) {
      revealObserver.observeContainer(container);
    }
  });
  let theoryApi = null;
  let navController = { updateIndicator: () => {}, closeMobileMenu: () => {} };

  function navigate(sectionId, options = {}) {
    const target = VALID_SECTIONS.has(sectionId) ? sectionId : "home";
    const prevEl = document.querySelector(".lab-section.on");

    let targetEl = null;
    document.querySelectorAll(".lab-section").forEach((sec) => {
      const isMatch = sec.id === target;
      sec.classList.toggle("on", isMatch);
      if (isMatch) targetEl = sec;
      else sec.classList.remove("is-entering");
    });

    document.querySelectorAll(".nav-btn[data-t]").forEach((btn) => {
      const isCurrent = btn.dataset.t === target;
      btn.classList.toggle("on", isCurrent);
      if (isCurrent) {
        btn.setAttribute("aria-current", "page");
        const navTabs = btn.parentElement;
        if (navTabs && navTabs.scrollWidth > navTabs.clientWidth) {
          const left = btn.offsetLeft - navTabs.clientWidth / 2 + btn.offsetWidth / 2;
          navTabs.scrollTo({ left: Math.max(0, left), behavior: "auto" });
        }
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    navController.closeMobileMenu();
    requestAnimationFrame(() => navController.updateIndicator());

    labApi.setActive(target === "lab");
    builderApi.setActive(target === "builder");
    atomicLibraryApi.setActive(target === "atomic-library");
    limeAurora.setSection(target);

    if (targetEl) {
      if (!options.skipEntrance) {
        triggerSectionTransition(prevEl, targetEl);
      }
      requestAnimationFrame(() => {
        revealObserver.observeContainer(targetEl);
        if (target === "home") animateStatCounters(targetEl);
      });
    }

    if (!options.skipHash) {
      const desiredHash = `#${target}`;
      if (window.location.hash !== desiredHash) {
        history.replaceState(null, "", desiredHash);
      }
    }

    if (target === "theory" && options.expandHyb && theoryApi) {
      theoryApi.expandHyb(options.expandHyb);
    }

    if (!options.preserveScroll) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  function inspectGeometry(index) {
    labApi.inspectIndex(index);
    navigate("lab");
  }

  theoryApi = initTheoryAndHome({
    onNavigate: navigate,
    onInspectGeometry: inspectGeometry
  });

  initGeometrySection({ onInspectGeometry: inspectGeometry });
  initReferenceAndGlossary({ onInspectGeometry: inspectGeometry });
  initQuizSection({ onInspectGeometry: inspectGeometry, onNavigate: navigate });

  navController = initAnimatedNavigation({
    onSelectSection: (target) => navigate(target)
  });

  document.querySelectorAll("[data-go]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (el.tagName === "A") e.preventDefault();
      navigate(el.dataset.go);
    });
  });

  window.addEventListener("resize", () => {
    const activeBtn = document.querySelector(".nav-btn.on");
    const navTabs = activeBtn?.parentElement;
    if (activeBtn && navTabs && navTabs.scrollWidth > navTabs.clientWidth) {
      const left = activeBtn.offsetLeft - navTabs.clientWidth / 2 + activeBtn.offsetWidth / 2;
      navTabs.scrollTo({ left: Math.max(0, left), behavior: "auto" });
    }
  });

  window.addEventListener("hashchange", () => {
    const raw = window.location.hash.replace(/^#/, "").trim();
    if (VALID_SECTIONS.has(raw)) {
      navigate(raw, { skipHash: true });
    }
  });

  const initialHash = window.location.hash.replace(/^#/, "").trim();
  navigate(VALID_SECTIONS.has(initialHash) ? initialHash : "home", {
    skipHash: true,
    preserveScroll: true,
    skipEntrance: true
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}
