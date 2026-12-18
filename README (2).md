# FINIXX ZZZ STUDIO website

Static site: HTML5, CSS3, vanilla JS. No build step, no paid services.

```
finixx-zzz-studio/
├── index.html      # app shell (hash-routed pages)
├── 404.html        # custom 404 for GitHub Pages
├── style.css       # theme, layout, components
├── script.js       # config, product data, router, search, admin demo
├── assets/ (logo, icons, og-image)
└── README.md
```

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server 8000` in this folder and visit http://localhost:8000.

## Add real products
Edit the `DEMO` list in `script.js` (set `status:"released"` and a real `url`). The admin page only saves in your own browser.

## Publish free on GitHub Pages
1. Create a GitHub repo and upload all files (keep them in the repo root).
2. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Your site appears at `https://USERNAME.github.io/REPO/` within a few minutes.

## Custom domain later
1. Buy a domain. In Settings → Pages → Custom domain, enter it (e.g. `www.yourdomain.com`).
2. At your DNS provider add a CNAME record: `www` → `USERNAME.github.io`. For the bare domain add A records to GitHub's Pages IPs (see GitHub docs).
3. Wait for DNS, then tick "Enforce HTTPS".
