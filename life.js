/* Быстрый доступ (плюс), вкладка «Другое», трекер дня и кошелёк */
const LIFE = (() => {
  const IC = {
    wallet: '<svg viewBox="0 0 24 24"><path d="M4 7.5A2.5 2.5 0 016.5 5H18v3M4 7.5V17a2 2 0 002 2h13a1 1 0 001-1v-8a1 1 0 00-1-1H6.5A2.5 2.5 0 014 7.5zM16 13.5h.01"/></svg>',
    day: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M8.5 14.5l2 2 4-4"/></svg>',
    drop: '<svg viewBox="0 0 24 24"><path d="M12 3.5c3.2 4 5.5 6.6 5.5 9.6a5.5 5.5 0 01-11 0c0-3 2.3-5.6 5.5-9.6z"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>',
    more: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/></svg>'
  };
  const bar = (t, sub, back) => `<div class="bar"><button class="rbtn" id="lfback" aria-label="Назад">${I.back}</button><h1>${t}${sub ? `<small>${sub}</small>` : ''}</h1><span class="rbtn ghost"></span></div>`;
  const money = n => (n < 0 ? '−' : '') + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  const ymd = d => dkey(d.getTime ? d.getTime() : d);
  const dObj = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const uid = () => 'i' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  const WDN = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const tm = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const hm = n => { n = ((n % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  const MON_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const ordn = n => settings.lang === 'en' ? n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10 > 3 ? 0 : n % 10]) : n + '-го', EN = () => settings.lang === 'en', fdl = d => EN() ? d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : d.getDate() + ' ' + MON_G[d.getMonth()];

  /* ====================== быстрый доступ ====================== */
  const dialItems = () => [
    ['Трекер дня', IC.day, () => go('#day')],
    ['Кошелёк', IC.wallet, () => go('#wallet')],
    ['Самочувствие', IC.heart, () => { go('#home'); setTimeout(() => MORE3.openFeel(), 150); }],
    ['Вода', IC.drop, () => { fdate = fkey(new Date()); openWater(); }],
    ['Вес', I.weight, () => XT.weigh()],
    ['Еда', I.food, () => go('#food')]
  ];
  function openDial() {
    if (document.querySelector('.dial')) return;
    const el = document.createElement('div'); el.className = 'dial';
    el.innerHTML = `<div class="dli">${dialItems().map((x, i) => `<button class="dlb" data-dl="${i}" style="--i:${i}"><span>${x[0]}</span><i>${x[1]}</i></button>`).join('')}</div><button class="dlx" aria-label="Закрыть">${I.close}</button>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    const shut = cb => { el.classList.remove('on'); setTimeout(() => { el.remove(); if (cb) cb(); }, 180); };
    el.onclick = e => { const b = e.target.closest('[data-dl]'); if (b) { const f = dialItems()[+b.dataset.dl][2]; shut(f); } else shut(); };
  }
  document.addEventListener('click', e => { if (e.target.closest('#fab')) openDial(); });

  /* ====================== вкладка «Другое» ====================== */
  function viewMore() {
    const RI = { day: 'clock', wallet: 'wallet', trk: 'route', goals: 'target', shop: 'bag', month: 'chart', year: 'trophy', interval: 'clock', pantry: 'bowl', ration: 'wallet', wrep: 'note', records: 'trophy', meas: 'ruler', photos: 'camera' };
    const row = (go, t, s) => `<button class="opt xrow" data-go="#${go}"><span class="mi xi">${IX[RI[go]] || ''}</span><div>${t}<small>${s}</small></div><b>${I.r}</b></button>`;
    view(`<div class="screen has-nav"><div class="bar"><span class="rbtn ghost"></span><h1>Другое<small>важное под рукой</small></h1><span class="rbtn ghost"></span></div>
      <div class="grp">${row('day', 'Трекер дня', 'расписание, работа, сон, привычки')}${row('wallet', 'Кошелёк', 'деньги, цели, распределение зарплаты')}${row('trk', 'Маршруты', 'бег, вело, ходьба, GPS и файлы')}${row('goals', 'Цели', 'вес, повторы, тренировки')}${row('shop', 'Список покупок', 'продукты')}</div>
      <div class="grp">${row('month', 'Итоги месяца', 'сравнение с прошлым')}${row('year', 'Итоги года', 'всё за год и карточка')}${row('interval', 'Интервальный таймер', 'табата, EMOM, работа и отдых')}${row('pantry', 'Что приготовить', 'блюда из ваших продуктов')}${row('ration', 'Цена рациона', 'сколько стоит еда за день и неделю')}${row('wrep', 'Недельный отчёт', 'итоги недели и советы')}${row('records', 'Рекорды', 'лучшие подходы')}${row('meas', 'Замеры', 'вес и тело')}${row('photos', 'Фото прогресса', 'до и после')}</div>
      ${nav('more')}</div>`);
  }

  /* ====================== трекер дня ====================== */
  const SL = () => Object.assign({ on: true, from: '23:30', to: '07:30' }, store.get('dsl', {}));
  const WK = () => Object.assign({ mode: 'off', on: 2, off: 2, wd: [0, 1, 2, 3, 4], start: '08:00', len: 12, anchor: ymd(new Date()) }, store.get('dsch', {}));
  const TT = () => store.get('dtr', '18:00');
  const tpl = () => store.get('dtpl', []);
  const dd = k => store.get('dd:' + k, { done: {} });
  let dayKey = ymd(new Date());
  const isWork = k => {
    const w = WK(), d = dObj(k); if (w.mode === 'off') return false;
    if (w.mode === 'wd') return (w.wd || []).includes(wdi(d));
    const n = Math.max(1, +w.on || 1), f = Math.max(0, +w.off || 0), diff = Math.round((d - dObj(w.anchor)) / 864e5), c = n + f;
    return (((diff % c) + c) % c) < n;
  };
  const isRestDay = k => { const sc = sched(), ov = sc.ov || {}; return ov[k] === 'rest' ? true : ov[k] === 'train' ? false : sc.rest.includes(wdi(dObj(k))); };
  const trainDone = k => hist().filter(h => dkey(h.ts) === k);
  const applies = (it, k) => it.date ? it.date === k : !(it.days && it.days.length) || it.days.includes(wdi(dObj(k)));
  function dayItems(k) {
    const out = [], sl = SL(), w = WK();
    if (sl.on) { out.push({ id: 'a-wake', t: tm(sl.to), title: 'Подъём', kind: 'sleep', auto: 1 }); out.push({ id: 'a-sleep', t: tm(sl.from), title: 'Сон', sub: 'до ' + sl.to, kind: 'sleep', auto: 1 }); }
    if (isWork(k)) { const s = tm(w.start), e = s + (+w.len || 0) * 60; out.push({ id: 'a-work', t: s, title: 'Работа', sub: hm(s) + ' до ' + hm(e) + (e >= 1440 ? ' (след. день)' : ''), kind: 'work', auto: 1 }); }
    const td = trainDone(k);
    if (td.length) out.push({ id: 'a-train', t: tm(TT()), title: 'Тренировка', sub: td[0].title ? String(td[0].title) : 'выполнена', kind: 'train', auto: 1, done: 1 });
    else if (!isRestDay(k)) out.push({ id: 'a-train', t: tm(TT()), title: 'Тренировка', sub: 'по плану, отметится сама', kind: 'train', auto: 1, done: 0, check: 1 });
    tpl().filter(it => applies(it, k)).forEach(it => out.push({ id: it.id, t: tm(it.t), title: it.title, sub: it.dur ? it.dur + ' мин' : '', kind: 'task', it }));
    return out.sort((a, b) => a.t - b.t || (a.auto ? 0 : 1) - (b.auto ? 0 : 1));
  }
  const habStreak = (it, k0) => { let n = 0, d = dObj(k0); if (!dd(ymd(d)).done[it.id]) d.setDate(d.getDate() - 1); for (let i = 0; i < 400; i++, d.setDate(d.getDate() - 1)) { const k = ymd(d); if (!applies(it, k)) continue; if (dd(k).done[it.id]) n++; else break; } return n; };
  function viewDay() {
    const k = dayKey, d = dObj(k), isT = k === ymd(new Date()), items = dayItems(k), chk = items.filter(x => !x.auto || x.check || x.id === 'a-train'), dn = dd(k).done;
    const doneN = chk.filter(x => x.id === 'a-train' ? x.done : dn[x.id]).length, tw = trainWeek();
    const lbl = isT ? 'Сегодня' : d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' });
    view(`<div class="screen has-nav"><div class="bar"><button class="rbtn" id="lfback" aria-label="Назад">${I.back}</button><h1 class="dyh">Трекер дня<small>${d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</small></h1><span class="rbs"><button class="rbtn nset" id="dyhub" aria-label="Обзор дней">${IX.calendar}</button><button class="rbtn" id="dyset" aria-label="Настройки дня">${I.gear}</button></span></div>
      <div class="dynav"><button id="dyp" aria-label="Раньше">${I.l}</button><b>${lbl}</b><button id="dyn" aria-label="Позже">${I.r}</button></div>
      <div class="dysum"><div><b>${doneN} из ${chk.length}</b><small>дел выполнено</small></div><div><b>${tw.streak}</b><small>серия тренировок</small></div><i class="wbar"><u style="width:${chk.length ? doneN / chk.length * 100 : 0}%"></u></i></div>
      <div class="grp dyl">${items.map(x => {
        const on = x.id === 'a-train' ? x.done : dn[x.id], st = x.it ? habStreak(x.it, k) : 0, cb = !x.auto ? `<button class="shc ${on ? 'on' : ''}" data-dck="${x.id}" aria-label="Отметить">${on ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : ''}</button>` : x.id === 'a-train' ? `<span class="shc ${on ? 'on' : ''}">${on ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : ''}</span>` : `<span class="dyk dk-${x.kind}"></span>`;
        return `<div class="opt dyr ${on ? 'dn' : ''} ${x.auto ? 'au' : ''}" ${x.it ? `data-dit="${x.id}"` : ''}><b class="dyt">${hm(x.t)}</b><div class="dyn">${esc(x.title)}${x.sub || st > 1 ? `<small>${esc(x.sub || '')}${st > 1 ? (x.sub ? ' · ' : '') + 'серия: ' + st : ''}</small>` : ''}</div>${cb}</div>`;
      }).join('') || '<div class="empty small">На этот день ничего нет.</div>'}</div>
      <div class="mact"><button class="big" id="dyadd">Добавить дело</button></div>
      ${nav('more')}</div>`);
    $('#lfback').onclick = () => goBack('#more');
    if ($('#wlhub')) $('#wlhub').onclick = () => go('#walhub');
    if ($('#dyhub')) $('#dyhub').onclick = () => go('#dayhub');
    $('#dyp').onclick = () => { const x = dObj(dayKey); x.setDate(x.getDate() - 1); dayKey = ymd(x); viewDay(); };
    $('#dyn').onclick = () => { const x = dObj(dayKey); x.setDate(x.getDate() + 1); dayKey = ymd(x); viewDay(); };
    $('.dysum + .grp .au, .dyl') && 0;
    document.querySelectorAll('[data-dck]').forEach(b => b.onclick = () => { const o = dd(k); o.done[b.dataset.dck] = o.done[b.dataset.dck] ? 0 : 1; store.set('dd:' + k, o); viewDay(); });
    document.querySelectorAll('[data-dit]').forEach(r => r.onclick = e => { if (e.target.closest('[data-dck]')) return; openItem(tpl().find(q => q.id === r.dataset.dit)); });
    $('#dyadd').onclick = () => openItem(null);
    $('#dyset').onclick = openDaySet;
  }
  function openItem(it) {
    const o = Object.assign({ id: uid(), t: '12:00', title: '', dur: 30, days: [], date: '' }, it || {}), edit = !!it, once = !!o.date;
    openSheet(`<h3>${edit ? 'Дело' : 'Новое дело'}</h3>
      <div class="opt"><div>Название</div><input id="dit" class="tin wide" type="text" maxlength="60" placeholder="Например: поиграть" value="${esc(o.title)}" autocomplete="off"></div>
      <div class="opt"><div>Время</div><input type="time" id="dtm" value="${o.t}"></div>
      <div class="opt"><div>Сколько длится</div><select id="ddu">${[0, 15, 30, 45, 60, 90, 120, 180].map(v => `<option value="${v}" ${v === +o.dur ? 'selected' : ''}>${v ? v + ' мин' : 'не важно'}</option>`).join('')}</select></div>
      <div class="opt"><div>Один раз<small>только на выбранный день</small></div><button class="sw ${once ? 'on' : ''}" id="dsw" role="switch" aria-checked="${once}"></button></div>
      <div class="glab" id="ddl">Дни недели<small></small></div><div class="dyc" id="ddc">${WDN.map((n, i) => `<button data-dw="${i}" class="${(o.days || []).includes(i) ? 'on' : ''}">${n}</button>`).join('')}</div>
      <button class="big" id="dok">Сохранить</button>${edit ? '<button class="big sec" id="ddel">Удалить</button>' : ''}`, () => {
      let once2 = once; const days = new Set(o.days || []);
      const sync = () => { $('#ddc').style.display = $('#ddl').style.display = once2 ? 'none' : ''; };
      sync();
      $('#dsw').onclick = () => { once2 = !once2; $('#dsw').classList.toggle('on', once2); $('#dsw').setAttribute('aria-checked', String(once2)); sync(); };
      document.querySelectorAll('[data-dw]').forEach(b => b.onclick = () => { const i = +b.dataset.dw; days.has(i) ? days.delete(i) : days.add(i); b.classList.toggle('on', days.has(i)); });
      $('#dok').onclick = () => {
        const title = $('#dit').value.trim(); if (!title) { $('#dit').focus(); return; }
        Object.assign(o, { title, t: $('#dtm').value || '12:00', dur: +$('#ddu').value, days: once2 ? [] : [...days].sort(), date: once2 ? dayKey : '' });
        const l = tpl().filter(q => q.id !== o.id); l.push(o); store.set('dtpl', l); closeSheet(); viewDay();
      };
      if ($('#ddel')) $('#ddel').onclick = () => { store.set('dtpl', tpl().filter(q => q.id !== o.id)); closeSheet(); viewDay(); };
    });
  }
  function openDaySet() {
    const sl = SL(), w = WK();
    openSheet(`<h3>Режим дня</h3>
      <div class="glab">Сон</div><div class="grp"><div class="opt"><div>Показывать сон</div><button class="sw ${sl.on ? 'on' : ''}" id="dsl" role="switch" aria-checked="${sl.on}"></button></div>
      <div class="opt"><div>Ложусь</div><input type="time" id="dsf" value="${sl.from}"></div><div class="opt"><div>Встаю</div><input type="time" id="dst" value="${sl.to}"></div></div>
      <div class="glab">Тренировка</div><div class="grp"><div class="opt"><div>Время тренировки<small>в дни по плану из основного приложения</small></div><input type="time" id="dtt" value="${TT()}"></div></div>
      <div class="glab">Работа</div><div class="grp"><div class="segrow"><div class="seg wide" id="dwm">${[['off', 'Нет'], ['cycle', 'Сменами'], ['wd', 'По дням']].map(([v, n]) => `<button data-wm="${v}" class="${w.mode === v ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <div class="opt wcy"><div>Рабочих дней подряд</div><input type="number" id="dwo" inputmode="numeric" min="1" max="14" value="${w.on}" class="mini"></div><div class="opt wcy"><div>Выходных подряд</div><input type="number" id="dwf" inputmode="numeric" min="0" max="14" value="${w.off}" class="mini"></div>
      <div class="opt wcy"><div>Первый рабочий день</div><input type="date" id="dwa" value="${w.anchor}"></div>
      <div class="opt wwd"><div class="dyc" id="dwd">${WDN.map((n, i) => `<button data-wd="${i}" class="${(w.wd || []).includes(i) ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <div class="opt wst"><div>Начало смены</div><input type="time" id="dws" value="${w.start}"></div><div class="opt wst"><div>Длина смены, часов</div><input type="number" id="dwl" inputmode="decimal" min="1" max="24" value="${w.len}" class="mini"></div></div>
      <button class="big" id="dsok">Сохранить</button>`, () => {
      const wd = new Set(w.wd || []); let mode = w.mode;
      const sync = () => { const m = mode; document.querySelectorAll('.wcy').forEach(e => e.style.display = m === 'cycle' ? '' : 'none'); document.querySelectorAll('.wwd').forEach(e => e.style.display = m === 'wd' ? '' : 'none'); document.querySelectorAll('.wst').forEach(e => e.style.display = m === 'off' ? 'none' : ''); };
      sync(); document.querySelectorAll('#dwm [data-wm]').forEach(b => b.onclick = () => { mode = b.dataset.wm; document.querySelectorAll('#dwm button').forEach(q => q.classList.toggle('on', q === b)); sync(); });
      $('#dsl').onclick = () => { const on = !$('#dsl').classList.contains('on'); $('#dsl').classList.toggle('on', on); $('#dsl').setAttribute('aria-checked', String(on)); };
      document.querySelectorAll('[data-wd]').forEach(b => b.onclick = () => { const i = +b.dataset.wd; wd.has(i) ? wd.delete(i) : wd.add(i); b.classList.toggle('on', wd.has(i)); });
      $('#dsok').onclick = () => {
        store.set('dsl', { on: $('#dsl').classList.contains('on'), from: $('#dsf').value || '23:30', to: $('#dst').value || '07:30' });
        store.set('dtr', $('#dtt').value || '18:00');
        store.set('dsch', { mode, on: Math.max(1, +$('#dwo').value || 1), off: Math.max(0, +$('#dwf').value || 0), wd: [...wd].sort(), start: $('#dws').value || '08:00', len: Math.min(24, Math.max(1, pn($('#dwl').value) || 12)), anchor: $('#dwa').value || ymd(new Date()) });
        closeSheet(); viewDay();
      };
    });
  }

  /* ====================== кошелёк ====================== */
  const CATS = ['Еда', 'Кафе', 'Транспорт', 'Дом', 'Здоровье', 'Развлечения', 'Одежда', 'Подписки', 'Другое'];
  const dim = (y, m) => new Date(y, m + 1, 0).getDate();
  const WAL = () => {
    const w = Object.assign({ cash: 0, card: 0, sal: 0, pay: 10, adv: 0, advDay: 25, living: 0, items: [], log: [], rec: [], bud: {}, got: [] }, store.get('wal', {}));
    if (!w.v2) { /* раньше отложенное входило в баланс, теперь живёт отдельно */ let e = w.items.filter(x => x.kind === 'save' && !x.done).reduce((a, x) => a + (x.saved || 0), 0); const c = Math.min(e, Math.max(0, w.card)); w.card -= c; e -= c; const h = Math.min(e, Math.max(0, w.cash)); w.cash -= h; w.v2 = 1; store.set('wal', w); }
    return w;
  };
  const saveWal = w => store.set('wal', w);
  const curM = () => ymd(new Date()).slice(0, 7);
  const wlog = (v, o) => { v.log = [Object.assign({ id: uid(), ts: Date.now() }, o)].concat(v.log || []).slice(0, 400); };
  const sumQ = a => (a || []).reduce((s, x) => s + x.q, 0);
  const SRC = s => s === 'card' ? 'карта' : 'наличные';
  const monthsLeft = due => { const d = dObj(due), n = new Date(); return Math.max(1, Math.round((d - n) / (864e5 * 30.4))); };
  /* части зарплаты: аванс и основная выплата */
  const parts = w => w.adv > 0 && w.sal > w.adv ? [{ day: w.advDay, amt: w.adv, n: 'Аванс' }, { day: w.pay, amt: w.sal - w.adv, n: 'Зарплата' }] : [{ day: w.pay, amt: w.sal, n: 'Зарплата' }];
  const gotK = i => curM() + ':' + i;
  const payDay = (day, y, m) => new Date(y, m, Math.min(Math.max(1, day), dim(y, m)));
  const dueParts = w => { if (!(w.sal > 0)) return []; const n = new Date(); return parts(w).map((p, i) => Object.assign({ i }, p)).filter(p => n.getDate() >= Math.min(p.day, dim(n.getFullYear(), n.getMonth())) && !(w.got || []).includes(gotK(p.i))); };
  const nextPay = w => { const n = new Date(), t0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()); let best = null; parts(w).forEach((p, i) => { let d = payDay(p.day, n.getFullYear(), n.getMonth()); if (d < t0 || (+d === +t0 && (w.got || []).includes(gotK(i)))) d = payDay(p.day, n.getFullYear(), n.getMonth() + 1); if (!best || d < best) best = d; }); return best || t0; };
  /* формула: зарплата, минус обязательные платежи, минус на жизнь, остаток по целям: сначала то, что нужно к сроку, потом по приоритету */
  function plan(w, sal) {
    const must = w.items.filter(x => x.kind === 'must' && !x.done), save = w.items.filter(x => x.kind === 'save' && !x.done);
    const M = must.reduce((a, x) => a + x.amt, 0), R0 = Math.max(0, sal - M - (w.living || 0)); let R = R0; const al = {};
    const rem = x => Math.max(0, x.amt - (x.saved || 0));
    save.forEach(x => al[x.id] = 0);
    save.filter(x => x.due && rem(x) > 0).sort((a, b) => b.prio - a.prio || (a.due < b.due ? -1 : 1)).forEach(x => { const a = Math.min(R, rem(x), rem(x) / monthsLeft(x.due)); al[x.id] += a; R -= a; });
    for (let it = 0; it < 6 && R > 1; it++) {
      const open = save.filter(x => rem(x) - al[x.id] > 1); if (!open.length) break;
      const tw = open.reduce((a, x) => a + (x.prio || 2), 0); let used = 0;
      open.forEach(x => { const a = Math.min(rem(x) - al[x.id], R * (x.prio || 2) / tw); al[x.id] += a; used += a; });
      R -= used; if (used < 1) break;
    }
    Object.keys(al).forEach(k => al[k] = Math.round(al[k] / 10) * 10);
    const tot = Object.values(al).reduce((a, b) => a + b, 0);
    return { al, M, L: w.living || 0, S: sal, tot, free: Math.max(0, R0 - tot) };
  }
  /* доля месячного плана для одной выплаты */
  function planPart(w, s) { const total = w.sal > 0 ? w.sal : s, P = plan(w, total), f = total > 0 ? Math.min(1, s / total) : 1, al = {}; let tot = 0; Object.keys(P.al).forEach(k => { al[k] = Math.round(P.al[k] * f / 10) * 10; tot += al[k]; }); return { al, tot }; }
  /* внеплановый доход: раскладываем по целям без учёта платежей и «на жизнь» */
  function planFree(w, s) { return plan(Object.assign({}, w, { items: w.items.filter(x => x.kind === 'save'), living: 0 }), s); }
  /* автоматика: платежи и повторяющиеся траты списываются сами, если хватает денег на счёте */
  function walAuto() {
    const v = WAL(), td = new Date(), m0 = curM(); let ch = 0;
    v.items.forEach(x => { if (x.kind === 'must' && x.auto && x.paid !== m0 && td.getDate() >= Math.min(x.dd || 1, dim(td.getFullYear(), td.getMonth()))) { const s = x.asrc || 'card'; if (v[s] >= x.amt) { v[s] -= x.amt; x.paid = m0; wlog(v, { t: 'out', amt: x.amt, note: x.name, src: s, cat: 'Дом', mid: x.id, auto: 1 }); ch++; } } });
    (v.rec || []).forEach(r => {
      let L = r.last ? dObj(r.last) : new Date(td.getFullYear(), td.getMonth(), td.getDate() - 1); const t0 = new Date(td.getFullYear(), td.getMonth(), td.getDate());
      for (let g = 0; g < 400; g++) {
        const d = new Date(L.getFullYear(), L.getMonth(), L.getDate() + 1); if (d > t0) break;
        const hit = r.every === 'w' ? ((d.getDay() + 6) % 7) === r.day : d.getDate() === Math.min(r.day, dim(d.getFullYear(), d.getMonth()));
        if (hit) { if (v[r.src] < r.amt) break; v[r.src] -= r.amt; wlog(v, { t: 'out', amt: r.amt, note: r.name, src: r.src, cat: r.cat || 'Подписки', rid: r.id, auto: 1, ts: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9).getTime() }); ch++; }
        L = d; r.last = ymd(d);
      }
    });
    if (ch) saveWal(v); return ch;
  }
  /* списание: если не хватает на счёте, предлагаем взять из денег целей */
  const pullPlan = (w, need) => { const out = []; w.items.filter(x => x.kind === 'save' && !x.done && (x.saved || 0) > 0).sort((a, b) => (a.prio || 2) - (b.prio || 2) || b.saved - a.saved).forEach(x => { if (need <= 0) return; const q = Math.min(x.saved, need); out.push([x, q]); need -= q; }); return out; };
  const monthOut = (w, cat) => { const m = curM(); return (w.log || []).filter(e => e.t === 'out' && !e.bid && ymd(new Date(e.ts)).slice(0, 7) === m && (!cat || (e.cat || 'Другое') === cat)).reduce((a, e) => a + e.amt, 0); };
  function budWarn(cat) { const w = WAL(), b = (w.bud || {})[cat]; if (!(b > 0)) return; const s = monthOut(w, cat), p = s / b; if (p >= 1) toast('Лимит превышен: ' + tr(cat), money(s) + ' из ' + money(b)); else if (p >= .8) toast('Почти лимит: ' + tr(cat), money(s) + ' из ' + money(b)); }
  function charge(amt, src, note, mut, meta) {
    meta = meta || {};
    const w = WAL(), have = Math.max(0, w[src]), short = amt - have;
    const apply = () => { const v = WAL(); let rest = amt; const t = Math.min(Math.max(0, v[src]), rest); v[src] -= t; rest -= t; const pulls = []; if (rest > 0) pullPlan(v, rest).forEach(([x, q]) => { const y = v.items.find(z => z.id === x.id); y.saved -= q; pulls.push({ id: y.id, q }); }); if (mut) mut(v); wlog(v, Object.assign({ t: 'out', amt, note, src, pulls }, meta)); saveWal(v); closeSheet(); viewWallet(); if (meta.cat) budWarn(meta.cat); };
    if (short <= 0.5) return apply();
    const pl = pullPlan(w, short), pool = pl.reduce((a, [, q]) => a + q, 0);
    if (pool < short - 0.5) { toast('Не хватает денег', 'не хватает ' + money(short - pool)); return; }
    openSheet(`<h3>Не хватает денег</h3><div class="opt"><small>${src === 'card' ? 'На карте' : 'Наличных'} ${money(have)}, а нужно ${money(amt)}. Взять недостающие ${money(short)} из денег целей?</small></div><div class="grp">${pl.map(([x, q]) => `<div class="opt"><div>${esc(x.name)}</div><b>−${money(q)}</b></div>`).join('')}</div><button class="big" id="wcy">Взять из целей</button><button class="big sec" id="wcn">Отмена</button>`, () => { $('#wcn').onclick = closeSheet; $('#wcy').onclick = apply; });
  }
  /* отмена операции: возвращаем деньги туда, откуда взяли */
  function undoOp(v, e) {
    const g = id => v.items.find(z => z.id === id);
    if (e.t === 'out') { v[e.src] += e.amt - sumQ(e.pulls); (e.pulls || []).forEach(p => { const y = g(p.id); if (y) y.saved = (y.saved || 0) + p.q; }); if (e.mid) { const y = g(e.mid); if (y) y.paid = ''; } if (e.bid) { const y = g(e.bid); if (y) { y.done = 0; y.saved = (y.saved || 0) + (e.fs || 0); } } }
    else if (e.t === 'in') { v[e.src] -= e.amt - sumQ(e.al); (e.al || []).forEach(p => { const y = g(p.id); if (y) y.saved = Math.max(0, (y.saved || 0) - p.q); }); if (e.gk) v.got = (v.got || []).filter(k => k !== e.gk); }
    else if (e.t === 'goal') { v[e.src] += e.amt; const y = g(e.gid); if (y) y.saved = Math.max(0, (y.saved || 0) - e.amt); }
    else if (e.t === 'back') { v[e.src] -= e.amt; const y = g(e.gid); if (y) y.saved = (y.saved || 0) + e.amt; }
    else if (e.t === 'tr') { v[e.src] += e.amt; v[e.to] -= e.amt; }
  }
  /* чек: в QR-коде фискального чека есть строка t=...&s=сумма&fn=... */
  const parseRc = txt => {
    const m = /(?:^|[?&\s])s=(\d+(?:[.,]\d+)?)/i.exec(txt || ''); if (!m) return null;
    const sum = parseFloat(m[1].replace(',', '.')), t = /(?:^|[?&\s])t=(\d{8})T?(\d{4})?/i.exec(txt); let ts = 0;
    if (t) ts = new Date(+t[1].slice(0, 4), +t[1].slice(4, 6) - 1, +t[1].slice(6, 8), t[2] ? +t[2].slice(0, 2) : 12, t[2] ? +t[2].slice(2, 4) : 0).getTime();
    const g = k => { const q = new RegExp('(?:^|[?&\\s])' + k + '=([^&\\s]+)', 'i').exec(txt); return q ? q[1] : ''; }, key = g('fn') && g('i') && g('fp') ? g('fn') + '.' + g('i') + '.' + g('fp') : '';
    return sum > 0 ? { sum, ts, key, ret: g('n') === '2' } : null;
  };
  const loadZx2 = () => window.ZXing ? Promise.resolve() : new Promise((res, rej) => { const el = document.createElement('script'); el.src = 'zxing.min.js'; el.onload = res; el.onerror = rej; document.head.appendChild(el); });
  async function decodeQrImage(src) {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    for (const k of [1, .5, .3]) {
      const cv = document.createElement('canvas'), W = Math.min(1600, im.width) * k, H = W * im.height / im.width; cv.width = Math.round(W); cv.height = Math.round(H); const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0, cv.width, cv.height);
      try { if ('BarcodeDetector' in window) { const r = await new BarcodeDetector({ formats: ['qr_code'] }).detect(cv); if (r.length) return r[0].rawValue; } } catch (e) { }
      try { await loadZx2(); const Z = ZXing, hints = new Map(); hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.QR_CODE]); hints.set(Z.DecodeHintType.TRY_HARDER, true); const rd = new Z.MultiFormatReader(); rd.setHints(hints); const r = rd.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))); if (r) return r.getText(); } catch (e) { }
    }
    return '';
  }
  function scanReceipt(back) {
    let stream = null, done = false;
    const stop = () => { try { if (stream) stream.getTracks().forEach(t => t.stop()); } catch (e) { } stream = null; };
    const msg = t => { const m = $('#rcm'), w = $('#rcmw'); if (m) m.textContent = t; if (w) w.hidden = false; };
    const ok = txt => { if (done) return; const r = parseRc(txt); if (!r) { msg('В этом коде нет суммы чека. Нужен QR-код с кассового чека.'); return false; } if (r.key && (WAL().log || []).some(e => e.rk === r.key)) { msg('Этот чек уже добавлен.'); return false; } done = true; stop(); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) { } closeSheet(); back({ amt: r.sum, ts: r.ts, key: r.key, ret: r.ret, note: r.ret ? 'Возврат по чеку' : 'Чек' }); return true; };
    openSheet(`<h3>Скан QR-кода чека</h3>
      <div class="rsv"><video id="rcv" playsinline muted></video><div class="rsf"><b></b><b></b><b></b><b></b><i></i></div><button class="sctorch" id="rctl" aria-label="Фонарик">${I.bolt || '☀'}</button></div>
      <div class="opt rcmw" id="rcmw" hidden><small id="rcm"></small></div>
      <div class="wlk2"><button class="sec" id="rcf">Фото чека из галереи</button><input type="file" id="rcfi" accept="image/*" hidden></div>
      <div class="opt"><input id="rct" class="tin wide" type="text" placeholder="Или вставь строку из QR: t=...&s=..." autocomplete="off"></div>
      <button class="big sec" id="rcok">Взять сумму из строки</button>`, () => {
      const sh = $('#sheet'); new MutationObserver((_, ob) => { if (sh.hidden) { stop(); ob.disconnect(); } }).observe(sh, { attributes: true, attributeFilter: ['hidden'] });
      $('#rcok').onclick = () => ok($('#rct').value);
      $('#rcf').onclick = () => $('#rcfi').click();
      $('#rcfi').onchange = async e => { const f = e.target.files[0]; if (!f) return; msg('Читаю фото...'); try { const u = URL.createObjectURL(f), t = await decodeQrImage(u); URL.revokeObjectURL(u); if (!t) msg('QR-код на фото не нашёлся. Сфотографируй ближе и ровнее.'); else ok(t); } catch (er) { msg('Не удалось открыть фото.'); } };
      (async () => {
        try { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { name: 'NoApi' }; stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 }, focusMode: 'continuous' }, audio: false }); }
        catch (e) { stop(); const v = $('.rsv'); if (v) v.hidden = true; msg(e && e.name === 'NotAllowedError' ? 'Нет доступа к камере. Разреши камеру для сайта в настройках iPhone, либо выбери фото чека.' : 'Камера недоступна. Выбери фото чека.'); return; }
        const v = $('#rcv'); if (!v) return stop(); v.muted = true; v.setAttribute('playsinline', ''); v.srcObject = stream; try { await v.play(); } catch (e) { }
        let det = null; if ('BarcodeDetector' in window) { try { det = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { det = null; } }
        let rd = null, cv = null, cx = null;
        if (!det) { try { await loadZx2(); const Z = ZXing, hints = new Map(); hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.QR_CODE]); hints.set(Z.DecodeHintType.TRY_HARDER, true); rd = new Z.MultiFormatReader(); rd.setHints(hints); cv = document.createElement('canvas'); cx = cv.getContext('2d', { willReadFrequently: true }); } catch (e) { msg('Не удалось запустить распознавание. Выбери фото чека.'); return; } }
        const trk = stream.getVideoTracks()[0]; let torch = false;
        try { const cp = trk.getCapabilities ? trk.getCapabilities() : {}; if (cp.focusMode && cp.focusMode.includes('continuous')) trk.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => { }); } catch (e) { }
        $('#rctl').onclick = async () => { try { const cp = trk.getCapabilities ? trk.getCapabilities() : {}; if (!cp.torch) { msg('Фонарик в этом браузере недоступен. Включи свет рядом или используй фото чека.'); return; } torch = !torch; await trk.applyConstraints({ advanced: [{ torch }] }); $('#rctl').classList.toggle('on', torch); } catch (e) { torch = false; msg('Не удалось включить фонарик.'); } };
        const ss = $('#rcs'); let frames = 0, t0 = Date.now(), lastBad = '';
        const grab = (sx, sy, sw, sh, maxw) => { const k = Math.min(1, maxw / sw); cv.width = Math.round(sw * k); cv.height = Math.round(sh * k); cx.drawImage(v, sx, sy, sw, sh, 0, 0, cv.width, cv.height); };
        const dec = () => { try { const r = rd.decode(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(cv)))); return r ? r.getText() : ''; } catch (e) { return ''; } };
        const loop = async () => {
          if (!stream || done || !$('#rcv')) return;
          try {
            let t = '';
            if (det) { const r = await det.detect(v); if (r.length) t = r[0].rawValue; }
            else if (v.videoWidth) {
              const W = v.videoWidth, H = v.videoHeight, q = Math.round(Math.min(W, H) * .8), x = Math.round((W - q) / 2), y = Math.round((H - q) / 2);
              grab(x, y, q, q, 1000); t = dec();
              if (!t && frames % 3 === 2) { grab(0, 0, W, H, 1280); t = dec(); }
            }
            frames++; if (ss) ss.lastChild.textContent = 'Сканирую ' + Math.round((Date.now() - t0) / 1000) + ' с';
            if (t && t !== lastBad) { if (ok(t) === false) lastBad = t; if (done) return; }
          } catch (e) { }
          setTimeout(loop, 40);
        };
        loop();
      })();
    });
  }
  /* доход, расход, перевод */
  const CATK = [['Кафе', /кафе|кофе|ресторан|бургер|пицц|суши|обед|ужин|завтрак|столов|кофей/], ['Еда', /магазин|продукт|пятёрочк|пятерочк|магнит|лента|ашан|перекрест|вкусвилл|овощ|фрукт|хлеб|молок|еда/], ['Транспорт', /такси|метро|автобус|бензин|заправк|парковк|проезд|яндекс го|убер|трамвай/], ['Дом', /аренд|квартир|коммун|свет|интернет|ремонт|мебел|быт|хоз/], ['Здоровье', /аптек|врач|лекарств|стомат|анализ|клиник|витамин/], ['Развлечения', /кино|игр|бар|клуб|концерт|театр|парк|боулинг/], ['Одежда', /одежд|обув|кроссов|куртк|футболк|джинс|шоп/], ['Подписки', /подписк|spotify|netflix|яндекс плюс|youtube|icloud|vpn|абонемент|спортзал|зал/]];
  const guessCat = t => { t = String(t || '').toLowerCase(); const m = CATK.find(([, r]) => r.test(t)); return m ? m[0] : ''; };
  function openMoney(kind, pre) {
    pre = pre || {}; const out = kind === 'out'; let src = pre.src || 'card', cat = pre.cat || '';
    openSheet(`<h3>${out ? 'Расход' : 'Получка'}</h3>
      <div class="opt"><div>Сумма</div><div class="nin"><input id="wmv" type="number" inputmode="decimal" placeholder="0" value="${pre.amt || ''}"><span>₽</span></div></div>
      ${out ? `<button class="wscan" id="wmsc"><svg viewBox="0 0 24 24"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M7 12h10"/></svg>Сканировать чек</button>` : ''}
      <div class="seg wide" id="wms"><button data-s="card" class="${src === 'card' ? 'on' : ''}">Карта</button><button data-s="cash" class="${src === 'cash' ? 'on' : ''}">Наличные</button></div>
      <div class="opt"><input id="wmn" type="text" maxlength="40" placeholder="${out ? 'На что: магазин, кафе, такси' : 'Откуда: подработка, возврат, подарок'}" autocomplete="off" value="${esc(pre.note || '')}"></div>
      ${pre.ts ? `<div class="opt"><small>${tr('Дата по чеку')}: ${new Date(pre.ts).toLocaleString(EN() ? 'en-US' : 'ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</small></div>` : ''}
      ${out ? '' : `<div class="opt"><div>Распределить по целям<small>часть пойдёт в цели по приоритету</small></div><button class="sw" id="wmsp" role="switch" aria-checked="false"></button></div>`}
      <button class="big" id="wmok">${out ? 'Списать' : 'Добавить'}</button><button class="big sec" id="wmcl">Отмена</button>`, () => {
      document.querySelectorAll('#wms [data-s]').forEach(b => b.onclick = () => { src = b.dataset.s; document.querySelectorAll('#wms button').forEach(q => q.classList.toggle('on', q === b)); });
      if ($('#wmsp')) $('#wmsp').onclick = e => { const on = !e.currentTarget.classList.contains('on'); e.currentTarget.classList.toggle('on', on); e.currentTarget.setAttribute('aria-checked', String(on)); };
      if ($('#wmsc')) $('#wmsc').onclick = () => scanReceipt(r => openMoney(r.ret ? 'in' : 'out', { amt: r.amt, ts: r.ts, rk: r.key, note: $('#wmn') && $('#wmn').value ? '' : r.note, src, cat }));
      $('#wmcl').onclick = closeSheet;
      $('#wmok').onclick = () => {
        const a = pn($('#wmv').value), n = $('#wmn').value.trim() || (out ? (cat ? tr(cat) : 'Расход') : 'Получка'); if (!(a > 0)) { $('#wmv').focus(); return; }
        const meta = Object.assign(pre.ts ? { ts: pre.ts } : {}, pre.rk ? { rk: pre.rk } : {});
        if (out) return charge(a, src, n, null, Object.assign({ cat: guessCat(n) || cat || 'Другое' }, meta));
        const v = WAL(); let al = [], rest = a;
        if ($('#wmsp') && $('#wmsp').classList.contains('on')) { const P = planFree(v, a); v.items.forEach(x => { if (x.kind === 'save' && !x.done && P.al[x.id] > 0) { const q = Math.min(P.al[x.id], x.amt - (x.saved || 0)); if (q > 0) { x.saved = (x.saved || 0) + q; al.push({ id: x.id, q }); } } }); rest = a - sumQ(al); }
        v[src] += rest; wlog(v, Object.assign({ t: 'in', amt: a, note: n, src, al }, meta)); saveWal(v); closeSheet(); viewWallet();
      };
    });
  }
  function openTransfer() {
    let dir = 'card';
    openSheet(`<h3>Перевод между счетами</h3><div class="seg wide" id="wtd"><button data-s="card" class="on">Карта → наличные</button><button data-s="cash">Наличные → карта</button></div>
      <div class="opt"><div>Сумма</div><div class="nin"><input id="wtv" type="number" inputmode="decimal" placeholder="0"><span>₽</span></div></div>
      <div class="opt"><small>Например: снял в банкомате или положил на карту.</small></div>
      <button class="big" id="wtok">Перевести</button><button class="big sec" id="wtcl">Отмена</button>`, () => {
      document.querySelectorAll('#wtd [data-s]').forEach(b => b.onclick = () => { dir = b.dataset.s; document.querySelectorAll('#wtd button').forEach(q => q.classList.toggle('on', q === b)); });
      $('#wtcl').onclick = closeSheet;
      $('#wtok').onclick = () => { const a = pn($('#wtv').value); if (!(a > 0)) { $('#wtv').focus(); return; } const v = WAL(), to = dir === 'card' ? 'cash' : 'card'; if (a > v[dir]) { toast('Недостаточно денег', SRC(dir) + ': ' + money(v[dir])); return; } v[dir] -= a; v[to] += a; wlog(v, { t: 'tr', amt: a, src: dir, to, note: 'Перевод: ' + SRC(dir) + ' → ' + SRC(to) }); saveWal(v); closeSheet(); viewWallet(); };
    });
  }
  const opSign = e => e.t === 'out' ? '−' : e.t === 'in' || e.t === 'back' ? '+' : '';
  const opRow = e => `<button class="opt wr wop" data-op="${e.id}"><div>${esc(e.note || '')}<small>${new Date(e.ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}${e.src ? ' · ' + SRC(e.src) : ''}${e.cat && e.t === 'out' ? ' · ' + tr(e.cat) : ''}${e.auto ? ' · ' + tr('авто') : ''}</small></div><b class="${e.t === 'out' ? 'wneg' : e.t === 'in' || e.t === 'back' ? 'wpos' : ''}">${opSign(e)}${money(e.amt)}</b></button>`;
  function openOp(id, back) {
    const w = WAL(), e = (w.log || []).find(x => x.id === id); if (!e) return;
    const simple = (e.t === 'in' || e.t === 'out') && !(e.pulls || []).length && !(e.al || []).length && !e.mid && !e.bid && !e.rid && !e.gk;
    let cat = e.cat || '';
    openSheet(`<h3>${esc(e.note || 'Операция')}</h3>
      <div class="opt"><small>${new Date(e.ts).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}${e.src ? ' · ' + SRC(e.src) : ''}</small></div>
      ${simple ? `<div class="opt"><div>Сумма</div><div class="nin"><input id="wev" type="number" inputmode="decimal" value="${e.amt}"><span>₽</span></div></div>
        <div class="opt"><input id="wen" type="text" maxlength="40" value="${esc(e.note || '')}" autocomplete="off"></div>
        <button class="big" id="weok">Сохранить</button>` : `<div class="opt"><div>Сумма</div><b>${opSign(e)}${money(e.amt)}</b></div><div class="opt"><small>Эту операцию можно только отменить: деньги вернутся туда, откуда были взяты.</small></div>`}
      <button class="big sec" id="wedl">Отменить операцию</button>`, () => {
      if ($('#weok')) $('#weok').onclick = () => { const a = pn($('#wev').value); if (!(a > 0)) { $('#wev').focus(); return; } const v = WAL(), y = v.log.find(x => x.id === id); const d = a - y.amt; v[y.src] += y.t === 'out' ? -d : d; y.amt = a; y.note = $('#wen').value.trim() || y.note; if (y.t === 'out') { const g = guessCat(y.note); if (g) y.cat = g; } saveWal(v); closeSheet(); viewWallet(); };
      $('#wedl').onclick = () => { const v = WAL(), y = v.log.find(x => x.id === id); if (!y) return; undoOp(v, y); v.log = v.log.filter(x => x.id !== id); saveWal(v); closeSheet(); viewWallet(); };
    });
  }
  function openAllOps() {
    let mo = new Date(); mo.setDate(1); let q = '';
    const draw = () => {
      const w = WAL(), k = ymd(mo).slice(0, 7), ql = q.trim().toLowerCase(), l = (w.log || []).filter(e => ymd(new Date(e.ts)).slice(0, 7) === k && (!ql || ((e.note || '') + ' ' + tr(e.cat || '')).toLowerCase().includes(ql)));
      const sp = l.filter(e => e.t === 'out').reduce((a, e) => a + e.amt, 0), ic = l.filter(e => e.t === 'in').reduce((a, e) => a + e.amt, 0);
      openSheet(`<h3>Все операции</h3><div class="calh"><button id="aop" aria-label="Предыдущий месяц">${I.l}</button><b>${MONTHS[mo.getMonth()]} ${mo.getFullYear()}</b><button id="aon" aria-label="Следующий месяц">${I.r}</button></div>
        <div class="opt"><input id="aoq" type="search" placeholder="Поиск по названию и категории" value="${esc(q)}" autocomplete="off"></div>
        <div class="opt"><small>${tr('Доходы')} ${money(ic)} · ${tr('расходы')} ${money(sp)}</small></div>
        <div class="grp wlog">${l.length ? l.map(opRow).join('') : '<div class="opt"><small>Операций нет.</small></div>'}</div>`, () => {
        $('#aop').onclick = () => { mo.setMonth(mo.getMonth() - 1); draw(); }; $('#aon').onclick = () => { mo.setMonth(mo.getMonth() + 1); draw(); };
        $('#aoq').onchange = e => { q = e.target.value; draw(); };
        document.querySelectorAll('#sheet [data-op]').forEach(b => b.onclick = () => openOp(b.dataset.op));
      });
    };
    draw();
  }
  function openBud(cat) {
    const w = WAL(), cur = (w.bud || {})[cat] || '';
    openSheet(`<h3>${tr(cat)}</h3><div class="opt"><small>Потрачено в этом месяце: ${money(monthOut(w, cat))}</small></div><div class="opt"><div>Лимит на месяц<small>предупрежу, когда потрачено 80%</small></div><div class="nin"><input id="wbl" type="number" inputmode="decimal" value="${cur}" placeholder="нет"><span>₽</span></div></div><button class="big" id="wbk">Сохранить</button>`, () => {
      $('#wbk').onclick = () => { const v = WAL(), a = pn($('#wbl').value); v.bud = v.bud || {}; if (a > 0) v.bud[cat] = a; else delete v.bud[cat]; saveWal(v); closeSheet(); viewWallet(); };
    });
  }
  function openRec() {
    let every = 'm', wd = 0, src = 'card';
    const draw = () => { const v = WAL(), el = $('#rcl'); if (!el) return; el.innerHTML = (v.rec || []).length ? v.rec.map(r => `<div class="opt wr"><div>${esc(r.name)}<small>${money(r.amt)} · ${r.every === 'w' ? tr('каждую неделю') + ', ' + tr(WD[r.day]) : tr('каждый месяц') + ', ' + ordn(r.day)} · ${SRC(r.src)}</small></div><button class="sx" data-rd="${r.id}" aria-label="Удалить">${I.close}</button></div>`).join('') : '<div class="opt"><small>Пока нет. Добавь подписку, спортзал, проезд.</small></div>'; el.querySelectorAll('[data-rd]').forEach(b => b.onclick = () => { const v2 = WAL(); v2.rec = v2.rec.filter(x => x.id !== b.dataset.rd); saveWal(v2); draw(); }); };
    openSheet(`<h3>Повторяющиеся траты</h3><div class="grp" id="rcl"></div>
      <div class="glab">Новая</div>
      <div class="opt"><input id="rnn" type="text" maxlength="40" placeholder="Название: подписка, спортзал" autocomplete="off"></div>
      <div class="opt"><div>Сумма</div><div class="nin"><input id="rna" type="number" inputmode="decimal" placeholder="0"><span>₽</span></div></div>
      <div class="seg wide" id="rne"><button data-e="m" class="on">Раз в месяц</button><button data-e="w">Раз в неделю</button></div>
      <div class="opt" id="rnm"><div>Число месяца</div><input id="rnd" type="number" inputmode="numeric" min="1" max="31" value="${new Date().getDate()}" class="mini"></div>
      <div class="wq2" id="rnw" style="display:none">${WD.map((n, i) => `<button data-w="${i}" class="${i === 0 ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="seg wide" id="rns"><button data-s="card" class="on">С карты</button><button data-s="cash">Наличными</button></div>
      <button class="big sec" id="rnok">Добавить</button><button class="big" id="rnx">Готово</button>`, () => {
      draw();
      document.querySelectorAll('#rne [data-e]').forEach(b => b.onclick = () => { every = b.dataset.e; document.querySelectorAll('#rne button').forEach(q => q.classList.toggle('on', q === b)); $('#rnm').style.display = every === 'm' ? '' : 'none'; $('#rnw').style.display = every === 'w' ? '' : 'none'; });
      document.querySelectorAll('#rnw [data-w]').forEach(b => b.onclick = () => { wd = +b.dataset.w; document.querySelectorAll('#rnw button').forEach(q => q.classList.toggle('on', q === b)); });
      document.querySelectorAll('#rns [data-s]').forEach(b => b.onclick = () => { src = b.dataset.s; document.querySelectorAll('#rns button').forEach(q => q.classList.toggle('on', q === b)); });
      $('#rnok').onclick = () => { const n = $('#rnn').value.trim(), a = pn($('#rna').value); if (!n) { $('#rnn').focus(); return; } if (!(a > 0)) { $('#rna').focus(); return; } const v = WAL(), d = every === 'w' ? wd : Math.min(31, Math.max(1, Math.round(pn($('#rnd').value) || 1))); v.rec = (v.rec || []).concat([{ id: uid(), name: n, amt: a, every, day: d, src, cat: 'Подписки' }]); saveWal(v); $('#rnn').value = ''; $('#rna').value = ''; draw(); walAuto(); };
      $('#rnx').onclick = () => { closeSheet(); viewWallet(); };
    });
  }
  const PRESETS = [['Коммуналка', 'must'], ['Зубы', 'save'], ['Кроссовки', 'save'], ['Одежда', 'save'], ['Подарки', 'save'], ['Путешествие', 'save'], ['Переезд', 'save'], ['Первая машина', 'save']];
  const thumb = x => x.img ? `<img src="${esc(x.img)}" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'wth0',textContent:'${esc((x.name || '?').charAt(0).toUpperCase())}'}))">` : `<span class="wth0">${esc((x.name || '?').charAt(0).toUpperCase())}</span>`;
  function viewWallet() {
    walAuto();
    const w = WAL(), tot = w.cash + w.card, items = w.items, save = items.filter(x => x.kind === 'save' && !x.done), must = items.filter(x => x.kind === 'must' && !x.done), got = items.filter(x => x.done);
    const earm = save.reduce((a, x) => a + (x.saved || 0), 0), P = plan(w, w.sal), np = nextPay(w), t00 = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), dl = Math.round((np - t00) / 864e5);
    const m0 = curM(), due = dueParts(w), fm = store.get('walfm', 0);
    const unpaid = must.filter(x => x.paid !== m0).reduce((a, x) => a + x.amt, 0), perDay = w.sal > 0 ? Math.max(0, (tot - unpaid) / Math.max(1, dl)) : 0;
    const today = ymd(new Date()), spent = (w.log || []).filter(e => e.t === 'out' && !e.bid && ymd(new Date(e.ts)) === today).reduce((a, e) => a + e.amt, 0);
    const cats = {}; (w.log || []).filter(e => e.t === 'out' && !e.bid && ymd(new Date(e.ts)).slice(0, 7) === m0).forEach(e => { const c = e.cat || 'Другое'; cats[c] = (cats[c] || 0) + e.amt; });
    Object.keys(w.bud || {}).forEach(c => { if (!(c in cats)) cats[c] = 0; });
    const cl = Object.entries(cats).sort((a, b) => b[1] - a[1]), cmx = Math.max(1, ...cl.map(x => Math.max(x[1], (w.bud || {})[x[0]] || 0))), ctot = cl.reduce((a, x) => a + x[1], 0);
    view(`<div class="screen has-nav"><div class="bar"><button class="rbtn" id="lfback" aria-label="Назад">${I.back}</button><h1>Кошелёк<small>деньги и цели</small></h1><button class="rbtn nset" id="wlhub" aria-label="Обзор: календарь и отчёт">${IX.calendar}</button></div>
      <div class="wcard"><i class="wcsh"></i><div class="wct"><span>Кошелёк</span><svg viewBox="0 0 24 24" class="wnfc"><path d="M8 7c2.500 3 2.500 7 0 10M12 5c3.500 4.200 3.500 9.800 0 14M16 3c4.500 5.400 4.500 12.600 0 18"/></svg></div><div class="wcm"><i class="wchip"><u></u><u></u><u></u><u></u></i></div><div class="wcn"><small>Всего</small><b>${money(tot + earm)}</b></div><div class="wcb"><span>Свободно ${money(tot)}</span><span>В целях ${money(earm)}</span></div></div>
      <div class="wbal"><div class="wbs"><button data-wb="cash"><small>Наличные</small><b>${money(w.cash)}</b></button><button data-wb="card"><small>Карта</small><b>${money(w.card)}</b></button></div>
        ${w.sal > 0 ? `<div class="wlim"><span>Можно тратить в день: <b>${money(perDay)}</b></span><small>${spent ? tr('сегодня') + ' ' + money(spent) + ' · ' : ''}${tr('до выплаты ' + dl + ' дн.')}</small></div>` : ''}</div>
      <div class="wact2"><button class="sec" id="winc">${I.plus}Получка</button><button class="sec" id="wexp"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>Расход</button><button class="sec" id="wtr"><svg viewBox="0 0 24 24"><path d="M4 8h14l-3-3M20 16H6l3 3"/></svg>Перевод</button></div>
      ${due.length ? `<div class="wdue"><div><b>${due[0].n}: пора?</b><small>${money(due[0].amt)} ${tr('по графику. Получил деньги?')}</small></div><button class="big" id="wdue">Получил</button></div>` : ''}
      <div class="sh">Зарплата</div>
      <div class="wsal"><div class="wsh"><div><b>${w.sal ? money(w.sal) : 'не указана'}</b><small>${w.sal ? fdl(np) + ' · через ' + dl + ' дн.' + (parts(w).length > 1 ? ' · ' + tr('аванс') + ' ' + ordn(w.advDay) : '') : 'укажи сумму, и я посчитаю распределение'}</small></div><button class="sec" id="wset">Настроить</button></div>
        ${w.sal ? `<button class="wfs" id="wfs"><span>Откладываем по целям: <b>${money(P.tot)}</b></span><i class="${fm ? 'up' : ''}">${I.r}</i></button>${fm ? `<div class="wfm"><div><span>Обязательные платежи</span><b>${money(-P.M)}</b></div><div><span>На жизнь</span><b>${money(-P.L)}</b></div><div><span>Откладываем по целям</span><b>${money(P.tot)}</b></div><div class="${P.free > 0 ? '' : 'z'}"><span>Остаётся свободным</span><b>${money(P.free)}</b></div></div>` : ''}<button class="big" id="wget">Получил зарплату</button>` : ''}</div>
      ${must.length ? `<div class="sh">Обязательные платежи</div><div class="grp">${must.map(x => { const paid = x.paid === m0; return `<div class="opt wr" data-wi="${x.id}"><div>${esc(x.name)}<small>${money(x.amt)} ${tr('до')} ${ordn(x.dd || 1)}${x.auto ? ' · ' + tr('автоплатёж') : ''}${paid ? ' · ' + tr('оплачено') : ''}</small></div>${paid ? '<span class="wok">✓</span>' : `<button class="sec wpay" data-wpay="${x.id}">Оплатить</button>`}</div>`; }).join('')}</div>` : ''}
      <div class="grp wrecg"><button class="opt pick chev" id="wrec"><div>Повторяющиеся траты<small>${(w.rec || []).length ? (w.rec || []).length + ' шт., списываются сами' : 'Пока нет'}</small></div></button></div>
      <div class="sh">Накопить и купить</div>
      ${save.length ? `<div class="grp wgl">${save.map(x => { const pc = Math.min(100, (x.saved || 0) / Math.max(1, x.amt) * 100), a = P.al[x.id] || 0; return `<button class="opt wi" data-wi="${x.id}"><div class="wth">${thumb(x)}</div><div class="wit"><b>${esc(x.name)}</b><small>отложено ${money(x.saved || 0)} из ${money(x.amt)}${x.due ? ' · ' + tr('до') + ' ' + fdl(dObj(x.due)) : ''}</small>${a > 0 ? `<small class="wma">в этом месяце: ${money(a)}${(x.amt - (x.saved || 0)) / a > 1 ? ', цель через ' + Math.ceil((x.amt - (x.saved || 0)) / a) + ' мес.' : ''}</small>` : ''}<i class="wbar"><u style="width:${pc}%"></u></i></div></button>`; }).join('')}</div>` : '<div class="empty small">Пока пусто. Добавь цель: кроссовки, путешествие, подарок.</div>'}
      <div class="mact"><button class="big" id="wadd">Добавить цель или платёж</button></div>
      ${cl.length ? `<div class="sh">Расходы за месяц<small class="wsum">${money(ctot)}</small></div><div class="grp wcat">${cl.map(([c, a]) => { const b = (w.bud || {})[c] || 0, p = b ? a / b : 0; return `<button class="opt wcr" data-cat="${c}"><div class="wch"><span>${tr(c)}</span><b>${money(a)}${b ? ' <em>' + tr('из') + ' ' + money(b) + '</em>' : ''}</b></div><i class="wbar ${p >= 1 ? 'hot' : p >= .8 ? 'warm' : ''}"><u style="width:${Math.min(100, (b ? a / b * 100 : a / cmx * 100)).toFixed(1)}%"></u></i></button>`; }).join('')}<div class="opt"><small>Нажми на категорию, чтобы задать лимит на месяц.</small></div></div>` : ''}
      ${(w.log || []).length ? `<div class="sh">Операции</div><div class="grp wlog">${w.log.slice(0, 8).map(opRow).join('')}</div><button class="big sec wall" id="wall">Все операции</button>` : ''}
      ${got.length ? `<div class="sh">Куплено</div><div class="grp">${got.map(x => `<div class="opt wr dn" data-wi="${x.id}"><div>${esc(x.name)}<small>${money(x.amt)}</small></div></div>`).join('')}</div>` : ''}
      ${nav('more')}</div>`);
    $('#winc').onclick = () => openMoney('in'); $('#wexp').onclick = () => openMoney('out'); $('#wtr').onclick = openTransfer;
    $('#lfback').onclick = () => goBack('#more');
    if ($('#wlhub')) $('#wlhub').onclick = () => go('#walhub');
    if ($('#dyhub')) $('#dyhub').onclick = () => go('#dayhub');
    document.querySelectorAll('[data-wb]').forEach(b => b.onclick = () => openBal(b.dataset.wb));
    $('#wset').onclick = openWSet; $('#wadd').onclick = () => openWItem(null); $('#wrec').onclick = openRec;
    if ($('#wget')) $('#wget').onclick = () => openGet(due.length ? due[0].i : 0);
    if ($('#wdue')) $('#wdue').onclick = () => openGet(due[0].i);
    if ($('#wfs')) $('#wfs').onclick = () => { store.set('walfm', fm ? 0 : 1); viewWallet(); };
    if ($('#wall')) $('#wall').onclick = openAllOps;
    document.querySelectorAll('[data-op]').forEach(b => b.onclick = () => openOp(b.dataset.op));
    document.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => openBud(b.dataset.cat));
    document.querySelectorAll('[data-wpay]').forEach(b => b.onclick = e => { e.stopPropagation(); openPay(b.dataset.wpay); });
    document.querySelectorAll('[data-wi]').forEach(r => r.onclick = e => { if (e.target.closest('[data-wpay]')) return; openWAct(r.dataset.wi); });
  }
  function openBal(k) {
    const w = WAL();
    openSheet(`<h3>${k === 'cash' ? 'Наличные' : 'Карта'}</h3><div class="opt"><div>Сколько сейчас</div><div class="nin"><input id="wbv" type="number" inputmode="decimal" value="${w[k] || ''}" placeholder="0"><span>₽</span></div></div><button class="big" id="wbok">Сохранить</button>`, () => {
      $('#wbok').onclick = () => { const v = WAL(); v[k] = pn($('#wbv').value); saveWal(v); closeSheet(); viewWallet(); };
    });
  }
  function openWSet() {
    const w = WAL();
    openSheet(`<h3>Зарплата</h3>
      <div class="opt"><div>Зарплата в месяц<small>всего, вместе с авансом</small></div><div class="nin"><input id="wss" type="number" inputmode="decimal" value="${w.sal || ''}" placeholder="0"><span>₽</span></div></div>
      <div class="opt"><div>День выплаты<small>основная часть, число месяца</small></div><input id="wsp" type="number" inputmode="numeric" min="1" max="31" value="${w.pay}" class="mini"></div>
      <div class="opt"><div>Аванс<small>сумма, 0 если нет</small></div><div class="nin"><input id="wsa" type="number" inputmode="decimal" value="${w.adv || ''}" placeholder="0"><span>₽</span></div></div>
      <div class="opt"><div>День аванса<small>число месяца</small></div><input id="wsd" type="number" inputmode="numeric" min="1" max="31" value="${w.advDay}" class="mini"></div>
      <div class="opt"><div>На жизнь в месяц<small>еда, проезд, связь, всё повседневное</small></div><div class="nin"><input id="wsl" type="number" inputmode="decimal" value="${w.living || ''}" placeholder="0"><span>₽</span></div></div>
      <div class="opt"><small>Формула: зарплата минус обязательные платежи минус «на жизнь». Остаток раскладывается по целям. Сначала то, что нужно успеть к сроку, потом по приоритету. Когда наступит день выплаты, я напомню.</small></div>
      <button class="big" id="wsok">Сохранить</button>`, () => {
      $('#wsok').onclick = () => { const v = WAL(); v.sal = pn($('#wss').value); v.pay = Math.min(31, Math.max(1, Math.round(pn($('#wsp').value) || 10))); v.adv = Math.min(Math.max(0, pn($('#wsa').value)), Math.max(0, v.sal - 1)); v.advDay = Math.min(31, Math.max(1, Math.round(pn($('#wsd').value) || 25))); v.living = pn($('#wsl').value); saveWal(v); closeSheet(); viewWallet(); };
    });
  }
  function openGet(pi) {
    const w = WAL(), pts = parts(w), pt = pts[pi] || pts[0]; let src = 'card';
    openSheet(`<h3>${tr('Получил')} ${tr(pt.n === 'Аванс' ? 'аванс' : 'зарплату')}</h3><div class="opt"><div>Сумма</div><div class="nin"><input id="wgs" type="number" inputmode="decimal" value="${pt.amt}"><span>₽</span></div></div>
      <div class="opt"><small>Деньги делятся: часть сразу уходит в цели, остальное поступает на выбранный счёт. Два раза одна сумма не учитывается.</small></div>
      <div class="seg wide" id="wgq"><button data-s="card" class="on">Остаток на карту</button><button data-s="cash">Остаток наличными</button></div>
      <div class="grp" id="wgl"></div>
      <button class="big" id="wgok">Подтвердить</button><button class="big sec" id="wgcl">Отмена</button>`, () => {
      const draw = () => { const v = WAL(), s = pn($('#wgs').value), Q = planPart(v, s), sv = v.items.filter(x => x.kind === 'save' && !x.done && Q.al[x.id] > 0);
        $('#wgl').innerHTML = sv.map(x => `<div class="opt"><div>В цель: ${esc(x.name)}</div><b>+${money(Q.al[x.id])}</b></div>`).join('') + `<div class="opt"><div>На ${src === 'card' ? 'карту' : 'наличные'}</div><b>+${money(Math.max(0, s - Q.tot))}</b></div>`; };
      draw(); $('#wgs').oninput = draw;
      document.querySelectorAll('#wgq [data-s]').forEach(b => b.onclick = () => { src = b.dataset.s; document.querySelectorAll('#wgq button').forEach(q => q.classList.toggle('on', q === b)); draw(); });
      $('#wgcl').onclick = closeSheet;
      $('#wgok').onclick = () => {
        const v = WAL(), s = pn($('#wgs').value); if (!(s > 0)) { $('#wgs').focus(); return; } const Q = planPart(v, s), al = [];
        v.items.forEach(x => { if (x.kind === 'save' && !x.done && Q.al[x.id] > 0) { const q = Math.min(Q.al[x.id], x.amt - (x.saved || 0)); if (q > 0) { x.saved = (x.saved || 0) + q; al.push({ id: x.id, q }); } } });
        v[src] += s - sumQ(al); const gk = gotK(pi); v.got = (v.got || []).filter(k => k.slice(0, 7) === curM()).concat([gk]); wlog(v, { t: 'in', amt: s, note: pt.n, src, al, gk });
        saveWal(v); closeSheet(); toast('Зарплата учтена', 'часть в цели, остаток на счёт'); viewWallet();
      };
    });
  }
  function openPay(id) {
    const w = WAL(), x = w.items.find(q => q.id === id); if (!x) return;
    openSheet(`<h3>Оплатить</h3><div class="opt"><div>${esc(x.name)}<small>${money(x.amt)}</small></div></div><div class="seg wide" id="wps"><button data-s="card" class="on">С карты</button><button data-s="cash">Наличными</button></div><button class="big" id="wpok">Оплачено</button><button class="big sec" id="wpcl">Отмена</button>`, () => {
      let src = 'card'; document.querySelectorAll('#wps [data-s]').forEach(b => b.onclick = () => { src = b.dataset.s; document.querySelectorAll('#wps button').forEach(q => q.classList.toggle('on', q === b)); });
      $('#wpcl').onclick = closeSheet;
      $('#wpok').onclick = () => charge(x.amt, src, x.name, v => { v.items.find(q => q.id === id).paid = curM(); }, { cat: 'Дом', mid: id });
    });
  }
  function openWAct(id) {
    const w = WAL(), x = w.items.find(q => q.id === id); if (!x) return;
    const sv = x.kind === 'save', P = plan(w, w.sal), a = P.al[id] || 0, rem = Math.max(0, x.amt - (x.saved || 0));
    let fc = '';
    if (sv && !x.done && rem > 0) {
      if (a > 0) { const mo = Math.ceil(rem / a), d = new Date(); d.setMonth(d.getMonth() + mo); fc = EN() ? `Plan sets aside ${money(a)} a month: goal reached in ${mo} mo. (${d.toLocaleDateString('en-US', { month: 'long' })} ${d.getFullYear()}).` : `По плану откладывается ${money(a)} в месяц: цель будет собрана через ${mo} мес. (${MONTHS[d.getMonth()].toLowerCase()} ${d.getFullYear()}).`; if (x.due) { const need = rem / monthsLeft(x.due); if (need > a + 10) fc += ` Чтобы успеть к сроку, нужно откладывать около ${money(Math.ceil(need / 10) * 10)} в месяц.`; } }
      else fc = 'Сейчас по плану в эту цель ничего не откладывается. Укажи зарплату или отложи вручную.';
    }
    openSheet(`<h3>${esc(x.name)}</h3>
      ${x.img ? `<div class="wimg"><img src="${esc(x.img)}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></div>` : ''}
      <div class="opt"><small>${sv ? `Накоплено ${money(x.saved || 0)} из ${money(x.amt)}${x.due ? ' · ' + tr('срок') + ' ' + fdl(dObj(x.due)) : ''}` : `${money(x.amt)} ${tr('каждый месяц до')} ${ordn(x.dd || 1)}`}</small></div>
      ${fc ? `<div class="opt"><small>${fc}</small></div>` : ''}
      ${sv && !x.done ? `<div class="opt"><div>Сумма<small>отложить или вернуть на счёт</small></div><div class="nin"><input id="wav" type="number" inputmode="decimal" placeholder="0"><span>₽</span></div></div><div class="seg wide" id="wvs"><button data-s="card" class="on">Карта</button><button data-s="cash">Наличные</button></div><div class="row2"><button class="big" id="wasv">Отложить</button><button class="big sec" id="wabk">Вернуть</button></div>` : ''}
      ${x.link ? '<button class="big sec" id="walk">Открыть ссылку</button>' : ''}
      ${sv && !x.done ? '<button class="big sec" id="wabuy">Куплено</button>' : ''}
      <button class="big sec" id="waed">Изменить</button><button class="big sec" id="wadl">Удалить</button>`, () => {
      const srcK = () => (document.querySelector('#wvs .on') || { dataset: { s: 'card' } }).dataset.s;
      document.querySelectorAll('#wvs [data-s]').forEach(b => b.onclick = () => document.querySelectorAll('#wvs button').forEach(q => q.classList.toggle('on', q === b)));
      if ($('#wasv')) $('#wasv').onclick = () => { const am = pn($('#wav').value); if (!(am > 0)) { $('#wav').focus(); return; } const v = WAL(), y = v.items.find(q => q.id === id), k = srcK(); if (am > v[k]) { toast('Недостаточно денег', 'на счёте ' + money(v[k])); return; } const t = Math.min(am, y.amt - (y.saved || 0)); if (!(t > 0)) { toast('Цель уже собрана', ''); return; } v[k] -= t; y.saved = (y.saved || 0) + t; wlog(v, { t: 'goal', amt: t, note: 'В цель: ' + y.name, src: k, gid: y.id }); saveWal(v); closeSheet(); viewWallet(); };
      if ($('#wabk')) $('#wabk').onclick = () => { const am = pn($('#wav').value); if (!(am > 0)) { $('#wav').focus(); return; } const v = WAL(), y = v.items.find(q => q.id === id), k = srcK(); if (am > (y.saved || 0)) { toast('В цели меньше', money(y.saved || 0)); return; } y.saved -= am; v[k] += am; wlog(v, { t: 'back', amt: am, note: 'Из цели: ' + y.name, src: k, gid: y.id }); saveWal(v); closeSheet(); viewWallet(); };
      if ($('#walk')) $('#walk').onclick = () => window.open(x.link, '_blank');
      if ($('#wabuy')) $('#wabuy').onclick = () => openSheet(`<h3>Куплено</h3><div class="opt"><small>Сначала спишутся отложенные ${money(Math.min(x.saved || 0, x.amt))}, остаток ${money(Math.max(0, x.amt - (x.saved || 0)))} со счёта. Цель переедет в «Куплено».</small></div><div class="seg wide" id="wbs"><button data-s="card" class="on">С карты</button><button data-s="cash">Наличными</button></div><button class="big" id="wbok2">Подтвердить</button><button class="big sec" id="wbcl">Отмена</button>`, () => {
        let src = 'card'; document.querySelectorAll('#wbs [data-s]').forEach(b => b.onclick = () => { src = b.dataset.s; document.querySelectorAll('#wbs button').forEach(q => q.classList.toggle('on', q === b)); });
        $('#wbcl').onclick = closeSheet; $('#wbok2').onclick = () => { const fs = Math.min(x.saved || 0, x.amt); const rest = x.amt - fs; const fin = v => { const y = v.items.find(q => q.id === id); y.saved = (y.saved || 0) - fs; y.done = 1; }; if (rest > 0) charge(rest, src, 'Куплено: ' + x.name, fin, { bid: id, fs, cat: 'Другое' }); else { const v = WAL(); fin(v); wlog(v, { t: 'out', amt: 0, note: 'Куплено: ' + x.name, src, bid: id, fs, pulls: [] }); saveWal(v); closeSheet(); viewWallet(); } };
      });
      $('#waed').onclick = () => openWItem(x);
      $('#wadl').onclick = () => { const v = WAL(); v.items = v.items.filter(q => q.id !== id); saveWal(v); closeSheet(); viewWallet(); };
    });
  }
  /* фото по ссылке: бесплатные сервисы читают первую картинку страницы */
  async function fetchImg(u) {
    const t = ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
    try { const r = await fetch('https://api.microlink.io/?url=' + encodeURIComponent(u), { signal: t(9000) }), j = await r.json(); if (j && j.status === 'success' && j.data) { const im = (j.data.image && j.data.image.url) || ''; if (im || j.data.title) return { img: im, title: j.data.title || '' }; } } catch (e) { }
    try { const r = await fetch('https://r.jina.ai/' + u, { signal: t(12000) }), tx = await r.text(), m = tx.match(/!\[[^\]]*\]\((https?:[^)\s]+)\)/), ti = (tx.match(/^Title:\s*(.+)$/m) || [])[1]; if (m || ti) return { img: m ? m[1] : '', title: ti || '' }; } catch (e) { }
    return null;
  }
  const shrink = file => new Promise((res, rej) => { const fr = new FileReader(); fr.onerror = rej; fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => { const k = Math.min(1, 480 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .72)); }; im.src = fr.result; }; fr.readAsDataURL(file); });
  function openWItem(x) {
    const o = Object.assign({ id: uid(), name: '', kind: 'save', amt: 0, saved: 0, due: '', dd: 10, prio: 2, link: '', img: '', paid: '', done: 0 }, x || {}), edit = !!x;
    openSheet(`<h3>${edit ? 'Изменить' : 'Новая цель или платёж'}</h3>
      <div class="seg wide" id="wks"><button data-k="save" class="${o.kind === 'save' ? 'on' : ''}">Накопить</button><button data-k="must" class="${o.kind === 'must' ? 'on' : ''}">Платёж каждый месяц</button></div>
      <div class="opt"><div>Название</div><input id="win" class="tin wide" type="text" maxlength="60" value="${esc(o.name)}" placeholder="Кроссовки" autocomplete="off"></div>
      <div class="opt"><div id="wal">${o.kind === 'must' ? 'Сумма в месяц' : 'Сколько нужно'}</div><div class="nin"><input id="wia" type="number" inputmode="decimal" value="${o.amt || ''}" placeholder="0"><span>₽</span></div></div>
      <div class="opt wsv"><div>Уже накоплено</div><div class="nin"><input id="wis" type="number" inputmode="decimal" value="${o.saved || ''}" placeholder="0"><span>₽</span></div></div>
      <div class="opt wsv"><div>Срок<small>необязательно</small></div><input type="date" id="wid" value="${o.due}"></div>
      <div class="opt wsv"><div>Важность</div><div class="seg" id="wpr">${['низкая', 'средняя', 'высокая'].map((n, i) => `<button data-p="${i + 1}" class="${(o.prio || 2) === i + 1 ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <div class="opt wmu"><div>Платить до числа</div><input id="wdd" type="number" inputmode="numeric" min="1" max="31" value="${o.dd || 10}" class="mini"></div>
      <div class="opt wmu"><div>Списывать автоматически<small>в день платежа, если хватает денег</small></div><button class="sw ${o.auto ? 'on' : ''}" id="wiau" role="switch" aria-checked="${!!o.auto}"></button></div>
      <div class="seg wide wmu" id="wias"><button data-s="card" class="${(o.asrc || 'card') === 'card' ? 'on' : ''}">С карты</button><button data-s="cash" class="${o.asrc === 'cash' ? 'on' : ''}">Наличными</button></div>
      <div class="opt wsv"><div>Ссылка на товар<small>Ozon, Wildberries, Яндекс Маркет, Nike и другие</small></div></div>
      <div class="wlk wsv"><input id="wil" class="tin wide" type="url" inputmode="url" placeholder="https://" value="${esc(o.link)}" autocomplete="off"><button class="sec" id="wifx">Фото</button></div>
      <div class="wsv" id="wpv"></div><small class="dim wsv" id="wim"></small>
      <div class="wsv wlk2"><button class="sec" id="wipk">Выбрать фото</button><button class="sec" id="wirm">Убрать фото</button><input type="file" id="wifl" accept="image/*" hidden></div>
      <button class="big" id="wiok">Сохранить</button>`, () => {
      let kind = o.kind, img = o.img;
      const prev = () => { $('#wpv').innerHTML = img ? `<div class="wimg"><img src="${esc(img)}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></div>` : ''; $('#wirm').style.display = img ? '' : 'none'; };
      const sync = () => { document.querySelectorAll('.wsv').forEach(e => e.style.display = kind === 'save' ? '' : 'none'); document.querySelectorAll('.wmu').forEach(e => e.style.display = kind === 'must' ? '' : 'none'); $('#wal').textContent = kind === 'must' ? 'Сумма в месяц' : 'Сколько нужно'; prev(); };
      sync();
      document.querySelectorAll('#wks [data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; document.querySelectorAll('#wks button').forEach(q => q.classList.toggle('on', q === b)); sync(); });
      document.querySelectorAll('#wpr [data-p]').forEach(b => b.onclick = () => { o.prio = +b.dataset.p; document.querySelectorAll('#wpr button').forEach(q => q.classList.toggle('on', q === b)); });
      document.querySelectorAll('[data-wp]').forEach(b => b.onclick = () => { const p = PRESETS[+b.dataset.wp]; $('#win').value = p[0]; kind = p[1]; document.querySelectorAll('#wks button').forEach(q => q.classList.toggle('on', q.dataset.k === kind)); sync(); });
      const grab = async () => {
        const u = $('#wil').value.trim(); if (!/^https?:\/\//i.test(u)) { $('#wim').textContent = 'Вставь ссылку, она начинается с https://'; return; }
        $('#wim').textContent = 'Ищу фото...'; const r = await fetchImg(u);
        if (!r) { $('#wim').textContent = 'Не получилось достать фото. Магазин мог закрыть доступ. Выбери фото вручную.'; return; }
        if (r.img) { img = r.img; prev(); $('#wim').textContent = 'Фото найдено.'; } else $('#wim').textContent = 'На странице нет картинки. Выбери фото вручную.';
        if (r.title && !$('#win').value.trim()) $('#win').value = r.title.slice(0, 60);
      };
      $('#wifx').onclick = grab; $('#wil').onchange = () => { if (!img && $('#wil').value.trim()) grab(); };
      $('#wipk').onclick = () => $('#wifl').click();
      $('#wifl').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { img = await shrink(f); prev(); $('#wim').textContent = ''; } catch (er) { $('#wim').textContent = 'Не удалось открыть фото.'; } };
      $('#wirm').onclick = () => { img = ''; prev(); };
      $('#wiau').onclick = e => { const on = !e.currentTarget.classList.contains('on'); e.currentTarget.classList.toggle('on', on); e.currentTarget.setAttribute('aria-checked', String(on)); };
      document.querySelectorAll('#wias [data-s]').forEach(b => b.onclick = () => document.querySelectorAll('#wias button').forEach(q => q.classList.toggle('on', q === b)));
      $('#wiok').onclick = () => {
        const name = $('#win').value.trim(); if (!name) { $('#win').focus(); return; }
        const a = pn($('#wia').value); if (!(a > 0)) { $('#wia').focus(); return; }
        Object.assign(o, { name, kind, amt: a, saved: kind === 'save' ? Math.min(a, pn($('#wis').value)) : 0, due: kind === 'save' ? $('#wid').value : '', dd: Math.min(31, Math.max(1, Math.round(pn($('#wdd').value) || 10))), link: kind === 'save' ? $('#wil').value.trim() : '', img: kind === 'save' ? img : '', auto: kind === 'must' && $('#wiau').classList.contains('on') ? 1 : 0, asrc: (document.querySelector('#wias .on') || { dataset: { s: 'card' } }).dataset.s });
        const v = WAL(); const i = v.items.findIndex(q => q.id === o.id); if (i >= 0) v.items[i] = o; else v.items.push(o); saveWal(v); closeSheet(); viewWallet();
      };
    });
  }


  /* ====================== обзор кошелька: календарь, прогноз, отчёт ====================== */
  const MONN = (y, m) => { const t = new Date(y, m, 1).toLocaleDateString(EN() ? 'en-US' : 'ru-RU', { month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1) + ' ' + y; };
  const t0d = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const walEv = (w, y, m) => {
    const t0 = t0d(), N = dim(y, m), ev = {}, add = (d, o) => { (ev[d] = ev[d] || []).push(o); }, key = y + '-' + String(m + 1).padStart(2, '0'), m0 = curM();
    (w.log || []).forEach(e => { const d = new Date(e.ts); if (d.getFullYear() !== y || d.getMonth() !== m || e.bid || e.t === 'tr' || e.t === 'back') return; add(d.getDate(), { k: e.t === 'in' ? 'inc' : e.t === 'goal' ? 'goal' : 'out', name: e.note || (e.t === 'in' ? 'Получка' : e.cat || 'Расход'), amt: e.amt, cat: e.cat }); });
    const pl = (d, o) => { if (new Date(y, m, d) >= t0) add(d, Object.assign({ plan: 1 }, o)); };
    if (w.sal > 0) parts(w).forEach((p, i) => { const d = Math.min(p.day, N); if (key === m0 && +new Date(y, m, d) === +t0 && (w.got || []).includes(gotK(i))) return; if (key === m0 && new Date(y, m, d) < t0 && (w.got || []).includes(gotK(i))) return; pl(d, { k: 'inc', name: p.n, amt: p.amt }); });
    w.items.filter(x => x.kind === 'must' && !x.done).forEach(x => { if (key === m0 && x.paid === m0) return; pl(Math.min(x.dd || 1, N), { k: 'must', name: x.name, amt: x.amt }); });
    (w.rec || []).forEach(r => { for (let d = 1; d <= N; d++) { const dt = new Date(y, m, d); if (dt < t0) continue; const hit = r.every === 'w' ? ((dt.getDay() + 6) % 7) === r.day : d === Math.min(r.day, N); if (!hit || (r.last && ymd(dt) <= r.last)) continue; pl(d, { k: 'rec', name: r.name, amt: r.amt }); } });
    return ev;
  };
  const walFc = w => {
    if (!(w.sal > 0)) return null;
    const t0 = t0d(), np = nextPay(w), tot = w.cash + w.card; let must = 0;
    for (let k = 0; k < 2; k++) { const dt = new Date(t0.getFullYear(), t0.getMonth() + k, 1), ev = walEv(w, dt.getFullYear(), dt.getMonth()); Object.entries(ev).forEach(([d, l]) => { const D = new Date(dt.getFullYear(), dt.getMonth(), +d); if (D >= t0 && D < np) l.forEach(e => { if (e.plan && (e.k === 'must' || e.k === 'rec')) must += e.amt; }); }); }
    const since = Date.now() - 30 * 864e5, ops = (w.log || []).filter(e => e.t === 'out' && !e.bid && !e.auto && !e.mid && !e.rid && e.ts >= since), old = ops.reduce((a, e) => Math.min(a, e.ts), Date.now()), span = Math.min(30, Math.max(7, Math.ceil((Date.now() - old) / 864e5))), pace = ops.reduce((a, e) => a + e.amt, 0) / span, days = Math.max(1, Math.round((np - t0) / 864e5));
    return { left: tot - must - pace * days, must, pace, days, np };
  };
  let whY = new Date().getFullYear(), whM = new Date().getMonth(), whD = ymd(new Date());
  function viewWalHub() {
    walAuto();
    const w = WAL(), y = whY, m = whM, N = dim(y, m), ev = walEv(w, y, m), fc = walFc(w), t0 = t0d(), isNow = y === t0.getFullYear() && m === t0.getMonth(), off = (new Date(y, m, 1).getDay() + 6) % 7;
    const sel = whD.slice(0, 7) === y + '-' + String(m + 1).padStart(2, '0') ? +whD.slice(8) : (isNow ? t0.getDate() : 1), list = (ev[sel] || []).slice().sort((a, b) => (a.plan ? 1 : 0) - (b.plan ? 1 : 0));
    const mk = (yy, mm) => (w.log || []).filter(e => { const d = new Date(e.ts); return d.getFullYear() === yy && d.getMonth() === mm && !e.bid; });
    const L = mk(y, m), pv = mk(m ? y : y - 1, m ? m - 1 : 11), sm = (a, t) => a.filter(e => e.t === t).reduce((q, e) => q + e.amt, 0);
    const inc = sm(L, 'in'), out = sm(L, 'out'), goal = sm(L, 'goal') - sm(L, 'back'), pout = sm(pv, 'out'), dl = pout > 0 ? Math.round((out - pout) / pout * 100) : null;
    const cats = {}; L.filter(e => e.t === 'out').forEach(e => { const c = e.cat || 'Другое'; cats[c] = (cats[c] || 0) + e.amt; });
    const cl = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 6), cmx = Math.max(1, ...cl.map(x => x[1]));
    const dayOut = Array.from({ length: N }, (_, i) => L.filter(e => e.t === 'out' && new Date(e.ts).getDate() === i + 1).reduce((q, e) => q + e.amt, 0)), dmx = Math.max(1, ...dayOut);
    const dots = d => { const l = ev[d] || [], has = (k, p) => l.some(e => e.k === k && !!e.plan === p); return [['in', 'inc', 0], ['in plan', 'inc', 1], ['ou', 'out', 0], ['ou', 'goal', 0], ['ou plan', 'must', 1], ['ou plan', 'rec', 1]].filter(([, k, p]) => has(k, !!p)).map(([c]) => `<i class="${c}"></i>`).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3).join(''); };
    view(`<div class="screen has-nav"><div class="bar"><button class="rbtn" id="lfback" aria-label="Назад">${I.back}</button><h1>Обзор кошелька<small>календарь, прогноз, отчёт</small></h1><span class="rbtn ghost"></span></div>
      ${fc ? `<div class="whf ${fc.left < 0 ? 'bad' : ''}"><small>${tr('К выплате')} (${fdl(fc.np)}) ${tr('останется')}</small><b>≈ ${money(fc.left)}</b><span>${fc.left < 0 ? 'Не хватит. Сократи траты или отложи платежи.' : 'Денег хватает.'}</span><em>Обязательное до выплаты ${money(fc.must)} · траты в среднем ${money(fc.pace)} в день</em></div>` : ''}
      <div class="whc"><div class="dynav"><button id="whp" aria-label="Раньше">${I.l}</button><b>${MONN(y, m)}</b><button id="whn" aria-label="Позже">${I.r}</button></div>
        <div class="whw">${WDN.map(x => `<span>${x}</span>`).join('')}</div>
        <div class="whg">${'<span></span>'.repeat(off)}${Array.from({ length: N }, (_, i) => i + 1).map(d => `<button class="hcd ${isNow && d === t0.getDate() ? 'td' : ''} ${d === sel ? 'sl' : ''}" data-whd="${d}"><span>${d}</span><em>${dots(d)}</em></button>`).join('')}</div>
        <div class="whk"><span><i class="in"></i>получка</span><span><i class="ou"></i>трата</span><span><i class="ou plan"></i>платёж по плану</span></div></div>
      <div class="glab">${sel} ${MON_G[m]}</div>
      <div class="grp">${list.map(e => `<div class="opt"><div>${esc(e.name)}<small>${e.plan ? 'по плану' : e.k === 'inc' ? 'получено' : e.k === 'goal' ? 'в цель' : tr(e.cat || 'Другое')}</small></div><b class="${e.k === 'inc' ? 'whp' : ''}">${e.k === 'inc' ? '+' : e.k === 'goal' ? '' : '−'}${money(e.amt)}</b></div>`).join('') || '<div class="empty small">В этот день ничего нет.</div>'}</div>
      <div class="glab">Отчёт за месяц</div>
      <div class="whr3"><div><small>Доходы</small><b>${money(inc)}</b></div><div><small>Расходы</small><b>${money(out)}</b></div><div><small>Отложено</small><b>${money(goal)}</b></div></div>
      ${dl !== null ? `<div class="grp"><div class="opt"><small>${tr('Расходы к прошлому месяцу')}: ${dl > 0 ? '+' : ''}${dl}%</small></div></div>` : ''}
      ${out > 0 ? `<div class="whb">${dayOut.map((v, i) => `<u style="height:${Math.max(3, v / dmx * 100)}%" title="${i + 1}"></u>`).join('')}</div><div class="whbl"><span>1</span><span>${N}</span></div>` : ''}
      <div class="grp">${cl.map(([c, v]) => `<div class="opt wcr"><div class="whcr"><span>${esc(tr(c))}</span><b>${money(v)}</b><i><u style="width:${v / cmx * 100}%"></u></i></div></div>`).join('')}</div>
      ${nav('more')}</div>`);
    $('#lfback').onclick = () => goBack('#wallet');
    $('#whp').onclick = () => { whM--; if (whM < 0) { whM = 11; whY--; } whD = whY + '-' + String(whM + 1).padStart(2, '0') + '-01'; viewWalHub(); };
    $('#whn').onclick = () => { whM++; if (whM > 11) { whM = 0; whY++; } whD = whY + '-' + String(whM + 1).padStart(2, '0') + '-01'; viewWalHub(); };
    document.querySelectorAll('[data-whd]').forEach(b => b.onclick = () => { whD = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(b.dataset.whd).padStart(2, '0'); viewWalHub(); });
  }
  /* ====================== обзор трекера дня ====================== */
  let dhY = new Date().getFullYear(), dhM = new Date().getMonth();
  const dayPct = k => { const it = dayItems(k).filter(x => !x.auto || x.check || x.id === 'a-train'), d = dd(k).done; return { n: it.length, d: it.filter(x => x.id === 'a-train' ? x.done : d[x.id]).length }; };
  function viewDayHub() {
    const y = dhY, m = dhM, N = dim(y, m), t0 = t0d(), off = (new Date(y, m, 1).getDay() + 6) % 7, rows = [];
    for (let d = 1; d <= N; d++) { const k = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'), past = new Date(y, m, d) <= t0, p = past ? dayPct(k) : { n: 0, d: 0 }; rows.push({ d, k, past, p }); }
    const tot = rows.reduce((a, r) => a + r.p.n, 0), dn = rows.reduce((a, r) => a + r.p.d, 0), full = rows.filter(r => r.p.n && r.p.d === r.p.n).length;
    let best = 0, cur = 0; rows.forEach(r => { if (r.p.n && r.p.d === r.p.n) { cur++; best = Math.max(best, cur); } else if (r.past) cur = 0; });
    const habs = tpl().map(it => { let n = 0, d = 0; const x = new Date(t0); for (let i = 0; i < 30; i++, x.setDate(x.getDate() - 1)) { const k = ymd(x); if (!applies(it, k)) continue; n++; if (dd(k).done[it.id]) d++; } return { it, st: habStreak(it, ymd(t0)), rate: n ? Math.round(d / n * 100) : 0 }; });
    view(`<div class="screen has-nav"><div class="bar"><button class="rbtn" id="lfback" aria-label="Назад">${I.back}</button><h1>Обзор дней<small>выполнение дел и привычки</small></h1><span class="rbtn ghost"></span></div>
      <div class="whc"><div class="dynav"><button id="dhp" aria-label="Раньше">${I.l}</button><b>${MONN(y, m)}</b><button id="dhn" aria-label="Позже">${I.r}</button></div>
        <div class="whw">${WDN.map(x => `<span>${x}</span>`).join('')}</div>
        <div class="whg">${'<span></span>'.repeat(off)}${rows.map(r => `<button class="hcd dhd ${r.d === t0.getDate() && y === t0.getFullYear() && m === t0.getMonth() ? 'td' : ''} ${r.p.n && r.p.d === r.p.n ? 'fu' : ''}" style="--p:${r.p.n ? r.p.d / r.p.n : 0}" data-dhd="${r.k}"><span>${r.d}</span></button>`).join('')}</div>
        <div class="whk"><span><i class="in"></i>всё выполнено</span><span><i class="ou plan"></i>частично</span></div></div>
      <div class="whr3"><div><small>Выполнено</small><b>${tot ? Math.round(dn / tot * 100) : 0}%</b></div><div><small>Дней полностью</small><b>${full}</b></div><div><small>Лучшая серия</small><b>${best}</b></div></div>
      <div class="glab">Привычки и дела</div>
      <div class="grp">${habs.map(h => `<div class="opt wcr"><div class="whcr"><span>${esc(h.it.title)}</span><b>${h.st > 1 ? 'серия ' + h.st + ' · ' : ''}${h.rate}%</b><i><u style="width:${h.rate}%"></u></i></div></div>`).join('') || '<div class="empty small">Добавь дела в трекере дня, и здесь появится статистика.</div>'}</div>
      ${nav('more')}</div>`);
    $('#lfback').onclick = () => goBack('#day');
    $('#dhp').onclick = () => { dhM--; if (dhM < 0) { dhM = 11; dhY--; } viewDayHub(); };
    $('#dhn').onclick = () => { dhM++; if (dhM > 11) { dhM = 0; dhY++; } viewDayHub(); };
    document.querySelectorAll('[data-dhd]').forEach(b => b.onclick = () => { dayKey = b.dataset.dhd; go('#day'); });
  }

  /* ====================== «Дальше» на главном ====================== */
  function nextUp() {
    const now = new Date(), nm = now.getHours() * 60 + now.getMinutes(), k = ymd(now), c = [];
    try { const dn = dd(k).done; dayItems(k).filter(x => !x.auto && !dn[x.id] && x.t >= nm - 20).forEach(x => c.push({ at: x.t, ic: 'calendar', t: x.title, s: hm(x.t) + (x.sub ? ' · ' + x.sub : ''), go: '#day' })); } catch (e) { }
    try { const ml = store.get('food:' + (typeof fkey === 'function' ? fkey(now) : k), []), has = i => ml.some(e => e.meal === i); [[0, 'Завтрак', 7, 11], [1, 'Обед', 12, 15], [2, 'Ужин', 18, 21]].forEach(([i, n, a, b]) => { if (now.getHours() >= a && now.getHours() < b && !has(i)) c.push({ at: nm, ic: [['breakfast'], ['lunch'], ['dinner']][i][0], t: n, s: 'пока ничего не добавлено', go: '#food' }); }); } catch (e) { }
    try { const w = WAL(), t0 = t0d(), ev = walEv(w, t0.getFullYear(), t0.getMonth()), ev2 = walEv(w, new Date(t0.getFullYear(), t0.getMonth() + 1, 1).getFullYear(), (t0.getMonth() + 1) % 12);
      const pick = (e, base) => Object.entries(e).forEach(([d, l]) => l.forEach(x => { if (!x.plan || x.k === 'inc') return; const D = new Date(base.getFullYear(), base.getMonth(), +d), df = Math.round((D - t0) / 864e5); if (df >= 0 && df <= 3) c.push({ at: 1440 * (df + 1), ic: 'wallet', t: x.name + ' ' + money(x.amt), s: df === 0 ? 'сегодня' : df === 1 ? 'завтра' : 'через ' + df + ' дн.', go: '#wallet' }); }));
      pick(ev, t0); pick(ev2, new Date(t0.getFullYear(), t0.getMonth() + 1, 1)); } catch (e) { }
    c.sort((a, b) => a.at - b.at); return c[0] || null;
  }
  setTimeout(() => { try { walAuto(); const w = WAL(), d = dueParts(w); if (d.length && store.get('walnote', '') !== ymd(new Date())) { store.set('walnote', ymd(new Date())); toast('День выплаты', d[0].n + ': получил?', { label: 'Открыть', fn: () => go('#wallet') }); } } catch (e) { } }, 2500);
  return { viewMore, viewDay, viewWallet, viewWalHub, viewDayHub, nextUp, plan, isWork };
})();
