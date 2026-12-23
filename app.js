/* סו ג'וק: היד מטפלת. מפת התאמה גוף מול יד, בלי תלות חיצונית. */
'use strict';

/* ---------- צבע הוא מידע: צבע אחד לכל משפחה בגוף, ואותו צבע ביד ---------- */
const FAM = {
  head:   { c: '#7c5cff', n: 'ראש וצוואר',  hand: 'האגודל' },
  chest:  { c: '#f0569a', n: 'בית החזה וגב עליון', hand: 'תלולית האגודל, ומאחור גב היד העליון' },
  belly:  { c: '#f5a623', n: 'בטן וגב תחתון', hand: 'מרכז כף היד, ומאחור מרכז גב היד' },
  pelvis: { c: '#ff7a3d', n: 'אגן ועצם הזנב', hand: 'תחתית כף היד, ליד האמה והקמיצה' },
  arm:    { c: '#19b5d6', n: 'זרועות',       hand: 'האצבע המורה והזרת' },
  leg:    { c: '#3b5bdb', n: 'רגליים',       hand: 'האמה והקמיצה' },
};

/* ---------- חלקי הגוף ---------- */
const PART = {
  face:     { n: 'ראש ופנים',        fam: 'head',   view: 'front', where: 'הפרק העליון של האגודל, בצד כף היד' },
  throat:   { n: 'צוואר וגרון',      fam: 'head',   view: 'front', where: 'הפרק התחתון של האגודל, בצד כף היד' },
  chest:    { n: 'בית החזה',         fam: 'chest',  view: 'front', where: 'תלולית האגודל: הכרית שמתחת לאגודל' },
  upabd:    { n: 'בטן עליונה',       fam: 'belly',  view: 'front', where: 'מרכז כף היד, בחצי הקרוב לשורש כף היד' },
  lowabd:   { n: 'בטן תחתונה ואגן',  fam: 'pelvis', view: 'front', where: 'תחתית כף היד, מעל בסיס האמה והקמיצה' },
  headback: { n: 'עורף וראש מאחור',  fam: 'head',   view: 'back',  where: 'הפרק העליון של האגודל, בצד הציפורן' },
  nape:     { n: 'צוואר מאחור',      fam: 'head',   view: 'back',  where: 'הפרק התחתון של האגודל, בצד הגב' },
  upback:   { n: 'גב עליון ושכמות',  fam: 'chest',  view: 'back',  where: 'גב כף היד, בחצי הקרוב לאגודל ולשורש כף היד' },
  lowback:  { n: 'גב תחתון',         fam: 'belly',  view: 'back',  where: 'מרכז גב כף היד' },
  sacrum:   { n: 'עצם הזנב וישבן',   fam: 'pelvis', view: 'back',  where: 'גב כף היד, ליד בסיס האמה והקמיצה' },
  mind:     { n: 'מתח ונפש',         fam: 'head',   view: 'front', where: 'כל חמש קצות האצבעות, והאגודל במיוחד' },
  shoulder: { n: 'כתף',              fam: 'arm', seg: 'mcp', where: 'המפרק שמחבר את האצבע לכף היד' },
  uparm:    { n: 'זרוע',             fam: 'arm', seg: 'pp',  where: 'הפרק הראשון של האצבע, הקרוב לכף היד' },
  elbow:    { n: 'מרפק',             fam: 'arm', seg: 'pip', where: 'המפרק האמצעי של האצבע' },
  forearm:  { n: 'אמה',              fam: 'arm', seg: 'mp',  where: 'הפרק האמצעי של האצבע' },
  hand:     { n: 'כף יד ושורש כף היד', fam: 'arm', seg: 'tip', where: 'המפרק האחרון וקצה האצבע' },
  hip:      { n: 'מפרק הירך',        fam: 'leg', seg: 'mcp', where: 'המפרק שמחבר את האצבע לכף היד' },
  thigh:    { n: 'ירך',              fam: 'leg', seg: 'pp',  where: 'הפרק הראשון של האצבע, הקרוב לכף היד' },
  knee:     { n: 'ברך',              fam: 'leg', seg: 'pip', where: 'המפרק האמצעי של האצבע' },
  shin:     { n: 'שוק',              fam: 'leg', seg: 'mp',  where: 'הפרק האמצעי של האצבע' },
  foot:     { n: 'קרסול וכף רגל',    fam: 'leg', seg: 'tip', where: 'המפרק האחרון וקצה האצבע' },
};
const FINGER = ['האצבע המורה', 'האמה', 'הקמיצה', 'הזרת'];
const SIDE = { R: 'ימין', L: 'שמאל' };
const isLimb = p => !!PART[p].seg;
const other = s => (s === 'R' ? 'L' : 'R');
const fullName = (p, side) => PART[p].n + (isLimb(p) ? ' ' + SIDE[side] : '');

