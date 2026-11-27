import { escapeHTML } from "./projectCard.js";

export function renderProjectModal(project) {
  const tags = (project.tags || []).map(tag => `<span>${escapeHTML(tag)}</span>`).join("");
  return `<div class="project-modal is-open" role="dialog" aria-modal="true" aria-label="${escapeHTML(project.title)} project details">
    <div class="project-modal__panel">
      <button class="project-modal__close" aria-label="Close project details">×</button>
      <div class="project-modal__image"><img src="${escapeHTML(project.cover || project.thumbnail || "")}" alt="${escapeHTML(project.imageAlt || project.title)}"></div>
      <div class="project-modal__content">
        <p class="eyebrow">${escapeHTML(project.category || "Concept art")} / ${escapeHTML(String(project.year || ""))}</p>
        <h2>${escapeHTML(project.title)}</h2>
        <p>${escapeHTML(project.description || "A character design exploration.")}</p>
        ${project.role ? `<p><strong>Focus:</strong> ${escapeHTML(project.role)}</p>` : ""}
        <div class="project-modal__tags">${tags}</div>
      </div>
    </div>
  </div>`;
}

export function initProjectModal(root, project) {
  root.innerHTML = renderProjectModal(project);
  const modal = root.querySelector(".project-modal");
  const close = () => { modal?.classList.remove("is-open"); setTimeout(() => root.replaceChildren(), 300); };
  root.querySelector(".project-modal__close")?.addEventListener("click", close);
  modal?.addEventListener("click", event => { if (event.target === modal) close(); });
  document.addEventListener("keydown", function onKey(event) {
    if (event.key === "Escape" && root.contains(modal)) { close(); document.removeEventListener("keydown", onKey); }
  });
  root.querySelector(".project-modal__close")?.focus();
}
