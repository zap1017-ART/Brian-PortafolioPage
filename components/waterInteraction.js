export function initWaterInteraction(selector) {
  const section = document.querySelector(selector);
  if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let targetX = 0.75;
  let targetY = 0.28;
  let currentX = targetX;
  let currentY = targetY;
  let rafId = null;

  const updateWater = () => {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;

    section.style.setProperty("--water-x", `${(((currentX + 0.24) / 1.48) * 100).toFixed(2)}%`);
    section.style.setProperty("--water-y", `${(((currentY + 0.24) / 1.48) * 100).toFixed(2)}%`);
    section.style.setProperty("--water-mirror-x", `${(((1 - currentX + 0.24) / 1.48) * 100).toFixed(2)}%`);
    section.style.setProperty("--water-mirror-y", `${(((1 - currentY + 0.24) / 1.48) * 100).toFixed(2)}%`);
    section.style.setProperty("--water-wake-x", `${(((currentX + 0.4) / 1.8) * 100).toFixed(2)}%`);
    section.style.setProperty("--water-wake-y", `${(((currentY + 0.4) / 1.8) * 100).toFixed(2)}%`);
    const shiftX = (currentX - 0.75) * 54;
    const shiftY = (currentY - 0.28) * 42;
    section.style.setProperty("--water-shift-x", `${shiftX.toFixed(1)}px`);
    section.style.setProperty("--water-shift-y", `${shiftY.toFixed(1)}px`);
    section.style.setProperty("--water-counter-shift-x", `${(shiftX * -0.65).toFixed(1)}px`);
    section.style.setProperty("--water-counter-shift-y", `${(shiftY * -0.65).toFixed(1)}px`);

    if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
      rafId = window.requestAnimationFrame(updateWater);
    } else {
      rafId = null;
    }
  };

  const moveWater = (x, y) => {
    const pointerX = Math.min(Math.max(x, 0), 1);
    const pointerY = Math.min(Math.max(y, 0), 1);
    targetX = 0.75 + (pointerX - 0.5) * 0.34;
    targetY = 0.28 + (pointerY - 0.5) * 0.3;
    if (!rafId) {
      rafId = window.requestAnimationFrame(updateWater);
    }
  };

  section.addEventListener("pointermove", event => {
    const bounds = section.getBoundingClientRect();
    moveWater(
      (event.clientX - bounds.left) / bounds.width,
      (event.clientY - bounds.top) / bounds.height
    );
  });

  section.addEventListener("pointerdown", event => {
    const bounds = section.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "water-ripple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.left = `${event.clientX - bounds.left}px`;
    ripple.style.top = `${event.clientY - bounds.top}px`;
    section.append(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  });

  section.addEventListener("pointerleave", () => moveWater(0.5, 0.5));
}
