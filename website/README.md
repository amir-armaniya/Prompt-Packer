# Prompt Packer MCP — Website

The marketing/landing site for **Prompt Packer MCP**, deployed free on
[Cloudflare Pages](https://pages.cloudflare.com/).

Built as a fast, dependency-free static site (plain HTML/CSS/JS) so it loads
instantly and costs nothing to host.

```
website/
├── index.html        # Landing page markup
├── styles.css        # Dark theme, brand palette, responsive
├── script.js         # Typing demo, tabs, mobile nav, scroll reveal
├── _headers          # Cloudflare Pages security + cache headers
├── _redirects        # Cloudflare Pages redirects (empty placeholder)
├── wrangler.toml     # Optional: deploy via Wrangler CLI
└── assets/
    └── logo.png      # Prompt Packer logo
```

## Run locally

No build step. Just serve the folder:

```bash
# Option A — Python (no install)
python3 -m http.server 8080

# Option B — Wrangler (matches the production environment)
npx wrangler pages dev .

# Option C — any static file server (live-server, caddy, etc.)
```

Then open <http://localhost:8080>.

## Deploy to Cloudflare Pages (free)

### Option 1 — Git integration (recommended, auto-deploys on push)

1. Push this `website/` folder to a GitHub repo (e.g. `amir-armaniya/Prompt-Packer-mcp`).
2. Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Pick the repo. Set:
   - **Build command:** *(leave empty)*
   - **Build output directory:** `website`
   - **Root directory:** `/`
4. **Save and Deploy.** Done. Every `git push` redeploys automatically.
5. (Optional) Add a custom domain under **Custom domains** (e.g. `promptpacker.dev`).

### Option 2 — Direct upload (fastest, no Git)

1. Cloudflare Dashboard → **Workers & Pages → Create → Pages → Direct Upload**.
2. Project name: `prompt-packer`.
3. Drag-and-drop the `website/` folder contents. **Deploy.**

### Option 3 — Wrangler CLI

```bash
cd website
npx wrangler login            # first time only
npx wrangler pages deploy . --project-name=prompt-packer
```

## Editing content

All copy lives in `index.html`. Common edits:

| What | Where |
|------|-------|
| Hero headline / subtitle | `.hero__title`, `.hero__subtitle` |
| Feature cards | `.features` |
| Templates grid | `.templates` |
| Pricing tiers | `.pricing` |
| FAQ | `.faq` (uses native `<details>`) |
| Install config snippets | `configs` object in `script.js` |
| Brand colors | `:root` variables at top of `styles.css` |
| Demo phrases | `PHRASES` / `OUTPUTS` arrays in `script.js` |

## License

MIT — same as the main project.
