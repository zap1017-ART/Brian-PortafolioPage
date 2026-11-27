import { renderHeader, initHeader } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { escapeHTML } from "../components/projectCard.js";
import { initProjectModal } from "../components/projectModal.js";
import { initReveal } from "../components/reveal.js";
import { getProjectCatalog } from "../services/projectService.js";

document.getElementById("site-header").innerHTML = renderHeader("projects");
document.getElementById("site-footer").innerHTML = renderFooter();
initHeader();

const cols = [
  document.getElementById("works-col-0"),
  document.getElementById("works-col-1"),
  document.getElementById("works-col-2")
];
const modalRoot = document.getElementById("project-modal-root");
const loadMoreBtn = document.getElementById("load-more-works");
const loadMoreRow = document.getElementById("works-loadmore-row");
const statementTitle = document.getElementById("kinetic-statement");

let allProjects = [];
let extendedStudies = [];
let activeFilter = "";
let expandedArchive = false;

function renderWorkTile(project, index) {
  const image = project.thumbnail || project.cover || "";
  return `
    <article class="work-tile" data-project-id="${escapeHTML(project.id)}" tabindex="0" role="button" aria-label="View ${escapeHTML(project.title)}">
      <div class="work-tile__media">
        <img src="${escapeHTML(image)}" alt="${escapeHTML(project.imageAlt || project.title)}" loading="${index < 6 ? "eager" : "lazy"}">
        <div class="work-tile__caption">
          <div>
            <h3 class="work-tile__title">${escapeHTML(project.title)}</h3>
            <span class="work-tile__meta">${escapeHTML(project.category || "Concept Art")}</span>
          </div>
          <span class="work-tile__year">${escapeHTML(String(project.year || ""))}</span>
        </div>
      </div>
    </article>`;
}

function getCurrentPool() {
  const basePool = expandedArchive ? [...allProjects, ...extendedStudies] : [...allProjects];
  return basePool.filter(project => project.category === activeFilter);
}

function renderColumns() {
  const visible = getCurrentPool();
  cols.forEach(col => {
    if (col) col.innerHTML = "";
  });

  if (loadMoreRow) {
    loadMoreRow.hidden =
      !activeFilter || !extendedStudies.some(project => project.category === activeFilter);
  }

  if (!activeFilter || !visible.length) {
    if (cols[1]) {
      const message = activeFilter
        ? "No works in this category yet."
        : "Choose a category to view works.";
      cols[1].innerHTML = `<p class="loading-state" style="text-align:center;">${message}</p>`;
    }
    return;
  }

  // Distribute items across the 3 architectural columns
  visible.forEach((project, idx) => {
    const targetCol = cols[idx % 3];
    if (targetCol) {
      targetCol.insertAdjacentHTML("beforeend", renderWorkTile(project, idx));
    }
  });

  // Bind click & keyboard modal events
  document.querySelectorAll(".work-tile").forEach(tile => {
    const open = () => {
      const pool = getCurrentPool();
      const project = pool.find(item => item.id === tile.dataset.projectId);
      if (project) initProjectModal(modalRoot, project);
    };
    tile.addEventListener("click", open);
    tile.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });

  observeTiles();
}

// Smooth entrance reveal for tiles as they enter viewport
let tileObserver = null;
function observeTiles() {
  if (tileObserver) tileObserver.disconnect();
  const tiles = document.querySelectorAll(".work-tile");
  if (!("IntersectionObserver" in window)) {
    tiles.forEach(t => t.classList.add("is-inview"));
    return;
  }
  tileObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
          tileObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );
  tiles.forEach(t => tileObserver.observe(t));
}

// Bidirectional 3-Column Scroll Parallax Engine (matches video's differential column velocity)
function initColumnParallax() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  let currentY = window.scrollY;
  let targetY = currentY;
  let rafId = null;

  const tick = () => {
    currentY += (targetY - currentY) * 0.12;
    const isDesktop = window.innerWidth > 900;

    cols.forEach(col => {
      if (!col) return;
      if (!isDesktop) {
        col.style.transform = "translate3d(0, 0, 0)";
        return;
      }
      const speed = parseFloat(col.dataset.parallaxSpeed || "0");
      const rect = col.getBoundingClientRect();
      const viewportCenter = window.innerHeight * 0.5;
      const offsetFromCenter = rect.top - viewportCenter;
      const translateY = Math.max(Math.min(offsetFromCenter * speed, 90), -90);
      col.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
    });

    // Kinetic bottom statement reveal ("WE DESIGN" slides up as user reaches bottom)
    if (statementTitle) {
      const sRect = statementTitle.getBoundingClientRect();
      if (sRect.top < window.innerHeight * 0.88) {
        statementTitle.classList.add("is-revealed");
      }
    }

    if (Math.abs(targetY - currentY) > 0.15) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      targetY = window.scrollY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", () => {
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  });

  tick();
}

// Load Projects & Wire Interactions
try {
  const catalog = await getProjectCatalog();
  allProjects = catalog.projects;
  extendedStudies = catalog.archive;
  renderColumns();
  initColumnParallax();
} catch (error) {
  console.error(error);
  if (cols[1]) {
    cols[1].innerHTML = '<p class="loading-state">Unable to load works. Please try again later.</p>';
  }
}

document.getElementById("project-filters")?.addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  const updateFilter = () => {
    activeFilter = button.dataset.filter;
    document.getElementById("project-filters").classList.add("is-compact");
    document.querySelectorAll(".filter-button").forEach(item => {
      item.classList.toggle("is-active", item === button);
    });
    renderColumns();
  };

  if (
    typeof document.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    updateFilter();
    return;
  }

  document.startViewTransition(updateFilter);
});

function toggleArchive() {
  const updateArchive = () => {
    expandedArchive = !expandedArchive;
    renderColumns();
    const label = loadMoreBtn.querySelector("span");
    if (label) label.textContent = expandedArchive ? "See less" : "Load more";
  };

  if (
    typeof document.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    updateArchive();
    return;
  }

  document.startViewTransition(updateArchive);
}

loadMoreBtn?.addEventListener("click", () => {
  toggleArchive();
});

initReveal();
