"use strict";
/* ── تجهيز البيانات ── */
CH.forEach(c => {
  let st = 0, n = 0; const out = [], ex = EX[c.id];
  c.q.forEach(q => { if (q === "§") { st++; return; } q.id = c.id + n++; q.c = c; q.st = st; out.push(q); });
  ex.forEach(([s, q], i) => { q.id = c.id + "x" + i; q.c = c; q.st = s; out.push(q); });
  FX[c.id].forEach((q, i) => { q.id = c.id + "f" + i; q.c = c; q.st = -1; out.push(q); });   // للشوامل فقط
  c.q = out; c.sq = out.filter(q => q.st >= 0);
});
const ALL = CH.flatMap(c => c.q), QID = Object.fromEntries(ALL.map(q => [q.id, q]));
const EXAM = new Date("2026-12-28T11:00:00+03:00");
const FINALS = 5;
// توزيع ثابت: كل سؤال يظهر في اختبار شامل واحد فقط، فالخمسة مع بعض يغطون كل شي
const finalSet = k => CH.flatMap((c, ci) => c.q.filter((_, i) => (i * 3 + ci) % FINALS === k));

/* ── صوت ── */
let AC;
function snd(k) {
  if (D.mute) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
    const seq = {0:[[220,.12]], 1:[[660,.08],[880,.12]], 2:[[523,.1],[659,.1],[784,.1],[1047,.22]]}[k]; let t = AC.currentTime;
    for (const [f, d] of seq) { const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); t += d * .8; }
  } catch (e) {}
}

/* ── الشخصية والرسائل ── */
const CROWN = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M248,80a28,28,0,1,0-51.12,15.77l-26.79,33L146,73.4a28,28,0,1,0-36.06,0L85.91,128.74l-26.79-33a28,28,0,1,0-26.6,12L47,194.63A16,16,0,0,0,62.78,208H193.22A16,16,0,0,0,209,194.63l14.47-86.85A28,28,0,0,0,248,80Z"/></svg>';
const ava = (s, cls = "") => `<span class="ava ${cls}" style="--s:${s}px">${ME.img ? `<img src="${ME.img}" width="${s}" height="${s}" alt="${ME.alt}">` : '<span class="mas" aria-hidden="true">🧪</span>'}${CROWN}</span>`;
const pick = a => a[Math.random() * a.length | 0];
const YAY = ["كفووو 👏","صح عليك!","يا ذكية 🧠","ممتاز، كملي","إجابة بروفيسورة","ولا غلطة!","تمام التمام ✨","شطورة 🌟","الكيمياء تخاف منك", ...ME.yay];
const OOPS = ["ولا يهمك، الحين حفظتيها","غلطة هنا أحسن من غلطة بكرة","قريبة! شوفي السبب تحت","عادي، بترجع لك وتجاوبينها","خذيها معلومة جديدة 💡", ...ME.oops];
const SAY = Object.assign({
  first:["كل شي مشروح من الصفر، ابدئي بأول بطاقة وبس","ست شباتر بينك وبين الفل مارك"],
  go:["ماشية صح، كملي على نفس الهدوء","بطاقة ورا بطاقة، وتلقينها خلصت"],
  half:["عديتي النص! الباقي أقل من اللي راح"], end:["قربتي مرة، لا توقفين الحين"], done:["خلصتيها كلها! 👑"],
  night:["محطة هادية وبعدها نوم. النوم يثبت الحفظ 🌙"], last:["خذي نفس، اللي ذاكرتيه موجود. مراجعة خفيفة وبس"], over:["الحمد لله على السلامة 🤍"]
}, ME.say);
const NOTE = ME.note.length ? ME.note : ["تعب اليوم فرحة بكرة","شربتي موية؟ خمس دقايق راحة وارجعي أقوى 💧","أنتِ قدها 💪"];
const RES = Object.assign({3:["أسطورية! 👑"], 2:["ممتاز، قريبة من الكمال"], 1:["بداية حلوة، نعيدها؟"], 0:["ولا يهمك، راجعي وارجعي أقوى"]}, ME.res);
const COMBO = {3:"ثلاث ورا بعض 🔥", 5:"خمس! ما أحد يوقفك 🔥🔥", 8:"ثمان متتالية، وش هالمستوى؟", 10:"عشرررر! ملكة الكيمياء 👑", 15:"خمسطعش! أسطورة 🏆", 20:"عشرين متتالية!! الفل مارك جاي 💯"};
let toastT;
function toast(msg, big) {
  const t = document.getElementById("toast"); t.innerHTML = ava(44) + `<b>${msg}</b>`; t.className = "show" + (big ? " big" : "");
  clearTimeout(toastT); toastT = setTimeout(() => t.className = "", Math.max(big ? 3200 : 2000, msg.length * 75));
}
function confetti(n = 60) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const box = document.createElement("div"); box.className = "confetti";
  for (let i = 0; i < n; i++) { const p = document.createElement("i"); p.style.cssText = `left:${Math.random() * 100}%;background:${pick(["#e86a92","#f5b82e","#6b6ce7","#2f9e6e","#2f7fc1"])};animation-delay:${Math.random() * .5}s;--r:${Math.random() * 720 - 360}deg;--x:${Math.random() * 120 - 60}px`; box.append(p); }
  document.body.append(box); setTimeout(() => box.remove(), 3200);
}

