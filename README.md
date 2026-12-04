# Brian Chang — Character Concept Art Portfolio

A responsive three-page portfolio built with HTML5, CSS3 and Vanilla JavaScript (ES modules). No frontend framework is required.

## Pages
- `index.html` — Home, introduction and featured work.
- `projects.html` — Project gallery, category filters and project detail modal.
- `about.html` — Artist profile, focus areas and contact links.

## Run locally
Because the project loads JSON using `fetch()`, do not open the HTML files directly with `file://`.

1. Extract the ZIP.
2. Open the project folder in VS Code.
3. Run `index.html` with the Live Server extension, or use another local static server.
4. Visit the local URL shown by your server.

Alternative with Python installed:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000`.

## Update portfolio content
- Edit `data/projects.json` to add, remove or update featured projects and archive works.
- Edit `data/site.json` to update the artist name, email and social links.
- Place image assets in `assets/images/` and update the corresponding paths in the JSON.
- Replace `assets/logos/logo.svg` with the final logo if desired.

## Quick visual and text edits
- **Colors:** edit the palette in `styles/variables.css`. The `*-rgb` companions keep tinted gradients and overlays matched to their base colors.
- **Fonts:** change the `--font-*` tokens in `styles/variables.css`.
- **Home sections:** edit the hero, introduction, selected-work heading and closing statement in `index.html`.
- **About sections:** edit the biography, experience cards and contact text in `about.html`.
- **About hero background:** adjust its cursor-reactive styling and click ripple in `pages/about.css` and `components/waterInteraction.js`; interaction is disabled for reduced-motion preferences.
- **Works labels:** edit the category buttons and closing statement in `projects.html`.
- **Scroll-reactive backgrounds:** sections using `scroll-gradient` share the effect in `components/scrollGradient.js`; `scroll-gradient--subtle` dims it.
- **Work details:** edit either the `projects` or `archive` list in `data/projects.json`. Keep each work's `category` in sync with a filter label in `projects.html`.
- **Contact details:** edit `data/site.json`.
- **New font files:** if you use a font not already loaded, update the Google Fonts link in each page's `<head>` as well as its `--font-*` token in `styles/variables.css`.

The current artwork SVGs are visual placeholders and should be replaced with the artist's own work before publishing.

## API-ready architecture
All data access is centralized in `services/`.
- `services/api.js` contains the data-source switch and API base URL.
- `services/projectService.js` exposes `getProjects()`, `getProjectById()` and `getFeaturedProjects()`.
- `services/siteService.js` exposes `getSiteInfo()`, `getLogo()` and `getSocialLinks()`.

The current source is local JSON (`DATA_SOURCE = "json"`). When an API is ready, set the source to `"api"`, configure `API_BASE_URL`, and adapt endpoint paths/response shapes in the service layer. UI components should continue receiving plain JavaScript objects.

## Architecture
- `pages/` — page-specific JavaScript and CSS.
- `components/` — reusable header, footer, project card, modal and reveal behavior.
- `services/` — data-access layer.
- `data/` — dummy JSON content.
- `styles/` — shared design tokens, global styles and component styles.
- `assets/` — local placeholder art and logo.

## Notes
- Google Fonts are loaded online; local fallbacks are provided.
- Responsive layouts, keyboard activation for project cards, focus states and reduced-motion preference are included.
- Contact and social URLs in `data/site.json` are sample values; replace them before launch.

## Contact form (Web3Forms)
The About page contact form uses `services/contactService.js` as an adapter to Web3Forms.

1. Create a form/access key at https://web3forms.com and verify the receiving email.
2. Replace `REPLACE_WITH_YOUR_WEB3FORMS_ACCESS_KEY` in `services/contactService.js` with your Access Key. This key is intended to be public for static websites.
3. In the Web3Forms dashboard, open the form's settings and **enable hCaptcha** so it is required server-side.
4. Keep the hCaptcha container (`.h-captcha[data-captcha="true"]`) and the Web3Forms client helper script in `about.html`.
5. Deploy, then test a successful submission and a submission without CAPTCHA.

Free plan protections used: Web3Forms server-side spam checks, hCaptcha, and a hidden honeypot. Domain restriction, Cloudflare Turnstile, and reCAPTCHA are not included in the Free plan according to the current Web3Forms pricing/docs. The adapter sends JSON via fetch and displays inline success/error states.

**Security note:** A client-side static site cannot keep its access key secret or implement reliable per-IP rate limiting. The access key is safe to expose by Web3Forms design, but configure hCaptcha as mandatory in the dashboard. Avoid collecting sensitive information through this form.

## Supabase Storage (`portafolio` bucket)
The portfolio is wired to load images directly from your Supabase project (`ucodpqrfyyvftfbxywcx`) and Storage bucket **`portafolio`** via `services/supabaseStorage.js`.

### How it works
1. **Automatic Bucket Discovery:** On load, `services/projectService.js` queries the `portafolio` bucket root and category subfolders:
   - `character-design/` → **Character Design**
   - `3d/` (including nested folders) → **3D**, grouped by subfolder in Works; clicking a group opens its full-resolution images with previous/next controls
   - `prop-design/` → **Prop Design**
   - `illustration/` → **Illustration**
   - `other/` (or root-level images) → **Other** / **Character Design**
2. **Automatic Titles & Public URLs:** File names like `01_ashen-guard.png` are automatically formatted into `"Ashen Guard"` and served from `https://ucodpqrfyyvftfbxywcx.supabase.co/storage/v1/object/public/portafolio/...`.
3. **Custom Metadata Overrides (Optional):** If you want custom descriptions, years, or tags for specific bucket images, add `"supabasePath": "character-design/my-art.png"` to an entry in `data/projects.json`.
4. **Supabase Bucket Policy Requirement:**
   - Make sure the **`portafolio`** bucket is set to **Public** in Supabase Storage (`Storage → portafolio → Edit bucket → Public bucket: ON`).
   - To allow the browser to auto-list uploaded images without manual JSON edits, add a **SELECT** policy on `storage.objects` for `bucket_id = 'portafolio'` (under `Storage → Policies`). If bucket listing is disabled, the site automatically falls back to `data/projects.json` (where you can still reference files via `"supabasePath"`).
