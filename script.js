"use strict";
/* ===== CONFIG: edit these ===== */
const CONFIG = {
  email: "contact@example.com", // replace with your real email
  socials: { YouTube: "#", Instagram: "#", GitHub: "#", Telegram: "#" }, // replace "#" with real links
  analytics: null // analytics-ready: set a function here (e.g. privacy-friendly tool); nothing is tracked by default
};
const STORE = "finixx_products_v1";
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const track = (e, d) => { if (typeof CONFIG.analytics === "function") CONFIG.analytics(e, d); };

/* ===== PRODUCT DATA (reusable structure) =====
   Fields: id,title,description,type(app|game|web),category,image,version,releaseDate,
   platform,features[],screenshots[],status(demo|coming-soon|released),url,fileSize,featured */
function art(t, h) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},60%,16%)"/><stop offset="1" stop-color="#0a0a0c"/></linearGradient></defs><rect width="640" height="400" fill="url(#g)"/><circle cx="520" cy="80" r="120" fill="hsl(${h},70%,45%)" opacity=".25"/><text x="50%" y="56%" text-anchor="middle" font-family="Georgia,serif" font-size="150" fill="#d4a73c">${esc(t[0])}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}
const DEMO = [
  ["Demo Task Planner", "app", "Productivity"], ["Demo Notes Vault", "app", "Productivity"], ["Demo Unit Converter", "app", "Utilities"],
  ["Demo Habit Tracker", "app", "Lifestyle"], ["Demo Photo Toolkit", "app", "Utilities"], ["Demo Budget Buddy", "app", "Finance"],
  ["Demo Sky Runner", "game", "Action"], ["Demo Word Forge", "game", "Puzzle"], ["Demo Neon Racer", "game", "Racing"],
  ["Demo Chess Arena", "game", "Strategy"], ["Demo Block Quest", "game", "Puzzle"], ["Demo Tower Guard", "game", "Strategy"],
  ["Demo Dino Dash", "game", "Action"], ["Demo Memory Match", "game", "Puzzle"], ["Demo Portfolio Kit", "web", "Web Tools"],
  ["Demo Color Lab", "web", "Web Tools"], ["Demo Quiz Maker", "web", "Education"], ["Demo Markdown Pad", "web", "Web Tools"],
  ["Demo Pomodoro Web", "web", "Productivity"], ["Demo Weather Board", "web", "Web Tools"], ["Demo Typing Trainer", "web", "Education"], ["Demo Pixel Painter", "web", "Creative"]
].map(([title, type, category], i) => ({
  id: "demo-" + (i + 1), title, type, category,
  description: "Sample placeholder entry. Replace it with a real product from the admin demo or by editing the DEMO list in script.js.",
  image: art(title.replace("Demo ", ""), (i * 37) % 360), version: "0.0.0", releaseDate: `2026-${String(1 + (i % 12)).padStart(2, "0")}-${String(5 + (i % 20)).padStart(2, "0")}`,
  platform: type === "app" ? "Android" : type === "game" ? "Android / Browser" : "Browser",
  features: ["Placeholder feature one", "Placeholder feature two", "Placeholder feature three"], screenshots: [],
  status: "demo", url: "", fileSize: "", featured: i % 7 === 0
}));
let products = load();
function load() { try { const s = JSON.parse(localStorage.getItem(STORE)); if (Array.isArray(s)) return s; } catch (e) {} return structuredClone(DEMO); }
function save() { try { localStorage.setItem(STORE, JSON.stringify(products)); return true; } catch (e) { return false; } }
const validUrl = u => { try { const x = new URL(u); return x.protocol === "https:" || x.protocol === "http:"; } catch (e) { return false; } };
const TYPES = { app: "App", game: "Game", web: "Web Project" };
const label = p => p.status === "demo" ? "Demo" : p.status === "coming-soon" ? "Coming soon" : "Released";

/* ===== Components ===== */
function card(p) {
  return `<article class="card"><a href="#/product/${esc(p.id)}" tabindex="-1" aria-hidden="true"><img src="${esc(p.image)}" alt="" loading="lazy" width="640" height="400"></a>
  <div class="b"><div class="meta"><span class="chip ${p.status === "demo" ? "demo" : "live"}">${label(p)}</span><span class="chip">${TYPES[p.type]}</span><span class="chip">${esc(p.category)}</span></div>
  <h3><a href="#/product/${esc(p.id)}">${esc(p.title)}</a></h3><p>${esc(p.description.slice(0, 110))}${p.description.length > 110 ? "…" : ""}</p>
  <div class="muted" style="font-size:.82rem">v${esc(p.version)} · ${esc(p.platform)}</div></div></article>`;
}
const emptyState = (msg = "Nothing here yet.", hint = "Try a different search or filter.") => `<div class="empty"><h3>${esc(msg)}</h3><p class="muted">${esc(hint)}</p></div>`;
const gridOf = list => list.length ? `<div class="grid">${list.map(card).join("")}</div>` : emptyState();