/* אזורי היד לחלק גוף. zones: המוקד. alt: האצבע המקבילה, לבדיקה. view: הצד של היד, או null לכל צד */
function zonesFor(p, side, hand) {
  const d = PART[p];
  if (p === 'mind') return { view: 'palm', zones: ['t-d', 'f0-tip', 'f1-tip', 'f2-tip', 'f3-tip'], alt: [] };
  if (d.seg) {
    const same = side === hand;
    const f = d.fam === 'arm' ? (same ? 0 : 3) : (same ? 1 : 2);
    const a = d.fam === 'arm' ? (same ? 3 : 0) : (same ? 2 : 1);
    return { view: null, zones: [`f${f}-${d.seg}`], alt: [`f${a}-${d.seg}`], finger: f };
  }
  const z = { face: 't-d', throat: 't-p', chest: 'thenar', upabd: 'pu', lowabd: 'pl',
              headback: 't-d', nape: 't-p', upback: 'bu', lowback: 'bm', sacrum: 'bs' }[p];
  return { view: d.view === 'front' ? 'palm' : 'back', zones: [z], alt: [] };
}

/* ההפך: מאזור ביד לחלק גוף */
function partFromZone(z, hand, view) {
  const m = z.match(/^f(\d)-(\w+)$/);
  if (m) {
    const f = +m[1], arm = f === 0 || f === 3;
    const side = f <= 1 ? hand : other(hand);
    const p = Object.keys(PART).find(k => PART[k].seg === m[2] && PART[k].fam === (arm ? 'arm' : 'leg'));
    return { p, side };
  }
  const front = { 't-d': 'face', 't-p': 'throat', thenar: 'chest', pu: 'upabd', pl: 'lowabd' };
  const back = { 't-d': 'headback', 't-p': 'nape', bu: 'upback', bm: 'lowback', bs: 'sacrum' };
  return { p: (view === 'palm' ? front : back)[z], side: null };
}

/* ---------- ציור הגוף: בובת מפרקים. המפרקים הם עיגולים, כמו באצבע ---------- */
function bodySVG(view) {
  const c = f => FAM[f].c;
  const el = (p, side, shape) => shape.replace('<', `<`).replace(/^<(\w+)/, `<$1 class="z" data-p="${p}"${side ? ` data-s="${side}"` : ''} data-fam="${PART[p].fam}" style="--c:${c(PART[p].fam)}"`);
  const limb = (side, mx) => {
    const X = x => (mx ? 240 - x : x);
    return [
      el('uparm', side, `<line x1="${X(60)}" y1="126" x2="${X(52)}" y2="172" stroke-width="21"/>`),
      el('forearm', side, `<line x1="${X(47)}" y1="204" x2="${X(42)}" y2="244" stroke-width="17"/>`),
      el('hand', side, `<ellipse cx="${X(39)}" cy="272" rx="11" ry="19"/>`),
      el('shoulder', side, `<circle cx="${X(66)}" cy="107" r="15"/>`),
      el('elbow', side, `<circle cx="${X(49)}" cy="188" r="11"/>`),
      el('thigh', side, `<line x1="${X(99)}" y1="292" x2="${X(97)}" y2="344" stroke-width="27"/>`),
      el('shin', side, `<line x1="${X(97)}" y1="384" x2="${X(97)}" y2="430" stroke-width="20"/>`),
      el('foot', side, `<ellipse cx="${X(93)}" cy="456" rx="17" ry="11"/>`),
      el('hip', side, `<circle cx="${X(100)}" cy="270" r="15"/>`),
      el('knee', side, `<circle cx="${X(97)}" cy="364" r="13"/>`),
    ].join('');
  };
  const f = view === 'front';
  const torso = f
    ? el('face', 0, '<circle cx="120" cy="44" r="30"/>') + el('throat', 0, '<rect x="108" y="72" width="24" height="22" rx="6"/>') +
      el('chest', 0, '<rect x="80" y="92" width="80" height="70" rx="20"/>') + el('upabd', 0, '<rect x="84" y="164" width="72" height="44" rx="10"/>') +
      el('lowabd', 0, '<rect x="82" y="210" width="76" height="48" rx="16"/>') +
      '<g class="mark"><circle cx="110" cy="40" r="2.6"/><circle cx="130" cy="40" r="2.6"/><path d="M112 55q8 6 16 0"/></g>'
    : el('headback', 0, '<circle cx="120" cy="44" r="30"/>') + el('nape', 0, '<rect x="108" y="72" width="24" height="22" rx="6"/>') +
      el('upback', 0, '<rect x="80" y="92" width="80" height="70" rx="20"/>') + el('lowback', 0, '<rect x="84" y="164" width="72" height="44" rx="10"/>') +
      el('sacrum', 0, '<rect x="82" y="210" width="76" height="48" rx="16"/>') +
      '<g class="mark"><path class="spine" d="M120 78V250"/></g>';
  /* בחזית, ימין הגוף נמצא בצד שמאל של הצופה */
  return `<svg viewBox="14 6 212 468" class="figsvg body">${limb(f ? 'R' : 'L', false)}${limb(f ? 'L' : 'R', true)}${torso}</svg>`;
}

