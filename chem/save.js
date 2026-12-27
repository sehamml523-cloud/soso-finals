/* ── حفظ التقدم ── كل جهاز له نسخته، وما فيه شي ينرسل لأي مكان */
const ME = Object.assign({key:"biochem-v1", yay:[], oops:[], say:{}, note:[], res:{}}, window.MINE);
const KEY = ME.key, MAPS = ["done","stars","wrong","right","once","badges","tick","run"], NUMS = ["xp","speed","best","fixed","t","f0","f1","f2","f3","f4"];
const D = {xp:0, done:{}, stars:{}, wrong:{}, right:{}, once:{}, badges:{}, tick:{}, run:{}, speed:0, mute:false, intro:false, t:0};
const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
function clean(o) {   // يقبل السليم فقط، ولو جزء خربان ما يخرب الباقي
  if (!isObj(o)) return null;
  const r = {mute: !!o.mute, intro: !!o.intro};
  MAPS.forEach(k => r[k] = isObj(o[k]) ? {...o[k]} : {});
  NUMS.forEach(k => { if (Number.isFinite(o[k]) && o[k] >= 0) r[k] = o[k]; });
  return r;
}
const read = k => { try { return clean(JSON.parse(localStorage.getItem(k))); } catch (e) { return null; } };
let canSave = true;
function save() { D.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(D)); canSave = true; } catch (e) { canSave = false; } }
// الدمج يزيد وما ينقص: الأعلى يفوز، والسؤال ياخذ آخر حالة له
function merge(o) {
  const nw = (o.t || 0) > (D.t || 0) ? o : D, od = nw === o ? D : o, right = {}, wrong = {};
  for (const s of [od, nw]) for (const id of new Set([...Object.keys(s.right), ...Object.keys(s.wrong)])) { delete right[id]; delete wrong[id]; if (s.right[id]) right[id] = 1; if (s.wrong[id]) wrong[id] = 1; }
  const stars = {...D.stars}; for (const k in o.stars) stars[k] = Math.max(stars[k] || 0, o.stars[k]);
  const out = {right, wrong, stars, done: {...D.done, ...o.done}, once: {...D.once, ...o.once}, badges: {...D.badges, ...o.badges}, tick: {...od.tick, ...nw.tick}, run: nw.run, intro: D.intro || o.intro};
  NUMS.forEach(k => { if (D[k] != null || o[k] != null) out[k] = Math.max(D[k] || 0, o[k] || 0); });
  Object.assign(D, out);
}
{ const a = read(KEY), b = a || read(KEY + "-b"); if (b) Object.assign(D, b); }
try { if (D.xp) localStorage.setItem(KEY + "-b", JSON.stringify(D)); localStorage.setItem(KEY + "-t", "1"); localStorage.removeItem(KEY + "-t"); } catch (e) { canSave = false; }
// نافذتين مفتوحة أو رجعت من تطبيق ثاني: ندمج بدل ما وحدة تمسح الثانية
function pull() { const o = read(KEY); if (o) { if ((o.t || 0) > D.t) merge(o); } else if (D.xp) save(); }
addEventListener("storage", e => { if (e.key === KEY || e.key === null) pull(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) pull(); });
addEventListener("pageshow", e => { if (e.persisted) pull(); });
try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {}
const inApp = /FBAN|FBAV|Instagram|Snapchat|Line\/|TikTok|musical_ly|BytedanceWebview|Twitter/i.test(navigator.userAgent);

/* رمز النسخة الاحتياطية: يوضع بعد # في الرابط، فما يوصل لأي سيرفر */
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const pack = (a, b) => { let s = ""; const n = 6 / b; for (let i = 0; i < a.length; i += n) { let v = 0; for (let j = 0; j < n; j++) v |= (a[i + j] || 0) << (j * b); s += B64[v]; } return s; };
const unpack = (s, b) => { const a = [], n = 6 / b; for (const c of String(s || "")) { const v = B64.indexOf(c); if (v < 0) throw 0; for (let j = 0; j < n; j++) a.push(v >> (j * b) & (1 << b) - 1); } return a; };
const groups = () => { const g = {}; ALL.forEach(q => { const k = q.id.replace(/\d+$/, ""); (g[k] = g[k] || []).push(q.id); }); return Object.values(g); };
const cards = () => CH.flatMap(c => c.secs.map((_, i) => c.id + i)), starKeys = () => CH.flatMap(c => [...c.st.map((_, i) => c.id + "-" + i), "boss-" + c.id]);
function encode() {
  const n = NUMS.map(k => (D[k] || 0).toString(36)).join(".");
  return ["1", n, groups().map(g => pack(g.map(id => (D.right[id] ? 1 : 0) | (D.wrong[id] ? 2 : 0)), 2)).join("."), pack(cards().map(k => D.done[k] ? 1 : 0), 1), pack(cards().map(k => D.once["g-" + k] ? 1 : 0), 1), pack(starKeys().map(k => D.stars[k] || 0), 2), pack(Object.keys(BOARDS).map(k => D.once["b-" + k] ? 1 : 0), 1), pack(BADGES.map(b => D.badges[b[0]] ? 1 : 0), 1)].join("~");
}
function decode(s) {
  try {
    const p = s.trim().replace(/^[\s\S]*#\/r\//, "").split("~"); if (p[0] !== "1" || p.length !== 8) return null;
    const o = {done:{}, stars:{}, wrong:{}, right:{}, once:{}, badges:{}, tick:{}, run:{}, intro:true};
    p[1].split(".").forEach((v, i) => { const x = parseInt(v, 36); if (NUMS[i] && x > 0) o[NUMS[i]] = Math.min(x, NUMS[i] === "t" ? Date.now() : /^f/.test(NUMS[i]) && NUMS[i] !== "fixed" ? 100 : 99999); });
    p[2].split(".").forEach((g, i) => { const ids = groups()[i] || []; unpack(g, 2).forEach((v, j) => { if (!ids[j]) return; if (v & 1) o.right[ids[j]] = 1; if (v & 2) o.wrong[ids[j]] = 1; }); });
    const put = (str, keys, f, b = 1) => unpack(str, b).forEach((v, i) => { if (v && keys[i]) f(keys[i], v); });
    put(p[3], cards(), k => { o.done[k] = 1; o.once["d-" + k] = 1; }); put(p[4], cards(), k => o.once["g-" + k] = 1);
    put(p[5], starKeys(), (k, v) => o.stars[k] = v, 2); put(p[6], Object.keys(BOARDS), k => o.once["b-" + k] = 1); put(p[7], BADGES, b => o.badges[b[0]] = 1);
    return o;
  } catch (e) { return null; }
}
