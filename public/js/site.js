const DATA = {
  articles: "/data/articles.json",
  tools: "/data/tools.json",
  usecases: "/data/usecases.json",
};

const CATEGORIES = [
  "All",
  "Sales",
  "Marketing",
  "Recruiting",
  "Operations",
  "Engineering",
  "Product",
  "Design",
  "Support",
  "Legal",
  "Getting started",
];

const state = {
  articles: [],
  tools: [],
  usecases: [],
};

function $(sel, root = document) {
  return root.querySelector(sel);
}

function savedSet() {
  try {
    return new Set(JSON.parse(localStorage.getItem("march-saved") || "[]"));
  } catch {
    return new Set();
  }
}

function writeSaved(set) {
  localStorage.setItem("march-saved", JSON.stringify([...set]));
}

function submissions() {
  try {
    return JSON.parse(localStorage.getItem("march-submissions") || "[]");
  } catch {
    return [];
  }
}

function formatCount(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`;
  return String(n);
}

function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function params() {
  return new URLSearchParams(location.search);
}

async function loadAll() {
  const [articles, tools, usecases] = await Promise.all(
    Object.values(DATA).map((url) => fetch(url).then((r) => r.json()))
  );
  const extra = submissions();
  state.articles = [...extra.filter((x) => x.kind === "article"), ...articles];
  state.tools = [...extra.filter((x) => x.kind === "tool"), ...tools];
  state.usecases = [...extra.filter((x) => x.kind === "usecase"), ...usecases];
}

function coverMarkup(article) {
  const [a, b] = article.palette || ["#1fb6a6", "#0d3d38"];
  return `
    <div class="cover" aria-hidden="true">
      <div class="cover-left" style="background:${escapeHtml(a)}">
        <svg class="cover-mark" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">
          <path d="M-20 70c30-50 110-60 150-20 30 30 20 60 50 80s50 70 20 100H-20z" fill="#fff" opacity=".14"/>
          <path d="M-20 130c40-30 90-10 120 20 20 20 30 40 30 70H-20z" fill="#fff" opacity=".1"/>
          <path d="M68 128V74l32 32 32-32v54" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="cover-right" style="background:${escapeHtml(b)}">
        <div class="cover-title">${escapeHtml(article.coverTitle || article.title)}</div>
      </div>
    </div>
  `;
}

function articleCard(article) {
  return `
    <a class="card" href="/article.html?slug=${encodeURIComponent(article.slug)}">
      ${coverMarkup(article)}
      <div class="meta"><b>${escapeHtml(article.category)}</b><span>·</span><span>${formatDate(article.date)}</span><span>·</span><span>${escapeHtml(article.minutes)} min</span></div>
      <h3>${escapeHtml(article.title)}</h3>
      <p>${escapeHtml(article.dek)}</p>
      <div class="author">${escapeHtml(article.author)}</div>
    </a>
  `;
}

function rowMarkup(item, index, kind) {
  const saved = savedSet().has(`${kind}:${item.slug}`);
  const href = `/item.html?kind=${kind}&slug=${encodeURIComponent(item.slug)}`;
  return `
    <div class="row">
      <div class="rank">${index + 1}</div>
      <div class="avatar" style="background:${escapeHtml(item.color || "#111")}">${escapeHtml(item.mark || item.name[0])}</div>
      <a class="row-main" href="${href}">
        <div class="row-title">${escapeHtml(item.name)} <span>by ${escapeHtml(item.maker)}</span></div>
        <div class="row-sum">${escapeHtml(item.summary)}</div>
      </a>
      <div class="row-side">
        <div class="saves">${formatCount(item.saves || 0)}</div>
        <button class="save-btn${saved ? " on" : ""}" type="button" data-save="${kind}:${escapeHtml(item.slug)}" aria-pressed="${saved}">${saved ? "Saved" : "Save"}</button>
      </div>
    </div>
  `;
}

function bindSaves(root = document) {
  root.querySelectorAll("[data-save]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const key = btn.getAttribute("data-save");
      const set = savedSet();
      if (set.has(key)) set.delete(key);
      else set.add(key);
      writeSaved(set);
      btn.classList.toggle("on", set.has(key));
      btn.setAttribute("aria-pressed", String(set.has(key)));
      btn.textContent = set.has(key) ? "Saved" : btn.dataset.label || "Save";
      if (document.body.dataset.page === "saved") renderSaved();
    });
  });
}

function renderDirectory(kind) {
  const items = kind === "usecase" ? state.usecases : state.tools;
  const q = ($("#search")?.value || "").trim().toLowerCase();
  const category = $(".chip.on")?.dataset.category || "All";
  const sort = $(".sort .on")?.dataset.sort || "trending";
  let list = items.filter((item) => {
    const hay = `${item.name} ${item.maker} ${item.summary}`.toLowerCase();
    const catOk = category === "All" || item.category === category;
    return catOk && (!q || hay.includes(q));
  });
  if (sort === "top") list = [...list].sort((a, b) => (b.saves || 0) - (a.saves || 0));
  if (sort === "new") list = [...list].sort((a, b) => String(b.added).localeCompare(String(a.added)));
  if (sort === "trending") list = [...list].sort((a, b) => (b.trending || 0) - (a.trending || 0));

  const noun = kind === "usecase" ? "use cases" : "tools";
  $("#list-title").innerHTML = `${sort === "new" ? `New ${noun}` : sort === "top" ? "Most saved" : `Trending ${noun}`} <span class="count">${list.length}</span>`;
  const rows = $("#rows");
  if (!list.length) {
    rows.innerHTML = `<p class="empty">No ${noun} match that search. Try another name, maker, or category.</p>`;
    return;
  }
  rows.innerHTML = list.map((item, i) => rowMarkup(item, i, kind)).join("");
  bindSaves(rows);
}

function setupDirectory(kind) {
  const chips = $("#chips");
  const cats = CATEGORIES.filter((c) => c !== "Getting started");
  const wanted = params().get("category");
  const initial = cats.includes(wanted) ? wanted : "All";
  chips.innerHTML = cats
    .map((c) => `<button class="chip${c === initial ? " on" : ""}" type="button" data-category="${c}" aria-pressed="${c === initial}">${c}</button>`)
    .join("");
  chips.addEventListener("click", (event) => {
    const btn = event.target.closest(".chip");
    if (!btn) return;
    chips.querySelectorAll(".chip").forEach((el) => {
      el.classList.toggle("on", el === btn);
      el.setAttribute("aria-pressed", el === btn ? "true" : "false");
    });
    renderDirectory(kind);
  });
  $("#search").addEventListener("input", () => renderDirectory(kind));
  document.querySelectorAll(".sort button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".sort button").forEach((el) => el.classList.toggle("on", el === btn));
      renderDirectory(kind);
    });
  });
  renderDirectory(kind);
}

function renderArticles() {
  const category = $(".topic.on")?.dataset.category || "All";
  const featured = state.articles.find((a) => a.featured) || state.articles[0];
  const list = state.articles.filter((a) => category === "All" || a.category === category);
  const featuredRoot = $("#featured");
  if (featured && category === "All") {
    featuredRoot.hidden = false;
    featuredRoot.innerHTML = `
      <a class="featured" href="/article.html?slug=${encodeURIComponent(featured.slug)}">
        ${coverMarkup(featured)}
        <div class="featured-copy">
          <div class="meta"><b>${escapeHtml(featured.category)}</b><span>·</span><span>${formatDate(featured.date)}</span><span>·</span><span>${featured.minutes} min</span></div>
          <h2>${escapeHtml(featured.title)}</h2>
          <p>${escapeHtml(featured.dek)}</p>
          <div class="featured-foot"><span>${escapeHtml(featured.author)}</span><span>Read the article →</span></div>
        </div>
      </a>
    `;
  } else {
    featuredRoot.hidden = true;
    featuredRoot.innerHTML = "";
  }
  const teams = new Set(state.articles.map((a) => a.category)).size;
  const count = `${list.length} article${list.length === 1 ? "" : "s"}`;
  $("#article-count").textContent = category === "All" ? `${count}, ${teams} topics.` : `${count}.`;
  const grid = $("#article-grid");
  const cards = category === "All" ? list.filter((a) => a.slug !== featured?.slug) : list;
  grid.innerHTML = cards.length
    ? cards.map(articleCard).join("")
    : `<p class="empty">No articles in this topic yet.</p>`;
}

function setupArticles() {
  const topics = $("#topics");
  const cats = ["All", ...new Set(state.articles.map((a) => a.category))];
  topics.innerHTML = cats
    .map((c, i) => `<button class="topic${i === 0 ? " on" : ""}" type="button" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
    .join("");
  topics.addEventListener("click", (event) => {
    const btn = event.target.closest(".topic");
    if (!btn) return;
    topics.querySelectorAll(".topic").forEach((el) => el.classList.toggle("on", el === btn));
    renderArticles();
  });
  renderArticles();
}

