export function renderFooter() {
  const year = new Date().getFullYear();
  return `<footer class="site-footer"><div class="footer-inner">
    <a class="footer-brand" href="./index.html">BRIAN <em>&amp;</em> CHANG</a>
    <span class="footer-note">Character concept art / Visual development</span>
    <span class="footer-note">© ${year} — Under the same sky</span>
    <a class="footer-top" href="#top">Back to top ↑</a>
  </div></footer>`;
}
