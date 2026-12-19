/* =========================================================
   音乐页
   ---------------------------------------------------------
   数据在 music-data.js（由红心歌单自动生成，别手改）
   全碟曲目在 tracks/0.json … tracks/31.json（按专辑 id 取模分片，
   点开某一张只取那一片，不再一次性下载 900KB）

   这里只有人工部分：
     NOTES   给某张专辑写一句话，键 = 网易云专辑 id
             （点开一张专辑，地址栏 #a/ 后面那串数字就是）
     PINNED  置顶专辑 id，按顺序排在最前
   ========================================================= */
(async () => {
/* GitHub Pages 偶发 503：数据脚本没下来就自己补几次，
   仍然失败也只给一个「重试」，不让整页白掉 */
async function ensureAlbums() {
  for (let i = 1; i <= 3 && typeof ALBUMS === "undefined"; i++) {
    await new Promise((done) => {
      const s = document.createElement("script");
      s.src = `music-data.js?retry=${i}-${Date.now()}`;
      s.onload = s.onerror = done;
      document.head.appendChild(s);
    });
  }
}
await ensureAlbums();
if (typeof ALBUMS === "undefined") {
  const shelf = document.getElementById("shelf");
  if (shelf) {
    shelf.innerHTML = '<div class="empty">唱片数据没取到，网络打了个嗝。'
      + '<br><button class="random-btn" type="button" id="retry">重试 ↻</button></div>';
    document.getElementById("retry").addEventListener("click", () => location.reload());
  }
  return;
}

/* 同一张专辑被红心歌单收了两次（id 不同）时只留一张：
   先比曲目数，多的算完整版；一样多就留收藏更早的那张。 */
(function dedupeAlbums() {
  const keep = new Map();
  ALBUMS.forEach((a) => {
    const key = `${a.t}\u0000${a.a || ""}`.toLowerCase();
    const prev = keep.get(key);
    if (!prev) { keep.set(key, a); return; }
    const n = (a.k || []).length;
    const pn = (prev.k || []).length;
    if (n > pn || (n === pn && (a.at || 0) < (prev.at || 0))) keep.set(key, a);
  });
  const alive = new Set(keep.values());
  for (let i = ALBUMS.length - 1; i >= 0; i--) if (!alive.has(ALBUMS[i])) ALBUMS.splice(i, 1);
})();

const NOTES = {
  // 35297662: "写给 async 的一句话。",
};

const PINNED = [
  // 35297662,
];

const PAGE = 96;
const NE = "https://music.163.com";
const CHUNKS = 32;

const MUSIC_SIG = window.__pageSignal;
const MUSIC_CLEANUP = window.__pageCleanup || [];

const esc = (s) => String(s ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pad = (n) => String(n).padStart(2, "0");
const fmt = (s) => { if (!s) return ""; return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const thumb = (url, w) => url ? `${url}?param=${w}y${w}` : "";
/* 网易云的封面就算只要 320 也常有一百多 KB，交给 srcset 让浏览器按屏幕密度挑：
   手机 / 普通屏只下 160–224 那一档 */
const thumbSet = (url, ws) => url ? ws.map((w) => `${url}?param=${w}y${w} ${w}w`).join(", ") : "";
const collator = new Intl.Collator(["zh", "ja", "en"], { sensitivity: "base", numeric: true });
const byArtist = (x, y) => collator.compare(x.a, y.a) || collator.compare(x.t, y.t);

/* 排序 / 搜索键只算一次：2166 张专辑，每次输入都跑 collator 会很卡 */
ALBUMS.forEach((a) => {
  a.q = `${a.t} ${a.a || ""}`.toLowerCase();
  a.n = (a.k || []).length;
});
ALBUMS.slice().sort(byArtist).forEach((a, i) => { a.r = i; });

const byRank = (x, y) => x.r - y.r;
const byYear = (x, y) => (y.y || 0) - (x.y || 0) || x.r - y.r;
const byCount = (x, y) => y.n - x.n || x.r - y.r;
/* 收藏时间：晚收的在前；没有时间戳的老数据沉到最后 */
const byAdded = (x, y) => (y.at || 0) - (x.at || 0) || x.r - y.r;

const state = { q: "", sort: "artist", shown: PAGE };
const byId = new Map(ALBUMS.map((a) => [a.id, a]));
let current = [];

function computeList() {
  const q = state.q.trim().toLowerCase();
  const list = q ? ALBUMS.filter((a) => a.q.includes(q)) : ALBUMS.slice();
  if (state.sort === "year") list.sort(byYear);
  else if (state.sort === "count") list.sort(byCount);
  else if (state.sort === "added") list.sort(byAdded);
  else list.sort(byRank);
  const pinned = PINNED.map((id) => byId.get(id)).filter((a) => a && list.includes(a));
  current = pinned.length ? [...pinned, ...list.filter((a) => !pinned.includes(a))] : list;
}

function cardHTML(a) {
  return `
    <a class="card" href="#a/${a.id}">
      <span class="cover" data-title="${esc(a.t)}">
        <img src="${esc(thumb(a.p, 256))}" srcset="${esc(thumbSet(a.p, [160, 224, 320, 480]))}"
             sizes="(max-width: 640px) 46vw, (max-width: 1000px) 30vw, 265px"
             alt="${esc(a.t)}" width="320" height="320" loading="lazy" decoding="async">
      </span>
      <h4>${esc(a.t)}</h4>
      <h6>${esc(a.a)}${a.y ? ` · ${a.y}` : ""}</h6>
      <span class="hair"></span>
    </a>`;
}

function renderShelf() {
  computeList();
  const shelf = document.getElementById("shelf");
  document.getElementById("shelf-count").textContent = `${current.length} 张`;
  document.getElementById("stat-albums").textContent = `${ALBUMS.length} 张`;

  if (!current.length) {
    shelf.innerHTML = '<div class="empty">没有匹配的专辑。</div>';
    document.getElementById("more-wrap").hidden = true;
    return;
  }
  shelf.innerHTML = current.slice(0, state.shown).map(cardHTML).join("");
  bindCovers(shelf);
  document.getElementById("more-wrap").hidden = state.shown >= current.length;
}

/* 再看一些：只往后追加，不重建已经挂好的那几百张卡片 */
function moreShelf() {
  const shelf = document.getElementById("shelf");
  const from = Math.min(state.shown, current.length);
  state.shown = Math.min(state.shown + PAGE, current.length);
  if (state.shown > from) {
    shelf.insertAdjacentHTML("beforeend", current.slice(from, state.shown).map(cardHTML).join(""));
    [...shelf.children].slice(from).forEach(bindCover);
  }
  document.getElementById("more-wrap").hidden = state.shown >= current.length;
}

/* ---------- 全碟曲目：按 32 片按需取，只留下看过的几片 ---------- */
const trackCache = new Map();
const trackLoading = new Map();
const chunkKey = (id) => String(Number(id) % CHUNKS);

function albumTracks(id) {
  const chunk = trackCache.get(chunkKey(id));
  const t = chunk ? chunk[String(id)] : null;
  return Array.isArray(t) && t.length ? t : null;
}

function loadTracks(id) {
  const c = chunkKey(id);
  if (trackCache.has(c)) return Promise.resolve(trackCache.get(c));
  let p = trackLoading.get(c);
  if (!p) {
    p = fetch(`tracks/${c}.json`, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : {}))
      .then((d) => { trackCache.set(c, d || {}); return trackCache.get(c); })
      .catch(() => { trackLoading.delete(c); return {}; });
    trackLoading.set(c, p);
  }
  return p;
}

/* k 里只有红心曲目的 ID，曲名和时长来自 tracks/ 分片：
   分片还没到时先摆一个占位，取不到就给重试 */
function tracksHTML(a, full) {
  const hearted = new Set(a.k || []);
  const count = full ? full.length : hearted.size;
  const head = `<div class="tracks-head"><span>Tracks</span><span>${count}</span></div>`;
  if (!full) {
    return `<div class="tracks">${head}<div class="tracks-loading">曲目加载中…</div></div>`;
  }
  const rows = full.map(([no, n, d, id]) => ({ no, n, d, id, liked: hearted.has(id) }));
  return `
    <div class="tracks">
      ${head}
      ${rows.map((t) => `
        <div class="track${t.liked ? " is-liked" : ""}">
          <span class="no">${pad(t.no)}</span>
          <span class="name">${esc(t.n)}</span>
          <span class="dur">${fmt(t.d)}</span>
        </div>`).join("")}
    </div>`;
}

function renderDetail(id) {
  const a = byId.get(Number(id));
  const view = document.getElementById("view-detail");
  if (!a) { location.hash = ""; return; }
  const idx = current.findIndex((x) => x.id === a.id);
  const prev = idx > 0 ? current[idx - 1] : null;
  const next = idx >= 0 && idx < current.length - 1 ? current[idx + 1] : null;
  const note = NOTES[a.id] || "";

  view.innerHTML = `
    <section class="section detail">
      <div class="wrap">
        <div class="detail-top">
          <a class="back" href="#shelf"><i>←</i>回到书架</a>
          <span>${idx >= 0 ? `${pad(idx + 1)} / ${pad(current.length)}` : ""}</span>
        </div>
        <div class="detail-body">
          <div class="detail-no">α / 01 — MUSIC</div>
          <div class="detail-cover" data-title="${esc(a.t)}">
            <img src="${esc(thumb(a.p, 500))}" srcset="${esc(thumbSet(a.p, [320, 500, 640]))}"
                 sizes="(max-width: 760px) 74vw, 360px" alt="${esc(a.t)}" width="640" height="640" decoding="async">
          </div>
          <h2 class="detail-title">${esc(a.t)}</h2>
          <div class="detail-meta">
            <span>${esc(a.a)}</span>
            ${a.y ? `<span class="dot">·</span><span>${a.y}</span>` : ""}
          </div>
          ${note ? `<p class="detail-note">${esc(note)}</p>` : ""}

          ${tracksHTML(a, albumTracks(a.id))}
        </div>
      </div>
    </section>
    ${prev ? `<a class="side-nav prev" href="#a/${prev.id}" title="${esc(prev.t)}">‹</a>` : ""}
    ${next ? `<a class="side-nav next" href="#a/${next.id}" title="${esc(next.t)}">›</a>` : ""}`;
  bindCovers(view);

  if (!albumTracks(a.id)) {
    loadTracks(a.id).then(() => {
      if (location.hash !== `#a/${a.id}`) return;
      const full = albumTracks(a.id);
      const old = document.querySelector("#view-detail .tracks");
      if (!old) return;
      if (full) { old.outerHTML = tracksHTML(a, full); return; }
      /* 分片没下来：给个重试，别让「加载中」挂一辈子 */
      old.innerHTML = `<div class="tracks-head"><span>Tracks</span><span>${(a.k || []).length}</span></div>`
        + '<div class="tracks-loading">曲目没取到。<button class="random-btn" type="button" id="retry-tracks">重试 ↻</button></div>';
      const btn = document.getElementById("retry-tracks");
      if (btn) btn.addEventListener("click", () => {
        trackCache.delete(chunkKey(a.id));
        trackLoading.delete(chunkKey(a.id));
        btn.textContent = "重试中…";
        loadTracks(a.id).then(() => {
          const got = albumTracks(a.id);
          if (got) { const o = document.querySelector("#view-detail .tracks"); if (o) o.outerHTML = tracksHTML(a, got); }
          else btn.textContent = "重试 ↻";
        });
      });
    });
  }
  window.scrollTo(0, 0);
}

function bindCover(img) {
  const mark = () => img.parentElement.classList.add("fallback");
  img.addEventListener("error", mark, { once: true });
  if (img.complete && img.naturalWidth === 0) mark();
}

function bindCovers(root) {
  root.querySelectorAll(".cover img, .detail-cover img").forEach(bindCover);
}

function route() {
  const m = location.hash.match(/^#a\/(\d+)/);
  const shelfView = document.getElementById("view-shelf");
  const detailView = document.getElementById("view-detail");
  if (m) {
    shelfView.hidden = true;
    detailView.hidden = false;
    detailView.innerHTML = "";
    renderDetail(m[1]);
    document.title = `${byId.get(Number(m[1]))?.t || ""} — Music — 逆光天使`;
  } else {
    detailView.hidden = true;
    shelfView.hidden = false;
    document.title = "Music — 逆光天使";
    if (!document.getElementById("shelf").children.length) renderShelf();
  }
}

(function init() {
  renderShelf();
  route();

  let timer;
  document.getElementById("q").addEventListener("input", (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.q = e.target.value; state.shown = PAGE; renderShelf(); }, 160);
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value; state.shown = PAGE; renderShelf();
  });
  document.getElementById("more").addEventListener("click", moreShelf);

  /* 随机抽一张：在当前筛选结果里抽，连着抽不会抽到同一张 */
  let lastPick = 0;
  document.getElementById("random").addEventListener("click", () => {
    if (!current.length) return;
    let i = Math.floor(Math.random() * current.length);
    if (current.length > 1 && current[i].id === lastPick) i = (i + 1) % current.length;
    lastPick = current[i].id;
    location.hash = `#a/${lastPick}`;
  });
  window.addEventListener("hashchange", route, { signal: MUSIC_SIG });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && location.hash) location.hash = ""; }, { signal: MUSIC_SIG });

  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    items.forEach((el) => io.observe(el));
    MUSIC_CLEANUP.push(() => io.disconnect());
  } else items.forEach((el) => el.classList.add("in"));
})();

})();
