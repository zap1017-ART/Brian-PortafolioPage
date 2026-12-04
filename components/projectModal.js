import { escapeHTML } from "./projectCard.js";

export function renderProjectModal(project) {
  const images = Array.isArray(project.images) && project.images.length
    ? project.images
    : [{
        src: project.cover || project.thumbnail || "",
        alt: project.imageAlt || project.title
      }];
  const isGallery = images.length > 1;
  const tags = (project.tags || []).map(tag => `<span>${escapeHTML(tag)}</span>`).join("");
  return `<div class="project-modal is-open${isGallery ? " project-modal--gallery" : ""}" role="dialog" aria-modal="true" aria-label="${escapeHTML(project.title)} project details">
    <div class="project-modal__panel${isGallery ? " project-modal__panel--gallery" : ""}">
      <button class="project-modal__close" aria-label="Close project details">×</button>
      <div class="project-modal__image">
        <img src="${escapeHTML(images[0].src || "")}" alt="${escapeHTML(images[0].alt || project.title)}">
        ${isGallery ? `<button class="project-modal__gallery-control project-modal__gallery-control--previous" type="button" data-gallery-previous aria-label="Previous image">‹</button>
        <span class="project-modal__gallery-count" data-gallery-count aria-live="polite">1 / ${images.length}</span>
        <button class="project-modal__gallery-control project-modal__gallery-control--next" type="button" data-gallery-next aria-label="Next image">›</button>` : ""}
      </div>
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
  const images = Array.isArray(project.images) && project.images.length
    ? project.images
    : [{
        src: project.cover || project.thumbnail || "",
        alt: project.imageAlt || project.title
      }];
  const image = root.querySelector(".project-modal__image img");
  const imageCount = root.querySelector("[data-gallery-count]");
  let currentIndex = 0;
  const updateImage = () => {
    const currentImage = images[currentIndex];
    if (!image || !currentImage) return;
    image.src = currentImage.src || "";
    image.alt = currentImage.alt || project.title;
    if (imageCount) imageCount.textContent = `${currentIndex + 1} / ${images.length}`;
  };
  const close = () => {
    document.removeEventListener("keydown", onKeyDown);
    modal?.classList.remove("is-open");
    setTimeout(() => root.replaceChildren(), 300);
  };
  const onKeyDown = event => {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (images.length < 2) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      currentIndex = (currentIndex - 1 + images.length) % images.length;
      updateImage();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      currentIndex = (currentIndex + 1) % images.length;
      updateImage();
    }
  };

  root.querySelector("[data-gallery-previous]")?.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    updateImage();
  });
  root.querySelector("[data-gallery-next]")?.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % images.length;
    updateImage();
  });
  root.querySelector(".project-modal__close")?.addEventListener("click", close);
  modal?.addEventListener("click", event => { if (event.target === modal) close(); });
  document.addEventListener("keydown", onKeyDown);
  root.querySelector(".project-modal__close")?.focus();
}
