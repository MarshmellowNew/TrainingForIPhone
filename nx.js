/* новое: интервальный таймер, строка «Дальше», заморозка серии, что приготовить, цена рациона */
const NX = (() => {
  const bar = (t, sub) => `<div class="bar"><button class="rbtn" id="nxback" aria-label="Назад">${I.back}</button><h1>${t}${sub ? `<small>${sub}</small>` : ''}</h1><span class="rbtn ghost"></span></div>`;
  const PRE = [['tabata', 'Табата', 20, 10, 8], ['emom', 'EMOM', 60, 0, 10], ['hiit', '40 / 20', 40, 20, 10], ['cust', 'Свои', 30, 15, 6]];
  const IV = () => Object.assign({ mode: 'tabata', w: 20, r: 10, n: 8, warm: 10 }, store.get('ivl', {}));
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function viewInterval() {
    const v = IV(), total = v.warm + v.n * v.w + (v.n - 1) * v.r, stp = (id, t, u, val, st, mn, mx) => `<div class="opt nxs"><div>${t}<small>${u}</small></div><span class="nxst"><button data-nx="${id}" data-d="${-st}" aria-label="Меньше">−</button><b>${val}</b><button data-nx="${id}" data-d="${st}" aria-label="Больше">+</button></span></div>`;
    view(`<div class="screen">${bar('Интервальный таймер', 'работа и отдых')}
      <div class="nxp">${PRE.map(p => `<button class="${v.mode === p[0] ? 'on' : ''}" data-pre="${p[0]}">${p[1]}</button>`).join('')}</div>
      <div class="grp">${stp('w', 'Работа', 'секунд', v.w, 5)}${stp('r', 'Отдых', 'секунд', v.r, 5)}${stp('n', 'Раундов', 'количество', v.n, 1)}${stp('warm', 'Подготовка', 'секунд', v.warm, 5)}</div>
      <div class="whf"><small>Всего</small><b>${mmss(total)}</b></div>
      <div class="mact"><button class="big" id="nxgo">Начать</button></div></div>`);
    $('#nxback').onclick = () => goBack('#more');
    document.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { const p = PRE.find(x => x[0] === b.dataset.pre); const c = IV(); store.set('ivl', Object.assign(c, { mode: p[0] }, p[0] === 'cust' ? {} : { w: p[2], r: p[3], n: p[4] })); viewInterval(); });
    document.querySelectorAll('[data-nx]').forEach(b => b.onclick = () => { const c = IV(), k = b.dataset.nx, d = +b.dataset.d, lim = { w: [5, 600], r: [0, 600], n: [1, 99], warm: [0, 60] }[k]; c[k] = Math.min(lim[1], Math.max(lim[0], c[k] + d)); c.mode = 'cust'; store.set('ivl', c); viewInterval(); });
    $('#nxgo').onclick = () => runInterval(IV());
  }
  function runInterval(c) {
    try { Snd.unlock(); } catch (e) { } try { wake(); } catch (e) { }
    const ph = []; if (c.warm) ph.push({ k: 'warm', d: c.warm, i: 0 });
    for (let i = 1; i <= c.n; i++) { ph.push({ k: 'work', d: c.w, i }); if (c.r && i < c.n) ph.push({ k: 'rest', d: c.r, i }); }
    const total = ph.reduce((a, p) => a + p.d, 0), R = 118, CIR = 2 * Math.PI * R;
    document.body.insertAdjacentHTML('beforeend', `<div class="nxrun" id="nxrun"><div class="nxtop"><b id="nxr">Раунд</b><small id="nxt">всего</small></div>
      <div class="nxring"><svg viewBox="0 0 260 260"><circle cx="130" cy="130" r="${R}" class="bg"/><circle cx="130" cy="130" r="${R}" class="fg" id="nxfg" stroke-dasharray="${CIR}" stroke-dashoffset="0"/></svg><div><small id="nxph">Подготовка</small><b id="nxsec">00</b></div></div>
      <div class="nxbt"><button id="nxps" class="sec">Пауза</button><button id="nxst" class="sec">Стоп</button></div></div>`);
    const el = id => document.getElementById(id); let t0 = Date.now(), pausedAt = 0, idx = -1, lastBeep = -1, done = false, iv;
    const LBL = { warm: 'Приготовься', work: 'Работа', rest: 'Отдых' };
    const say = t => { try { if (settings.names) Snd.say(t); } catch (e) { } };
    const vib = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } };
    const end = fin => { clearInterval(iv); done = true; try { unwake(); } catch (e) { } const r = el('nxrun'); if (r) r.remove(); if (fin) { try { Snd.beep(900, .5, .4); } catch (e) { } vib([300, 120, 300, 120, 500]); toast('Готово', mmss(total) + ' интервалов'); } };
    const tick = () => {
      if (done || pausedAt) return; const e = (Date.now() - t0) / 1000; if (e >= total) return end(true);
      let acc = 0, i = 0; while (i < ph.length && acc + ph[i].d <= e) { acc += ph[i].d; i++; }
      const p = ph[i], left = p.d - (e - acc);
      if (i !== idx) { idx = i; lastBeep = -1; el('nxrun').className = 'nxrun ' + p.k; el('nxph').textContent = LBL[p.k]; el('nxr').textContent = p.k === 'warm' ? 'Подготовка' : 'Раунд ' + p.i + ' из ' + c.n; if (i > 0) { try { Snd.beep(p.k === 'work' ? 980 : 620, .35, .4); } catch (e2) { } vib(p.k === 'work' ? [250, 80, 250] : [200]); say(LBL[p.k]); } }
      const s = Math.ceil(left); if (s <= 3 && s >= 1 && s !== lastBeep) { lastBeep = s; try { Snd.beep(760, .1, .3); } catch (e2) { } }
      el('nxsec').textContent = p.d >= 60 ? mmss(left) : String(s); el('nxt').textContent = 'осталось ' + mmss(total - e);
      el('nxfg').style.strokeDashoffset = String(CIR * (1 - left / p.d));
    };
    iv = setInterval(tick, 100); tick();
    el('nxps').onclick = () => { if (pausedAt) { t0 += Date.now() - pausedAt; pausedAt = 0; el('nxps').textContent = 'Пауза'; } else { pausedAt = Date.now(); el('nxps').textContent = 'Дальше'; } };
    el('nxst').onclick = () => end(false);
  }
  /* заморозка серии */
  const FZ = 2, frz = () => store.get('frz', []);
  function freezeInfo() {
    const sc = sched(), ov = sc.ov || {}, fz = frz(), h = hist(), days = new Set(h.map(x => dkey(x.ts))), now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const restRaw = d => ov[dkey(d)] === 'rest' ? true : ov[dkey(d)] === 'train' ? false : sc.rest.includes(wdi(d)), isRest = d => fz.includes(dkey(d)) || restRaw(d);
    const y = new Date(t0); y.setDate(y.getDate() - 1);
    const used = fz.filter(k => k.slice(0, 7) === dkey(t0).slice(0, 7)).length, left = Math.max(0, FZ - used);
    if (!h.length || days.has(dkey(y)) || restRaw(y) || fz.includes(dkey(y))) return null;
    let n = 0; const d = new Date(y); for (let i = 0; i < 800; i++) { d.setDate(d.getDate() - 1); if (days.has(dkey(d))) n++; else if (isRest(d)) continue; else break; }
    if (n < 2) return null; return { key: dkey(y), n, left };
  }
  function freezeCard() {
    const f = freezeInfo(); if (!f) return '';
    return f.left > 0 ? `<div class="nxn nxf"><span class="mi xi">${IX.moon || ''}</span><div><small>Серия под угрозой</small><b>Вчера пропуск</b><em>Серия ${f.n} дн. · заморозок ${f.left} из ${FZ}</em></div><button class="nxfb" data-frz="${f.key}">Заморозить</button></div>`
      : `<div class="nxn nxf"><span class="mi xi">${IX.moon || ''}</span><div><small>Серия прервалась</small><b>Вчера пропуск</b><em>Заморозки в этом месяце закончились</em></div></div>`;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-frz]'); if (!b) return; const f = frz(); if (!f.includes(b.dataset.frz)) { f.push(b.dataset.frz); store.set('frz', f); } toast('День заморожен', 'серия сохранена'); if (typeof go === 'function') { const h = location.hash; go('#home'); if (h === '#home' || h === '') viewHome(); } }, true);
  function nextCard() {
    let u = null; try { u = LIFE.nextUp(); } catch (e) { } const fc = freezeCard(); if (!u) return fc;
    return fc + `<button class="nxn" data-go="${u.go}"><span class="mi xi">${IX[u.ic] || ''}</span><div><small>Дальше</small><b>${esc(u.t)}</b><em>${esc(u.s)}</em></div><i>${I.r}</i></button>`;
  }

  /* ---------- что приготовить ---------- */
  const CAT = [['Яйца', /яйц/], ['Молоко', /молок/], ['Творог', /творог/], ['Йогурт', /йогурт/], ['Сыр', /сыр/], ['Овсянка', /овсян/], ['Гречка', /гречк/], ['Рис', /(^|\s)рис/], ['Паста', /паста$|^паста/], ['Хлеб', /хлеб/],
    ['Курица', /курин/], ['Говядина', /говядин/], ['Индейка', /индейк/], ['Лосось', /лосос/], ['Тунец', /тунец/], ['Треска', /трески|треск/], ['Банан', /банан/], ['Яблоко', /яблок/], ['Ягоды', /ягод/], ['Авокадо', /авокадо/], ['Лимон', /лимон(?!ный)/],
    ['Помидоры', /помидор|томат/], ['Огурец', /огурец/], ['Морковь', /морков/], ['Картофель', /картофел/], ['Лук', /(^|\s)лук/], ['Чеснок', /^чеснок/], ['Болгарский перец', /болгарск/], ['Брокколи', /брокколи/], ['Кабачок', /кабачок/], ['Салат', /салат/],
    ['Орехи', /орех/], ['Мёд', /мёд|мед/], ['Гранола', /гранол/], ['Протеин', /протеин/], ['Арахисовая паста', /арахис/]];
  const ingName = s => String(s).replace(/\s+\d[\d.,/]*.*$/, '').replace(/\(.*?\)/g, '').trim();
  const ingKey = x => { const s = ingName(x).toLowerCase(); if (s.includes(',')) return -1; return CAT.findIndex(c => c[1].test(s)); };
  const PAN = () => store.get('pantry', []);
  let pq = '';
  function pantryMatch(have) {
    return XT.RECIPES.map((r, i) => {
      const need = r.i.map(x => [x, ingKey(x)]).filter(p => p[1] >= 0), miss = need.filter(p => !have.includes(CAT[p[1]][0])).map(p => p[0]);
      return { r, i, miss, ok: need.length - miss.length, all: need.length };
    }).filter(m => m.ok > 0).sort((a, b) => (a.miss.length - b.miss.length) || (b.ok - a.ok));
  }
  function viewPantry() {
    const have = PAN(), q = pq.trim().toLowerCase();
    const list = CAT.map(c => c[0]).filter(n => !q || n.toLowerCase().includes(q));
    const res = have.length ? pantryMatch(have) : [];
    const full = res.filter(m => !m.miss.length), part = res.filter(m => m.miss.length && m.miss.length <= 2);
    const card = m => `<button class="rcard" data-pr="${m.i}">${XT.rpic(m.i)}<b>${esc(m.r.n)}</b><small><u><i class="ix2">${IX.flame}</i>${m.r.k} ккал</u><u><i class="ix2">${IX.clock}</i>${m.r.t} мин</u></small>${m.miss.length ? `<small class="nxm"><span>Не хватает:</span> ${esc(m.miss.map(ingName).join(', '))}</small>` : ''}</button>`;
    view(`<div class="screen">${bar('Что приготовить', 'отметьте, что есть дома')}
      <label class="rqs"><i class="ix2">${IX.search}</i><input id="pq" type="search" placeholder="Найти продукт" value="${esc(pq)}" autocomplete="off"></label>
      <div class="nxch">${list.map(n => `<button class="${have.includes(n) ? 'on' : ''}" data-pk="${esc(n)}">${esc(n)}</button>`).join('') || '<small>Ничего не найдено</small>'}</div>
      ${have.length ? `<div class="nxbtns"><button class="sec" id="pcl">Сбросить (${have.length})</button></div>` : ''}
      ${have.length ? `<div class="rsh">Можно приготовить сейчас · ${full.length}</div>${full.map(card).join('') || '<div class="nxnote">Пока ничего целиком, добавьте продукты</div>'}
      ${part.length ? `<div class="rsh">Не хватает одного или двух продуктов · ${part.length}</div>${part.map(card).join('')}` : ''}` : '<div class="nxnote">Отметьте продукты, и приложение подберёт блюда с калориями</div>'}</div>`);
    $('#nxback').onclick = () => goBack('#recipes');
    document.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { const a = PAN(), k = b.dataset.pk, i = a.indexOf(k); if (i < 0) a.push(k); else a.splice(i, 1); store.set('pantry', a); const y = scrollY; viewPantry(); scrollTo(0, y); });
    document.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => XT.openRecipe(+b.dataset.pr));
    if ($('#pcl')) $('#pcl').onclick = () => { store.set('pantry', []); viewPantry(); };
    $('#pq').oninput = e => { pq = e.target.value; const p = e.target.selectionStart; viewPantry(); const n = $('#pq'); n.focus(); try { n.setSelectionRange(p, p); } catch (x) { } };
  }

  /* ---------- цена рациона ---------- */
  const PR = () => store.get('fprice', {});
  const pnum = s => { const v = parseFloat(String(s).replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; };
  const rub = n => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₽';
  const eCost = (e, P) => (e.b && e.g && P[e.name]) ? P[e.name] * e.g / 1000 : 0;
  const dayCost = (k, P) => { const l = store.get('food:' + k, []); let c = 0, u = 0; l.forEach(e => { const x = eCost(e, P); if (x) c += x; else u++; }); return { c, u, n: l.length }; };
  function viewRation() {
    const P = PR(), now = new Date(), days = [];
    for (let i = 0; i < 30; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); days.push(dkey(d.getTime())); }
    const used = {}; days.forEach(k => store.get('food:' + k, []).forEach(e => { if (e.b && e.g) { const u = used[e.name] || (used[e.name] = { g: 0, d: e.d }); u.g += e.g; } }));
    const names = Object.keys(used).sort((a, b) => used[b].g - used[a].g);
    const td = dayCost(days[0], P), w7 = days.slice(0, 7).map(k => dayCost(k, P)), w = w7.reduce((s, x) => s + x.c, 0), dn = w7.filter(x => x.n).length;
    const m30 = days.map(k => dayCost(k, P)).reduce((s, x) => s + x.c, 0), nn = days.filter(k => store.get('food:' + k, []).length).length;
    const priced = names.filter(n => P[n]).length;
    view(`<div class="screen">${bar('Цена рациона', 'сколько стоит ваша еда')}
      <div class="grp"><div class="opt nxs"><div>Сегодня</div><b class="nxv">${rub(td.c)}</b></div><div class="opt nxs"><div>7 дней<small>${dn ? 'в среднем ' + rub(w / dn) + ' в день' : 'нет данных'}</small></div><b class="nxv">${rub(w)}</b></div><div class="opt nxs"><div>30 дней<small>${nn ? 'в среднем ' + rub(m30 / nn) + ' в день' : 'нет данных'}</small></div><b class="nxv">${rub(m30)}</b></div></div>
      ${names.length && priced < names.length ? `<div class="nxnote">Без цены ${names.length - priced} из ${names.length} продуктов, они не вошли в расчёт.</div>` : ''}
      ${w > 0 ? `<div class="mact"><button class="big sec" id="rwal">Записать неделю в расходы</button></div>` : ''}
      <div class="rsh">Цена за 1 кг (напитки за 1 л)</div>
      ${names.length ? `<div class="grp">${names.map(n => `<div class="opt nxs"><div>${esc(n)}<small>${Math.round(used[n].g)} ${used[n].d ? 'мл' : 'г'} за 30 дней</small></div><span class="nin sm"><input data-pn="${esc(n)}" type="number" inputmode="decimal" placeholder="0" value="${P[n] || ''}"><span>₽</span></span></div>`).join('')}</div>` : '<div class="nxnote">Добавьте еду в дневник питания, и продукты появятся здесь</div>'}
      <div class="nxnote">Считаются продукты, добавленные в граммах. Блюда и рецепты в расчёт не входят.</div></div>`);
    $('#nxback').onclick = () => goBack('#more');
    document.querySelectorAll('[data-pn]').forEach(i => i.onchange = () => { const p = PR(), v = pnum(i.value); if (v) p[i.dataset.pn] = v; else delete p[i.dataset.pn]; store.set('fprice', p); const y = scrollY; viewRation(); scrollTo(0, y); });
    if ($('#rwal')) $('#rwal').onclick = () => {
      openSheet(`<h3>Записать в расходы</h3><div class="opt"><small>Категория «Еда», ${rub(w)} за 7 дней. Списать с баланса?</small></div><div class="segrow"><div class="seg wide"><button class="on" data-ws="card">Карта</button><button data-ws="cash">Наличные</button><button data-ws="none">Не списывать</button></div></div><div class="mact"><button class="big" id="wok">Записать</button><button class="big sec" id="wno">Отмена</button></div>`);
      let src = 'card'; document.querySelectorAll('[data-ws]').forEach(b => b.onclick = () => { src = b.dataset.ws; document.querySelectorAll('[data-ws]').forEach(x => x.classList.toggle('on', x === b)); });
      $('#wno').onclick = closeSheet;
      $('#wok').onclick = () => { const v = store.get('wal', {}); v.log = v.log || []; const a = Math.round(w); if (src !== 'none') v[src] = (v[src] || 0) - a; v.log.unshift({ id: 'n' + Date.now(), ts: Date.now(), t: 'out', amt: a, note: 'Еда за неделю', src: src === 'none' ? 'card' : src, cat: 'Еда', nb: src === 'none' ? 1 : 0 }); store.set('wal', v); closeSheet(); toast('Записано', rub(a)); };
    };
  }
  return { viewInterval, nextCard, viewPantry, viewRation };
})();
/* холодный запуск по ссылке на экран из этого модуля: app.js маршрутизирует раньше, чем загрузился nx.js */
if (/^#(pantry|ration|interval|year|month)$/.test(location.hash)) { try { route(); } catch (e) { } }
