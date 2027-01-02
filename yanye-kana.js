/* =========================================================
   五十音测试 / kana quiz —— 只在「日语」下出现
   ---------------------------------------------------------
   方向：h2r 平假名→罗马音 · k2r 片假名→罗马音 · r2h 罗马音→平假名
   范围：清音 46 / 浊音·半浊 23 / 拗音 33 / 全部 102
   ぢ・づ 与 じ・ず 同音，从题库里拿掉，避免一题两解。
   成绩存本机：nahyuu.ja.kana { asked, right, runs, best }
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 题库 ---------- */
  const RAW = [
    ["清音", "あア", "a"], ["清音", "いイ", "i"], ["清音", "うウ", "u"], ["清音", "えエ", "e"], ["清音", "おオ", "o"],
    ["清音", "かカ", "ka"], ["清音", "きキ", "ki"], ["清音", "くク", "ku"], ["清音", "けケ", "ke"], ["清音", "こコ", "ko"],
    ["清音", "さサ", "sa"], ["清音", "しシ", "shi"], ["清音", "すス", "su"], ["清音", "せセ", "se"], ["清音", "そソ", "so"],
    ["清音", "たタ", "ta"], ["清音", "ちチ", "chi"], ["清音", "つツ", "tsu"], ["清音", "てテ", "te"], ["清音", "とト", "to"],
    ["清音", "なナ", "na"], ["清音", "にニ", "ni"], ["清音", "ぬヌ", "nu"], ["清音", "ねネ", "ne"], ["清音", "のノ", "no"],
    ["清音", "はハ", "ha"], ["清音", "ひヒ", "hi"], ["清音", "ふフ", "fu"], ["清音", "へヘ", "he"], ["清音", "ほホ", "ho"],
    ["清音", "まマ", "ma"], ["清音", "みミ", "mi"], ["清音", "むム", "mu"], ["清音", "めメ", "me"], ["清音", "もモ", "mo"],
    ["清音", "やヤ", "ya"], ["清音", "ゆユ", "yu"], ["清音", "よヨ", "yo"],
    ["清音", "らラ", "ra"], ["清音", "りリ", "ri"], ["清音", "るル", "ru"], ["清音", "れレ", "re"], ["清音", "ろロ", "ro"],
    ["清音", "わワ", "wa"], ["清音", "をヲ", "wo"], ["清音", "んン", "n"],

    ["浊音", "がガ", "ga"], ["浊音", "ぎギ", "gi"], ["浊音", "ぐグ", "gu"], ["浊音", "げゲ", "ge"], ["浊音", "ごゴ", "go"],
    ["浊音", "ざザ", "za"], ["浊音", "じジ", "ji"], ["浊音", "ずズ", "zu"], ["浊音", "ぜゼ", "ze"], ["浊音", "ぞゾ", "zo"],
    ["浊音", "だダ", "da"], ["浊音", "でデ", "de"], ["浊音", "どド", "do"],
    ["浊音", "ばバ", "ba"], ["浊音", "びビ", "bi"], ["浊音", "ぶブ", "bu"], ["浊音", "べベ", "be"], ["浊音", "ぼボ", "bo"],
    ["浊音", "ぱパ", "pa"], ["浊音", "ぴピ", "pi"], ["浊音", "ぷプ", "pu"], ["浊音", "ぺペ", "pe"], ["浊音", "ぽポ", "po"],

    ["拗音", "きゃキャ", "kya"], ["拗音", "きゅキュ", "kyu"], ["拗音", "きょキョ", "kyo"],
    ["拗音", "しゃシャ", "sha"], ["拗音", "しゅシュ", "shu"], ["拗音", "しょショ", "sho"],
    ["拗音", "ちゃチャ", "cha"], ["拗音", "ちゅチュ", "chu"], ["拗音", "ちょチョ", "cho"],
    ["拗音", "にゃニャ", "nya"], ["拗音", "にゅニュ", "nyu"], ["拗音", "にょニョ", "nyo"],
    ["拗音", "ひゃヒャ", "hya"], ["拗音", "ひゅヒュ", "hyu"], ["拗音", "ひょヒョ", "hyo"],
    ["拗音", "みゃミャ", "mya"], ["拗音", "みゅミュ", "myu"], ["拗音", "みょミョ", "myo"],
    ["拗音", "りゃリャ", "rya"], ["拗音", "りゅリュ", "ryu"], ["拗音", "りょリョ", "ryo"],
    ["拗音", "ぎゃギャ", "gya"], ["拗音", "ぎゅギュ", "gyu"], ["拗音", "ぎょギョ", "gyo"],
    ["拗音", "じゃジャ", "ja"], ["拗音", "じゅジュ", "ju"], ["拗音", "じょジョ", "jo"],
    ["拗音", "びゃビャ", "bya"], ["拗音", "びゅビュ", "byu"], ["拗音", "びょビョ", "byo"],
    ["拗音", "ぴゃピャ", "pya"], ["拗音", "ぴゅピュ", "pyu"], ["拗音", "ぴょピョ", "pyo"]
  ];

  const KANA = RAW.map(([g, pair, r]) => {
    const half = pair.length / 2;
    return { g, r, h: pair.slice(0, half), k: pair.slice(half) };
  });

  const DIRS = [
    ["h2r", "平假名 → 读音"],
    ["k2r", "片假名 → 读音"],
    ["r2h", "读音 → 平假名"]
  ];
  const SCOPES = [["清音", "清音"], ["浊音", "浊音·半浊"], ["拗音", "拗音"], ["all", "全部"]];

  /* ---------- 状态 ---------- */
  const S = {
    dir: "h2r", scope: "all", size: 10,
    phase: "setup",
    queue: [], idx: 0, ok: 0, wrong: [], pick: null, opts: []
  };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  /* ---------- 成绩 ---------- */
  const KEY = "nahyuu.ja.kana";
  function stat() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "{}");
      return v && typeof v === "object" ? v : {};
    } catch (e) { return {}; }
  }
  function saveStat(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }

  /* ---------- 出题 ---------- */
  const pool = () => (S.scope === "all" ? KANA.slice() : KANA.filter((x) => x.g === S.scope));
  const countOf = (k) => (k === "all" ? KANA.length : KANA.filter((x) => x.g === k).length);
  const ansOf = (item) => (S.dir === "r2h" ? item.h : item.r);

  function optionsFor(item) {
    const key = S.dir === "r2h" ? "h" : "r";
    const ans = ansOf(item);
    const near = shuffle(KANA.filter((x) => x !== item && x.g === item.g && x[key] !== ans));
    const far = shuffle(KANA.filter((x) => x.g !== item.g && x[key] !== ans));
    const out = [ans];
    near.concat(far).forEach((x) => {
      if (out.length < 4 && out.indexOf(x[key]) < 0) out.push(x[key]);
    });
    return shuffle(out);
  }

  function buildQueue() {
    const p = shuffle(pool());
    const n = S.size === "all" ? p.length : Math.min(Number(S.size), p.length);
    return p.slice(0, n);
  }

  function prep() {
    const item = S.queue[S.idx];
    S.pick = null;
    S.opts = item ? optionsFor(item) : [];
  }

  function go(list) {
    S.queue = list && list.length ? list.slice() : buildQueue();
    if (!S.queue.length) return;
    S.idx = 0; S.ok = 0; S.wrong = []; S.phase = "quiz";
    prep();
    render();
  }

  function answer(v) {
    if (S.pick !== null) return;
    const item = S.queue[S.idx];
    if (!item || S.opts.indexOf(v) < 0) return;
    S.pick = v;
    const right = v === ansOf(item);
    if (right) S.ok++; else S.wrong.push(item);
    const st = stat();
    st.asked = (st.asked || 0) + 1;
    st.right = (st.right || 0) + (right ? 1 : 0);
    saveStat(st);
    render();
    const nb = document.getElementById("kana-next");
    if (nb) nb.focus({ preventScroll: true });
  }

  function advance() {
    if (S.pick === null) return;
    if (S.idx + 1 >= S.queue.length) { finish(); return; }
    S.idx++;
    prep();
    render();
    const b = document.getElementById("kana-board");
    if (b) b.scrollIntoView({ block: "nearest" });
  }

  function finish() {
    if (!S.queue.length) { S.phase = "setup"; render(); return; }
    const rate = Math.round((S.ok / S.queue.length) * 100);
    const st = stat();
    st.runs = (st.runs || 0) + 1;
    if (rate > (st.best || 0)) st.best = rate;
    saveStat(st);
    S.phase = "done";
    render();
  }

  /* ---------- 朗读 ---------- */
  function say(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ja-JP";
      u.rate = 0.8;
      const v = (window.speechSynthesis.getVoices() || []).find((x) => /^ja/i.test(x.lang));
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------- 渲染 ---------- */
  const chip = (attr, val, label, count, on) =>
    '<button class="fr-chip' + (on ? " on" : "") + '" type="button" ' + attr + '="' + val + '">' +
    label + (count != null ? "<em>" + count + "</em>" : "") + "</button>";

  function setupHTML() {
    const st = stat();
    const line = st.asked
      ? "累计 " + st.asked + " 题 · 正确 " + Math.round(((st.right || 0) / st.asked) * 100) + "% · 最高单轮 " + (st.best || 0) + "%"
      : "本机还没测过";

    return '<div class="kana-setup">' +
      '<p class="fr-hint">随时开测，四选一。方向、范围、题量都可以现改，成绩只留在这台设备上。</p>' +

      '<div class="fr-band"><span>方向</span><em>' + DIRS.length + " 种</em></div>" +
      '<div class="fr-levels">' + DIRS.map(([k, l]) => chip("data-dir", k, l, null, S.dir === k)).join("") + "</div>" +

      '<div class="fr-band"><span>范围</span><em>' + pool().length + " / " + KANA.length + " 个</em></div>" +
      '<div class="fr-levels">' + SCOPES.map(([k, l]) => chip("data-scope", k, l, countOf(k), S.scope === k)).join("") + "</div>" +

      '<div class="fr-band"><span>题量</span><em>' +
      (S.size === "all" ? "整组 " + pool().length + " 题" : "从 " + pool().length + " 个里随机抽") + "</em></div>" +
      '<div class="fr-levels">' +
      chip("data-size", "10", "10 题", null, S.size === 10) +
      chip("data-size", "20", "20 题", null, S.size === 20) +
      chip("data-size", "all", "全部", null, S.size === "all") +
      "</div>" +

      '<div class="kana-actions"><button class="fr-btn on" id="kana-go" type="button">开始测试</button>' +
      (st.asked ? '<button class="fr-btn" id="kana-clear" type="button">清除记录</button>' : "") +
      '<span class="kana-stat">' + esc(line) + "</span></div>" +

      '<p class="kana-note">ぢ・づ 与 じ・ず 同音，不单独出题；を 读 wo，作助词时读 o。测试中可用键盘 1–4 选，回车下一题。</p>' +
      "</div>";
  }

  function quizHTML() {
    const item = S.queue[S.idx];
    if (!item) return setupHTML();
    const total = S.queue.length;
    const answered = S.idx + (S.pick !== null ? 1 : 0);
    const pct = total ? (answered / total) * 100 : 0;
    const isRom = S.dir === "r2h";
    const ask = isRom ? item.r : (S.dir === "k2r" ? item.k : item.h);
    const prompt = isRom ? "这个读音写作哪个假名？" : (S.dir === "k2r" ? "这个片假名读什么？" : "这个平假名读什么？");
    const ans = ansOf(item);

    let opts = "";
    S.opts.forEach((v, i) => {
      let cls = "kana-opt" + (isRom ? " kana-glyph" : "");
      if (S.pick !== null) {
        if (v === ans) cls += " right";
        else if (v === S.pick) cls += " wrong";
        else cls += " dim";
      }
      opts += '<button class="' + cls + '" type="button" data-v="' + esc(v) + '"' +
        (S.pick !== null ? " disabled" : "") + '><i aria-hidden="true">' + (i + 1) +
        "</i><span>" + esc(v) + "</span></button>";
    });

    let fb = "";
    if (S.pick !== null) {
      const right = S.pick === ans;
      fb = '<p class="kana-fb ' + (right ? "ok" : "no") + '"><span class="tag">' + (right ? "对" : "错") + "</span>" +
        "正确答案 <b>" + esc(item.h) + "</b><em>" + esc(item.r) + "</em> ｜ 片假名 <b>" + esc(item.k) + "</b>" +
        '<button class="kana-say" type="button" data-say="' + esc(item.h) + '" aria-label="朗读这个假名">▶</button></p>' +
        '<div class="kana-nextrow"><button class="fr-btn on" id="kana-next" type="button">' +
        (S.idx + 1 >= total ? "看结果 ↵" : "下一题 ↵") + "</button></div>";
    }

    return '<div class="kana-quiz">' +
      '<div class="kana-top">' +
      '<span class="kana-count">第 <b>' + (S.idx + 1) + "</b> / " + total + "</span>" +
      '<span class="kana-score">✓ ' + S.ok + " ｜ ✗ " + (answered - S.ok) + "</span>" +
      '<span class="kana-bar"><i style="width:' + pct.toFixed(2) + '%"></i></span>' +
      '<button class="fr-btn" id="kana-quit" type="button">结束</button>' +
      "</div>" +
      '<div class="kana-card">' +
      '<p class="kana-prompt">' + prompt + "</p>" +
      '<div class="kana-ask' + (isRom ? " rom" : "") + '">' + esc(ask) + "</div>" +
      '<div class="kana-opts">' + opts + "</div>" + fb +
      "</div></div>";
  }

  function doneHTML() {
    const total = S.queue.length;
    const rate = total ? Math.round((S.ok / total) * 100) : 0;
    const st = stat();
    const dirName = (DIRS.find((d) => d[0] === S.dir) || DIRS[0])[1];
    const scopeName = (SCOPES.find((x) => x[0] === S.scope) || SCOPES[3])[1];
    const body = S.wrong.length
      ? '<div class="fr-band"><span>错的</span><em>' + S.wrong.length + " 个</em></div>" +
        '<div class="fr-levels kana-errs">' + S.wrong.map((x) =>
          '<span class="fr-chip kana-chip"><b>' + esc(x.h) + "</b><em>" + esc(x.r) + "</em></span>").join("") + "</div>"
      : '<p class="fr-hint">一个都没错。这组已经没什么可问的了，换片假名或拗音再来。</p>';

    return '<div class="kana-result">' +
      '<div class="kana-final"><b>' + S.ok + "</b><span>/ " + total + "</span></div>" +
      '<p class="kana-rate">正确率 ' + rate + "% <em>· 最高单轮 " + (st.best || 0) + "% · 累计 " + (st.asked || 0) + " 题</em></p>" +
      '<p class="kana-conf">' + esc(dirName + " · " + scopeName + " · " + total + " 题") + "</p>" +
      body +
      '<div class="kana-actions">' +
      '<button class="fr-btn on" id="kana-again" type="button">再来一轮</button>' +
      (S.wrong.length ? '<button class="fr-btn" id="kana-retry" type="button">只练错的</button>' : "") +
      '<button class="fr-btn" id="kana-setup" type="button">换设置</button>' +
      "</div></div>";
  }

  function render() {
    const b = document.getElementById("kana-board");
    if (!b) return;
    b.innerHTML = S.phase === "quiz" ? quizHTML() : S.phase === "done" ? doneHTML() : setupHTML();
  }

  /* ---------- 事件 ---------- */
  function bind() {
    const b = document.getElementById("kana-board");
    if (!b || b.dataset.bound) return;
    b.dataset.bound = "1";

    b.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.id === "kana-go") { go(); return; }
      if (t.id === "kana-clear") {
        const st = stat();
        if (!confirm("清空五十音测试的累计记录？（" + (st.asked || 0) + " 题 · 最好 " + (st.best || 0) + "%）语法勾选不受影响。")) return;
        try { localStorage.removeItem(KEY); } catch (e) {}
        render();
        return;
      }
      if (t.id === "kana-again") { go(); return; }
      if (t.id === "kana-retry") { go(S.wrong); return; }
      if (t.id === "kana-setup") { S.phase = "setup"; render(); return; }
      if (t.id === "kana-next") { advance(); return; }
      if (t.id === "kana-quit") {
        const answered = S.idx + (S.pick !== null ? 1 : 0);
        S.queue = S.queue.slice(0, answered);
        finish();
        return;
      }
      if (t.dataset.say) { say(t.dataset.say); return; }
      if (t.dataset.dir) { S.dir = t.dataset.dir; render(); return; }
      if (t.dataset.scope) { S.scope = t.dataset.scope; render(); return; }
      if (t.dataset.size) { S.size = t.dataset.size === "all" ? "all" : Number(t.dataset.size); render(); return; }
      if (t.classList.contains("kana-opt") && S.pick === null) { answer(t.dataset.v); }
    }, { signal: window.__pageSignal });

    document.addEventListener("keydown", (e) => {
      const pane = document.querySelector('.yan-pane[data-pane="kana"]');
      if (!pane || pane.hidden || S.phase !== "quiz") return;
      if (S.pick === null && /^[1-4]$/.test(e.key)) {
        const v = S.opts[Number(e.key) - 1];
        if (v) { e.preventDefault(); answer(v); }
        return;
      }
      if (S.pick !== null && e.key === "Enter" && !e.target.closest("button")) {
        e.preventDefault();
        advance();
      }
    }, { signal: window.__pageSignal });
  }

  /* ---------- 与语言切换同步 ---------- */
  window.KANA_QUIZ = {
    sync(key) {
      const tab = document.querySelector('.yan-tab[data-tab="kana"]');
      const pane = document.querySelector('.yan-pane[data-pane="kana"]');
      const isJa = key === "ja";
      if (tab) tab.hidden = !isJa;
      if (!isJa && pane && !pane.hidden) {
        const gram = document.querySelector('.yan-tab[data-tab="gram"]');
        if (gram) gram.click();
      }
    }
  };

  bind();
  render();
})();