function listing(title, intro, type, q = "") {
  const base = products.filter(p => !type || p.type === type);
  const cats = [...new Set(base.map(p => p.category))].sort();
  return { html: `<div class="wrap"><section class="blk"><h1 style="font-size:clamp(2rem,5vw,3rem)">${esc(title)}</h1><p class="muted">${esc(intro)}</p>
  <div class="tools"><input id="q" type="search" placeholder="Search by title, category or feature" aria-label="Search" value="${esc(q)}">
  <select id="cat" aria-label="Category"><option value="">All categories</option>${cats.map(c => `<option>${esc(c)}</option>`).join("")}</select>
  <select id="sort" aria-label="Sort"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="az">Title A–Z</option><option value="za">Title Z–A</option></select></div>
  <p class="muted" id="count" aria-live="polite"></p><div id="res"></div></section></div>`,
  init() {
    const run = () => {
      const t = $("#q").value.trim().toLowerCase(), c = $("#cat").value, s = $("#sort").value;
      let r = base.filter(p => (!c || p.category === c) && (!t || [p.title, p.description, p.category, p.platform, ...p.features].join(" ").toLowerCase().includes(t)));
      r.sort((a, b) => s === "az" ? a.title.localeCompare(b.title) : s === "za" ? b.title.localeCompare(a.title) : s === "old" ? a.releaseDate.localeCompare(b.releaseDate) : b.releaseDate.localeCompare(a.releaseDate));
      $("#count").textContent = `${r.length} result${r.length === 1 ? "" : "s"}`;
      $("#res").innerHTML = r.length ? gridOf(r) : emptyState("No matches found", "Clear the search or pick another category.");
    };
    ["input", "change"].forEach(e => $(".tools").addEventListener(e, run)); run();
  } };
}

function detail(id) {
  const p = products.find(x => x.id === id);
  if (!p) return { html: notFound() };
  let action;
  if (p.status === "released" && validUrl(p.url)) {
    action = p.type === "app"
      ? `<a class="btn gold" href="${esc(p.url)}" rel="noopener noreferrer" data-track="download">Download APK</a>`
      : `<a class="btn gold" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" data-track="play">Play Now</a>`;
  } else action = `<span class="btn gold off" aria-disabled="true">${p.status === "demo" ? "Demo entry: no download" : "Coming soon"}</span>`;
  const safety = p.type !== "web" ? `<div class="notice"><strong>Safety notice.</strong> Only install APK files from sources you trust. Downloads open only when you click, and Android will ask you to allow installs from your browser. Files on external sites are not controlled by this studio.</div>` : `<div class="notice">Browser projects may open on an external site. Check the address before entering personal information.</div>`;
  return { title: p.title, html: `<div class="wrap"><p><a href="#/${p.type === "app" ? "apps" : p.type === "game" ? "games" : "web"}">← Back to ${TYPES[p.type]}s</a></p>
  <div class="detail"><div><img src="${esc(p.image)}" alt="${esc(p.title)} cover" width="640" height="400">
  ${p.screenshots.length ? `<div class="shots">${p.screenshots.map(s => `<img src="${esc(s)}" alt="${esc(p.title)} screenshot" loading="lazy">`).join("")}</div>` : ""}</div>
  <div><div class="meta"><span class="chip ${p.status === "demo" ? "demo" : "live"}">${label(p)}</span><span class="chip">${TYPES[p.type]}</span></div>
  <h1 style="font-size:clamp(1.8rem,4vw,2.6rem);margin-top:.6rem">${esc(p.title)}</h1><p class="muted">${esc(p.description)}</p>
  ${p.status === "demo" ? `<div class="notice">This is a demo placeholder, not a published product.</div>` : ""}
  <dl><dt>Version</dt><dd>${esc(p.version)}</dd><dt>Released</dt><dd>${esc(p.releaseDate)}</dd><dt>Platform</dt><dd>${esc(p.platform)}</dd><dt>Category</dt><dd>${esc(p.category)}</dd>${p.fileSize ? `<dt>File size</dt><dd>${esc(p.fileSize)}</dd>` : ""}</dl>
  <h3 style="margin-top:1.2rem">Features</h3><ul>${p.features.map(f => `<li>${esc(f)}</li>`).join("")}</ul>${safety}<p>${action}</p></div></div></div>` };
}

