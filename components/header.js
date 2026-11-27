export function renderHeader(activePage = "home") {
  const links = [
    ["home", "Home", "./index.html"],
    ["projects", "Works", "./projects.html"],
    ["about", "About Me", "./about.html"]
  ];
  const nav = links.map(([key,label,url]) =>
    `<a href="${url}" ${key === activePage ? 'aria-current="page"' : ""}>${label}</a>`
  ).join("");
  return `
    <header class="site-header" id="site-header-inner">
      <div class="header-inner">
        <a class="brand" href="./index.html" aria-label="Brian Chang home">BRIAN<span>&amp;</span>CHANG</a>
        <button class="menu-toggle" id="menu-toggle" aria-label="Open navigation" aria-expanded="false">☰</button>
        <nav class="nav" id="main-nav" aria-label="Main navigation">${nav}</nav>
      </div>
    </header>`;
}

export function initHeader() {
  const header = document.querySelector(".site-header");
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  if (!header) return;

  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  update();
  window.addEventListener("scroll", update, { passive: true });

  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    toggle.textContent = open ? "×" : "☰";
    document.body.classList.toggle("is-menu-open", open);
  });

  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    document.body.classList.remove("is-menu-open");
    toggle?.setAttribute("aria-expanded", "false");
    if (toggle) toggle.textContent = "☰";
  }));
}