function renderArticle() {
  const slug = params().get("slug");
  const article = state.articles.find((a) => a.slug === slug);
  if (!article) {
    $("#article-root").innerHTML = `<p class="empty">That article is not in the catalog. <a href="/articles.html">See all articles</a></p>`;
    return;
  }
  document.title = `${article.title} · March`;
  const body = (article.body || [article.dek])
    .map((block) => (block.startsWith("## ") ? `<h2>${escapeHtml(block.slice(3))}</h2>` : `<p>${escapeHtml(block)}</p>`))
    .join("");
  const related = (article.relatedTools || [])
    .map((slug) => state.tools.find((t) => t.slug === slug))
    .filter(Boolean)
    .map(
      (tool) => `
      <a href="/item.html?kind=tool&slug=${encodeURIComponent(tool.slug)}">
        <span class="avatar" style="background:${escapeHtml(tool.color || "#111")}" aria-hidden="true">${escapeHtml(tool.mark || tool.name[0])}</span>
        <span><strong>${escapeHtml(tool.name)}</strong><span class="related-sum">${escapeHtml(tool.summary)}</span></span>
        <span class="related-go">View tool</span>
      </a>`
    )
    .join("");
  $("#article-root").innerHTML = `
    <a class="back" href="/articles.html">← Back to articles</a>
    <header class="article-head">
      <p class="date">${formatDate(article.date)}</p>
      <h1>${escapeHtml(article.title)}</h1>
      <p class="dek">${escapeHtml(article.dek)}</p>
      <div class="article-actions">
        <a class="btn btn-primary" href="/index.html">Browse the directory</a>
        <a class="btn btn-ghost" href="/submit.html?kind=article">Submit an article</a>
      </div>
    </header>
    <hr class="article-rule" />
    <div class="prose">${body}</div>
    ${related ? `<div class="related"><p class="meta">Tools mentioned in this workflow</p>${related}</div>` : ""}
  `;
}

