import { renderHeader, initHeader } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { projectCard } from "../components/projectCard.js";
import { initProjectModal } from "../components/projectModal.js";
import { initReveal } from "../components/reveal.js";
import { initScrollGradient } from "../components/scrollGradient.js";
import { getFeaturedProjects } from "../services/projectService.js";

document.getElementById("site-header").innerHTML = renderHeader("home");
document.getElementById("site-footer").innerHTML = renderFooter();
initHeader();
initScrollGradient(".hero, .statement");

function createModalRoot() {
  const root = document.createElement("div");
  root.id = "project-modal-root";
  document.body.append(root);
  return root;
}

const target = document.getElementById("featured-projects");
try {
  const projects = await getFeaturedProjects();
  const featured = projects.slice(0, 3);
  target.innerHTML = featured.map(projectCard).join("") || '<p class="loading-state">No featured projects yet.</p>';
  target.querySelectorAll(".project-card").forEach(card => {
    const open = () => {
      const project = featured.find(item => item.id === card.dataset.projectId);
      if (project) initProjectModal(document.getElementById("project-modal-root") || createModalRoot(), project);
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });
} catch (error) {
  console.error(error);
  target.innerHTML = '<p class="loading-state">Unable to load projects. Please try again later.</p>';
}
initReveal();
