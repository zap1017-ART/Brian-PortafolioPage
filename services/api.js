// Central place for data access. Switch DATA_SOURCE to "api" when a backend is available.
const DATA_SOURCE = "json";
const API_BASE_URL = ""; // Example: "https://api.yoursite.com/v1"

async function requestJSON(path) {
  const url = DATA_SOURCE === "api" ? `${API_BASE_URL}${path}` : path;
  const response = await fetch(url, { headers: { "Accept": "application/json" } });
  if (!response.ok) throw new Error(`Request failed (${response.status}): ${url}`);
  return response.json();
}
export { requestJSON, DATA_SOURCE, API_BASE_URL };