/* ===== Static pages ===== */
const page = (t, body) => ({ title: t, html: `<div class="wrap page"><h1 style="font-size:clamp(2rem,5vw,3rem)">${t}</h1>${body}</div>` });
const notFound = () => `<div class="wrap empty" style="margin-top:3rem"><h1>404: page not found</h1><p class="muted">That page doesn't exist or was moved.</p><a class="btn gold" href="#/">Back to home</a></div>`;
const LEGAL_NOTE = `<div class="notice">Template text. Review it and adapt it to your real products, data practices and local law before publishing. It is not legal advice.</div>`;
const PAGES = {
  about: () => page("About Us", `<p>FINIXX ZZZ STUDIO is a technology, gaming and digital products studio. Everything published here is created by the studio and gathered in one place, so you can discover, play and download without searching around.</p><p class="muted">Edit this text in script.js to tell your real story.</p>`),
  support: () => page("Support", `<p>Need help with a product? Check the product page for its version and platform, then <a href="#/contact">send us a message</a> with your device, Android version and what happened.</p><h2>Installing an APK</h2><ol><li>Download the file only from a link on its product page.</li><li>Open it and allow installs from your browser when Android asks.</li><li>Turn that permission off again after installing.</li></ol>`),
  privacy: () => page("Privacy Policy", LEGAL_NOTE + `<p>This website does not run analytics or tracking by default and has no user accounts. The theme choice and demo admin data are stored in your own browser (localStorage) and never sent to a server. The contact form opens your email app; nothing is submitted to a server by this site.</p><h2>Third parties</h2><p>Links to downloads and games may lead to external sites with their own policies.</p>`),
  terms: () => page("Terms and Conditions", LEGAL_NOTE + `<p>By using this website you agree to use it lawfully. Products are provided as is, without warranty. Content, names and logos belong to FINIXX ZZZ STUDIO unless stated otherwise. These terms may be updated at any time.</p>`),
  disclaimer: () => page("Disclaimer", LEGAL_NOTE + `<p>Information on this site is provided in good faith. Sample products marked Demo are placeholders and are not real releases. Install APK files and use external links at your own risk.</p>`),
  contact: () => ({ title: "Contact", html: `<div class="wrap page"><h1 style="font-size:clamp(2rem,5vw,3rem)">Contact</h1><p class="muted">This site has no server. Sending opens your email app with the message filled in.</p>
  <form class="f" id="cf" novalidate><label>Name<input id="cn" autocomplete="name" required><span class="err" data-for="cn"></span></label>
  <label>Email<input id="ce" type="email" autocomplete="email" required><span class="err" data-for="ce"></span></label>
  <label>Message<textarea id="cm" required minlength="10"></textarea><span class="err" data-for="cm"></span></label>
  <button class="btn gold" type="submit">Open email draft</button><p class="ok" id="cok" role="status"></p></form></div>`,
    init() {
      const rules = { cn: v => v.trim().length >= 2 || "Enter your name (2+ characters).", ce: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter a valid email address.", cm: v => v.trim().length >= 10 || "Write at least 10 characters." };
      $("#cf").addEventListener("submit", e => {
        e.preventDefault(); let ok = true;
        for (const id in rules) { const r = rules[id]($("#" + id).value); $(`[data-for=${id}]`).textContent = r === true ? "" : r; if (r !== true) { ok = false; $("#" + id).setAttribute("aria-invalid", "true"); } else $("#" + id).removeAttribute("aria-invalid"); }
        if (!ok) return;
        const body = `${$("#cm").value}\n\nFrom: ${$("#cn").value} (${$("#ce").value})`;
        location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Message from website")}&body=${encodeURIComponent(body)}`;
        $("#cok").textContent = "Your email app should open. If not, write to " + CONFIG.email;
      });
    } })
};

/* ===== Home ===== */
function home() {
  const feat = products.filter(p => p.featured).slice(0, 3), latest = [...products].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate)).slice(0, 4);
  const real = products.filter(p => p.status === "released");
  const stats = real.length ? `<section class="wrap blk"><div class="stats"><div><b>${real.filter(p => p.type === "app").length}</b>Apps published</div><div><b>${real.filter(p => p.type === "game").length}</b>Games published</div><div><b>${real.filter(p => p.type === "web").length}</b>Web projects</div></div></section>` : "";
  return { html: `<section class="hero"><div class="wrap hero-in"><div><p class="tag">CREATE • INNOVATE • INSPIRE</p><h1>Explore. Play.<br><span>Create.</span></h1>
  <p>Discover games, apps and digital experiences by FINIXX ZZZ STUDIO.</p><div class="cta"><a class="btn gold" href="#/apps">Explore Apps</a><a class="btn" href="#/games">Discover Games</a></div></div><img class="hero-logo" src="assets/logo-512.png" alt="FINIXX ZZZ STUDIO logo: golden phoenix with the letter F and a crown" width="512" height="512"></div></section>
  <section class="wrap blk"><div class="head"><h2>Featured products</h2><a href="#/explore">Browse all</a></div>${gridOf(feat)}</section>
  <section class="wrap blk"><div class="head"><h2>Latest releases</h2><a href="#/new">See all</a></div>${gridOf(latest)}</section>${stats}` };
}

