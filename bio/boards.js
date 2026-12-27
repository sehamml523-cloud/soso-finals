/* السبورات التفاعلية. كل وحدة تستقبل العنصر ودالة win(key) تعطي نقاط مرة وحدة */
const svgT = (x, y, s, a = "") => `<text x="${x}" y="${y}" text-anchor="middle" ${a}>${s}</text>`;
const head = (t, s) => `<div class="b-h"><b>🧪 ${t}</b><span>${s}</span></div>`;
const press = (el, sel, b) => el.querySelectorAll(sel).forEach(x => x.setAttribute("aria-pressed", x === b));

const BOARDS = {
/* ── فوسفوليبيدات ── */
phos(el, win) {
  const H = [["l_pa","بدون راس","Phosphatidic acid"],["l_pc","كولين","Phosphatidyl choline, Lecithin"],["l_pe","إيثانول أمين","Phosphatidyl ethanolamine, Cephalin"],["l_pi","إنوزيتول","Phosphatidyl inositol"],["l_ps","سيرين","Phosphatidyl serine"],["l_pl","رابطة إيثير","Plasmalogen"]];
  const seen = new Set();
  el.innerHTML = head("ركّبي الراس", "اضغطي كل راس وشوفي وش يتغير في الرسمة") + `<div class="chips">${H.map((h, i) => `<button class="chip" data-i="${i}">${h[1]}</button>`).join("")}</div><div class="b-v"><img alt=""><p class="b-r"></p></div>`;
  const show = i => { const h = H[i]; const im = el.querySelector("img"); im.src = `img/${h[0]}.webp`; im.alt = h[2]; const r = el.querySelector(".b-r"); r.textContent = h[2]; bidi(r); press(el, ".chip", el.querySelectorAll(".chip")[i]); seen.add(i); if (seen.size === H.length) win("phos"); };
  el.querySelectorAll(".chip").forEach(b => b.onclick = () => show(+b.dataset.i)); show(0);
},
/* ── فيشر إلى هاورث: تحدي ── */
haworth(el, win) {
  const F = {2:"يمين", 3:"يسار", 4:"يمين"}, P = {1:[262,95], 2:[222,140], 3:[150,140], 4:[110,95]};
  let step = 2, placed = {}, c1 = null, msg = "";
  const draw = () => {
    const y = n => 28 + (n - 1) * 27, L = n => ({2:1,3:-1,4:1,5:1}[n]);
    let f = `<line x1="45" y1="${y(1) + 8}" x2="45" y2="${y(6) - 12}" class="ln"/>` + svgT(45, y(1), "CHO") + svgT(45, y(6) + 2, "CH2OH");
    for (let n = 2; n <= 5; n++) { const d = L(n), on = n === step; f += `<line x1="28" x2="62" y1="${y(n)}" y2="${y(n)}" class="ln"/>` + svgT(45 + d * 30, y(n) + 5, "OH", on ? 'class="hot"' : "") + svgT(45 - d * 28, y(n) + 5, "H", 'class="dim"'); }
    let r = `<path d="M110 95L148 58H222L262 95L222 140H150Z" class="ring"/><circle cx="222" cy="58" r="11" class="ox"/>` + svgT(222, 63, "O") + `<line x1="148" y1="58" x2="148" y2="34" class="ln"/>` + svgT(148, 28, "CH2OH");
    for (const n of [1, 2, 3, 4]) { const [x, yy] = P[n], v = n === 1 ? c1 : placed[n]; r += svgT(x + (n === 1 ? -14 : n === 4 ? 14 : 0), yy + (n === 1 || n === 4 ? 5 : -7), n, 'class="num"'); if (v) { const up = v === "فوق", y2 = yy + (up ? -24 : 24); r += `<line x1="${x}" x2="${x}" y1="${yy}" y2="${y2}" class="ln"/>` + svgT(x, y2 + (up ? -4 : 14), "OH", 'class="hot"'); } }
    const q = step <= 4 ? `الكربون ${step}: مجموعة OH على ال${F[step]} في فيشر. وين تروح في هاورث؟` : c1 ? `هذا ${c1 === "تحت" ? "ألفا" : "بيتا"} جلوكوز: OH عند الكربون 1 ${c1}. بدّلي وشوفي الفرق.` : "ممتاز! باقي الكربون 1، وهو الأنوميري: تحت يعني ألفا، وفوق يعني بيتا. جربي الاثنين.";
    el.innerHTML = head("حوّلي الجلوكوز من فيشر إلى هاورث", "يمين ينزل تحت، ويسار يطلع فوق") + `<svg viewBox="0 0 310 190" role="img" aria-label="جلوكوز فيشر وهاورث">${f}${r}</svg><p class="b-q">${q}</p><div class="chips"><button class="chip" data-v="فوق">⬆️ فوق</button><button class="chip" data-v="تحت">⬇️ تحت</button></div><p class="b-r" aria-live="polite">${msg}</p>`;
    bidi(el.querySelector(".b-q"));
    el.querySelectorAll(".chip").forEach(b => b.onclick = () => {
      const v = b.dataset.v;
      if (step <= 4) { const ok = (F[step] === "يمين" ? "تحت" : "فوق"); if (v === ok) { placed[step] = v; step++; msg = "✅ صح"; snd(1); } else { msg = "قريبة! تذكري: يمين تحت، ويسار فوق"; snd(0); } }
      else { c1 = v; msg = ""; win("haworth"); }
      draw();
    });
  };
  draw();
},
/* ── الشحنة مع pH ── */
zwit(el, win) {
  const A = [["أسبارتيك", 2.8], ["فالين", 6], ["لايسين", 9.7]]; let a = 1, ph = 2; const hit = new Set();
  el.innerHTML = head("تحكمي بالـ pH", "التحدي: وقّفي كل حمض من الثلاثة في النص") + `<div class="chips">${A.map((x, i) => `<button class="chip" data-i="${i}">${x[0]}</button>`).join("")}</div><svg viewBox="0 0 320 150" role="img" aria-label="حركة الحمض الأميني بين القطبين"></svg><label class="rng"><span></span><input type="range" min="1" max="13" step="0.1" aria-label="قيمة pH"></label><p class="b-r" aria-live="polite"></p>`;
  const sv = el.querySelector("svg"), inp = el.querySelector("input"); inp.value = ph;
  const draw = () => {
    const d = ph - A[a][1], z = Math.abs(d) < .25, x = 160 + Math.max(-95, Math.min(95, d * 26)), pos = d < 0;
    sv.innerHTML = `<rect x="6" y="20" width="34" height="80" rx="8" fill="#2f7fc1"/>${svgT(23, 66, "−", 'class="pole"')}<rect x="280" y="20" width="34" height="80" rx="8" fill="#e86a92"/>${svgT(297, 66, "+", 'class="pole"')}${svgT(34, 120, "الكاثود")}${svgT(286, 120, "الأنود")}<line x1="160" x2="160" y1="16" y2="104" stroke="#b9b2d2" stroke-dasharray="4 4"/><circle cx="${x}" cy="60" r="21" fill="${z ? "#2f9e6e" : pos ? "#e08a1e" : "#6b6ce7"}"/>${svgT(x, 67, z ? "0" : pos ? "+" : "−", 'class="pole"')}${svgT(160, 142, z ? "H3N⁺–CHR–COO⁻" : pos ? "H3N⁺–CHR–COOH" : "H2N–CHR–COO⁻", 'class="fx" direction="ltr"')}`;
    el.querySelector(".rng span").innerHTML = `<bdi dir="ltr">pH = ${(+ph).toFixed(1)}</bdi>`;
    const r = el.querySelector(".b-r"); r.textContent = z ? `🎯 وقف! هذي نقطة التعادل pI لل${A[a][0]}: ${A[a][1]}` : pos ? "الوسط أكثر حموضة من pI، فالحمض موجب ويروح للقطب السالب" : "الوسط أكثر قاعدية من pI، فالحمض سالب ويروح للقطب الموجب"; bidi(r);
    if (z && !hit.has(a)) { hit.add(a); snd(1); if (hit.size === 3) win("zwit"); }
  };
  inp.oninput = () => { ph = +inp.value; draw(); };
  el.querySelectorAll(".chip").forEach(b => b.onclick = () => { a = +b.dataset.i; press(el, ".chip", b); draw(); });
  press(el, ".chip", el.querySelectorAll(".chip")[a]); draw();
},
/* ── مستويات البروتين ── */
levels(el, win) {
  const beads = (pts, c) => `<polyline points="${pts.map(p => p.join()).join(" ")}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` + pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${["#6b6ce7","#e86a92","#f5b82e","#2f9e6e"][i % 4]}"/>`).join("");
  const blob = (x, y, c) => `<path d="M${x-30} ${y}C${x-40} ${y-35} ${x+10} ${y-45} ${x+18} ${y-18}S${x-22} ${y-6} ${x-10} ${y+12}S${x+38} ${y-12} ${x+30} ${y+16}S${x-26} ${y+36} ${x-26} ${y+12}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`;
  const L = [
    ["البناء الأول", "خرز مرصوص: ترتيب الأحماض الأمينية. الرابطة ببتيدية.", beads(Array.from({length: 13}, (_, i) => [22 + i * 23, 75]), "#b9b2d2")],
    ["البناء الثاني", "السلسلة التفت مثل الزنبرك. الرابطة هيدروجينية.", `<path d="M20 75${Array.from({length: 7}, (_, i) => `C${30 + i * 40} 10 ${52 + i * 40} 10 ${46 + i * 40} 75S${36 + i * 40} 140 ${60 + i * 40} 75`).join("")}" fill="none" stroke="#2f9e6e" stroke-width="7" stroke-linecap="round"/>`],
    ["البناء الثالث", "الزنبرك تكوّم وصار كورة ثلاثية الأبعاد. مثاله الميوجلوبين.", `<g transform="translate(-40 -20) scale(1.25)">${blob(160, 78, "#e08a1e")}</g>`],
    ["البناء الرابع", "أربع كور تجمعت مع بعض. مثاله الهيموجلوبين.", blob(120, 45, "#e86a92") + blob(200, 45, "#6b6ce7") + blob(120, 112, "#6b6ce7") + blob(200, 112, "#e86a92")]];
  let i = 0;
  const draw = () => { el.innerHTML = head("اطوي البروتين", "اضغطي \"اطويه\" وشوفي كيف يتحول") + `<svg viewBox="0 0 320 155" role="img" aria-label="${L[i][0]}">${L[i][2]}</svg><p class="b-q"><b>${L[i][0]}</b></p><p class="b-r">${L[i][1]}</p><div class="chips"><button class="chip" data-d="-1" ${i ? "" : "disabled"}>فكّيه</button><button class="chip hotb" data-d="1" ${i < 3 ? "" : "disabled"}>اطويه 🌀</button></div>`; el.querySelectorAll(".chip").forEach(b => b.onclick = () => { i += +b.dataset.d; snd(1); if (i === 3) win("levels"); draw(); }); };
  draw();
},
/* ── تركيب النيوكليوتيد ── */
build(el, win) {
  const N = {A:["Adenosine","Adenylic acid"],G:["Guanosine","Guanylic acid"],C:["Cytidine","Cytidylic acid"],U:["Uridine","Uridylic acid"],T:["Thymidine","Thymidylic acid"]};
  let b = null, s = null, p = false;
  const draw = () => {
    let r = "اختاري قاعدة وسكر عشان تبدين", ok = false;
    if (b && s) {
      if (b === "T" && s === "r") r = "❌ ما يزبط: T موجود في DNA فقط، وسكره ديوكسي ريبوز";
      else if (b === "U" && s === "d") r = "❌ ما يزبط: U موجود في RNA فقط، وسكره ريبوز";
      else { let n = N[b][p ? 1 : 0]; if (s === "d" && b !== "T") n = "Deoxy" + n.toLowerCase(); r = `${p ? "نيوكليوتيد" : "نيوكليوسيد"} في ${s === "r" ? "RNA" : "DNA"}: ${n}`; ok = p; }
    } else if (p && !b && !s) r = "الفوسفات لحالها ما تكفي، ركبي قاعدة وسكر";
    const pur = b === "A" || b === "G";
    const sv = `${p ? `<circle cx="58" cy="85" r="27" fill="#f5b82e"/>${svgT(58, 92, "P", 'class="pole"')}` : `<circle cx="58" cy="85" r="27" class="gh"/>`}${p && s ? '<line x1="85" x2="118" y1="85" y2="85" class="ln"/>' + svgT(101, 78, "5", 'class="num"') : ""}<path d="M155 50L195 78L180 122H130L115 78Z" ${s ? `fill="${s === "r" ? "#e86a92" : "#2f9e6e"}"` : 'class="gh"'}/>${s ? svgT(155, 95, s === "r" ? "ريبوز" : "ديوكسي", 'class="pole sm"') : ""}${b && s ? '<line x1="195" x2="222" y1="78" y2="78" class="ln"/>' + svgT(208, 71, "1", 'class="num"') : ""}<path d="M222 78L236 54H264L278 78L264 102H236Z" ${b ? 'fill="#2f7fc1"' : 'class="gh"'}/>${pur ? '<path d="M264 54L292 60V96L264 102L278 78Z" fill="#5f9fd4"/>' : ""}${b ? svgT(250, 86, b, 'class="pole"') : ""}`;
    el.innerHTML = head("ركّبي نيوكليوتيد", "ركّبي القطع وشوفي الاسم") + `<svg viewBox="0 0 310 150" role="img" aria-label="تركيب النيوكليوتيد">${sv}</svg><div class="chips">${"AGCTU".split("").map(x => `<button class="chip" data-b="${x}" aria-pressed="${b === x}">${x}</button>`).join("")}</div><div class="chips"><button class="chip" data-s="r" aria-pressed="${s === "r"}">ريبوز</button><button class="chip" data-s="d" aria-pressed="${s === "d"}">ديوكسي ريبوز</button><button class="chip" data-p aria-pressed="${p}">فوسفات</button></div><p class="b-r" aria-live="polite">${r}</p>`;
    bidi(el.querySelector(".b-r")); if (ok) win("build");
    el.querySelectorAll(".chip").forEach(c => c.onclick = () => { if (c.dataset.b) b = c.dataset.b; else if (c.dataset.s) s = c.dataset.s; else p = !p; draw(); });
  };
  draw();
},
/* ── النسخ الذاتي: اختاري الإنزيم ── */
repl(el, win) {
  const Q = [["السلسلتين ملتصقة. مين يفتحها؟","Helicase"],["انفتحت! مين يبني السلسلة الجديدة؟","Polymerase III"],["فيه قطع غير صحيحة. مين يستبدلها؟","Polymerase I"],["باقي فراغات بين القطع. مين يلحمها؟","Ligase"]];
  let i = 0, msg = "", opts = shuffle(Q.map(q => q[1]));
  const draw = () => {
    let g = ""; const open = i > 0;
    for (let k = 0; k < 11; k++) { const x = 25 + k * 27, c = ["#e86a92","#2f9e6e","#f5b82e","#2f7fc1"][k % 4], c2 = ["#2f9e6e","#e86a92","#2f7fc1","#f5b82e"][k % 4];
      const t = open ? 18 : 52, u = open ? 132 : 98;
      g += `<rect x="${x - 4}" y="${t}" width="8" height="22" fill="${c}"/><rect x="${x - 4}" y="${u - 22}" width="8" height="22" fill="${c2}"/>`;
      if (i > 1) { const bad = i === 2 && (k === 3 || k === 8), gap = i === 3 && (k === 3 || k === 8); g += `<rect x="${x - 4}" y="42" width="8" height="20" fill="${bad ? "#444" : c2}"/><rect x="${x - 4}" y="88" width="8" height="20" fill="${bad ? "#444" : c}"/>`; if (!gap && k < 10) g += `<path d="M${x} 64H${x + 27}M${x} 86H${x + 27}" stroke="#8a4fc9" stroke-width="4"/>`; } }
    const a = open ? 16 : 50, z = open ? 134 : 100;
    g += `<path d="M15 ${a}H305M15 ${z}H305" stroke="#463a86" stroke-width="5" stroke-linecap="round"/>`;
    el.innerHTML = head("انسخي DNA بنفسك", "اختاري الإنزيم الصح لكل خطوة") + `<svg viewBox="0 0 320 150" role="img" aria-label="خطوات نسخ DNA">${g}</svg><p class="b-q">${i < 4 ? Q[i][0] : "🎉 نسختين متماثلتين، كل وحدة فيها سلسلة قديمة (الغامقة) وسلسلة جديدة (البنفسجية)"}</p><div class="chips">${i < 4 ? opts.map(o => `<button class="chip" dir="ltr">${o}</button>`).join("") : '<button class="chip" data-r>من جديد</button>'}</div><p class="b-r" aria-live="polite">${msg}</p>`;
    el.querySelectorAll(".chip").forEach(b => b.onclick = () => { if (i === 4) { i = 0; msg = ""; } else if (b.textContent === Q[i][1]) { i++; msg = "✅ صح"; snd(1); if (i === 4) { msg = ""; win("repl"); } } else { msg = "مو هذا. جربي ثاني"; snd(0); } draw(); });
  };
  draw();
},
/* ── التثبيط ── */
inhib(el, win) {
  const D = [["بدون مثبط",0,"مادة التفاعل تدخل في الموقع الفعال وتطلع النواتج."],["تنافسي",1,"المثبط يزاحم على نفس الكرسي. زيدي مادة التفاعل وتغلبينه. الخطين يتقاطعون على محور 1/V، يعني Vmax ثابت و Km يزيد."],["لاتنافسي",2,"المثبط جلس في موقع ثاني وغيّر شكل الكرسي. الخطين يتقاطعون على محور 1/[S]، يعني Km ثابت و Vmax يقل."],["غير تنافسي",3,"المثبط ينتظر المادة تجلس ثم يقفل عليها. الخطين متوازيين، يعني الاثنين يقلون."],["غير عكسي",4,"المثبط لصق بالمركز الفعال نهائياً. الإنزيم انتهى، وزيادة المادة ما تنفع."]];
  const seen = new Set();
  el.innerHTML = head("وين يجلس المثبط؟", "جربي الأنواع كلها") + `<div class="chips">${D.map((d, i) => `<button class="chip" data-i="${i}">${d[0]}</button>`).join("")}</div><svg viewBox="0 0 320 170" role="img" aria-label="مكان المثبط والرسم البياني"></svg><p class="b-r" aria-live="polite"></p>`;
  const show = i => {
    seen.add(i);
    const bent = i === 2, E = `<path d="M78 30A52 52 0 1 0 78 134V${bent ? 112 : 104}H${bent ? 66 : 54}V${bent ? 92 : 94}H40V70H${bent ? 62 : 54}V60H78Z" fill="#9ccc65"/>` + svgT(63, 54, "E", 'class="pole"');
    const Sx = i === 0 || i === 3 ? 41 : 112, sub = `<path d="M${Sx + 38} 60V104H${Sx + 14}V94H${Sx}V70H${Sx + 14}V60Z" fill="#ff9966"/>` + svgT(Sx + 26, 88, "S", 'class="pole"');
    const inh = i === 1 || i === 4 ? `<path d="M79 60V104H55V94H41V70H55V60Z" fill="#00897b"/>` + svgT(66, 88, i === 4 ? "🔒" : "I", 'class="pole"') : i === 2 ? `<circle cx="42" cy="124" r="15" fill="#00897b"/>` + svgT(42, 131, "I", 'class="pole"') : i === 3 ? `<rect x="82" y="48" width="22" height="68" rx="5" fill="#00897b"/>` + svgT(93, 88, "I", 'class="pole"') : "";
    const ln = (x0, y0, sl, c, d = "") => `<line x1="${x0}" y1="${y0}" x2="312" y2="${y0 - (312 - x0) * sl}" stroke="${c}" stroke-width="3" ${d}/>`;
    // المحور الرأسي x=235، الأفقي y=140. الأصل: يقطع عند (-1/Km)=195 و (1/Vmax)=120
    const base = ln(195, 140, .5, "#6b6ce7"), alt = {1: ln(212, 140, 20 / 23, "#e86a92"), 2: ln(195, 140, 1, "#e86a92"), 3: ln(171, 140, .5, "#e86a92")}[i] || "";
    const plot = i === 4 ? svgT(245, 85, "ما فيه نشاط") : `<path d="M165 140H314M235 140V18" stroke="#8b84a5" stroke-width="2"/>${base}${alt}${svgT(235, 13, "1/V")}${svgT(292, 157, "1/[S]")}${svgT(190, 157, "−1/Km")}${alt ? '<circle cx="180" cy="26" r="5" fill="#e86a92"/>' + svgT(204, 31, "مثبط", 'class="sm2"') : ""}`;
    el.querySelector("svg").innerHTML = E + sub + inh + plot;
    const r = el.querySelector(".b-r"); r.textContent = D[i][2]; bidi(r); press(el, ".chip", el.querySelectorAll(".chip")[i]);
    if (seen.size === D.length) win("inhib");
  };
  el.querySelectorAll(".chip").forEach(b => b.onclick = () => show(+b.dataset.i)); show(0);
}
};
