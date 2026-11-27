export function initScrollGradient(selector) {
  const sections = document.querySelectorAll(selector);
  if (!sections.length) return;

  let targetScrollY = window.scrollY;
  let currentScrollY = targetScrollY;
  let rafId = null;

  const update = () => {
    currentScrollY += (targetScrollY - currentScrollY) * 0.1;

    sections.forEach(section => {
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      const sectionHeight = Math.max(section.offsetHeight, 1);
      const viewportHeight = Math.max(window.innerHeight, 1);
      const scrollPosition = section.classList.contains("hero")
        ? currentScrollY
        : ((currentScrollY + viewportHeight - sectionTop) /
            (viewportHeight + sectionHeight)) *
          sectionHeight *
          1.4;
      const scrollDistance = Math.min(
        Math.max(scrollPosition, 0),
        sectionHeight * 1.4
      );
      const progress = scrollDistance / sectionHeight;

      const orb1X = 72 - progress * 34;
      const orb1Y = 26 + progress * 48;
      const orb2X = 24 + progress * 38;
      const orb2Y = 74 - progress * 44;
      const orb3X = 54 - progress * 18;
      const orb3Y = 52 + progress * 26;

      section.style.setProperty("--scroll-progress", progress.toFixed(4));
      section.style.setProperty("--scroll-y", `${scrollDistance.toFixed(1)}px`);
      section.style.setProperty("--orb-1-x", `${orb1X.toFixed(2)}%`);
      section.style.setProperty("--orb-1-y", `${orb1Y.toFixed(2)}%`);
      section.style.setProperty("--orb-2-x", `${orb2X.toFixed(2)}%`);
      section.style.setProperty("--orb-2-y", `${orb2Y.toFixed(2)}%`);
      section.style.setProperty("--orb-3-x", `${orb3X.toFixed(2)}%`);
      section.style.setProperty("--orb-3-y", `${orb3Y.toFixed(2)}%`);
    });

    if (Math.abs(targetScrollY - currentScrollY) > 0.1) {
      rafId = window.requestAnimationFrame(update);
    } else {
      rafId = null;
    }
  };

  const requestUpdate = () => {
    targetScrollY = window.scrollY;
    if (!rafId) {
      rafId = window.requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  update();
}