function renderItem() {
  const kind = params().get("kind") === "usecase" ? "usecase" : "tool";
  const slug = params().get("slug");
  const pool = kind === "usecase" ? state.usecases : state.tools;
  const item = pool.find((x) => x.slug === slug);
  const back = kind === "usecase" ? "/usecases.html" : "/index.html";
  document.querySelectorAll(".nav a").forEach((a) => {
    if (a.getAttribute("href") === back) a.setAttribute("aria-current", "page");
  });
  if (!item) {
    $("#item-root").innerHTML = `<p class="empty">That entry is not in the catalog. <a href="${back}">Back to directory</a></p>`;
    return;
  }
  document.title = `${item.name} · March Directory`;
  const saved = savedSet().has(`${kind}:${item.slug}`);
  const inCategory = `${back}?category=${encodeURIComponent(item.category)}`;
  const more = pool.filter((x) => x.category === item.category && x.slug !== item.slug).slice(0, 3);
  $("#item-root").innerHTML = `
    <a class="back" href="${back}">‹ Back to directory</a>
    <div class="avatar detail-avatar" style="background:${escapeHtml(item.color || "#111")}">${escapeHtml(item.mark || item.name[0])}</div>
    <h1>${escapeHtml(item.name)}</h1>
    <p class="byline">By <strong>${escapeHtml(item.maker)}</strong> · <a href="${inCategory}">${escapeHtml(item.category)}</a> · listed ${formatDate(item.added)}</p>
    <p class="desc">${escapeHtml(item.summary)}</p>
    <div class="detail-actions">
      <button class="btn btn-primary${saved ? " on" : ""}" type="button" data-label="Save to track" aria-pressed="${saved}" data-save="${kind}:${escapeHtml(item.slug)}">${saved ? "Saved" : "Save to track"}</button>
      <span class="saves">${formatCount(item.saves || 0)} saves</span>
    </div>
    <div class="more-head">
      <h2>More in ${escapeHtml(item.category)}</h2>
      <a href="${inCategory}">View all</a>
    </div>
    <div class="rows" id="more-rows">${more.map((entry, i) => rowMarkup(entry, i, kind)).join("") || `<p class="empty">No other entries in this category yet.</p>`}</div>
  `;
  bindSaves($("#item-root"));
}

