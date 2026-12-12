/* 记录页：分组折叠。默认全收起，点标题展开。
   唱片和「言」共用这一套，状态不记忆——每次进来都是收起的。 */
const NS = window.__pageSignal;

/* 右上角原先是写死的「12 丝」，只跟上了「线」那一组；
   改成把五组的条数加起来，加内容时不用再手动改。 */
(function totalBadge() {
  const nums = [...document.querySelectorAll(".note-side em")]
    .map((e) => parseInt(e.textContent, 10))
    .filter((n) => n > 0);
  const badge = document.querySelector(".section-eyebrow span:last-child");
  if (!badge || !nums.length) return;
  badge.textContent = `${nums.reduce((a, b) => a + b, 0)} 则`;
})();

document.querySelectorAll(".note-group").forEach((g) => {
  const btn = g.querySelector(".note-toggle");
  const body = g.querySelector(".note-body");
  if (!btn || !body) return;
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", open ? "false" : "true");
    btn.classList.toggle("open", !open);
    body.hidden = open;
  }, { signal: NS });
});
