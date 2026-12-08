# Datacrafter portfolio

Static portfolio site for Mehrab Atik (Datacrafter). Plain HTML, CSS and JavaScript: no build step, no framework, no server.

## Structure

```
index.html        page shell: navigation, footer, SEO metadata
css/site.css      all styles (light and dark themes)
js/config.js      contact details and integrations (edit this first)
js/projects.js    all project and case-study content
js/app.js         routing, rendering, filters, contact form, GitHub metadata
assets/           real charts exported from project notebooks (WebP)
```

Routes use the URL hash, so every page works on any static host:
`#home`, `#projects`, `#p-<project id>` (case study), and home sections `#expertise`, `#approach`, `#about`, `#contact`.

## Run locally

```bash
cd datacrafter-site
python -m http.server 8000
# open http://localhost:8000
```

Opening index.html straight from the file system also works in most browsers.

## Deploy to GitHub Pages (free)

1. Create a public repo, e.g. `ipedatacrafter.github.io` (that name gives you https://ipedatacrafter.github.io).
2. Upload everything in this folder to the repo root, keeping the folders.
3. Repo Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`. Save.
4. After about a minute the site is live. A custom domain can be added in the same Pages settings.

Netlify or Cloudflare Pages work the same way: drag the folder in, with no build command.

## Turn on the contact form

The form does not send anything until you connect it, and it says so to visitors.

1. Create a free form at https://formspree.io and copy its endpoint (looks like `https://formspree.io/f/abcdwxyz`).
2. Put it in `js/config.js` as `formEndpoint`.
3. Submit a test message from the live site and confirm it reaches your inbox.

The form posts JSON. If sending fails, visitors see the error and a button to copy their message.

## Add or update a project

1. Open `js/projects.js` and copy an existing project object.
2. Give it a unique `id` (lowercase, hyphens). Its case study will live at `#p-<id>`.
3. Set `repo` to the exact GitHub repository name and `repoPublic` to `true` or `false`.
4. Pick `categories` from the list at the top of the file. Categories with no projects are hidden automatically.
5. For a card only, fill `problem`, `summary`, `tech` and `visual`. For a case study, also add `featured: true` and a `case` object.
6. Label every result honestly: `measured` (your code produced the number), `finding` (read from your analysis), `benefit` (how it could help, not a claim) or `illustrative` (demo or synthetic).
7. Visuals: put real chart exports in `assets/` and use `kind: "image"`. Without a screenshot, use `kind: "structure"` (report pages and visuals) or `kind: "flow"` (workflow steps). These are labelled as diagrams, never as screenshots.

### Getting real charts out of a notebook

```python
import json, base64
nb = json.load(open("notebook.ipynb"))
n = 0
for cell in nb["cells"]:
    for out in cell.get("outputs", []):
        png = out.get("data", {}).get("image/png")
        if png:
            n += 1
            open(f"chart_{n:02d}.png", "wb").write(base64.b64decode(png))
```

Convert to WebP (smaller files) before adding to `assets/`.

## GitHub metadata

With `liveGithub: true`, the projects page asks the public GitHub API for each repo's last-update date. No token is used or needed (the unauthenticated limit is 60 requests per hour per visitor, and the site makes one). If the request fails, the snapshot dates in `projects.js` are shown and labelled as a snapshot. Never put a GitHub token in these files: everything here is public.

## Pre-publish checklist

- Every GitHub link opens the right repo (renamed repos redirect, but update the `repo` field anyway).
- No result appears that the repository can't back up.
- The site works at phone width (390px) with no sideways scrolling.
- The contact form sends a test message, or `formEndpoint` is still empty and the "not sent" notice shows.
