# Achmad Zulfikar Luthfi — Portfolio

Static site: `index.html`, `styles.css`, `main.js`. No build step, no dependencies.

## Edit text
All words live in `index.html` as plain HTML. Search for the sentence you want to change and edit it. Each section is marked with a comment like `<!-- ============ HERO ============ -->`.

## Swap images
Replace the files in `/images` with your own **using the same file names** (JPG). Sizes:
- `luthfi-portrait.jpg` — 800×1000 (hero photo)
- `og-image.jpg` — 1200×630 (preview when the link is shared)
- `<org>-1.jpg`, `<org>-2.jpg`… — 1200×800 (carousel cards). The full map is in a comment above the panels in `index.html`.

Keep each image under ~250 KB (use squoosh.app to compress). Then update the `alt="…"` text to describe the real photo.

Replace `files/Achmad-Zulfikar-Luthfi-CV.pdf` with your real CV (same name).

## Add a new organisation
1. In `index.html`, copy one `<li>` in `<ul class="folders">`, change `href="#newid"`, the colours `--g1/--g2`, number and name.
2. Copy one whole `<article class="panel" …>` block, set `id="newid"`, the same colours, a unique `aria-labelledby`/`h2 id`, then the text and cards.
3. Update the card counter text (`01 / 0N`) — the script corrects it automatically anyway.
4. Add images `images/newid-1.jpg` etc.

## Redeploy
Netlify redeploys automatically whenever you push to GitHub:
```
git add .
git commit -m "Update portfolio"
git push
```

## Skills used to build this
- Built-in Claude Code skills available in this workspace: `gsap-web`, `accessible-animation`, `micro-interaction` (conventions: CSS sticky stacking, ease-out 300–600 ms, reduced-motion fallback). GSAP was not needed in the end — the stacking effect is pure CSS + a ~40-line scroll handler, which is lighter for Lighthouse.
- Installed from GitHub into `.claude/skills/` after a file review:
  - `frontend-design` — anthropics/skills (official)
  - `hallmark` — Nutlope/hallmark (removed its install/hook scripts, which edit Claude settings, and `imagegen.mjs`, which sends prompts to an external image API)
  - `seo-audit`, `ai-seo`, `schema` — coreyhaines31/marketingskills (`ai-seo` led to adding `llms.txt`)
  - `ui-ux-pro-max` — nextlevelbuilder/ui-ux-pro-max-skill (local Python search only; its pre-delivery checklist was run against this site)
- Skipped: uxuiprinciples/agent-skills — it asks for an API key and sends interface descriptions to an external API.
