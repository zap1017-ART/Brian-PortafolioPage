// Central place for data access.
// DATA_SOURCE options:
// - "supabase": loads images from Supabase Storage bucket `portafolio` and merges/overrides `data/projects.json`
// - "json": loads exclusively from `data/projects.json`
// - "api": loads from a custom REST API at `API_BASE_URL`
const DATA_SOURCE = "supabase";
const API_BASE_URL = ""; // Example: "https://api.yoursite.com/v1"

async function requestJSON(path) {
  const url = DATA_SOURCE === "api" ? `${API_BASE_URL}${path}` : path;
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Request failed (${response.status}): ${url}`);
  return response.json();
}

export { requestJSON, DATA_SOURCE, API_BASE_URL };