/* ── نقاط ومستويات وأوسمة ── */
const LV = [[0,"مستكشفة"],[150,"متدربة مختبر"],[450,"كيميائية"],[900,"خبيرة جزيئات"],[1500,"عالمة"],[2300,"بروفيسورة"],[3300,"ملكة الكيمياء"]];
const level = () => { let i = 0; while (i + 1 < LV.length && D.xp >= LV[i + 1][0]) i++; return i; };
function xp(n, key) {
  if (key) { if (D.once[key]) return 0; D.once[key] = 1; }
  const a = level(); D.xp += n; save(); const b = level(); hud(n);
  if (b > a) setTimeout(() => { snd(2); confetti(80); toast(`ترقيتي! صرتِ <span>${LV[b][1]}</span> 🎖️`, 1); }, 500);
  return n;
}
const allStages = c => c.st.every((_, i) => D.stars[c.id + "-" + i]);
const BADGES = [
  ["first","🌱","أول خطوة","خلصي أول بطاقة شرح",() => Object.keys(D.done).length > 0],
  ["combo5","🔥","ولعت","5 إجابات صح متتالية",() => D.best >= 5],
  ["combo15","☄️","لا توقفين","15 إجابة صح متتالية",() => D.best >= 15],
  ["perfect","💎","كاملة","3 نجوم في محطة",() => Object.values(D.stars).some(v => v === 3)],
  ["boards","🧪","يد خبيرة","خلصي 4 سبورات",() => Object.keys(D.once).filter(k => k.startsWith("b-")).length >= 4],
  ["games","🧩","لعّيبة","فوزي بـ 15 لعبة داخل الشرح",() => Object.keys(D.once).filter(k => k.startsWith("g-")).length >= 15],
  ["fixer","🩹","ما تتركينها","صلحي 10 أغلاط",() => (D.fixed || 0) >= 10],
  ["speed","⚡","سريعة","12 نقطة في تحدي الدقيقة",() => D.speed >= 12],
  ["boss","⚔️","هزمتِ زعيم","اهزمي زعيم شابتر",() => CH.some(c => D.stars["boss-" + c.id])],
  ["bosses","🏰","فاتحة القلاع","اهزمي الزعماء الستة",() => CH.every(c => D.stars["boss-" + c.id])],
  ["final","👑","جاهزة للفل مارك","90% في اختبار شامل",() => Array.from({length: FINALS}, (_, k) => D["f" + k] || 0).some(v => v >= 90)]
];
function badges() {
  const got = BADGES.filter(b => !D.badges[b[0]] && b[4]()); if (!got.length) return;
  got.forEach(b => D.badges[b[0]] = 1); save();
  setTimeout(() => { snd(2); confetti(40); toast(`وسام جديد: ${got.map(b => b[1] + " " + b[2]).join("، ")}`, 1); }, 900);
}

/* ── أدوات العرض ── */
const app = document.getElementById("app");
const $ = (s, r = app) => r.querySelector(s), $$ = (s, r = app) => [...r.querySelectorAll(s)];
function render(html, color) { stopTimer(); app.innerHTML = html; document.body.style.setProperty("--c", color ? color.c : "#6b6ce7"); document.body.style.setProperty("--cs", color ? color.soft : "#ecebff"); bidi(app); scrollTo(0, 0); hud(); }
function hud(add) {
  const l = level(), a = LV[l][0], b = (LV[l + 1] || [D.xp + 1])[0], h = document.getElementById("hud");
  h.innerHTML = `<a href="#/" class="home" aria-label="الرئيسية">🏠</a><div class="lv"><b>${LV[l][1]}</b><span class="xb"><i style="width:${Math.min(100, (D.xp - a) / (b - a) * 100)}%"></i></span></div><span class="xp ${add ? "pop" : ""}">⭐ ${D.xp}${add ? `<em>+${add}</em>` : ""}</span><button id="mute" aria-label="${D.mute ? "تشغيل الصوت" : "كتم الصوت"}">${D.mute ? "🔇" : "🔊"}</button>`;
  h.querySelector("#mute").onclick = () => { D.mute = !D.mute; save(); hud(); snd(1); };
}
const mastery = c => Math.round(c.sq.filter(q => D.right[q.id]).length / c.sq.length * 100);
const starStr = n => `<span class="stars" aria-label="${n} من 3 نجوم">${[1, 2, 3].map(i => `<i class="${i <= n ? "on" : ""}">★</i>`).join("")}</span>`;
const left = () => { const m = Math.floor((EXAM - Date.now()) / 6e4); return m <= 0 ? null : m >= 1440 ? `${Math.floor(m / 1440)} يوم و ${Math.floor(m % 1440 / 60)} ساعة` : `${Math.floor(m / 60)} ساعة و ${m % 60} دقيقة`; };

