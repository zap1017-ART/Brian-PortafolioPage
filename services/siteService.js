import { requestJSON } from "./api.js";

export async function getSiteInfo() {
  return requestJSON("./data/site.json");
}
export async function getLogo() {
  const site = await getSiteInfo();
  return site.artist?.logo || "./assets/logos/logo.svg";
}
export async function getSocialLinks() {
  const site = await getSiteInfo();
  return site.socials || {};
}