/* ---------- ציור היד: אצבעות למטה, כמו אדם עומד. האגודל הוא הראש ---------- */
let clipN = 0;
function handSVG(hand, view) {
  const cid = 'palmClip' + (++clipN);
  const palm = view === 'palm';
  const mirror = (hand === 'L') !== (view === 'back');
  const z = (id, fam, shape) => shape.replace(/^<(\w+)/, `<$1 class="z" data-z="${id}" data-fam="${fam}" style="--c:${FAM[fam].c}"`);
  const fing = (i, cx, s, w) => {
    const fam = i === 0 || i === 3 ? 'arm' : 'leg';
    const y = t => 190 + t * s;
    return z(`f${i}-pp`, fam, `<line x1="${cx}" y1="${y(16)}" x2="${cx}" y2="${y(50)}" stroke-width="${w}"/>`) +
      z(`f${i}-mp`, fam, `<line x1="${cx}" y1="${y(82)}" x2="${cx}" y2="${y(104)}" stroke-width="${w - 2}"/>`) +
      z(`f${i}-tip`, fam, `<ellipse cx="${cx}" cy="${y(136)}" rx="${w / 2}" ry="${19 * s}"/>`) +
      z(`f${i}-mcp`, fam, `<circle cx="${cx}" cy="190" r="${w / 2 + 1}"/>`) +
      z(`f${i}-pip`, fam, `<circle cx="${cx}" cy="${y(66)}" r="${w / 2 - 1}"/>`) +
      (palm ? '' : `<rect class="nail" x="${cx - w / 4}" y="${y(138)}" width="${w / 2}" height="${12 * s}" rx="4"/>`);
  };
  const zones = palm
    ? z('pu', 'belly', '<rect x="80" y="30" width="160" height="108"/>') + z('pl', 'pelvis', '<rect x="80" y="138" width="160" height="60"/>') +
      z('thenar', 'chest', '<ellipse cx="128" cy="90" rx="35" ry="42"/>')
    : z('bu', 'chest', '<rect x="80" y="30" width="160" height="78"/>') + z('bm', 'belly', '<rect x="80" y="108" width="160" height="46"/>') +
      z('bs', 'pelvis', '<rect x="80" y="154" width="160" height="44"/>');
  const thumb = z('t-p', 'head', '<line x1="92" y1="94" x2="68" y2="70" stroke-width="30"/>') +
    z('t-d', 'head', '<ellipse cx="46" cy="47" rx="19" ry="25" transform="rotate(-45 46 47)"/>') +
    (palm ? '' : '<rect class="nail" x="33" y="27" width="18" height="18" rx="6" transform="rotate(-45 42 36)"/>');
  const inner =
    '<defs><clipPath id="' + cid + '"><rect x="92" y="42" width="136" height="150" rx="30"/></clipPath></defs>' +
    '<rect class="wrist" x="116" y="6" width="88" height="56" rx="14"/>' +
    thumb +
    `<g clip-path="url(#${cid})">${zones}</g>` +
    (palm ? '' : '<path class="spine" d="M100 70C130 110 150 150 160 186"/>') +
    fing(0, 110, 0.95, 28) + fing(1, 144, 1.08, 29) + fing(2, 178, 1.0, 28) + fing(3, 211, 0.8, 24);
  return `<svg viewBox="12 2 246 372" class="figsvg hand"><g${mirror ? ' transform="translate(270 0) scale(-1 1)"' : ''}>${inner}</g></svg>`;
}