/* ── الرئيسية ── */
const hoursLeft = () => (EXAM - Date.now()) / 36e5;
const stagesLeft = () => CH.flatMap(c => c.st.map((_, i) => [c, i])).filter(([c, i]) => !D.stars[c.id + "-" + i]);
const runs = () => Object.entries(D.run).filter(([h, r]) => /^#\/[tbf]\//.test(h) && r && r.ans > 0 && Date.now() - r.at < 432e5).sort((a, b) => b[1].at - a[1].at);
// وش أفضل خطوة الحين؟
function guide() {
  const h = hoursLeft(), left = stagesLeft(), wr = Object.keys(D.wrong).filter(k => QID[k]).length, run = runs()[0];
  if (h > 0 && h < 2.5) return ["#/cheat", "🌙", "الاختبار قرب، راجعي الزبدة فقط", "ورقة ليلة الاختبار"];
  if (run) return [run[0], "🔖", `وقفتي عند سؤال ${run[1].ans + 1} من ${run[1].total}`, run[1].title];
  if (left.length) { const [c, i] = left[0]; return [`#/s/${c.id}/${i}`, c.icon, left.length === 1 ? "آخر محطة!" : "محطتك الجاية", `${c.name}: ${c.st[i][0]}`, c.c]; }
  if (wr) return ["#/wrong", "🩹", "خلصتي المحطات. الحين نصلح الأغلاط", `أغلاطي: ${wr} سؤال`, "#c23f69"];
  for (let k = 0; k < FINALS; k++) if (D["f" + k] == null) return [`#/f/${k}`, "🏆", "جاهزة للشوامل", `الاختبار الشامل ${k + 1}`];
  return ["#/cheat", "🌙", "ما باقي إلا المراجعة", "ورقة ليلة الاختبار"];
}
// كم محطة باقي وكم ياخذ كل وحدة من الوقت المتاح (بعد خصم النوم ووقت الشوامل)
function pace() {
  const h = hoursLeft(), n = stagesLeft().length; if (h <= 2.5 || !n) return "";
  const m = Math.floor((h > 14 ? h - 11 : h > 5 ? h - 2 : h - 1) * 60 / n / 5) * 5; if (m > 120) return `باقي لك ${n} محطة، ووقتك واسع`;
  return m >= 25 ? `باقي لك ${n} محطة. محطة كل ${m} دقيقة وتخلصين، وفيه وقت للنوم والراحة` : `باقي لك ${n} محطة والوقت ضيق: ركزي على ⭐، واللي تعرفينه اختبريه على طول`;
}
function mood() {
  const h = hoursLeft(), n = CH.reduce((a, c) => a + c.st.length, 0), p = 1 - stagesLeft().length / n, hr = new Date().getHours();
  return h <= 0 ? "over" : h < 2.5 ? "last" : p === 1 ? "done" : !D.xp ? "first" : hr >= 23 || hr < 4 ? "night" : p >= .8 ? "end" : p >= .5 ? "half" : "go";
}
function Home() {
  const wr = Object.keys(D.wrong).filter(k => QID[k]).length, t = left(), total = Math.round(ALL.filter(q => D.right[q.id]).length / ALL.length * 100), g = guide(), pc = pace(), got = BADGES.filter(b => D.badges[b[0]]);
  const nOpen = CH.filter(allStages).length, open = CH.map((_, i) => i < nOpen);
  render(`
  ${!canSave ? `<p class="strip">⚠️ المتصفح ما يسمح بحفظ تقدمك، غالباً تصفح خاص. افتحي الموقع من نافذة عادية.</p>` : inApp ? `<p class="strip">افتحي الموقع من Safari أو Chrome بدل ما هو داخل التطبيق، عشان ما يضيع تقدمك.</p>` : ""}
  <section class="hero"><div class="mol" aria-hidden="true">${[..."⬡⬢⬡⬢⬡⬡"].map((x, i) => `<i style="--i:${i}">${x}</i>`).join("")}</div>
    <button class="me" aria-label="رسالة لك">${ava(108, "float")}</button>
    <div><h1>مغامرة الكيمياء الحيوية</h1><p id="say">${pick(SAY[mood()])}</p>
    ${t ? `<span class="count">⏳ باقي على الاختبار <b>${t}</b></span>` : ""}</div>
    <div class="ring" style="--p:${total}"><b>${total}%</b><small>إتقان</small></div>
  </section>
  <a class="go-on" href="${g[0]}" ${g[4] ? `style="--c:${g[4]}"` : ""}><span class="ic">${g[1]}</span><span><small>${g[2]}</small><b>${g[3]}</b></span><span class="play">يلا ▶</span></a>
  ${pc ? `<p class="pace">${pc}</p>` : ""}
  <details class="plan"><summary>🧭 أسرع طريق للفل مارك</summary><ol><li><b>محطة ورا محطة.</b> الشباتر مرتبة، وكل محطة شرحها قصير وبعدها اختبار. اللي تعرفينه اضغطي "أعرفها، اختبريني" ووفري وقتك.</li><li><b>أصلحي أغلاطك.</b> كل سؤال تغلطين فيه يروح لصفحة أغلاطي، ولا يطلع منها إلا لما تجاوبينه صح.</li><li><b>الشوامل الخمسة.</b> تمر على كل الأسئلة، ومعها أسئلة ما طلعت لك في المحطات.</li><li><b>ورقة ليلة الاختبار.</b> آخر مراجعة قبل ما تدخلين.</li></ol><p>وقتك ضيق؟ ابدئي بالبطاقات اللي عليها ⭐ لأنها المحددة في السلايدات. الباقي ما انحذف، فممكن يجي منه.</p></details>
  <h2 class="wk">الشباتر</h2>
  <div class="grid chs">${CH.map(c => { const s = c.st.reduce((a, _, i) => a + (D.stars[c.id + "-" + i] || 0), 0); return `<a class="ch" href="#/c/${c.id}" style="--c:${c.c};--cs:${c.soft}"><span class="ic">${c.icon}</span><div><h3>${c.name}</h3><span class="en2" dir="ltr">${c.en}</span></div>${D.stars["boss-" + c.id] ? '<span class="won" title="هزمتِ الزعيم">⚔️</span>' : ""}<div class="bar"><i style="width:${mastery(c)}%"></i></div><small><span>${c.st.length} محطات</span><span>★ ${s} من ${c.st.length * 3}</span><b>${mastery(c)}%</b></small></a>`; }).join("")}</div>
  ${ME.letters ? `<h2 class="wk">رسائلك</h2><p class="sub">كل شابتر تخلصين محطاته يفتح لك رسالة.</p><div class="mail">${CH.map((c, i) => `<button data-l="${i}" class="${open[i] ? "on" : ""}" aria-label="الرسالة ${i + 1}${open[i] ? "" : "، مقفلة"}"><span>${open[i] ? "💌" : "✉️"}</span><small>${open[i] ? "افتحيها" : i + 1}</small></button>`).join("")}</div>` : ""}
  <h2 class="wk">الاختبارات الشاملة</h2>
  <p class="sub">${ALL.length} سؤال على ${FINALS} اختبارات بدون تكرار بينها، منها ${ALL.filter(q => q.st < 0).length} ما طلعت لك في المحطات.</p>
  <div class="grid fin">${Array.from({length: FINALS}, (_, k) => `<a class="fx1" href="#/f/${k}"><b>شامل ${k + 1}</b><span>${finalSet(k).length} سؤال</span><em>${D["f" + k] != null ? D["f" + k] + "%" : "جديد"}</em></a>`).join("")}</div>
  <div class="grid tools">
    <a class="tool a" href="#/speed"><span>⚡</span><b>تحدي الدقيقة</b><small>أفضل نتيجة: ${D.speed}</small></a>
    <a class="tool b" href="#/wrong"><span>🩹</span><b>أغلاطي</b><small>${wr ? wr + " سؤال ينتظرك" : "نظيفة ✨"}</small></a>
    <a class="tool c" href="#/cheat"><span>🌙</span><b>ورقة ليلة الاختبار</b><small>الزبدة والفروقات</small></a>
  </div>
  <details class="plan bd"><summary><span>🎖️ أوسمتك</span><em>${got.length ? got.map(b => b[1]).join(" ") : ""} ${got.length} من ${BADGES.length}</em></summary><div class="bdg">${BADGES.map(b => `<div class="${D.badges[b[0]] ? "on" : ""}"><span>${D.badges[b[0]] ? b[1] : "🔒"}</span><b>${b[2]}</b><small>${b[3]}</small></div>`).join("")}</div></details>
  <footer>${ME.foot ? `<p class="en">${ME.foot}</p>` : ""}<a class="svl" href="#/save">💾 تقدمك محفوظ تلقائياً على هذا الجهاز. خذي نسخة احتياطية</a></footer>`);
  let last; $(".me").onclick = () => { let m; do m = pick(NOTE); while (m === last && NOTE.length > 1); last = m; const p = $("#say"); p.textContent = m; p.classList.remove("in"); void p.offsetWidth; p.classList.add("in"); snd(1); };
  $$(".mail button").forEach(b => b.onclick = () => open[b.dataset.l] ? letter(+b.dataset.l) : toast("خلصي محطات شابتر وتنفتح لك 💌"));
}
function letter(i) {
  const [h, p] = ME.letters[i], d = document.createElement("dialog"); d.className = "ltr0"; d.setAttribute("aria-label", h);
  d.innerHTML = `<div class="note-card">${ava(96, "float")}<h2>${h}</h2><p>${p}</p>${ME.sign ? `<p class="sign">${ME.sign}</p>` : ""}<button class="btn">🤍</button></div>`;
  document.body.append(d); d.onclose = () => d.remove(); d.onclick = e => { if (e.target === d) d.close(); }; d.querySelector(".btn").onclick = () => d.close(); d.showModal(); snd(2); confetti(50);
}

/* ── حفظ التقدم والنسخة ── */
const backupLink = () => location.href.split("#")[0] + "#/r/" + encode();
function Save() {
  render(`<section class="res sv"><span class="svi">💾</span><h1>تقدمك محفوظ تلقائياً</h1><p>كل إجابة تنحفظ لحالها على هذا الجهاز وفي هذا المتصفح. كل وحدة تفتح الرابط لها تقدمها الخاص، وما أحد يقدر يغير تقدم غيره.</p>
  <article class="card"><h1>خذي نسخة احتياطية</h1><p>انسخي الرابط وأرسليه لنفسك. لو ضاع تقدمك أو غيرتي الجهاز، افتحيه ويرجع كل شي.</p><div class="nav"><button class="btn" id="cp">انسخي رابط نسختي</button>${navigator.share ? '<button class="btn ghost" id="sh">مشاركة</button>' : ""}</div><textarea id="lk" rows="3" readonly dir="ltr" aria-label="رابط النسخة" hidden></textarea></article>
  <details class="cheat"><summary>استرجاع نسخة</summary><textarea id="in" rows="3" dir="ltr" aria-label="الصقي رابط النسخة هنا" placeholder="الصقي الرابط هنا"></textarea><button class="btn sm" id="rs">استرجاع</button></details>
  <details class="cheat"><summary>متى ممكن يضيع التقدم؟</summary><ul><li>لو مسحتي بيانات المتصفح أو سجل التصفح.</li><li>لو فتحتيه من نافذة خاصة، لأنها تمسح كل شي لما تقفلينها.</li><li>لو فتحتيه من جهاز أو متصفح ثاني، أو من داخل تطبيق مثل سناب. هنا ما ضاع، بس هو في المكان الأول.</li><li>في أجهزة Apple لو ما فتحتي الموقع أسبوع كامل.</li></ul></details>
  <a class="btn ghost" href="#/">الرئيسية</a></section>`);
  $("#cp").onclick = async () => { const u = backupLink(); try { await navigator.clipboard.writeText(u); toast("انتسخ! أرسليه لنفسك 💾", 1); } catch (e) { const l = $("#lk"); l.hidden = false; l.value = u; l.focus(); l.select(); toast("انسخي الرابط اللي تحت"); } };
  if ($("#sh")) $("#sh").onclick = () => navigator.share({title: "نسخة تقدمي في الكيمياء", url: backupLink()}).catch(() => {});
  $("#rs").onclick = () => { const v = $("#in").value.trim(); decode(v) ? location.hash = "#/r/" + v.replace(/^[\s\S]*#\/r\//, "") : toast("الرابط ناقص أو مو صحيح. انسخيه كامل"); };
}
function Restore(code) {
  const o = decode(code || ""); if (!o) { toast("رابط النسخة ناقص أو مو صحيح"); location.replace("#/save"); return; }
  const n = Object.keys(o.right).length;
  render(`<section class="res sv"><span class="svi">📦</span><h1>نسخة تقدم محفوظة</h1><p>فيها ⭐ ${o.xp || 0} نقطة و ${n} سؤال مجاوب صح.</p><p>إضافتها تجمعها مع اللي عندك هنا وما تمسح شي. إذا هي مو نسختك، اختاري لا.</p><div class="nav"><button class="btn" id="yes">أضيفيها لتقدمي</button><a class="btn ghost" href="#/">لا</a></div></section>`);
  $("#yes").onclick = () => { merge(o); save(); confetti(60); snd(2); toast("رجع تقدمك كامل 🤍", 1); location.replace("#/"); };
}

/* ── صفحة الشابتر: خريطة ── */
function Chapter(id) {
  const c = CH.find(x => x.id === id); if (!c) return Home();
  render(`<section class="ch-top"><span class="big">${c.icon}</span><div><h1>${c.name}</h1><span class="en2" dir="ltr">${c.en}</span></div>${ava(84, "float")}</section><p class="gist"><b>الفكرة كلها:</b> ${c.gist}</p>
  <div class="path">${c.st.map((s, i) => { const k = D.stars[c.id + "-" + i] || 0, d = c.secs.slice(s[1], s[2]).filter((_, j) => D.done[c.id + (s[1] + j)]).length, n = s[2] - s[1]; return `<div class="node ${k ? "ok" : ""}"><a class="dot" href="#/s/${c.id}/${i}" aria-label="ابدئي ${s[0]}">${k ? "✓" : i + 1}</a><div class="nt"><a href="#/s/${c.id}/${i}"><b>${s[0]}</b><small>${d} من ${n} بطاقات · ${c.q.filter(q => q.st === i).length} سؤال</small>${starStr(k)}</a><a class="tst" href="#/t/${c.id}/${i}">أعرفها، اختبريني ⚡</a></div></div>`; }).join("")}
  <a class="node boss ${allStages(c) ? "" : "dimm"}" href="#/b/${c.id}"><span class="dot">⚔️</span><span class="nt"><b>زعيم الشابتر</b><small>اختبار الشابتر كامل: ${c.sq.length} سؤال</small>${starStr(D.stars["boss-" + c.id] || 0)}</span></a></div>
  <details class="cheat"><summary>📝 زبدة الشابتر</summary><ul>${c.cheat.map(x => `<li>${x}</li>`).join("")}</ul></details>`, c);
}

/* ── المحطة: بطاقات شرح ثم لعبة ثم اختبار ── */
function Stage(id, i, at) {
  const c = CH.find(x => x.id === id), s = c && c.st[i]; if (!s) return Home();
  const n = s[2] - s[1];
  if (at == null) { at = 0; while (at < n - 1 && D.done[c.id + (s[1] + at)]) at++; if (D.done[c.id + (s[1] + n - 1)] && at === n - 1) at = 0; }
  const si = s[1] + at, x = c.secs[si], key = c.id + si, g = GM[c.id][si];
  render(`<div class="crumb"><a href="#/c/${c.id}">← ${c.name}</a><span>${s[0]}</span></div>
  <nav class="dots" aria-label="بطاقات المحطة">${Array.from({length: n}, (_, j) => `<button data-j="${j}" class="${j === at ? "cur" : ""} ${D.done[c.id + (s[1] + j)] ? "ok" : ""}" aria-label="بطاقة ${j + 1}"></button>`).join("")}<button data-q class="fl" aria-label="اختبار المحطة">🏁</button></nav>
  <article class="card"><header class="chd"><div class="ct"><span class="lvl l${x.l}">${x.l === 2 ? (c.id === "enz" ? "🎯 أساسي" : "⭐ ركّزي عليها") : "📖 افهميها"}</span><span class="src">سلايد ${x.s}</span></div><h1>${x.t}</h1></header><div class="body">${x.h}</div></article>
  <section class="game" id="game"></section>
  <div class="nav"><button class="btn ghost" id="prev" ${at ? "" : "disabled"}>السابقة</button><button class="btn" id="next">${at < n - 1 ? "فهمتها، التالي ◀" : "اختبار المحطة 🏁"}</button></div>`, c);
  $$(".dots button").forEach(b => b.onclick = () => b.dataset.q != null ? location.hash = `#/t/${c.id}/${i}` : Stage(id, i, +b.dataset.j));
  $$(".tw").forEach((w, k) => { wide(w); cover(w, `t-${key}-${k}`); });
  $$(".board").forEach(b => BOARDS[b.dataset.board](b, k => { if (xp(15, "b-" + k)) { snd(2); toast("خلصتي السبورة! +15 🧪"); badges(); } }));
  Game($("#game"), g, "g-" + key);
  $("#prev").onclick = () => Stage(id, i, at - 1);
  $("#next").onclick = () => {
    D.done[key] = 1; const got = xp(10, "d-" + key); save(); snd(1);
    if (at < n - 1) { Stage(id, i, at + 1); if (got) hud(10); } else location.hash = `#/t/${c.id}/${i}`;
    badges();
  };
}

/* الجداول العريضة تصير بطاقات على الجوال */
function wide(w) {
  const rows = [...w.querySelectorAll("tr")], h = [...rows[0].children].map(x => x.textContent.trim());
  if (h.length < 4 && !(innerWidth <= 620 && w.scrollWidth > w.clientWidth + 2)) return;
  w.classList.add("wide"); rows[0].className = "hdr";
  rows.slice(1).forEach(r => [...r.children].forEach((t, i) => { t.dataset.l = h[i]; if (t.textContent.trim() === "—") t.className = "nil"; if (i) { const v = document.createElement("span"); v.className = "v"; v.append(...t.childNodes); t.append(v); } }));
}

/* تغطية الجدول والتخمين */
function cover(w, key) {
  const cells = [...w.querySelectorAll("tr td:not(:first-child)")].filter(t => t.textContent.trim() && t.textContent.trim() !== "—");
  if (cells.length < 3) return;
  const b = document.createElement("button"); b.className = "cov"; b.textContent = "🙈 غطي الجدول وخمّني"; w.before(b);
  let on = false;
  const set = v => { on = v; cells.forEach(t => { t.classList.toggle("hid", v); v ? (t.tabIndex = 0, t.setAttribute("role", "button")) : (t.removeAttribute("tabindex"), t.removeAttribute("role")); }); b.textContent = v ? "👀 اكشفي الكل" : "🙈 غطي الجدول وخمّني"; };
  const open = t => { if (!t.classList.contains("hid")) return; t.classList.remove("hid"); snd(1); if (!cells.some(x => x.classList.contains("hid"))) { set(false); if (xp(8, key)) toast("كشفتيه كله! +8 🙌"); } };
  b.onclick = () => set(!on);
  cells.forEach(t => { t.addEventListener("click", () => open(t)); t.addEventListener("keydown", e => { if (on && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(t); } }); });
}

/* ألعاب البطاقات */
function Game(el, g, key) {
  if (!g) { el.remove(); return; }
  const win = miss => { const got = xp(miss ? 10 : 15, key); snd(2); el.classList.add("won"); el.innerHTML = `<div class="g-end">${ava(64, "jump")}<div><b>${miss ? "خلصتيها 👏" : "بدون ولا غلطة! 💎"}</b><p>${got ? `+${got} نقطة` : "مراجعة ممتازة"}</p></div><button class="btn sm ghost">مرة ثانية</button></div>`; $("button", el).onclick = () => { el.classList.remove("won"); Game(el, g, key); }; badges(); };
  const hd = `<div class="g-h"><span>🎮 لعبة سريعة</span><b>${g.t}</b></div>`;
  let miss = 0;
  if (g.g === "sort") {
    const bs = Object.keys(g.b), items = shuffle(bs.flatMap(b => g.b[b].map(x => [x, b]))); let i = 0;
    const draw = () => {
      if (i === items.length) return win(miss);
      el.innerHTML = hd + `<div class="g-p">${items.map((_, k) => `<i class="${k < i ? "on" : ""}"></i>`).join("")}</div><div class="g-c">${items[i][0]}</div><div class="g-b">${bs.map(b => `<button data-b="${b}">${b}</button>`).join("")}</div>`; bidi(el);
      $$("button", el).forEach(b => b.onclick = () => { if (b.dataset.b === items[i][1]) { snd(1); $(".g-c", el).classList.add("yes"); $$("button", el).forEach(z => z.disabled = true); setTimeout(() => { i++; draw(); }, 330); } else { miss++; snd(0); b.classList.add("no"); b.disabled = true; } });
    }; draw();
  } else if (g.g === "match") {
    let sel = null, n = 0;
    el.innerHTML = hd + `<div class="g-m">${[0, 1].map(s => `<div>${shuffle(g.p.map((p, i) => [p[s], i])).map(x => `<button data-s="${s}" data-i="${x[1]}">${x[0]}</button>`).join("")}</div>`).join("")}</div>`; bidi(el);
    $$("button", el).forEach(b => b.onclick = () => {
      if (!sel || sel.dataset.s === b.dataset.s) { sel && sel.classList.remove("sel"); sel = b; b.classList.add("sel"); return; }
      const a = sel; sel = null; a.classList.remove("sel");
      if (a.dataset.i === b.dataset.i) { snd(1); [a, b].forEach(z => { z.classList.add("yes"); z.disabled = true; }); if (++n === g.p.length) setTimeout(() => win(miss), 450); }
      else { miss++; snd(0); [a, b].forEach(z => { z.classList.add("no"); setTimeout(() => z.classList.remove("no"), 450); }); }
    });
  } else {
    let n = 0;
    el.innerHTML = hd + `<p class="g-s">اضغطي عليها بالترتيب الصح</p><div class="g-o">${shuffle(g.o.map((x, i) => [x, i])).map(x => `<button data-i="${x[1]}"><em></em>${x[0]}</button>`).join("")}</div>`; bidi(el);
    $$("button", el).forEach(b => b.onclick = () => { if (+b.dataset.i === n) { n++; snd(1); b.classList.add("yes"); b.disabled = true; $("em", b).textContent = n; if (n === g.o.length) setTimeout(() => win(miss), 450); } else { miss++; snd(0); b.classList.add("no"); setTimeout(() => b.classList.remove("no"), 450); } });
  }
}

/* ── الاختبار ── */
let streak = 0;
const norm = s => s.toLowerCase().replace(/[\u064B-\u0652ـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^\u0621-\u064Aa-z0-9]+/g, " ").trim().split(" ").map(w => w.replace(/^(وال|بال|لل|ال)(?=.{3})/, "")).filter(w => w.length > 1 || /[a-z0-9]/.test(w));
function Quiz({title, qs, color, boss, back, onEnd}) {
  const total = qs.length, key = location.hash, keep = key !== "#/wrong"; let queue = shuffle(qs).map(q => ({q, first: true})), firstOk = 0, answered = 0, wrongs = []; streak = 0;
  if (!total) return Home();
  // نحفظ مكانها بعد كل إجابة، فلو قفلت الصفحة ترجع لنفس السؤال
  const mind = () => { if (keep) D.run[key] = {title, total, ans: answered, ok: firstOk, at: Date.now(), q: queue.map(x => (x.first ? "" : "!") + x.q.id), w: wrongs.map(q => q.id)}; };
  const old = keep && D.run[key];
  const step = () => {
    if (!queue.length) return end();
    const {q, first} = queue[0], opts = q.k === "m" ? shuffle(q.o) : null;
    render(`<div class="crumb"><a href="${back}">✕ خروج</a><span>${title}</span></div>
    ${boss ? `<div class="hp"><span class="mon">${boss}</span><div><small>طاقة الزعيم</small><div class="hpb"><i style="width:${(1 - firstOk / total) * 100}%"></i></div></div></div>` : ""}
    <div class="qbar"><div class="bar"><i style="width:${answered / total * 100}%"></i></div><span>${Math.min(answered + 1, total)} من ${total}</span>${streak >= 2 ? `<span class="cmb">🔥 ${streak}</span>` : ""}</div>
    <article class="card quiz"><span class="kind">${first ? {t:"صح أو خطأ", m:"اختاري الإجابة", s:"سؤال قصير"}[q.k] : "رجعت لك 🔁"}</span><h1>${q.q}</h1>${q.img ? `<figure><img src="img/${q.img}.webp" alt="رمز كيميائي للسؤال"></figure>` : ""}
    <div class="opts ${q.k}">${q.k === "t" ? '<button data-v="1">✔ صح</button><button data-v="0">✖ خطأ</button>' : q.k === "m" ? opts.map((o, i) => `<button data-i="${i}">${o}</button>`).join("") : '<textarea rows="2" placeholder="اكتبي جوابك، أو قوليه لنفسك" aria-label="جوابك"></textarea><button class="btn" id="chk">صححي ✔</button>'}</div><div id="fb" aria-live="polite"></div></article>`, color);
    if (q.k === "s") {
      $("#chk").onclick = () => {
        const v = $("textarea").value, a = [...new Set(norm(q.a))], u = norm(v), hit = a.filter(w => u.includes(w)), pc = u.length ? hit.length / a.length : null, any = /^أي /.test(q.a);
        $("#chk").remove(); $("textarea").disabled = true;
        const words = q.a.split(/(\s+)/).map(w => { const k = norm(w); return k.length && k.some(z => u.includes(z)) ? `<mark>${w}</mark>` : w; }).join("");
        const fb = $("#fb"); fb.className = "fb mid"; fb.innerHTML = `<b>الجواب النموذجي</b><p class="ans">${words}</p>${pc == null ? "" : `<p class="hint">${any ? "الملون هو اللي ذكرتيه من القائمة" : pc >= .6 ? "جوابك قريب جداً من النموذجي 👌" : pc >= .3 ? "فيه جزء صح، شوفي اللي مو ملون" : "قارني جوابك بالنموذجي"}</p>`}<div class="self"><button class="btn ok">جبتها ✔</button><button class="btn bad">لا، رجعيها لي</button></div>`; bidi(fb);
        $(".ok", fb).onclick = () => { mark(true); next(); }; $(".bad", fb).onclick = () => { mark(false); next(); };
        fb.scrollIntoView({block:"nearest", behavior:"smooth"});
      }; return;
    }
    $$(".opts button").forEach(b => b.onclick = () => {
      const good = q.k === "t" ? (b.dataset.v === "1") === q.a : opts[b.dataset.i] === q.o[0];
      $$(".opts button").forEach(z => { z.disabled = true; if (q.k === "t" ? (z.dataset.v === "1") === q.a : opts[z.dataset.i] === q.o[0]) z.classList.add("yes"); }); if (!good) b.classList.add("no");
      mark(good); const fb = $("#fb"); fb.className = "fb " + (good ? "good" : "badd");
      fb.innerHTML = `<div class="fbh">${ava(52, good ? "jump" : "shake")}<b>${good ? COMBO[streak] || pick(YAY) : pick(OOPS)}</b></div>${!good && q.k === "m" ? `<p>الصح: <b>${q.o[0]}</b></p>` : ""}${q.why ? `<p>${q.why}</p>` : ""}<button class="btn" id="nx">التالي ◀</button>`; bidi(fb);
      $("#nx").onclick = next; $("#nx").focus({preventScroll:true}); fb.scrollIntoView({block:"nearest", behavior:"smooth"});
    });
  };
  const mark = good => {
    const it = queue.shift(), q = it.q; if (it.first) answered++;
    if (good) {
      streak++; D.best = Math.max(D.best || 0, streak); if (it.first) firstOk++;
      if (D.wrong[q.id]) { delete D.wrong[q.id]; D.fixed = (D.fixed || 0) + 1; }
      const n = D.right[q.id] ? 2 : 10; D.right[q.id] = 1; xp(n + (streak >= 5 ? 3 : 0)); snd(COMBO[streak] ? 2 : 1); if (COMBO[streak]) confetti(24);
      if (q.k === "s") toast(COMBO[streak] || pick(YAY));
    } else { streak = 0; D.wrong[q.id] = 1; delete D.right[q.id]; if (it.first) wrongs.push(q); queue.splice(Math.min(4, queue.length), 0, {q, first: false}); snd(0); }
    mind(); save(); badges();
  };
  const next = step;
  const end = () => {
    const pc = Math.round(firstOk / total * 100), st = pc >= 90 ? 3 : pc >= 75 ? 2 : pc >= 50 ? 1 : 0; delete D.run[key]; const had = CH.map(allStages); onEnd && onEnd(pc, st); save(); badges();
    const mail = ME.letters ? CH.findIndex((c, i) => !had[i] && allStages(c)) : -1, g = guide();
    if (st >= 2) { confetti(110); snd(2); }
    render(`<section class="res">${ava(130, st >= 2 ? "jump" : "float")}<h1>${pick(RES[st])}</h1><div class="bigst">${starStr(st)}</div><p class="pc">${pc}%</p><p>${firstOk} من ${total} صح من أول مرة</p>
    ${wrongs.length ? `<details open class="cheat"><summary>اللي غلطتي فيها أول مرة (${wrongs.length})</summary><ul>${wrongs.map(q => `<li>${q.q}<br><b>${q.k === "t" ? (q.a ? "صح" : "خطأ") + (q.why ? ". " + q.why : "") : q.k === "m" ? q.o[0] : q.a}</b></li>`).join("")}</ul></details>` : ""}
    ${mail >= 0 ? `<button class="mailb" id="ml">💌 <span>خلصتي ${CH[mail].name}. وصلتك رسالة</span></button>` : ""}
    <div class="nav"><a class="btn ghost" href="${back}">رجوع</a><button class="btn ghost" id="again">إعادة</button></div>
    ${g[0] !== key ? `<a class="go-on" href="${g[0]}" ${g[4] ? `style="--c:${g[4]}"` : ""}><span class="ic">${g[1]}</span><span><small>${st ? g[2] : "وإذا حابة تكملين"}</small><b>${g[3]}</b></span><span class="play">يلا ▶</span></a>` : ""}</section>`, color);
    if (mail >= 0) $("#ml").onclick = () => letter(CH.filter(allStages).length - 1);
    $("#again").onclick = () => Quiz({title, qs, color, boss, back, onEnd});
  };
  if (old && old.ans > 0 && old.total === total && Array.isArray(old.q) && old.q.every(x => QID[x.replace("!", "")])) {
    render(`<section class="res">${ava(110, "float")}<h1>${title}</h1><p>وقفتي عند سؤال ${Math.min(old.ans + 1, total)} من ${total}، وإجاباتك محفوظة.</p><div class="nav"><button class="btn" id="cont">أكمل من مكاني</button><button class="btn ghost" id="fresh">من البداية</button></div></section>`, color);
    $("#cont").onclick = () => { queue = old.q.map(x => ({q: QID[x.replace("!", "")], first: x[0] !== "!"})); answered = old.ans; firstOk = old.ok; wrongs = (old.w || []).map(x => QID[x]).filter(Boolean); step(); };
    $("#fresh").onclick = () => { delete D.run[key]; save(); step(); };
  } else step();
}
const keepBest = (k, v) => { D[k] = Math.max(D[k] || 0, v); };
const setStar = (k, v) => { D.stars[k] = Math.max(D.stars[k] || 0, v, 1); };

/* ── تحدي الدقيقة ── */
let timer; function stopTimer() { clearInterval(timer); timer = null; }
function Speed() {
  const pool = shuffle(ALL.filter(q => q.k === "t")); let i = 0, sc = 0, t = 60;
  render(`<section class="res">${ava(110, "float")}<h1>تحدي الدقيقة ⚡</h1><p>60 ثانية، صح أو خطأ. الصح بنقطة، والغلط ينقص نقطة.</p><p>أفضل نتيجة: <b>${D.speed}</b></p><button class="btn" id="st">ابدئي</button></section>`);
  $("#st").onclick = () => {
    const card = () => { const q = pool[i % pool.length]; $("#sq").textContent = q.q; bidi($("#sq")); };
    render(`<div class="crumb"><a href="#/">✕ خروج</a><span>تحدي الدقيقة</span></div><div class="sp"><b id="tm">60</b><span>النقاط: <b id="sc">0</b></span></div><div class="bar tb"><i id="tb" style="width:100%"></i></div><article class="card quiz"><h1 id="sq"></h1><div class="opts t"><button data-v="1">✔ صح</button><button data-v="0">✖ خطأ</button></div><p id="sf" class="hint"></p></article>`); card();
    $$(".opts button").forEach(b => b.onclick = () => { if (t <= 0) return; const q = pool[i % pool.length], ok = (b.dataset.v === "1") === q.a; sc = Math.max(0, sc + (ok ? 1 : -1)); if (ok) D.right[q.id] = 1; else { D.wrong[q.id] = 1; delete D.right[q.id]; } save(); snd(ok ? 1 : 0); $("#sc").textContent = sc; $("#sf").textContent = (ok ? "✅ " : "❌ ") + (q.why || (q.a ? "العبارة صحيحة" : "العبارة خاطئة")); bidi($("#sf")); i++; card(); });
    timer = setInterval(() => { t--; $("#tm").textContent = t; $("#tb").style.width = t / 60 * 100 + "%"; if (t <= 0) { const rec = sc > D.speed; keepBest("speed", sc); xp(sc * 2); badges(); if (rec) { confetti(90); snd(2); } render(`<section class="res">${ava(130, "jump")}<h1>${rec ? "رقم قياسي جديد! ⚡" : "انتهى الوقت"}</h1><p class="pc">${sc}</p><div class="nav"><a class="btn ghost" href="#/">الرئيسية</a><button class="btn" id="again">مرة ثانية</button></div></section>`); $("#again").onclick = Speed; } }, 1000);
  };
}

/* ── ورقة ليلة الاختبار ── */
const DIFF = [["Cysteine و Cystine","الأول فيه SH، والثاني اثنين منه مربوطين S-S"],["لاتنافسي و غير تنافسي","Non-competitive موقع مختلف، Uncompetitive بعد ارتباط المادة"],["أميلوز وأميلوبكتين","الأول غير متفرع، والثاني متفرع"],["نيوكليوسيد ونيوكليوتيد","الثاني زاد عليه فوسفات"],["Anomers و Epimers","نفس السكر يفرق في الأنوميري، وسكرين يفرقون في ذرة وحدة"],["Gluconic و Glucaric و Glucuronic","الألدهيد، ثم الطرفين، ثم الكحول الأولي"],["تحللي وأوكسيدي","رقم الحموضة، ثم رقم البيروكسيد"],["دنترة وتحلل مائي","غير الببتيدية، ثم الببتيدية"],["Ligase و Lyase","يربط، ثم يفكك"],["Transcription و Translation","نسخ في النواة، ثم ترجمة في السيتوبلازم"],["Asp و Asn","الحمض سالب الشحنة، والأميد بدون شحنة"],["Purines و Pyrimidines","حلقتين، ثم حلقة وحدة"],["السربروسيد والجانجليوسيد","سكر أحادي، ثم سكر أوليجو"],["ميوجلوبين وهيموجلوبين","بناء ثالث، ثم بناء رابع"]];
const CONF = ["<b>الجلايسين:</b> عرض يقول غير قطبي، وعرضين يقولون قطبي غير مشحون. التحديد الأصفر على غير القطبي.","<b>الهستيدين والأرجنين:</b> شبه أساسية في عرض، وأساسية في الثاني.","<b>البروتين:</b> أكثر من 40 حمض أميني في سلايد، وأكثر من 100 في سلايد ثاني.","<b>التريهالوز:</b> مكتوب بيتا في السلايد، وعلمياً ألفا.","<b>فيتامين ب3:</b> مكتوب ثيامين، والصحيح نياسين.","<b>الهستامين:</b> مكتوب مضاد للحساسية، والمعروف إنه يسبب أعراضها.","<b>الهيالويورنيك:</b> النص يقول جالاكتويورنيك، والرسمة والصحيح جلوكويورنيك.","<b>مواد H2S و SO2 و CO:</b> مكتوب لزيادة Trans، والسياق عن تقليله."];
function Cheat() {
  render(`<section class="ch-h">🌙<h1>ورقة ليلة الاختبار</h1><p class="gist">اقرئيها صباح الاختبار. اضغطي أي سطر عشان تعلمين إنك ضابطته.</p></section>
  <div class="cols">${CH.map(c => `<section class="sheet" style="--c:${c.c};--cs:${c.soft}"><h2>${c.icon} ${c.name}</h2><ul class="tick">${c.cheat.map((x, i) => `<li><button data-k="${c.id}-${i}" aria-pressed="${!!(D.tick || {})[c.id + "-" + i]}">${x}</button></li>`).join("")}</ul></section>`).join("")}</div>
  <h2 class="wk">أشياء تنلخبط</h2><div class="tw"><table><tr><th>الاثنين</th><th>الفرق</th></tr>${DIFF.map(d => `<tr><td><b>${d[0]}</b></td><td>${d[1]}</td></tr>`).join("")}</table></div>
  <h2 class="wk">السلايدات تختلف فيها</h2><p class="sub">لو تقدرين اسألي الدكتورة عنها، ولو ما قدرتِ جاوبي مثل السلايد.</p><ul class="conf">${CONF.map(x => `<li>${x}</li>`).join("")}</ul>
  <h2 class="wk">المحذوف</h2><p class="sub">عليها X في الملفات، فما شرحناها: الليبيدات سلايد 28 إلى 31 و 34 و 37 و 39 و 41 و 45 ومعادلة 46. الكربوهيدرات رسمة 64. النووية 39. الأمينية عمود رمز الحرف الواحد في 5، ومعادلات 55 و 57.</p>`);
  $$(".tick button").forEach(b => b.onclick = () => { D.tick = D.tick || {}; const k = b.dataset.k, v = !D.tick[k]; D.tick[k] = v; b.setAttribute("aria-pressed", v); snd(1); save(); });
  $$(".tw").forEach(w => cover(w, "t-diff"));
}

/* ── التنقل ── */
function route() {
  const [, p, a, b] = location.hash.split("/"), c = CH.find(x => x.id === a);
  if (p === "c") Chapter(a);
  else if (p === "s") Stage(a, +b);
  else if (p === "t" && c && c.st[+b]) Quiz({title: "اختبار: " + c.st[+b][0], qs: c.q.filter(q => q.st === +b), color: c, back: "#/c/" + c.id, onEnd: (pc, s) => setStar(c.id + "-" + b, s)});
  else if (p === "b" && c) Quiz({title: "زعيم " + c.name, qs: c.sq, color: c, boss: ["🐙","🐲","🦖","👾","🐉","🤖"][c.n - 1], back: "#/c/" + c.id, onEnd: (pc, s) => { if (s) setStar("boss-" + c.id, s); }});
  else if (p === "f" && +a >= 0 && +a < FINALS) Quiz({title: "شامل " + (+a + 1), qs: finalSet(+a), back: "#/", onEnd: pc => keepBest("f" + +a, pc)});
  else if (p === "wrong") { const w = Object.keys(D.wrong).map(k => QID[k]).filter(Boolean); w.length ? Quiz({title: "أغلاطي", qs: w, back: "#/"}) : (location.hash = "#/", toast("ما عندك أغلاط ✨")); }
  else if (p === "speed") Speed();
  else if (p === "cheat") Cheat();
  else if (p === "save") Save();
  else if (p === "r") Restore(a);
  else Home();
}
addEventListener("hashchange", route);

/* ── الظرف (إذا موجود في الصفحة) ── */
const intro = document.getElementById("intro");
if (intro && D.intro) intro.remove();
else if (intro) {
  intro.querySelectorAll(".ava0").forEach(x => x.outerHTML = ava(120));
  const env = intro.querySelector(".envelope");
  env.onclick = () => { if (env.classList.contains("open")) return; env.classList.add("open"); snd(2); setTimeout(() => intro.classList.add("card2"), 1100); };
  intro.querySelector(".gob").onclick = () => { D.intro = true; save(); intro.classList.add("gone"); confetti(70); setTimeout(() => intro.remove(), 600); };
}
route();
