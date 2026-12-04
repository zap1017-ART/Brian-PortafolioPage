// Supabase Storage configuration for the `portafolio` bucket
export const SUPABASE_CONFIG = {
  projectRef: "ucodpqrfyyvftfbxywcx",
  url: "https://ucodpqrfyyvftfbxywcx.supabase.co",
  // Publishable key for browser-side, read-only bucket listing
  publishableKey: "sb_publishable_qm3LDklo_WnYrT-8IqRBKw_0ZM9pIc7",
  bucket: "portafolio"
};

const IMAGE_EXTENSIONS = /\.(png|jpe?g|webp|gif|avif|svg)$/i;

/**
 * Builds the public object URL for a file stored inside the `portafolio` bucket.
 */
export function getSupabasePublicUrl(objectPath) {
  if (!objectPath) return "";
  if (/^https?:\/\//i.test(objectPath) || objectPath.startsWith("./")) {
    return objectPath;
  }
  const cleanPath = String(objectPath)
    .replace(/^\/+/, "")
    .split("/")
    .map(segment => encodeURIComponent(segment))
    .join("/");
  return `${SUPABASE_CONFIG.url}/storage/v1/object/public/${SUPABASE_CONFIG.bucket}/${cleanPath}`;
}

/**
 * Normalizes a file name into a clean display title (e.g., "01_ashen-guard.png" -> "Ashen Guard").
 */
export function formatAssetTitle(fileName = "") {
  return fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/^\d+[-_\s]*/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, char => char.toUpperCase())
    .trim() || "Portfolio Study";
}

/**
 * Maps folder names inside the `portafolio` bucket to the Works page filter categories.
 */
export function mapFolderToCategory(folderName = "") {
  const key = folderName.trim().toLowerCase();
  if (!key) return "Character Design";
  const topFolder = key.split("/")[0];
  if (topFolder === "3d") return "3D";
  if (topFolder.includes("char")) return "Character Design";
  if (topFolder.includes("prop")) return "Prop Design";
  if (topFolder.includes("illus") || topFolder.includes("visual")) return "Illustration";
  return "Other";
}

/**
 * Lists objects inside a folder of the public Supabase Storage bucket via Storage REST API.
 */
async function listBucketPrefix(prefix = "") {
  const endpoint = `${SUPABASE_CONFIG.url}/storage/v1/object/list/${SUPABASE_CONFIG.bucket}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_CONFIG.publishableKey
    },
    body: JSON.stringify({
      prefix,
      limit: 100,
      offset: 0,
      sortBy: { column: "name", order: "asc" }
    })
  });

  if (!response.ok) {
    throw new Error(`Supabase Storage list failed (${response.status})`);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

function addPortfolioWork(file, objectPath, categoryFolder, collected) {
  const category = mapFolderToCategory(categoryFolder);
  const publicUrl = getSupabasePublicUrl(objectPath);
  const title = formatAssetTitle(file.name);
  collected.push({
    id: `sb-${objectPath.replace(/[^a-zA-Z0-9_-]/g, "-")}`,
    title,
    category,
    year: file.created_at ? new Date(file.created_at).getFullYear() : 2026,
    description: `${title} — original artwork hosted in Supabase Storage${categoryFolder ? ` (${categoryFolder})` : ""}.`,
    role: category,
    thumbnail: publicUrl,
    cover: publicUrl,
    featured: collected.length < 3,
    tags: [category, "Portfolio"],
    imageAlt: title,
    storagePath: objectPath
  });
}

async function collectFolderImages(prefix, categoryFolder, collected) {
  const entries = await listBucketPrefix(prefix);

  for (const entry of entries) {
    if (!entry || !entry.name || entry.name === ".emptyFolderPlaceholder") continue;

    const entryName = entry.name.replace(/\/+$/, "");
    const objectPath = `${prefix}/${entryName}`;
    const isFolder = entry.id === null || !entry.metadata;
    if (isFolder) {
      await collectFolderImages(objectPath, categoryFolder, collected);
    } else if (IMAGE_EXTENSIONS.test(entryName)) {
      addPortfolioWork(entry, objectPath, categoryFolder, collected);
    }
  }
}

/**
 * Fetches image files from the root and recursively nested folders in the `portafolio` bucket.
 */
export async function fetchSupabasePortfolioWorks() {
  const rootEntries = await listBucketPrefix("");
  const collected = [];

  for (const entry of rootEntries) {
    if (!entry || !entry.name || entry.name === ".emptyFolderPlaceholder") continue;

    // Folder entries in Supabase Storage list API have id === null or no metadata
    const isFolder = entry.id === null || !entry.metadata;
    if (isFolder) {
      const folderName = entry.name.replace(/\/+$/, "");
      await collectFolderImages(folderName, folderName, collected);
    } else if (IMAGE_EXTENSIONS.test(entry.name)) {
      addPortfolioWork(entry, entry.name, "", collected);
    }
  }

  return collected;
}