/* ---------- מצב ---------- */
const S = { p: null, side: 'R', hand: 'R', hview: 'palm', bview: 'front' };
const $ = q => document.querySelector(q);
const $$ = q => [...document.querySelectorAll(q)];

function flip(box, html) {
  if (!box.firstChild || !box.animate) { box.innerHTML = html; return Promise.resolve(); }
  return box.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg)' }], { duration: 170, easing: 'ease-in' }).finished.then(() => {
    box.innerHTML = html;
    return box.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'rotateY(0)' }], { duration: 200, easing: 'ease-out' }).finished;
  });
}

let drawn = { b: '', h: '' };
async function render() {
  const jobs = [];
  if (drawn.b !== S.bview) { drawn.b = S.bview; jobs.push(flip($('#bodyBox'), bodySVG(S.bview))); }
  const hk = S.hand + S.hview;
  if (drawn.h !== hk) { drawn.h = hk; jobs.push(flip($('#handBox'), handSVG(S.hand, S.hview))); }
  await Promise.all(jobs);
  $$('#bodySeg button').forEach(b => b.classList.toggle('on', b.dataset.v === S.bview));
  $$('#handSeg button').forEach(b => b.classList.toggle('on', b.dataset.h === S.hand));
  $$('#viewSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === S.hview));
  mark();
  card();
  requestAnimationFrame(link);
}

function mark() {
  const body = $('#bodyBox'), hand = $('#handBox');
  $$('.z.on, .z.alt').forEach(e => e.classList.remove('on', 'alt'));
  $$('.ring').forEach(e => e.remove());
  body.classList.toggle('has', !!S.p); hand.classList.toggle('has', !!S.p);
  if (!S.p) return;
  const bsel = S.p === 'mind' ? `[data-p="face"]` : `[data-p="${S.p}"]` + (isLimb(S.p) ? `[data-s="${S.side}"]` : '');
  body.querySelectorAll(bsel).forEach(e => { e.classList.add('on'); ring(e, 'red'); });
  const zf = zonesFor(S.p, S.side, S.hand);
  zf.zones.forEach(id => { const e = hand.querySelector(`[data-z="${id}"]`); if (e) { e.classList.add('on'); ring(e, 'green'); } });
  zf.alt.forEach(id => { const e = hand.querySelector(`[data-z="${id}"]`); if (e) e.classList.add('alt'); });
}
function ring(e, cls) {
  const b = e.getBBox(), sw = parseFloat(e.getAttribute('stroke-width')) || 0;
  const r = Math.max(b.width, b.height) / 2 + sw / 2;
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  c.setAttribute('cx', b.x + b.width / 2); c.setAttribute('cy', b.y + b.height / 2);
  c.setAttribute('r', Math.min(r + 5, 46)); c.setAttribute('class', 'ring ' + cls);
  e.parentNode.appendChild(c);
}

/* הקו המקשר: מהכאב אל הטיפול */
function link() {
  const svg = $('#link'), st = $('#stage').getBoundingClientRect();
  const a = $('#bodyBox .ring.red'), b = $('#handBox .ring.green');
  if (!a || !b || $('#treat').hidden) { svg.innerHTML = ''; return; }
  const ca = a.getBoundingClientRect(), cb = b.getBoundingClientRect();
  const x1 = ca.left + ca.width / 2 - st.left, y1 = ca.top + ca.height / 2 - st.top;
  const x2 = cb.left + cb.width / 2 - st.left, y2 = cb.top + cb.height / 2 - st.top;
  const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 46;
  svg.setAttribute('viewBox', `0 0 ${st.width} ${st.height}`);
  svg.innerHTML = `<defs><linearGradient id="lg" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="#e03131"/><stop offset="1" stop-color="#2f9e44"/></linearGradient></defs>
  <path d="M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}" stroke="url(#lg)"/>`;
}

function select(p, side) {
  S.p = p; if (side) S.side = side;
  if (PART[p].view) S.bview = PART[p].view;
  const zf = zonesFor(p, S.side, S.hand);
  S.hview = zf.view || (S.bview === 'front' ? 'palm' : 'back');
  timerStop();
  render();
}

/* ---------- כרטיס הטיפול ---------- */
function card() {
  const el = $('#card');
  if (!S.p) {
    el.innerHTML = `<p class="kicker">איך זה עובד</p>
      <h2>געי בגוף במקום שכואב</h2>
      <p>ביד יידלק <b class="g">האזור לטיפול</b>, וכאן יופיעו שלושת הצעדים.</p>
      <ol class="mini"><li><b>מצאי</b> את הנקודה הכואבת ביותר באזור.</li><li><b>גרי</b> אותה דקה עד שתיים.</li><li><b>השאירי</b> עליה זרע בפלסטר.</li></ol>
      <p class="foot">הצבעים זהים בגוף וביד: <b>אותו צבע, אותו איבר.</b></p>`;
    wrapLi();
    return;
  }
  const d = PART[S.p], zf = zonesFor(S.p, S.side, S.hand), limb = isLimb(S.p);
  setTimeout(wrapLi);
  const where = limb ? `${d.where}: <b>${FINGER[zf.finger]}</b>, ביד ${SIDE[S.hand]}` : `${d.where}, ביד ${SIDE[S.hand]}`;
  const mind = S.p === 'mind';
  el.innerHTML = `
    <div class="pair-h"><span class="dot r"></span><span>כאב</span><b>${fullName(S.p, S.side)}</b></div>
    <div class="pair-h"><span class="dot g"></span><span>טיפול</span><b>${where}</b></div>
    ${limb ? `<div class="sides"><button data-side="R" class="${S.side === 'R' ? 'on' : ''}">צד ימין</button><button data-side="L" class="${S.side === 'L' ? 'on' : ''}">צד שמאל</button></div>` : ''}
    <ol class="do">
      ${mind
        ? `<li><b>עסי</b> כל קצה אצבע עשר שניות, מהאגודל עד הזרת.</li><li><b>חייכי</b> חיוך קל, עיניים עצומות, נשימה איטית. דקה אחת.</li><li><b>סיימי</b> בלחיצה ארוכה על כרית האגודל.</li>`
        : `<li><b>מצאי:</b> לחצי בקצה עיפרון קהה ${limb ? '<b>מסביב</b>, מכל הצדדים' : 'בכל האזור הירוק'}. הנקודה הכואבת ביותר היא הנקודה.</li>
           <li><b>גרי:</b> עיסוי בלחיצה, דקה עד שתיים, עד שהיא מתחממת ונרגעת.</li>
           <li><b>השאירי:</b> זרע כוסמת או פלפל שחור בפלסטר, לכמה שעות.</li>`}
    </ol>
    ${limb ? `<p class="note"><span class="lvl p">פרשנות</span> לא מצאת נקודה כואבת? בדקי באותו מקום גם ב<b>${FINGER[+zf.alt[0][1]].slice(1)}</b>.</p>` : ''}
    ${mind ? `<p class="note"><span class="lvl p">פרשנות</span> תרגיל הרגעה ברוח מדיטציית החיוך של פארק, ולא מרשם מהספר.</p>` : ''}
    <div class="meter">
      <label>כמה כואב עכשיו? <b id="v1">5</b></label>
      <input type="range" id="r1" min="0" max="10" value="5">
      <div class="trow">
        <button class="btn dark" id="tGo">דקה של טיפול</button>
        <svg class="clock" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="tArc" cx="22" cy="22" r="19"/><text id="tTxt" x="22" y="27">60</text></svg>
      </div>
      <div id="after" hidden>
        <label>ועכשיו? <b id="v2">5</b></label>
        <input type="range" id="r2" min="0" max="10" value="5">
        <button class="btn green" id="save">שמרי ביומן</button>
      </div>
    </div>
    <p class="foot">שיטה משלימה. כאב חדש, חזק או מתמשך: <b>לרופאה.</b></p>`;
  $('#r1').oninput = e => ($('#v1').textContent = e.target.value);
  $('#r2').oninput = e => ($('#v2').textContent = e.target.value);
  $('#tGo').onclick = timerGo;
  $('#save').onclick = () => {
    const log = load(); log.unshift({ t: Date.now(), n: fullName(S.p, S.side), a: +$('#r1').value, b: +$('#r2').value });
    try { localStorage.setItem('sujok-log', JSON.stringify(log.slice(0, 300))); } catch (e) {}
    $('#save').textContent = 'נשמר'; $('#save').disabled = true;
  };
  el.querySelectorAll('[data-side]').forEach(b => (b.onclick = () => select(S.p, b.dataset.side)));
}

const wrapLi = () => $$('#card li').forEach(li => { if (!li.firstElementChild || li.firstElementChild.tagName !== 'SPAN') li.innerHTML = '<span>' + li.innerHTML + '</span>'; });
let tick = null;
function timerStop() { clearInterval(tick); tick = null; }
function timerGo() {
  timerStop();
  const total = 60, t0 = Date.now(), arc = $('#tArc'), L = 2 * Math.PI * 19;
  arc.style.strokeDasharray = L; $('#tGo').textContent = 'מטפלת...'; $('#tGo').disabled = true;
  tick = setInterval(() => {
    const left = Math.max(0, total - (Date.now() - t0) / 1000);
    if (!$('#tArc')) return timerStop();
    arc.style.strokeDashoffset = L * (left / total); $('#tTxt').textContent = Math.ceil(left);
    if (left <= 0) {
      timerStop(); $('#tGo').textContent = 'עוד דקה'; $('#tGo').disabled = false;
      $('#r2').value = $('#r1').value; $('#v2').textContent = $('#r1').value; $('#after').hidden = false;
      if (navigator.vibrate) navigator.vibrate(200);
    }
  }, 200);
}

/* ---------- להגיד מה כואב: מילים לחלק גוף ---------- */
const WORDS = [
  ['mind', /מתח|לחץ נפשי|חרדה|דאגה|עצב|נפש|רגוע|להירגע|שינה|עייפות/],
  ['headback', /עורף/], ['nape', /צוואר.*(מאחור|תפוס)|תפוס.*צוואר/],
  ['face', /ראש|מיגרנה|עין|עיניים|שן|שיניים|לסת|סינוס|אוזן|אף|מצח|פנים/],
  ['throat', /גרון|צוואר|בליעה/],
  ['upback', /גב עליון|שכמ|בין השכמות/], ['sacrum', /זנב|ישבן|סיאטיקה|עכוז/], ['lowback', /גב|מותן|מותניים/],
  ['chest', /חזה|שד|ריאות|ריאה|שיעול|נשימה|לב|צלעות/],
  ['lowabd', /בטן תחתונה|אגן|שלפוחית|רחם|שחל|מחזור|מעי|עצירות|שתן/],
  ['upabd', /בטן|קיבה|בחילה|כבד|צרבת|עיכול|מרה/],
  ['shoulder', /כתף|כתפיים/], ['elbow', /מרפק/], ['forearm', /אמה|אמת היד/],
  ['hip', /מפרק הירך|מפשעה/], ['thigh', /ירך/], ['knee', /ברך|ברכיים/], ['shin', /שוק|שוקיים|שריר התאומים/],
  ['foot', /קרסול|כף רגל|כף הרגל|עקב|רגל/], ['hand', /שורש כף היד|כף יד|כף היד|אצבע|פרק היד|יד/], ['uparm', /זרוע/],
];
function understand(text) {
  const t = text.trim(); if (!t) return false;
  const hit = WORDS.find(([, re]) => re.test(t)); if (!hit) return false;
  const side = /שמאל/.test(t) ? 'L' : /ימין/.test(t) ? 'R' : null;
  select(hit[0], side); return true;
}

/* ---------- דפים ---------- */
function go(id) {
  $('#cover').hidden = id !== 'cover';
  $$('.page').forEach(p => (p.hidden = p.id !== id));
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === id));
  if (id === 'treat') requestAnimationFrame(link);
  if (id === 'diary') diary();
  if (id === 'quiz' && !Q.p) quizNext();
  if (location.hash !== '#go-' + id) history.replaceState(null, '', '#go-' + id);
  window.scrollTo(0, 0);
}

