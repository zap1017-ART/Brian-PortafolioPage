import { requestJSON, DATA_SOURCE } from "./api.js";
import {
  fetchSupabasePortfolioWorks,
  getSupabasePublicUrl
} from "./supabaseStorage.js";

function normalizeProjectImages(project) {
  const thumbSource = project.supabasePath || project.thumbnail || project.cover || "";
  const coverSource = project.supabasePath || project.cover || project.thumbnail || "";
  return {
    ...project,
    thumbnail: getSupabasePublicUrl(thumbSource),
    cover: getSupabasePublicUrl(coverSource)
  };
}

export async function getProjectCatalog() {
  const localData = await requestJSON("./data/projects.json");
  const localProjects = (Array.isArray(localData.projects) ? localData.projects : []).map(
    normalizeProjectImages
  );
  const localArchive = (Array.isArray(localData.archive) ? localData.archive : []).map(
    normalizeProjectImages
  );

  if (DATA_SOURCE !== "supabase") {
    return { projects: localProjects, archive: localArchive };
  }

  try {
    const bucketWorks = await fetchSupabasePortfolioWorks();
    if (bucketWorks.length > 0) {
      // Match any local metadata overrides by filename/storagePath if configured in projects.json
      const byPath = new Map(
        [...localProjects, ...localArchive]
          .filter(item => item.supabasePath)
          .map(item => [item.supabasePath.replace(/^\/+/, ""), item])
      );

      const merged = bucketWorks.map(work => {
        const override = byPath.get(work.storagePath);
        return override
          ? {
              ...work,
              ...override,
              thumbnail: work.thumbnail,
              cover: work.cover
            }
          : work;
      });

      // Keep first 9 items in primary gallery and any additional items in the "Load more" archive
      return {
        projects: merged.slice(0, 9),
        archive: merged.slice(9)
      };
    }
  } catch (err) {
    console.warn(
      "Supabase Storage list fallback — ensure the `portafolio` bucket is Public or has a SELECT policy on storage.objects:",
      err
    );
  }

  return { projects: localProjects, archive: localArchive };
}

export async function getProjects() {
  const { projects } = await getProjectCatalog();
  return projects;
}

export async function getProjectById(id) {
  const { projects, archive } = await getProjectCatalog();
  return [...projects, ...archive].find(project => project.id === id) || null;
}

export async function getFeaturedProjects() {
  const projects = await getProjects();
  const featured = projects.filter(project => project.featured);
  return featured.length ? featured : projects.slice(0, 3);
}
