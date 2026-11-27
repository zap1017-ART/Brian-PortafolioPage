import { requestJSON } from "./api.js";

export async function getProjectCatalog() {
  const data = await requestJSON("./data/projects.json");
  return {
    projects: Array.isArray(data.projects) ? data.projects : [],
    archive: Array.isArray(data.archive) ? data.archive : []
  };
}
export async function getProjects() {
  const { projects } = await getProjectCatalog();
  return projects;
}
export async function getProjectById(id) {
  const projects = await getProjects();
  return projects.find(project => project.id === id) || null;
}
export async function getFeaturedProjects() {
  const projects = await getProjects();
  return projects.filter(project => project.featured);
}