/* ---------- פתיחה: מקרא חי ---------- */
function learn() {
  $('#learnPair').innerHTML = `<div class="flip" id="lBody">${bodySVG('front')}</div><div class="eq">=</div><div class="flip" id="lHand">${handSVG('R', 'palm')}</div>`;
  $('#legend').innerHTML = Object.entries(FAM).map(([k, f]) =>
    `<li data-fam="${k}"><i style="background:${f.c}"></i><b>${f.n}</b><span>${f.hand}</span></li>`).join('');
  const pair = $('#learnPair');
  const hi = k => { pair.classList.toggle('has', !!k); pair.querySelectorAll('.z').forEach(e => e.classList.toggle('on', e.dataset.fam === k)); };
  $$('#legend li').forEach(li => { li.onmouseenter = li.onclick = () => { hi(li.dataset.fam); $$('#legend li').forEach(x => x.classList.toggle('on', x === li)); }; });
  $('#legend').onmouseleave = () => { hi(null); $$('#legend li').forEach(x => x.classList.remove('on')); };
  $('#coverArt').innerHTML = handSVG('R', 'palm');
}

/* ---------- תרגול ---------- */
const Q = { p: null, side: 'R', score: 0, done: false };
function quizNext() {
  const keys = Object.keys(PART).filter(k => k !== 'mind' && k !== Q.p);
  Q.p = keys[Math.floor(Math.random() * keys.length)]; Q.side = Math.random() < 0.5 ? 'R' : 'L'; Q.done = false;
  const zf = zonesFor(Q.p, Q.side, 'R'), view = zf.view || 'palm';
  Q.view = view;
  $('#qName').textContent = fullName(Q.p, Q.side);
  $('#qFb').textContent = ''; $('#qFb').className = 'fb';
  $('#qView').textContent = 'יד ימין, ' + (view === 'palm' ? 'כף היד' : 'גב היד');
  flip($('#quizBox'), handSVG('R', view));
}
function quizTap(z) {
  if (Q.done) return;
  const zf = zonesFor(Q.p, Q.side, 'R'), ok = zf.zones.includes(z), box = $('#quizBox');
  Q.done = true; box.classList.add('has');
  zf.zones.forEach(id => { const e = box.querySelector(`[data-z="${id}"]`); e.classList.add('on'); ring(e, 'green'); });
  if (!ok) { const e = box.querySelector(`[data-z="${z}"]`); ring(e, 'red'); }
  Q.score = ok ? Q.score + 1 : 0;
  let best = Q.score; try { best = Math.max(Q.score, +localStorage.getItem('sujok-best') || 0); localStorage.setItem('sujok-best', best); } catch (e) {}
  $('#qScore').textContent = Q.score; $('#qBest').textContent = best ? `· שיא: ${best}` : '';
  $('#qFb').className = 'fb ' + (ok ? 'ok' : 'no');
  $('#qFb').innerHTML = (ok ? '<b>נכון.</b> ' : '<b>כמעט.</b> ') + PART[Q.p].where + (isLimb(Q.p) ? ': ' + FINGER[zf.finger] : '') + '.';
}

