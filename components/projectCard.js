export function projectCard(project, index = 0) {
  const image = project.thumbnail || project.cover || "";
  return `<article class="project-card reveal" data-project-id="${escapeHTML(project.id)}" tabindex="0" role="button" aria-label="View ${escapeHTML(project.title)} project">
    <div class="project-card__visual">
      <img src="${escapeHTML(image)}" alt="${escapeHTML(project.imageAlt || project.title)}" loading="${index < 3 ? "eager" : "lazy"}">
      <div class="project-card__overlay"><span>${escapeHTML(project.category || "Concept art")}</span><b><span class="project-card__overlay-action">Explore</span> project ↗</b></div>
    </div>
    <div class="project-card__meta">
      <div><h3 class="project-card__title">${escapeHTML(project.title)}</h3><span class="project-card__category">${escapeHTML(project.category || "")}</span></div>
      <span class="project-card__year">${escapeHTML(String(project.year || ""))}</span>
    </div>
  </article>`;
}
export function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}