/* ===== Admin (local demo) ===== */
function admin() {
  return { title: "Admin (local demo)", html: `<div class="wrap page" style="max-width:1000px"><h1 style="font-size:clamp(2rem,5vw,3rem)">Admin: local demo</h1>
  <div class="notice"><strong>Local demo only.</strong> Changes are saved in this browser (localStorage) and are <u>not</u> published for other visitors. A real admin needs a backend with secure login and a database (for example Firebase, Supabase or your own server). No password is stored in this code. To publish products for everyone today, edit the DEMO list in script.js and commit it.</div>
  <form class="f" id="pf" style="max-width:none"><input type="hidden" id="f-id">
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
  <label>Title<input id="f-title" required></label><label>Type<select id="f-type"><option value="app">App</option><option value="game">Game</option><option value="web">Web Project</option></select></label>
  <label>Category<input id="f-category" required></label><label>Version<input id="f-version" value="1.0.0"></label>
  <label>Release date<input id="f-date" type="date" required></label><label>Platform<input id="f-platform" value="Android"></label>
  <label>Status<select id="f-status"><option value="demo">Demo</option><option value="coming-soon">Coming soon</option><option value="released">Released</option></select></label>
  <label>File size (optional)<input id="f-size" placeholder="e.g. 24 MB"></label></div>
  <label>Download / play URL (https only, real links)<input id="f-url" type="url" placeholder="https://"></label>
  <label>Image URL, or choose a file<input id="f-img" placeholder="https://… or leave empty for generated cover"><input id="f-file" type="file" accept="image/*"></label>
  <label>Description<textarea id="f-desc" required></textarea></label><label>Features (comma separated)<input id="f-feat"></label>
  <p class="err" id="f-err" role="alert"></p><div class="cta" style="margin:0"><button class="btn gold" type="submit">Save product</button><button class="btn" type="button" id="f-reset">Clear form</button></div></form>
  <h2>Products (${products.length})</h2><div class="cta" style="margin:0 0 1rem"><button class="btn sm" id="exp">Export JSON</button><label class="btn sm">Import JSON<input type="file" id="imp" accept="application/json" hidden></label><button class="btn sm danger" id="rst">Reset to demo data</button></div>
  <div class="tbl"><table><thead><tr><th>Title</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead><tbody>${products.map(p => `<tr><td>${esc(p.title)}</td><td>${TYPES[p.type]}</td><td>${label(p)}</td><td><button class="btn sm" data-e="${esc(p.id)}">Edit</button> <button class="btn sm danger" data-d="${esc(p.id)}">Remove</button></td></tr>`).join("")}</tbody></table></div></div>`,
  init() {
    let imgData = "";
    const F = id => $("#f-" + id), clear = () => { $("#pf").reset(); F("id").value = ""; imgData = ""; $("#f-err").textContent = ""; };
    $("#f-reset").onclick = clear;
    F("file").onchange = e => { const f = e.target.files[0]; if (!f) return; if (f.size > 400000) { $("#f-err").textContent = "Image too large for local storage (max 400 KB). Use an image URL instead."; e.target.value = ""; return; } const r = new FileReader(); r.onload = () => imgData = r.result; r.readAsDataURL(f); };
    $("#pf").onsubmit = e => {
      e.preventDefault(); const err = $("#f-err"); err.textContent = "";
      const url = F("url").value.trim(), status = F("status").value;
      if (url && !validUrl(url)) return err.textContent = "Enter a valid URL starting with https://";
      if (status === "released" && !url) return err.textContent = "A released product needs a real download or play URL.";
      const id = F("id").value || "p-" + Date.now(), old = products.find(p => p.id === id);
      const t = F("title").value.trim(), item = { id, title: t, type: F("type").value, category: F("category").value.trim(), version: F("version").value.trim(), releaseDate: F("date").value,
        platform: F("platform").value.trim(), status, url, fileSize: F("size").value.trim(), description: F("desc").value.trim(), features: F("feat").value.split(",").map(s => s.trim()).filter(Boolean),
        screenshots: old ? old.screenshots : [], featured: old ? old.featured : false, image: imgData || F("img").value.trim() || art(t, Math.floor(Math.random() * 360)) };
      products = old ? products.map(p => p.id === id ? item : p) : [item, ...products];
      if (!save()) alert("Could not save: browser storage is blocked or full."); render();
    };
    $(".tbl").onclick = e => {
      const ed = e.target.dataset.e, dl = e.target.dataset.d;
      if (dl && confirm("Remove this product from the local demo?")) { products = products.filter(p => p.id !== dl); save(); render(); }
      if (ed) { const p = products.find(x => x.id === ed); F("id").value = p.id; F("title").value = p.title; F("type").value = p.type; F("category").value = p.category; F("version").value = p.version; F("date").value = p.releaseDate; F("platform").value = p.platform; F("status").value = p.status; F("size").value = p.fileSize || ""; F("url").value = p.url || ""; F("img").value = p.image.startsWith("data:image/svg") ? "" : p.image; F("desc").value = p.description; F("feat").value = p.features.join(", "); $("#pf").scrollIntoView(); F("title").focus(); }
    };
    $("#exp").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(products, null, 2)], { type: "application/json" })); a.download = "products.json"; a.click(); URL.revokeObjectURL(a.href); };
    $("#imp").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { const d = JSON.parse(t); if (!Array.isArray(d)) throw 0; products = d; save(); render(); }).catch(() => alert("That file is not a valid products JSON list.")); };
    $("#rst").onclick = () => { if (confirm("Reset all products to the demo data?")) { products = structuredClone(DEMO); save(); render(); } };
  } };
}