/* ---------- יומן: מה עוזר לי ---------- */
const load = () => { try { return JSON.parse(localStorage.getItem('sujok-log')) || []; } catch (e) { return []; } };
function diary() {
  const log = load(), by = {};
  log.forEach(r => { (by[r.n] = by[r.n] || []).push(r.a - r.b); });
  const rows = Object.entries(by).map(([n, v]) => ({ n, k: v.length, d: v.reduce((s, x) => s + x, 0) / v.length })).sort((x, y) => y.d - x.d);
  if (!log.length) {
    $('#dTitle').innerHTML = 'עוד אין טיפולים ביומן';
    $('#dLead').innerHTML = 'אחרי כל <b>דקה של טיפול</b> מסמנים כמה כואב לפני ואחרי. כאן יתברר <b>מה עוזר לך באמת</b>.';
  } else {
    const top = rows[0];
    $('#dTitle').innerHTML = top.d > 0 ? `הכי עוזר לך: <mark>${top.n}</mark>` : 'עדיין אין ירידה ברורה בכאב';
    $('#dLead').innerHTML = `<b>${log.length}</b> טיפולים. ירידה ממוצעת של <b>${Math.max(0, top.d).toFixed(1)}</b> נקודות ב${top.n}. ${log.length < 5 ? 'מעט מדי טיפולים כדי להסיק מסקנה.' : 'זו תחושה אישית, לא מדידה רפואית.'}`;
  }
  $('#dBars').innerHTML = rows.map(r => `<div class="barrow"><span>${r.n} <small>${r.k}</small></span><i><u style="width:${Math.max(0, r.d) * 10}%"></u></i><b>${r.d > 0 ? '−' + r.d.toFixed(1) : '0'}</b></div>`).join('');
  $('#dLog').innerHTML = log.slice(0, 30).map(r => `<li><time>${new Date(r.t).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' })}</time><span>${r.n}</span><b>${r.a} ← ${r.b}</b></li>`).join('');
}

