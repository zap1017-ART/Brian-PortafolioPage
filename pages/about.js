import { renderHeader, initHeader } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { initReveal } from "../components/reveal.js";
import { initScrollGradient } from "../components/scrollGradient.js";
import { initWaterInteraction } from "../components/waterInteraction.js";
import { getSiteInfo } from "../services/siteService.js";
import { getSupabasePublicUrl } from "../services/supabaseStorage.js";
import { initContactForm } from "../services/contactService.js";

document.getElementById("site-header").innerHTML = renderHeader("about");
document.getElementById("site-footer").innerHTML = renderFooter();
initHeader();
initScrollGradient(".contact");
initWaterInteraction(".about-hero");
initContactForm();

try {
  const site = await getSiteInfo();
  const portraitImg = document.querySelector(".about-hero__image img");
  if (portraitImg && site.artist?.portrait) {
    portraitImg.src = getSupabasePublicUrl(site.artist.portrait);
  }
  const email = site.artist?.email || site.socials?.email || "contact@example.com";
  const emailLink = document.getElementById("contact-email");
  emailLink.textContent = `${email} ↗`;
  emailLink.href = `mailto:${email}`;
  const socials = site.socials || {};
  const labels = { instagram: "Instagram ↗", artstation: "ArtStation ↗", behance: "Behance ↗" };
  document.getElementById("social-links").innerHTML = Object.entries(socials)
    .filter(([key,value]) => key !== "email" && value)
    .map(([key,value]) => `<a href="${value}" target="_blank" rel="noopener noreferrer">${labels[key] || `${key} ↗`}</a>`)
    .join("");
} catch (error) {
  console.error("Site information could not be loaded:", error);
}
initReveal();
