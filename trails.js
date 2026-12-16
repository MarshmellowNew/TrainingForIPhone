/* Маршруты: бег, велосипед, ходьба. Импорт GPX и TCX, запись GPS, графики, отрезки, сравнение, экспорт GPX */
const TRK = (() => {
  const bar = (t, sub, right) => `<div class="bar"><button class="rbtn" id="tkback" aria-label="Назад">${I.back}</button><h1>${t}${sub ? `<small>${sub}</small>` : ''}</h1>${right || '<span class="rbtn ghost"></span>'}</div>`;
  const TYPES = { run: 'Бег', bike: 'Велосипед', walk: 'Ходьба' };
  const LOC = () => (typeof settings !== 'undefined' && settings.lang === 'en') ? 'en-US' : 'ru-RU';
  const CF = () => Object.assign({ mhr: 190 }, store.get('trkc', {}));
  const idx = () => store.get('trk', []);
  const getP = id => store.get('trkp:' + id, []);
  const num = (v, d) => (v == null || !isFinite(v)) ? '0' : v.toFixed(d).replace('.', ',');
  const fdist = m => m >= 1000 ? num(m / 1000, m >= 100000 ? 0 : 2) + ' км' : Math.round(m) + ' м';
  const ftime = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  const fpace = sk => (!isFinite(sk) || sk <= 0 || sk > 3600) ? '-' : Math.floor(sk / 60) + ':' + String(Math.round(sk % 60) % 60 === 0 && Math.round(sk % 60) === 60 ? 0 : Math.round(sk % 60)).padStart(2, '0');
  const isBike = t => t === 'bike';
  const fspeed = (ms, t) => isBike(t) ? num(ms * 3.6, 1) : fpace(ms > 0.2 ? 1000 / ms : 0);
  const sunit = t => isBike(t) ? 'км/ч' : '/км';
  const fdate = ts => new Date(ts).toLocaleDateString(LOC(), { day: 'numeric', month: 'long', weekday: 'short' });
  const ftd = ts => new Date(ts).toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' });
  const mname = ts => new Date(ts).toLocaleDateString(LOC(), { month: 'long', year: 'numeric' });
  const hav = (a, b) => { const R = 6371000, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r, x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.min(1, Math.sqrt(x))); };

  /* ---------- разбор файлов ---------- */
  function parseXml(txt) {
    const doc = new DOMParser().parseFromString(txt, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) return null;
    const tag = (el, n) => { const c = el.getElementsByTagName('*'); for (let i = 0; i < c.length; i++) if (c[i].localName === n) return c[i]; return null; };
    const txtOf = (el, n) => { const x = tag(el, n); return x ? x.textContent.trim() : ''; };
    const pts = []; let name = '';
    const trkpts = [...doc.getElementsByTagName('*')].filter(e => e.localName === 'trkpt');
    if (trkpts.length) {
      name = txtOf(doc.documentElement, 'name');
      trkpts.forEach(e => { const la = parseFloat(e.getAttribute('lat')), lo = parseFloat(e.getAttribute('lon')); if (!isFinite(la) || !isFinite(lo)) return; const el = parseFloat(txtOf(e, 'ele')), tm = Date.parse(txtOf(e, 'time')), hr = parseInt(txtOf(e, 'hr'), 10); pts.push([la, lo, isFinite(el) ? el : null, isFinite(tm) ? tm : null, hr > 30 && hr < 250 ? hr : 0]); });
    } else {
      const tps = [...doc.getElementsByTagName('*')].filter(e => e.localName === 'Trackpoint');
      tps.forEach(e => { const p = tag(e, 'Position'); if (!p) return; const la = parseFloat(txtOf(p, 'LatitudeDegrees')), lo = parseFloat(txtOf(p, 'LongitudeDegrees')); if (!isFinite(la) || !isFinite(lo)) return; const el = parseFloat(txtOf(e, 'AltitudeMeters')), tm = Date.parse(txtOf(e, 'Time')), h = tag(e, 'HeartRateBpm'), hr = h ? parseInt(txtOf(h, 'Value'), 10) : 0; pts.push([la, lo, isFinite(el) ? el : null, isFinite(tm) ? tm : null, hr > 30 && hr < 250 ? hr : 0]); });
      const sp = [...doc.getElementsByTagName('*')].find(e => e.localName === 'Sport'); if (sp) name = '';
    }
    if (pts.length < 2) return null;
    return { name, pts };
  }
  /* сжатие: оставляем точку, если сдвиг от прошлой хотя бы 3 м или прошло 10 с; время в секундах от старта */
  function pack(raw) {
    const t0 = raw.find(p => p[3] != null); const base = t0 ? t0[3] : Date.now(); const out = []; let last = null, lastT = -99;
    raw.forEach((p, i) => { const t = p[3] != null ? Math.round((p[3] - base) / 1000) : i; if (!last || hav(last, p) >= 3 || t - lastT >= 10 || i === raw.length - 1) { out.push([+p[0].toFixed(5), +p[1].toFixed(5), p[2] == null ? null : +p[2].toFixed(1), t, p[4] || 0]); last = p; lastT = t; } });
    let pts = out; if (pts.length > 3000) { const st = Math.ceil(pts.length / 3000); pts = pts.filter((_, i) => i % st === 0 || i === pts.length - 1); }
    return { base, pts };
  }

  /* ---------- расчёты ---------- */
  function calc(pts) {
    const n = pts.length, d = new Array(n).fill(0);
    for (let i = 1; i < n; i++) d[i] = d[i - 1] + hav(pts[i - 1], pts[i]);
    const hasEle = pts.some(p => p[2] != null), el = pts.map(p => p[2]);
    let last = null; for (let i = 0; i < n; i++) { if (el[i] == null) el[i] = last; else last = el[i]; } for (let i = n - 1; i >= 0; i--) { if (el[i] == null) el[i] = last; else last = el[i]; }
    const sm = el.map((_, i) => { if (!hasEle) return 0; let s = 0, c = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { s += el[j]; c++; } return s / c; });
    let gain = 0, loss = 0, ref = sm[0] || 0; for (let i = 1; i < n; i++) { const df = sm[i] - ref; if (df >= 3) { gain += df; ref = sm[i]; } else if (df <= -3) { loss -= df; ref = sm[i]; } }
    let mov = 0; for (let i = 1; i < n; i++) { const dt = pts[i][3] - pts[i - 1][3], dm = d[i] - d[i - 1]; if (dt > 0 && dt <= 30 && dm / dt >= 0.5) mov += dt; else if (dt > 30) { /* пауза */ } }
    const dur = pts[n - 1][3] - pts[0][3];
    if (!mov) mov = dur;
    let hs = 0, hw = 0, hmax = 0; for (let i = 1; i < n; i++) { const h = pts[i][4], dt = Math.min(30, pts[i][3] - pts[i - 1][3]); if (h) { hs += h * dt; hw += dt; if (h > hmax) hmax = h; } }
    /* скорость, сглаженная окном около 20 секунд */
    const sp = new Array(n).fill(0); let a = 0;
    for (let i = 0; i < n; i++) { while (a < i && pts[i][3] - pts[a][3] > 20) a++; let b = i; while (b < n - 1 && pts[b][3] - pts[i][3] < 10) b++; const lo = Math.max(0, a), dt = pts[b][3] - pts[lo][3]; sp[i] = dt > 0 ? (d[b] - d[lo]) / dt : 0; }
    /* километровые отрезки */
    const spl = []; let km = 1000, pt = 0, pd = 0, pe = sm[0];
    for (let i = 1; i < n; i++) { while (d[i] >= km) { const f = (km - d[i - 1]) / ((d[i] - d[i - 1]) || 1), t = pts[i - 1][3] + f * (pts[i][3] - pts[i - 1][3]), e = hasEle ? sm[i - 1] + f * (sm[i] - sm[i - 1]) : 0; spl.push({ n: spl.length + 1, len: 1000, t: t - pt, de: e - pe }); pt = t; pe = e; pd = km; km += 1000; } }
    const rest = d[n - 1] - pd; if (rest > 80) spl.push({ n: spl.length + 1, len: rest, t: pts[n - 1][3] - pt, de: hasEle ? sm[n - 1] - pe : 0, part: 1 });
    return { d, sm, hasEle, gain, loss, mov, dur, dist: d[n - 1], hr: hw ? hs / hw : 0, hmax, sp, spl, hasHr: hw > 0 };
  }
  function guess(c) { const v = c.dist / (c.mov || 1); return v > 5.6 ? 'bike' : v < 1.9 ? 'walk' : 'run'; }
  const sumOf = (id, meta, c) => ({ id, ts: meta.ts, type: meta.type, name: meta.name || '', src: meta.src, dist: Math.round(c.dist), dur: Math.round(c.dur), mov: Math.round(c.mov), gain: Math.round(c.gain), hr: Math.round(c.hr), hmax: c.hmax });
  function saveAct(meta, pts) {
    const c = calc(pts); if (c.dist < 30) return null;
    const list = idx(); if (list.some(x => Math.abs(x.ts - meta.ts) < 2000 && Math.abs(x.dist - c.dist) < 20)) return 'dup';
    const id = 't' + Date.now().toString(36) + Math.floor(Math.random() * 1e3).toString(36);
    if (!meta.type) meta.type = guess(c);
    try { store.set('trkp:' + id, pts); } catch (e) { return 'full'; }
    list.unshift(sumOf(id, meta, c)); list.sort((a, b) => b.ts - a.ts); store.set('trk', list); return id;
  }

  /* ---------- главный экран ---------- */
  let flt = 'all';
  function viewHub() {
    const list = idx(), draft = store.get('trkdraft', null), now = new Date(), ms = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const cur = list.filter(x => x.ts >= ms), wk = list.filter(x => x.ts >= Date.now() - 7 * 864e5);
    const sum = a => ({ d: a.reduce((s, x) => s + x.dist, 0), t: a.reduce((s, x) => s + x.dur, 0), g: a.reduce((s, x) => s + x.gain, 0) });
    const m = sum(cur), w = sum(wk), shown = list.filter(x => flt === 'all' || x.type === flt);
    const gr = []; shown.forEach(x => { const h = mname(x.ts); if (!gr.length || gr[gr.length - 1].h !== h) gr.push({ h, a: [] }); gr[gr.length - 1].a.push(x); });
    const rows = gr.map(g => `<div class="rsh">${g.h}</div><div class="grp">${g.a.map(x => `<button class="opt xrow" data-tk="${x.id}"><span class="mi xi">${TIC[x.type]}</span><div>${esc(x.name || fdate(x.ts))}<small>${fdist(x.dist)} · ${ftime(x.dur)} · ${fspeed(x.dist / (x.mov || x.dur || 1), x.type)} ${sunit(x.type)}</small></div><b>${I.r}</b></button>`).join('')}</div>`).join('');
    view(`<div class="screen">${bar('Маршруты', 'бег, вело, ходьба')}
      ${draft ? `<div class="grp"><button class="opt xrow" id="tkdr"><span class="mi xi">${TIC.run}</span><div>Незавершённая запись<small>${fdist(draft.dist || 0)} · нажмите, чтобы сохранить или удалить</small></div><b>${I.r}</b></button></div>` : ''}
      <div class="grp"><div class="opt nxs"><div>За 7 дней<small>${wk.length} ${wk.length === 1 ? 'тренировка' : 'тренировок'}</small></div><b class="nxv">${fdist(w.d)}</b></div>
      <div class="opt nxs"><div>В этом месяце<small>${ftime(m.t)} · набор ${Math.round(m.g)} м</small></div><b class="nxv">${fdist(m.d)}</b></div></div>
      <div class="mact"><button class="big" id="tkrec">Начать запись</button><button class="big sec" id="tkimp">Импорт GPX или TCX</button></div>
      <input type="file" id="tkfile" accept=".gpx,.tcx,.xml,application/gpx+xml,application/xml,text/xml" multiple hidden>
      ${list.length ? `<div class="nxp tkflt">${[['all', 'Все'], ['run', 'Бег'], ['bike', 'Вело'], ['walk', 'Ходьба']].map(f => `<button class="${flt === f[0] ? 'on' : ''}" data-fl="${f[0]}">${f[1]}</button>`).join('')}</div>${rows || '<div class="nxnote">Нет тренировок этого типа</div>'}` : '<div class="nxnote">Тренировок пока нет. Запишите маршрут или импортируйте файл из Strava, Garmin Connect или часов. Файлы формата FIT не поддерживаются: выгрузите GPX или TCX.</div>'}
      <div class="nxnote">GPS пишется, пока экран включён и приложение открыто. В фоне iPhone не отдаёт координаты веб-приложениям.</div></div>`);
    $('#tkback').onclick = () => goBack('#more');
    document.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => go('#trk-' + b.dataset.tk));
    document.querySelectorAll('[data-fl]').forEach(b => b.onclick = () => { flt = b.dataset.fl; viewHub(); });
    $('#tkrec').onclick = () => openRecSheet();
    $('#tkimp').onclick = () => $('#tkfile').click();
    $('#tkfile').onchange = async e => {
      const fs = [...e.target.files]; let ok = 0, dup = 0, bad = 0;
      for (const f of fs) { try { const r = parseXml(await f.text()); if (!r) { bad++; continue; } const pk = pack(r.pts), id = saveAct({ ts: pk.base, name: r.name && r.name.length < 60 ? r.name : '', src: /tcx$/i.test(f.name) ? 'tcx' : 'gpx' }, pk.pts); if (id === 'dup') dup++; else if (id && id !== 'full') ok++; else bad++; } catch (x) { bad++; } }
      toast(ok ? 'Добавлено: ' + ok : 'Ничего не добавлено', (dup ? 'Уже были: ' + dup + '. ' : '') + (bad ? 'Не прочитано: ' + bad : '')); viewHub();
    };
    if ($('#tkdr')) $('#tkdr').onclick = () => draftSheet();
  }
  const TIC = (() => { const s = b => `<svg class="ix" viewBox="0 0 24 24">${b}</svg>`; return {
    run: s('<circle class="f" cx="14.500" cy="4.500" r="2"/><circle cx="14.500" cy="4.500" r="2"/><path d="M11 9.500l-3 2.500-2.500 4M11 9.500l3.500 2 1 3.500 3.500 1M11 9.500l1.500 3.500-2 3.500-3.500 3.500M12.500 13l2.500 3-1 4.500"/>'),
    bike: s('<circle cx="6" cy="16" r="3.500"/><circle cx="18" cy="16" r="3.500"/><path d="M6 16l4-7h5l3 7M10 9l3 7M8.500 6.500h3"/>'),
    walk: s('<circle class="f" cx="12.500" cy="4.500" r="2"/><circle cx="12.500" cy="4.500" r="2"/><path d="M12.500 8.500l-2 4 2.500 3v5M10.500 12.500l-3 2M12.500 8.500l2.500 3.500 3 .5M13 15.500l-2 5"/>') }; })();
  try { IX.route = TIC.run; } catch (e) { }

  /* ---------- детали ---------- */
  function lineChart(cv, xs, ys, o) {
    const dpr = Math.min(3, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, w, h);
    const pl = 38, pr = 8, pt = 8, pb = 18, W = w - pl - pr, H = h - pt - pb;
    let mn = Infinity, mx = -Infinity; (o._y || [ys]).forEach(a => a.forEach(y => { if (y != null) { if (y < mn) mn = y; if (y > mx) mx = y; } }));
    if (o.min != null) mn = Math.max(mn, o.min); if (o.max != null) mx = Math.min(mx, o.max);
    if (!(mx > mn)) { mx = mn + 1; } const padv = (mx - mn) * .08; mn -= padv; mx += padv;
    const X = x => pl + (x / xs[xs.length - 1]) * W, Y = y => { const f = (Math.min(mx, Math.max(mn, y)) - mn) / (mx - mn); return pt + (o.inv ? f : 1 - f) * H; };
    g.font = '11px system-ui'; g.fillStyle = '#8e8e93'; g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1;
    for (let i = 0; i <= 3; i++) { const v = mn + (mx - mn) * i / 3, y = Y(v); g.beginPath(); g.moveTo(pl, y); g.lineTo(w - pr, y); g.stroke(); g.textAlign = 'right'; g.fillText(o.fmt(v), pl - 5, y + 4); }
    const tot = xs[xs.length - 1]; g.textAlign = 'center'; for (let k = 0; k <= 4; k++) { const x = tot * k / 4; g.fillText(num(x / 1000, tot > 20000 ? 0 : 1), X(x), h - 3); }
    const series = o.series || [{ ys, xs, c: o.color }];
    if (!isFinite(mn)) return;
    series.forEach((s, si) => {
      g.beginPath(); let st = false; s.ys.forEach((y, i) => { if (y == null) { st = false; return; } const px = X(s.xs[i]), py = Y(y); if (!st) { g.moveTo(px, py); st = true; } else g.lineTo(px, py); });
      g.strokeStyle = s.c; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
    });
    cv._m = { X, Y, pl, pr, W, tot, xs };
  }
  function drawMap(cv, pts, c, hi) {
    const dpr = Math.min(3, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, w, h);
    let la0 = 90, la1 = -90, lo0 = 180, lo1 = -180; pts.forEach(p => { la0 = Math.min(la0, p[0]); la1 = Math.max(la1, p[0]); lo0 = Math.min(lo0, p[1]); lo1 = Math.max(lo1, p[1]); });
    const kx = Math.cos((la0 + la1) / 2 * Math.PI / 180), sw = Math.max(1e-5, (lo1 - lo0) * kx), sh = Math.max(1e-5, la1 - la0), pad = 22, sc = Math.min((w - 2 * pad) / sw, (h - 2 * pad) / sh), ox = (w - sw * sc) / 2, oy = (h - sh * sc) / 2;
    const P = p => [ox + (p[1] - lo0) * kx * sc, oy + (la1 - p[0]) * sc];
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    let smn = Infinity, smx = 0; c.sp.forEach(v => { if (v > 0.3) { smn = Math.min(smn, v); smx = Math.max(smx, v); } }); if (!(smx > smn)) { smn = 0; smx = 1; }
    const ac = ACC(), wt = WTC(); g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 1; i < pts.length; i++) { const a = P(pts[i - 1]), b = P(pts[i]), f = Math.min(1, Math.max(0, (c.sp[i] - smn) / (smx - smn))); g.strokeStyle = mix(wt, ac, f); g.globalAlpha = .35 + .65 * f; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    g.globalAlpha = 1; const s = P(pts[0]), e = P(pts[pts.length - 1]);
    g.fillStyle = wt; g.beginPath(); g.arc(s[0], s[1], 5, 0, 7); g.fill(); g.fillStyle = '#000'; g.strokeStyle = ac; g.lineWidth = 3; g.beginPath(); g.arc(e[0], e[1], 5, 0, 7); g.fill(); g.stroke();
    if (hi != null) { const q = P(pts[hi]); g.fillStyle = ac; g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); g.arc(q[0], q[1], 7, 0, 7); g.fill(); g.stroke(); }
  }
  function mix(a, b, f) { const p = s => { s = s.trim(); if (s[0] === '#') { if (s.length === 4) s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]; return [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)); } const m = s.match(/\d+/g); return m ? m.slice(0, 3).map(Number) : [255, 255, 255]; }; const x = p(a), y = p(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * f)).join(',') + ')'; }
  const zones = (pts, mhr) => { const z = [0, 0, 0, 0, 0], lim = [.6, .7, .8, .9]; for (let i = 1; i < pts.length; i++) { const h = pts[i][4]; if (!h) continue; const dt = Math.min(30, pts[i][3] - pts[i - 1][3]), r = h / mhr; z[r < lim[0] ? 0 : r < lim[1] ? 1 : r < lim[2] ? 2 : r < lim[3] ? 3 : 4] += dt; } return z; };

  function viewAct(id) {
    const meta = idx().find(x => x.id === id); if (!meta) return go('#trk');
    const pts = getP(id); if (pts.length < 2) return go('#trk');
    const c = calc(pts), t = meta.type, mhr = CF().mhr, zs = zones(pts, mhr), zt = zs.reduce((a, b) => a + b, 0);
    const bike = isBike(t), ac = ACC(), wt = WTC();
    const spv = c.sp.map(v => bike ? v * 3.6 : (v > 0.4 ? 1000 / v : null));
    const best = Math.min(...c.spl.filter(s => !s.part).map(s => s.t)), worst = Math.max(...c.spl.filter(s => !s.part).map(s => s.t));
    const tile = (l, v, u) => `<div class="tkt"><small>${l}</small><b>${v}</b>${u ? `<i>${u}</i>` : ''}</div>`;
    view(`<div class="screen">${bar(esc(meta.name || fdate(meta.ts)), ftd(meta.ts) + ' · ' + (meta.src === 'live' ? 'записано здесь' : meta.src.toUpperCase()))}
      <div class="nxp tkflt">${Object.keys(TYPES).map(k => `<button class="${t === k ? 'on' : ''}" data-ty="${k}">${TYPES[k]}</button>`).join('')}</div>
      <div class="tkmap"><canvas id="tkmap"></canvas></div>
      <div class="tkgrid">${tile('Дистанция', num(c.dist / 1000, 2), 'км')}${tile('Время', ftime(c.dur), '')}${tile(bike ? 'Скорость' : 'Темп', fspeed(c.dist / (c.mov || 1), t), sunit(t))}${tile('Набор высоты', c.hasEle ? Math.round(c.gain) : '-', c.hasEle ? 'м' : '')}${c.hasHr ? tile('Пульс средний', Math.round(c.hr), 'уд/мин') + tile('Пульс макс.', c.hmax, 'уд/мин') : tile('В движении', ftime(c.mov), '')}${c.hasEle ? tile('Спуск', Math.round(c.loss), 'м') : ''}</div>
      <div class="rsh">${bike ? 'Скорость' : 'Темп'}</div><div class="tkch"><canvas id="tcsp"></canvas><div class="tkval" id="tvsp"></div></div>
      ${c.hasEle ? `<div class="rsh">Высота</div><div class="tkch"><canvas id="tcel"></canvas><div class="tkval" id="tvel"></div></div>` : ''}
      ${c.hasHr ? `<div class="rsh">Пульс</div><div class="tkch"><canvas id="tchr"></canvas><div class="tkval" id="tvhr"></div></div>` : ''}
      ${c.spl.length ? `<div class="rsh">Километры</div><div class="grp">${c.spl.map(s => { const sp = s.len / (s.t || 1), w = bike ? Math.round(30 + 70 * sp / Math.max(...c.spl.map(q => q.len / (q.t || 1)))) : Math.round(30 + 70 * (best / (s.t * (1000 / s.len)))); return `<div class="opt tksp"><span>${s.part ? num(s.len / 1000, 2) : s.n}</span><i class="tkb"><u style="width:${Math.min(100, w)}%"></u></i><b>${bike ? num(sp * 3.6, 1) : fpace(s.t * (1000 / s.len))}</b></div>`; }).join('')}</div>` : ''}
      ${c.hasHr && zt ? `<div class="rsh">Зоны пульса · максимум ${mhr}</div><div class="grp">${zs.map((v, i) => `<div class="opt tksp"><span>Z${i + 1}</span><i class="tkb"><u style="width:${Math.round(100 * v / zt)}%"></u></i><b>${ftime(v)}</b></div>`).join('')}</div><div class="nxbtns"><button class="sec" id="tkmhr">Изменить максимальный пульс</button></div>` : ''}
      <div class="mact"><button class="big" id="tkcmp">Сравнить с другой</button><button class="big sec" id="tkgpx">Экспорт в GPX</button><div class="tkrow"><button class="big sec" id="tkren">Название</button><button class="big sec" id="tkdel">Удалить</button></div></div></div>`);
    $('#tkback').onclick = () => goBack('#trk');
    const mp = $('#tkmap'); let hi = null;
    const draw = () => { drawMap(mp, pts, c, hi); };
    const xs = c.d, chs = [['tcsp', 'tvsp', spv, { color: ac, inv: !bike, fmt: v => bike ? num(v, 0) : fpace(v), min: bike ? 0 : null, max: bike ? null : 60 * 15 }], ['tcel', 'tvel', c.sm, { color: wt, fmt: v => Math.round(v) }], ['tchr', 'tvhr', pts.map(p => p[4] || null), { color: '#d9b44a', fmt: v => Math.round(v), min: 60 }]].filter(r => $('#' + r[0]));
    const paint = () => { draw(); chs.forEach(r => { const cv = $('#' + r[0]); lineChart(cv, xs, r[2], r[3]); }); };
    requestAnimationFrame(() => { paint(); });
    const scrub = (e, cv) => { const m = cv._m; if (!m) return; const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left - m.pl) / m.W * m.tot; let lo = 0, hi2 = xs.length - 1; while (lo < hi2) { const mid = (lo + hi2) >> 1; if (xs[mid] < x) lo = mid + 1; else hi2 = mid; } hi = Math.max(0, Math.min(xs.length - 1, lo)); paint();
      chs.forEach(r => { const cv2 = $('#' + r[0]), g = cv2.getContext('2d'), m2 = cv2._m, dpr = cv2.width / cv2.clientWidth, px = m2.X(xs[hi]); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, 6); g.lineTo(px, cv2.clientHeight - 16); g.stroke(); const v = r[2][hi]; $('#' + r[1]).textContent = num(xs[hi] / 1000, 2) + ' км · ' + (v == null ? '-' : r[0] === 'tcsp' ? fspeed(c.sp[hi], t) + ' ' + sunit(t) : r[0] === 'tcel' ? Math.round(v) + ' м' : Math.round(v) + ' уд/мин'); }); };
    chs.forEach(r => { const cv = $('#' + r[0]); cv.addEventListener('pointerdown', e => scrub(e, cv)); cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') scrub(e, cv); }); });
    document.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { const l = idx(), m = l.find(x => x.id === id); m.type = b.dataset.ty; store.set('trk', l); viewAct(id); });
    $('#tkgpx').onclick = () => exportGpx(meta, pts);
    $('#tkcmp').onclick = () => pickCompare(meta);
    $('#tkren').onclick = () => { openSheet(`<h3>Название</h3><div class="opt"><input id="tknm" type="text" maxlength="40" placeholder="Например, утренняя пробежка" value="${esc(meta.name || '')}"></div><div class="mact"><button class="big" id="tkok">Сохранить</button></div>`, () => { $('#tkok').onclick = () => { const l = idx(), m = l.find(x => x.id === id); m.name = $('#tknm').value.trim(); store.set('trk', l); closeSheet(); viewAct(id); }; }); };
    $('#tkdel').onclick = () => { openSheet(`<h3>Удалить тренировку</h3><div class="opt"><small>Маршрут и все данные этой тренировки будут удалены.</small></div><div class="mact"><button class="big dngb" id="tkyes">Удалить</button><button class="big sec" id="tkno">Отмена</button></div>`, () => { $('#tkno').onclick = closeSheet; $('#tkyes').onclick = () => { store.set('trk', idx().filter(x => x.id !== id)); try { localStorage.removeItem('tr:trkp:' + id); } catch (e) { } closeSheet(); go('#trk'); }; }); };
    if ($('#tkmhr')) $('#tkmhr').onclick = () => { openSheet(`<h3>Максимальный пульс</h3><div class="opt"><small>Нужен для зон пульса. Если не знаете, возьмите 220 минус возраст.</small></div><div class="opt"><div>Уд/мин</div><input id="tkmv" type="number" inputmode="numeric" value="${mhr}"></div><div class="mact"><button class="big" id="tkok">Сохранить</button></div>`, () => { $('#tkok').onclick = () => { const v = parseInt($('#tkmv').value, 10); if (v >= 120 && v <= 230) { store.set('trkc', Object.assign(CF(), { mhr: v })); closeSheet(); viewAct(id); } else toast('Введите от 120 до 230'); }; }); };
  }

  /* ---------- сравнение ---------- */
  function pickCompare(a) {
    const l = idx().filter(x => x.id !== a.id && x.type === a.type).slice(0, 30);
    if (!l.length) return toast('Нет второй тренировки', 'Нужна ещё одна такого же типа');
    openSheet(`<h3>Сравнить с</h3><div class="grp">${l.map(x => `<button class="opt xrow" data-cb="${x.id}"><div>${esc(x.name || fdate(x.ts))}<small>${fdist(x.dist)} · ${ftime(x.dur)}</small></div><b>${I.r}</b></button>`).join('')}</div>`, () => { document.querySelectorAll('[data-cb]').forEach(b => b.onclick = () => { closeSheet(); go('#trk-' + a.id + '-' + b.dataset.cb); }); });
  }
  function viewCmp(ia, ib) {
    const A = idx().find(x => x.id === ia), B = idx().find(x => x.id === ib); if (!A || !B) return go('#trk');
    const pa = getP(ia), pb = getP(ib), ca = calc(pa), cb = calc(pb), t = A.type, bike = isBike(t), ac = ACC(), wt = WTC();
    const dl = (x, y, f, inv) => { const d = y - x; if (!isFinite(d) || Math.abs(d) < 1e-9) return ''; const good = inv ? d < 0 : d > 0; return `<small class="${good ? 'tkg' : 'tkb2'}">${d > 0 ? '+' : '-'}${f(Math.abs(d))}</small>`; };
    const sa = ca.dist / (ca.mov || 1), sb = cb.dist / (cb.mov || 1);
    const rows = [['Дистанция', fdist(ca.dist), fdist(cb.dist), dl(ca.dist, cb.dist, fdist, false)], ['Время', ftime(ca.dur), ftime(cb.dur), dl(ca.dur, cb.dur, ftime, true)], [bike ? 'Скорость' : 'Темп', fspeed(sa, t) + ' ' + sunit(t), fspeed(sb, t) + ' ' + sunit(t), bike ? dl(sa, sb, v => num(v * 3.6, 1), false) : dl(1000 / sa, 1000 / sb, v => fpace(v), true)]];
    if (ca.hasEle || cb.hasEle) rows.push(['Набор высоты', Math.round(ca.gain) + ' м', Math.round(cb.gain) + ' м', '']);
    if (ca.hasHr && cb.hasHr) rows.push(['Пульс средний', Math.round(ca.hr), Math.round(cb.hr), dl(ca.hr, cb.hr, v => Math.round(v), true)]);
    const sp = (c, p) => c.sp.map(v => bike ? v * 3.6 : (v > 0.4 ? 1000 / v : null));
    view(`<div class="screen">${bar('Сравнение', TYPES[t])}
      <div class="grp"><div class="opt tkcm"><span></span><b style="color:${ac}">${fdate(A.ts)}</b><b>${fdate(B.ts)}</b></div>${rows.map(r => `<div class="opt tkcm"><span>${r[0]}</span><b>${r[1]}</b><b>${r[2]}${r[3]}</b></div>`).join('')}</div>
      <div class="rsh">${bike ? 'Скорость' : 'Темп'} по дистанции</div><div class="tkch"><canvas id="tcc"></canvas></div>
      ${ca.hasHr && cb.hasHr ? `<div class="rsh">Пульс по дистанции</div><div class="tkch"><canvas id="tch"></canvas></div>` : ''}
      <div class="nxnote"><u class="tkdot" style="background:${ac}"></u> ${fdate(A.ts)} &nbsp; <u class="tkdot" style="background:${wt}"></u> ${fdate(B.ts)}</div></div>`);
    $('#tkback').onclick = () => goBack('#trk-' + ia);
    requestAnimationFrame(() => {
      const mxd = Math.max(ca.dist, cb.dist), mk = (c, col, f) => ({ xs: c.d, ys: f, c: col });
      const fm = v => bike ? num(v, 0) : fpace(v), o = { inv: !bike, fmt: fm, min: bike ? 0 : null, max: bike ? null : 900 };
      const xsA = ca.d.slice(), xsB = cb.d.slice(); /* общая ось: нормируем на большую дистанцию */
      const cv = $('#tcc'); lineChart(cv, [0, mxd], [0, 0], Object.assign({}, o, { series: [{ xs: xsA, ys: sp(ca, pa), c: ac }, { xs: xsB, ys: sp(cb, pb), c: wt }], _y: [sp(ca, pa), sp(cb, pb)] }));
      if ($('#tch')) lineChart($('#tch'), [0, mxd], [0, 0], { fmt: v => Math.round(v), min: 60, series: [{ xs: xsA, ys: pa.map(p => p[4] || null), c: ac }, { xs: xsB, ys: pb.map(p => p[4] || null), c: wt }], _y: [pa.map(p => p[4] || null), pb.map(p => p[4] || null)] });
    });
  }

  /* ---------- экспорт GPX ---------- */
  function gpxText(meta, pts) {
    const nm = (meta.name || fdate(meta.ts)).replace(/[<&>]/g, ' ');
    return '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Trainer" xmlns="http://www.topografix.com/GPX/1/1" xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1">\n<trk><name>' + nm + '</name><type>' + meta.type + '</type><trkseg>\n' +
      pts.map(p => '<trkpt lat="' + p[0] + '" lon="' + p[1] + '">' + (p[2] != null ? '<ele>' + p[2] + '</ele>' : '') + '<time>' + new Date(meta.ts + p[3] * 1000).toISOString() + '</time>' + (p[4] ? '<extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>' + p[4] + '</gpxtpx:hr></gpxtpx:TrackPointExtension></extensions>' : '') + '</trkpt>').join('\n') + '\n</trkseg></trk>\n</gpx>\n';
  }
  function exportGpx(meta, pts) {
    const txt = gpxText(meta, pts), name = 'route-' + dkey(meta.ts) + '.gpx';
    openSheet(`<h3>Экспорт в GPX</h3><div class="opt"><small>Файл откроется в Strava, Garmin Connect и других приложениях.</small></div><div class="mact"><button class="big" id="tkxs">Поделиться файлом</button><button class="big sec" id="tkxc">Скопировать текст</button></div>`, () => {
      $('#tkxs').onclick = () => { try { const f = new File([new Blob([txt], { type: 'application/gpx+xml' })], name, { type: 'application/gpx+xml' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(() => { }); return; } } catch (e) { } toast('Нельзя поделиться файлом', 'Скопируйте текст'); };
      $('#tkxc').onclick = () => { try { navigator.clipboard.writeText(txt).then(() => toast('Скопировано'), () => toast('Не удалось скопировать')); } catch (e) { toast('Не удалось скопировать'); } };
    });
  }

  /* ---------- запись GPS ---------- */
  let rec = null;
  function openRecSheet() {
    if (!('geolocation' in navigator)) return toast('Геолокация недоступна');
    let ty = 'run';
    openSheet(`<h3>Запись маршрута</h3><div class="nxp tkflt">${Object.keys(TYPES).map(k => `<button class="${ty === k ? 'on' : ''}" data-rt="${k}">${TYPES[k]}</button>`).join('')}</div><div class="opt"><small>Держите экран включённым и приложение открытым: в фоне iPhone не передаёт координаты. Разрешите доступ к геолокации, когда спросит iPhone.</small></div><div class="mact"><button class="big" id="tkgo">Старт</button><button class="big sec" id="tkno">Отмена</button></div>`, () => {
      document.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { ty = b.dataset.rt; document.querySelectorAll('[data-rt]').forEach(x => x.classList.toggle('on', x === b)); });
      $('#tkno').onclick = closeSheet; $('#tkgo').onclick = () => { closeSheet(); startRec(ty); };
    });
  }
  function startRec(ty) {
    try { wake(); } catch (e) { }
    rec = { ty, pts: [], t0: 0, base: Date.now(), dist: 0, last: null, id: null, ui: null, save: 0 };
    document.body.insertAdjacentHTML('beforeend', `<div class="nxrun tkrun" id="tkrun"><div class="nxtop"><b>${TYPES[ty]}</b><small id="tkst">Ищу GPS</small></div>
      <div class="tkbig"><small>Время</small><b id="tkt">0:00</b></div>
      <div class="tkrw"><div><small>Дистанция</small><b id="tkd">0,00</b><i>км</i></div><div><small>${isBike(ty) ? 'Скорость' : 'Темп'}</small><b id="tkp">-</b><i>${sunit(ty)}</i></div></div>
      <div class="nxbt"><button id="tkfin">Завершить</button></div></div>`);
    const el = id => document.getElementById(id);
    rec.wid = navigator.geolocation.watchPosition(pos => {
      const c = pos.coords; if (c.accuracy > 40) { el('tkst').textContent = 'Слабый сигнал, точность ' + Math.round(c.accuracy) + ' м'; return; }
      el('tkst').textContent = 'Запись идёт';
      const now = pos.timestamp || Date.now(); if (!rec.pts.length) rec.base = now;
      const p = [+c.latitude.toFixed(5), +c.longitude.toFixed(5), c.altitude != null ? +c.altitude.toFixed(1) : null, Math.round((now - rec.base) / 1000), 0];
      if (rec.last) { const dm = hav(rec.last, p); if (dm < 3) return; rec.dist += dm; }
      rec.last = p; rec.pts.push(p);
      if (Date.now() - rec.save > 15000) { rec.save = Date.now(); try { store.set('trkdraft', { ty: rec.ty, base: rec.base, pts: rec.pts, dist: Math.round(rec.dist) }); } catch (e) { } }
    }, err => { el('tkst').textContent = err.code === 1 ? 'Нет доступа к геолокации. Разрешите в настройках iPhone' : 'GPS недоступен'; }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
    rec.iv = setInterval(() => { if (!rec) return; const s = (Date.now() - rec.t0) / 1000; el('tkt').textContent = ftime(s); el('tkd').textContent = num(rec.dist / 1000, 2); const n = rec.pts.length; let sp = 0; if (n > 3) { const a = rec.pts[Math.max(0, n - 6)], b = rec.pts[n - 1]; const dt = b[3] - a[3]; if (dt > 0) { let dd = 0; for (let i = Math.max(1, n - 5); i < n; i++) dd += hav(rec.pts[i - 1], rec.pts[i]); sp = dd / dt; } } el('tkp').textContent = sp > .3 ? fspeed(sp, rec.ty) : '-'; }, 1000);
    rec.t0 = Date.now();
    el('tkfin').onclick = () => finishRec();
  }
  function stopRec() { if (!rec) return; try { navigator.geolocation.clearWatch(rec.wid); } catch (e) { } clearInterval(rec.iv); try { unwake(); } catch (e) { } const r = document.getElementById('tkrun'); if (r) r.remove(); }
  function finishRec() {
    const r = rec; if (!r) return;
    if (r.dist < 30 || r.pts.length < 2) { stopRec(); rec = null; store.set('trkdraft', null); toast('Запись слишком короткая', 'Маршрут не сохранён'); return; }
    stopRec(); rec = null; const id = saveAct({ ts: r.base, type: r.ty, src: 'live' }, r.pts); store.set('trkdraft', null);
    if (id && id !== 'dup' && id !== 'full') go('#trk-' + id); else toast('Не удалось сохранить', id === 'full' ? 'Не хватает места на телефоне' : '');
  }
  function draftSheet() {
    const d = store.get('trkdraft', null); if (!d) return viewHub();
    openSheet(`<h3>Незавершённая запись</h3><div class="opt"><small>${fdist(d.dist || 0)}. Приложение закрылось до завершения записи.</small></div><div class="mact"><button class="big" id="tkds">Сохранить</button><button class="big sec" id="tkdd">Удалить</button></div>`, () => {
      $('#tkds').onclick = () => { closeSheet(); const id = saveAct({ ts: d.base, type: d.ty, src: 'live' }, d.pts); store.set('trkdraft', null); if (id && id !== 'dup' && id !== 'full') go('#trk-' + id); else { toast('Не удалось сохранить'); viewHub(); } };
      $('#tkdd').onclick = () => { store.set('trkdraft', null); closeSheet(); viewHub(); };
    });
  }

  function view_(h) {
    const m = h.match(/^trk-([a-z0-9]+)-([a-z0-9]+)$/); if (m) return viewCmp(m[1], m[2]);
    const a = h.match(/^trk-([a-z0-9]+)$/); if (a) return viewAct(a[1]);
    return viewHub();
  }
  return { view: view_, viewHub };
})();
if (/^#trk/.test(location.hash)) { try { route(); } catch (e) { } }