/* ---------- אירועים ---------- */
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); return go(g.dataset.go); }
  const bz = e.target.closest('#bodyBox .z'); if (bz) return select(bz.dataset.p, bz.dataset.s);
  const hz = e.target.closest('#handBox .z'); if (hz) { const r = partFromZone(hz.dataset.z, S.hand, S.hview); return select(r.p, r.side); }
  const qz = e.target.closest('#quizBox .z'); if (qz) return quizTap(qz.dataset.z);
});
$('#bodySeg').onclick = e => { const v = e.target.dataset.v; if (!v) return; S.bview = v; S.hview = v === 'front' ? 'palm' : 'back'; if (S.p && !isLimb(S.p)) S.p = null; render(); };
$('#handSeg').onclick = e => { const h = e.target.dataset.h; if (!h) return; S.hand = h; render(); };
$('#viewSeg').onclick = e => { const v = e.target.dataset.v; if (!v) return; S.hview = v; S.bview = v === 'palm' ? 'front' : 'back'; if (S.p && !isLimb(S.p)) S.p = null; render(); };
$('#logoBtn').onclick = () => go('cover');
$('#qNext').onclick = quizNext;
$('#dClear').onclick = e => {
  const b = e.currentTarget;
  if (b.dataset.sure) { localStorage.removeItem('sujok-log'); delete b.dataset.sure; b.textContent = 'מחיקת היומן'; diary(); }
  else { b.dataset.sure = 1; b.textContent = 'ללחוץ שוב כדי למחוק את כל היומן'; }
};
$('#shareBtn').onclick = async () => {
  const url = location.origin + location.pathname;
  try { if (navigator.share) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); $('#shareBtn').textContent = 'הקישור הועתק'; } } catch (e) {}
};
$('#askForm').onsubmit = e => {
  e.preventDefault();
  const ok = understand($('#askInput').value);
  $('#askInput').classList.toggle('miss', !ok);
  if (!ok) $('#askInput').placeholder = 'לא זיהיתי. נסי: ברך, כתף שמאל, ראש, גב תחתון';
};
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SR) $('#micBtn').hidden = true;
else $('#micBtn').onclick = () => {
  const r = new SR(); r.lang = 'he-IL'; $('#micBtn').classList.add('live');
  r.onresult = ev => { $('#askInput').value = ev.results[0][0].transcript; $('#askForm').requestSubmit(); };
  r.onend = r.onerror = () => $('#micBtn').classList.remove('live');
  try { r.start(); } catch (e) { $('#micBtn').classList.remove('live'); }
};
$('#chips').innerHTML = [['כאב ראש', 'face'], ['צוואר תפוס', 'nape'], ['כתף', 'shoulder'], ['גב תחתון', 'lowback'], ['בחילה', 'upabd'], ['ברך', 'knee'], ['מתח ונפש', 'mind']]
  .map(([t, p]) => `<button data-chip="${p}">${t}</button>`).join('');
$('#chips').onclick = e => { const p = e.target.dataset.chip; if (p) { $('#askInput').value = ''; select(p); } };
window.addEventListener('resize', link);

$('#logoBtn').innerHTML = '<svg viewBox="12 2 246 372">' + handSVG('R', 'palm').replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>';
learn();
render();
const start = location.hash.replace(/^#(go-)?\/?/, '');
go(['learn', 'treat', 'quiz', 'diary', 'cover'].includes(start) ? start : 'treat');
