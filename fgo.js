/* =========================================================
   「灵」——FGO 英灵原著书单
   数据在 fgo-data.js（据 FGO英灵原著与译本总表.xlsx 整理，封面取自豆瓣书目）
   字段：n 序号  g 文化圈  t 原著书名  z 中文书名  a 作者  s 对应从者  c 封面
   ========================================================= */
(function () {
  if (typeof FGO === "undefined" || !FGO.length) return;

  const esc = (s) => String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  // 拉丁／希腊／西里尔字母写成书卷气的斜体；汉字、阿拉伯文、梵文等保持正体
  const SERIF = /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\s\d.,'’"“”·:;()\-–—]+$/u;

  function card(b) {
    const title = `<h4 class="fgo-title${SERIF.test(b.t) ? " lat" : ""}">${esc(b.t)}</h4>`;
    // 没有中译本的冷门文本：黑布封面，只压一个书名的头两个字／头一个词
    const mark = SERIF.test(b.t) ? b.t.split(/\s+/)[0].slice(0, 9) : b.t.slice(0, 2);
    const cover = b.c
      ? `<span class="book-cover"><img src="${esc(b.c)}" alt="${esc(b.t)}" loading="lazy" decoding="async"></span>`
      : `<span class="book-cover blank"><i>${esc(mark)}</i><u>未刊中译</u></span>`;
    const zh = b.z ? `<span class="book-zh">《${esc(b.z)}》</span>` : "";
    const sv = b.s ? `<span class="book-servants">${esc(b.s)}</span>` : "";
    return `
      <article class="book fgo-book" data-no="${b.n}" title="${esc(b.t)}${b.z ? " · " + esc(b.z) : ""}">
        ${cover}
        <span class="book-main">
          ${title}
          <span class="book-meta">${esc(b.a)}</span>
          ${zh}
          ${sv}
        </span>
      </article>`;
  }

  const groups = new Map();
  FGO.forEach((b) => {
    if (!groups.has(b.g)) groups.set(b.g, []);
    groups.get(b.g).push(b);
  });

  const shelf = document.getElementById("fgo-shelf");
  if (!shelf) return;
  const entries = [...groups.entries()];
  shelf.innerHTML = entries.map(([g, list], i) => `
      <div class="group-head" id="fg-${i}"><span>${esc(g)}</span><span>${list.length}</span></div>
      ${list.map(card).join("")}`).join("");

  /* 分类索引：点一下跳到那一组 */
  const nav = document.getElementById("fgo-nav");
  const offsets = () => {
    if (typeof window.__readNavOffset === "function") return window.__readNavOffset(document.getElementById("fgo-nav"));
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 64;
    const head = document.querySelector("#fold-ling .fold-head");
    const headH = head ? head.getBoundingClientRect().height : 100;
    return navH + headH + 52;
  };
  if (nav) {
    nav.innerHTML = entries.map(([g, list], i) =>
      `<button type="button" data-jump="fg-${i}">${esc(g)}<em>${list.length}</em></button>`).join("");

    const btns = [...nav.querySelectorAll("button[data-jump]")];
    const heads = [...shelf.querySelectorAll(".group-head")];

    btns.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        const top = heads[i].getBoundingClientRect().top + window.scrollY - offsets();
        window.scrollTo({ top, behavior: "smooth" });
        btns.forEach((b) => b.classList.toggle("on", b === btn));
        // 视口外的卡片是估算高度，落点会差几十像素：滚停之后再对齐一次
        let settled = false;
        const settle = () => {
          if (settled) return;
          settled = true;
          const d = heads[i].getBoundingClientRect().top - offsets();
          if (Math.abs(d) > 20) window.scrollBy(0, d);
        };
        window.addEventListener("scrollend", settle, { once: true });
        setTimeout(settle, 1400);
      });
    });

    // 滚到哪一组，就把索引里那一条点亮
    let ticking = false;
    const mark = () => {
      const line = offsets() + 6;
      let cur = 0;
      heads.forEach((h, i) => { if (h.getBoundingClientRect().top <= line) cur = i; });
      btns.forEach((b, i) => b.classList.toggle("on", i === cur));
    };
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; mark(); });
    }, { passive: true });
    mark();
  }

  // 顶栏总数 = 灵 + 肉（肉未展开时也能算出来）
  const stat = document.getElementById("stat-books");
  const weread = window.__werCount || 0;
  if (stat) stat.textContent = `${FGO.length + weread} 本`;

  const lingCount = document.getElementById("ling-count");
  if (lingCount) lingCount.textContent = `${FGO.length} 本 · 希腊到近代 · 原著书名 / 作者 / 中译`;

  const rouCount = document.getElementById("rou-count");
  if (rouCount && weread) rouCount.textContent = `${weread} 本 · 在读与读过`;
})();