/* ===== Router ===== */
function route() {
  const [path, qs] = (location.hash.slice(1) || "/").split("?"); const q = new URLSearchParams(qs || "").get("q") || "";
  const seg = path.split("/").filter(Boolean);
  const map = {
    "": () => home(), apps: () => listing("All Apps", "Mobile apps built by the studio.", "app", q), games: () => listing("All Games", "Android and browser games.", "game", q),
    web: () => listing("Web Projects", "Web apps and online tools.", "web", q), explore: () => listing("Explore everything", "Search across apps, games and web projects.", null, q),
    new: () => { const l = listing("New Releases", "The most recently released products, newest first.", null, q); return l; },
    product: () => detail(seg[1]), admin: () => admin(), ...PAGES
  };
  const view = (map[seg[0] || ""] || (() => ({ html: notFound() })))();
  document.title = (view.title ? view.title + " | " : "") + "FINIXX ZZZ STUDIO";
  $("#app").innerHTML = view.html; if (view.init) view.init();
  document.querySelectorAll("#menu a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#/" + (seg[0] || "")));
  $("#menu").classList.remove("open"); $("#burger").setAttribute("aria-expanded", "false");
  $("#app").onclick = e => { const t = e.target.closest("[data-track]"); if (t) track(t.dataset.track, { url: t.href }); };
  window.scrollTo(0, 0); $("#app").focus({ preventScroll: true }); track("page_view", { path });
}
const render = route;

/* ===== Global UI ===== */
$("#yr").textContent = new Date().getFullYear();
$("#socials").innerHTML = Object.entries(CONFIG.socials).map(([n, u]) => `<a href="${esc(u)}" rel="noopener noreferrer" ${u === "#" ? 'aria-disabled="true" title="Add your link in script.js"' : 'target="_blank"'}>${esc(n)}</a>`).join("");
const root = document.documentElement; try { const t = localStorage.getItem("finixx_theme"); if (t) root.dataset.theme = t; } catch (e) {}
$("#theme").onclick = () => { const t = root.dataset.theme === "dark" ? "light" : "dark"; root.dataset.theme = t; try { localStorage.setItem("finixx_theme", t); } catch (e) {} };
$("#burger").onclick = () => { const o = $("#menu").classList.toggle("open"); $("#burger").setAttribute("aria-expanded", o); };
$("#gsearch").onsubmit = e => { e.preventDefault(); location.hash = "#/explore?q=" + encodeURIComponent($("#gq").value.trim()); };
const topBtn = $("#top"); topBtn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
addEventListener("scroll", () => topBtn.hidden = scrollY < 500, { passive: true });
addEventListener("hashchange", route); route();