function setupSubmit() {
  const form = $("#submit-form");
  const kindSelect = $("#kind");
  const wanted = params().get("kind");
  if (["tool", "usecase", "article"].includes(wanted)) kindSelect.value = wanted;
  const syncKind = () => {
    const isArticle = kindSelect.value === "article";
    $("#details-field").hidden = !isArticle;
    $("#details").required = isArticle;
    const starter = $('#category option:last-child');
    starter.disabled = !isArticle;
    if (!isArticle && starter.selected) $("#category").selectedIndex = 0;
  };
  kindSelect.addEventListener("change", syncKind);
  syncKind();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries([...new FormData(form).entries()].map(([k, v]) => [k, v.trim()]));
    const kind = data.kind;
    for (const key of kind === "article" ? ["name", "summary", "details"] : ["name", "summary"]) {
      if (!data[key]) {
        form.elements[key].value = "";
        form.reportValidity();
        return;
      }
    }
    const blocks = (data.details || "").split(/\n\s*\n|\n(?=## )|(?<=^## .*)\n/m).map((b) => b.trim()).filter(Boolean);
    const slug = `${data.name || data.title}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48)}-${Date.now().toString(36)}`;
    const entry =
      kind === "article"
        ? {
            kind,
            slug,
            title: data.name,
            dek: data.summary,
            category: data.category,
            date: new Date().toISOString().slice(0, 10),
            minutes: Math.max(1, Math.round(data.details.split(/\s+/).length / 220)),
            author: data.maker || "You",
            coverTitle: data.name,
            palette: ["#1fb6a6", "#0d3d38"],
            body: blocks,
          }
        : {
            kind,
            slug,
            name: data.name,
            maker: data.maker || "You",
            category: data.category,
            summary: data.summary,
            saves: 0,
            added: new Date().toISOString().slice(0, 10),
            color: "#111111",
            mark: (data.name || "?").slice(0, 1).toUpperCase(),
          };
    const next = [entry, ...submissions()];
    localStorage.setItem("march-submissions", JSON.stringify(next));
    form.hidden = true;
    $("#submit-ok").hidden = false;
    $("#submit-ok").innerHTML = `Saved on this device. <a href="${
      kind === "article" ? `/article.html?slug=${slug}` : `/item.html?kind=${kind}&slug=${slug}`
    }">Open the entry</a>. It will stay in this browser until a shared catalog is connected.`;
  });
}

function setupMenu() {
  const header = $(".site-header");
  const btn = $(".menu-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    btn.setAttribute("aria-expanded", String(header.classList.toggle("open")));
  });
}

function renderSaved() {
  const set = savedSet();
  const rows = [];
  for (const [kind, pool] of [["tool", state.tools], ["usecase", state.usecases]]) {
    pool.forEach((item) => {
      if (set.has(`${kind}:${item.slug}`)) rows.push(rowMarkup(item, rows.length, kind));
    });
  }
  $("#rows").innerHTML = rows.join("") || `<p class="empty">Nothing saved yet. <a href="/index.html">Open the directory</a> and save a tool or use case to track it here.</p>`;
  bindSaves($("#rows"));
}

async function main() {
  setupMenu();
  await loadAll();
  const page = document.body.dataset.page;
  if (page === "directory") setupDirectory("tool");
  if (page === "usecases") setupDirectory("usecase");
  if (page === "articles") setupArticles();
  if (page === "article") renderArticle();
  if (page === "item") renderItem();
  if (page === "submit") setupSubmit();
  if (page === "saved") renderSaved();
}

main().catch((err) => {
  console.error(err);
  const mainEl = $("main");
  if (mainEl) mainEl.insertAdjacentHTML("beforeend", `<p class="empty">The catalog could not be loaded. Refresh the page and try again.</p>`);
});
