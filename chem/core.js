/* أدوات كتابة المحتوى */
const CH = [];
const T = (q, a, why, img) => ({k:"t", q, a, why, img});
const M = (q, o, why, img) => ({k:"m", q, o, why, img});   // o[0] هو الصحيح دايماً، والعرض عشوائي
const S = (q, a) => ({k:"s", q, a});
const I = (n, cap) => `<figure><img src="img/${n}.webp" alt="${cap.replace(/<[^>]+>/g,"").replace(/"/g,"")}" loading="lazy"><figcaption>${cap}</figcaption></figure>`;
const K = t => `<div class="tip k"><b>💡 حيلة حفظ</b><p>${t}</p></div>`;
const N = t => `<div class="tip n"><b>📌 ملاحظة</b><p>${t}</p></div>`;
const W = t => `<div class="tip w"><b>⚠️ انتبهي</b><p>${t}</p></div>`;
const B = id => `<div class="board" data-board="${id}"></div>`;

const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* عزل النص الإنجليزي والأرقام عن العربي عشان ما ينقلب الترتيب */
const LTR = /[A-Za-z0-9α-ωΑ-Ω](?:·(?=[⁰¹²³⁴-⁹])|[A-Za-z0-9α-ωΑ-Ω +\-−–→⇌=:(),.\/%'°≡⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ\[\]])*/g;
function bidi(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n =>
    n.parentElement.closest("svg,bdi,textarea,script,.en") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const s = n.nodeValue, f = document.createDocumentFragment(); let at = 0, m; LTR.lastIndex = 0;
    while ((m = LTR.exec(s))) {
      let r = m[0];
      for (;;) {
        const before = r;
        r = r.replace(/[ +\-−–→⇌=:,.\/'·(\[]+$/, "");
        let depth = 0, cut = -1;
        for (let i = 0; i < r.length; i++) { if (r[i] === "(") { if (!depth++) cut = i; } else if (r[i] === ")") { if (!depth) { cut = i; depth = 1; break; } if (!--depth) cut = -1; } }
        if (depth) r = r.slice(0, cut);
        if (r === before) break;
      }
      if (!r) continue;
      f.append(s.slice(at, m.index));
      const b = document.createElement("bdi"); b.dir = "ltr"; b.textContent = r;
      b.className = (/[A-Za-z]{2}/.test(r) ? "la" : "") + (r.length < 22 ? " nw" : "");
      f.append(b); at = m.index + r.length; LTR.lastIndex = at;
    }
    if (at) { f.append(s.slice(at)); n.replaceWith(f); }
  }
}
