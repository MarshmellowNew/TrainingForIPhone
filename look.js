/* Единый набор SVG-иконок (двухслойные: контур + мягкая заливка), БЖУ-иконки, итого по приёму, стрик */
const IX = (() => {
  const s = b => `<svg class="ix" viewBox="0 0 24 24">${b}</svg>`;
  return {
    breakfast: s('<circle class="f" cx="10.5" cy="12" r="7.2"/><circle cx="10.5" cy="12" r="7.2"/><circle cx="10.5" cy="12" r="2.7"/><path d="M16 17.2l5 4.2"/>'),
    lunch: s('<path class="f" d="M3.5 12.5h17a8.5 8.5 0 01-17 0z"/><path d="M3.5 12.5h17a8.5 8.5 0 01-17 0zM8 9c0-1.6 1.6-1.6 1.6-3.2M12.3 9c0-1.6 1.6-1.6 1.6-3.2M16.6 9c0-1.6 1.6-1.6 1.6-3.2M2.5 12.5h19"/>'),
    dinner: s('<path class="f" d="M4.8 10c.8-3.2 5-5.2 9.2-4.2 4.200 1 6.200 4.300 5.200 8.200-1 4-5.200 6-9.400 5-4.200-1-6-5-5-9z"/><path d="M4.8 10c.8-3.2 5-5.2 9.2-4.2 4.200 1 6.200 4.300 5.200 8.200-1 4-5.200 6-9.400 5-4.200-1-6-5-5-9z"/><circle cx="14.200" cy="10.800" r="2.300"/>'),
    snack: s('<path class="f" d="M12 7.500c-2-1.600-6-1.200-7 2.800-1 4 1 8.700 4 9.700 1 .4 2-.2 3-.2s2 .6 3 .2c3-1 5-5.700 4-9.700-1-4-5-4.400-7-2.800z"/><path d="M12 7.500c-2-1.600-6-1.200-7 2.800-1 4 1 8.700 4 9.700 1 .4 2-.2 3-.2s2 .6 3 .2c3-1 5-5.700 4-9.700-1-4-5-4.400-7-2.800zM12 7.500c0-2.200 1.200-3.700 3.200-4.300"/>'),
    drink: s('<path class="f" d="M6.500 4.500h11l-1.300 14.500a2 2 0 01-2 1.800h-4.400a2 2 0 01-2-1.800z"/><path d="M6.500 4.500h11l-1.300 14.500a2 2 0 01-2 1.800h-4.400a2 2 0 01-2-1.800zM6.900 10h10.200"/>'),
    clock: s('<circle class="f" cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'),
    flame: s('<path class="f" d="M12 2.800c.6 3-1.200 4.600-3 6.500-1.800 1.900-3 3.600-3 6a6 6 0 0012 0c0-2.200-1-3.800-2.200-5.200-.3 1.400-1 2.300-1.900 2.700.5-3.600-.4-7.400-1.900-10z"/><path d="M12 2.800c.6 3-1.200 4.600-3 6.500-1.800 1.900-3 3.600-3 6a6 6 0 0012 0c0-2.200-1-3.800-2.200-5.200-.3 1.400-1 2.300-1.900 2.700.5-3.600-.4-7.400-1.900-10zM12 21a2.600 2.600 0 01-2.600-2.600c0-1.700 1.400-2.500 2.600-4 1.200 1.500 2.600 2.300 2.600 4A2.600 2.600 0 0112 21z"/>'),
    leaf: s('<path class="f" d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15z"/><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15zM5 19c3-5 6-8 10-10"/>'),
    fish: s('<path class="f" d="M2.500 12c3-4.500 7-6 11-6 3 0 6 3 8 6-2 3-5 6-8 6-4 0-8-1.500-11-6z"/><path d="M2.500 12c3-4.500 7-6 11-6 3 0 6 3 8 6-2 3-5 6-8 6-4 0-8-1.500-11-6zM10 6.500c1 3.500 1 7 0 11"/><circle cx="16.800" cy="11" r=".7" fill="currentColor"/>'),
    search: s('<circle class="f" cx="10.800" cy="10.800" r="6.500"/><circle cx="10.800" cy="10.800" r="6.500"/><path d="M15.600 15.600L20.500 20.500"/>'),
    trophy: s('<path class="f" d="M7.500 4h9v5a4.500 4.500 0 01-9 0z"/><path d="M7.500 4h9v5a4.500 4.500 0 01-9 0zM7.500 5.500H4.500c0 3 1.200 4.500 3.200 4.800M16.500 5.500h3c0 3-1.200 4.500-3.200 4.800M12 13.500V17M8.500 20h7M9.500 17h5v3h-5z"/>'),
    pencil: s('<path class="f" d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/><path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM13.500 7l3.500 3.500"/>'),
    trash: s('<path class="f" d="M6.500 8h11l-.9 11a2 2 0 01-2 1.800H9.400a2 2 0 01-2-1.800z"/><path d="M4.500 6.500h15M9.500 6.500V4.500h5v2M6.500 8h11l-.9 11a2 2 0 01-2 1.800H9.400a2 2 0 01-2-1.800zM10 11v6M14 11v6"/>'),
    steps: s('<path class="f" d="M8 4c2 0 3 1.500 3 4s-1 4-3 4-3-1.500-3-4 1-4 3-4zM16 8c2 0 3 1.500 3 4s-1 4-3 4-3-1.500-3-4 1-4 3-4z"/><path d="M8 4c2 0 3 1.500 3 4s-1 4-3 4-3-1.500-3-4 1-4 3-4zM6 15h5v2.500A1.500 1.500 0 019.500 19h-2A1.500 1.500 0 016 17.500zM16 8c2 0 3 1.500 3 4s-1 4-3 4-3-1.500-3-4 1-4 3-4zM14 19h5"/>'),
    moon: s('<path class="f" d="M20 14.500A8 8 0 019.500 4a8 8 0 1010.500 10.500z"/><path d="M20 14.500A8 8 0 019.500 4a8 8 0 1010.500 10.500z"/>'),
    note: s('<path class="f" d="M5 3.500h10l4 4v13H5z"/><path d="M5 3.500h10l4 4v13H5zM15 3.500v4h4M8.500 12h7M8.500 15.500h7"/>'),
    bowl: s('<path class="f" d="M3.500 12.500h17a8.500 8.500 0 01-17 0z"/><path d="M3.500 12.500h17a8.500 8.500 0 01-17 0zM9 9.500l1.200-3M13.500 9.500l1.200-3"/>'),
    sliders: s('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle class="f" cx="15" cy="7" r="2.200"/><circle cx="15" cy="7" r="2.200"/><circle class="f" cx="9" cy="17" r="2.200"/><circle cx="9" cy="17" r="2.200"/>'),
    wallet: s('<path class="f" d="M3.5 7.5A2.5 2.5 0 016 5h11.500v3.500H6A2.500 2.500 0 013.500 6z"/><rect class="f" x="3.500" y="7.500" width="17" height="12" rx="3"/><rect x="3.500" y="7.500" width="17" height="12" rx="3"/><path d="M3.500 7.500V6A2 2 0 015.500 4H16M15 13.500h5.500v3H15a1.500 1.500 0 010-3z"/>'),
    target: s('<circle class="f" cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><path d="M12 12h.01"/>'),
    bag: s('<path class="f" d="M5 8h14l-1 12H6z"/><path d="M5 8h14l-1 12H6zM9 10.500V7a3 3 0 016 0v3.500"/>'),
    ruler: s('<rect class="f" x="2.500" y="8" width="19" height="8" rx="2"/><rect x="2.500" y="8" width="19" height="8" rx="2"/><path d="M7 8v3M11 8v4M15 8v3M19 8v2"/>'),
    camera: s('<path class="f" d="M4 8h3l1.500-2.500h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><path d="M4 8h3l1.500-2.500h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.500"/>'),
    calendar: s('<rect class="f" x="3.500" y="5" width="17" height="15.500" rx="3"/><rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>'),
    chart: s('<rect class="f" x="5" y="12" width="3.400" height="8.500" rx="1"/><rect class="f" x="10.300" y="5" width="3.400" height="15.500" rx="1"/><rect class="f" x="15.600" y="9" width="3.400" height="11.500" rx="1"/><path d="M3.500 20.500h17"/><rect x="5" y="12" width="3.400" height="8.500" rx="1"/><rect x="10.300" y="5" width="3.400" height="15.500" rx="1"/><rect x="15.600" y="9" width="3.400" height="11.500" rx="1"/>'),
    bolt: s('<path class="f" d="M13.200 2.500L5 13.400h5.600l-1 8.100 8.400-11.200h-5.700z"/><path d="M13.200 2.500L5 13.400h5.600l-1 8.100 8.400-11.200h-5.700z"/>')
  };
})();

/* улучшаем основные иконки: добавляем мягкую заливку */
function lookPatch() {
  if (typeof I === 'undefined' || I._lk) return; I._lk = 1;
  const f = (n, fill) => { if (I[n]) I[n] = I[n].replace(/<svg([^>]*)>/, `<svg$1>${fill}`); };
  f('dumb', '<rect class="f" x="4.500" y="6" width="3" height="12" rx="1.200"/><rect class="f" x="16.500" y="6" width="3" height="12" rx="1.200"/>');
  f('chart', '<rect class="f" x="5" y="12" width="3.400" height="8.500" rx="1"/><rect class="f" x="10.300" y="5" width="3.400" height="15.500" rx="1"/><rect class="f" x="15.600" y="9" width="3.400" height="11.500" rx="1"/>');
  f('cal', '<rect class="f" x="3.500" y="5" width="17" height="15.500" rx="3"/>');
  f('weight', '<path class="f" d="M8.300 8.200h7.400a1 1 0 01.97.76l2.200 9a2 2 0 01-1.940 2.540H7.070a2 2 0 01-1.940-2.540l2.200-9a1 1 0 01.97-.76z"/>');
  f('timer', '<circle class="f" cx="12" cy="13.500" r="7.500"/>');
  f('bolt', '<path class="f" d="M13.200 2.500L5 13.400h5.600l-1 8.100 8.400-11.200h-5.700z"/>');
  f('book', '<path class="f" d="M4 5.500A2.500 2.500 0 016.500 3H20v16H6.500A2.500 2.500 0 004 21.500z"/>');
  f('check', '<circle class="f" cx="12" cy="12" r="9"/>');
  f('info', '<circle class="f" cx="12" cy="12" r="9"/>');
  f('help', '<circle class="f" cx="12" cy="12" r="9"/>');
  f('flame', '<path class="f" d="M12 2.500c.6 3-1.200 4.600-3 6.500-1.800 1.900-3 3.600-3 6a6 6 0 0012 0c0-2.200-1-3.800-2.200-5.200-.3 1.400-1 2.300-1.900 2.700.5-3.600-.4-7.400-1.900-10z"/>');
  f('food', '<path class="f" d="M17 21V3c-2.500 1-4 4-4 8h4z"/>');
}
if (typeof MEAL_IC !== 'undefined') MEAL_IC.splice(0, 5, IX.breakfast, IX.lunch, IX.dinner, IX.snack, IX.drink);

/* БЖУ с иконками, как в «Питании» */
const macT = (p, f, c) => (typeof settings !== 'undefined' && settings.macs === 'l') ? `<span class="mt3 ml">${['Б', 'Ж', 'У'].map((n, i) => `<span>${n} ${[p, f, c][i]}</span>`).join('')}</span>` : `<span class="mt3">${[['p', p], ['f', f], ['c', c]].map(([k, v]) => `<span>${MAC[k].i}${v}</span>`).join('')}</span>`;

/* итого по приёму пищи: кольцо и плитки БЖУ */
const MEAL_GEN = ['завтрак', 'обед', 'ужин', 'перекус', 'напитки'];
function mealTotal(S, m, share) {
  const e = [S.p * 4, S.f * 9, S.c * 4], t = e[0] + e[1] + e[2], R = 40, L = 2 * Math.PI * R, cols = [MAC.p.c, MAC.f.c, MAC.c.c];
  let off = 0, arcs = '';
  if (t > 0) e.forEach((v, i) => { const l = v / t * L, g = Math.min(3, l * .4); if (l > 0.5) arcs += `<circle cx="50" cy="50" r="${R}" fill="none" stroke="${cols[i]}" stroke-width="11" stroke-linecap="butt" stroke-dasharray="${Math.max(0.1, l - g).toFixed(1)} ${(L - l + g).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 50 50)"/>`; off += l; });
  const pc = i => t > 0 ? Math.round(e[i] / t * 100) : 0;
  const tile = (k, i, n, v) => `<div class="mtl2"><span>${MAC[k].i}${n}</span><b>${num(r1(v))}<small>г</small></b><u style="background:${cols[i]}">${pc(i)}%</u></div>`;
  return `<div class="mtot"><h4>Итого за ${MEAL_GEN[m]}</h4>
    <div class="mtk2"><div><span class="mtkl"><i class="ix2">${IX.flame}</i>Калории</span><b>${fmt0(S.k)}<small>ккал</small></b>${S.k ? `<em>${share}% нормы дня</em>` : ''}</div>
    <svg viewBox="0 0 100 100" class="mring"><circle cx="50" cy="50" r="${R}" fill="none" stroke="#2a2a2d" stroke-width="11"/>${arcs}</svg></div>
    <div class="mtm2">${tile('p', 0, 'Белки', S.p)}${tile('f', 1, 'Жиры', S.f)}${tile('c', 2, 'Углеводы', S.c)}</div></div>`;
}

/* стрик */
const dayWord = n => { const a = n % 100, b = n % 10; return a > 10 && a < 15 ? 'дней в режиме' : b === 1 ? 'день в режиме' : b > 1 && b < 5 ? 'дня в режиме' : 'дней в режиме'; };
const FLAME_BIG = on => `<svg class="flb ${on ? '' : 'off'}" viewBox="0 0 120 140"><defs><linearGradient id="fg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0553a"/><stop offset="1" stop-color="#ff9a52"/></linearGradient><linearGradient id="fg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#ffb85c"/></linearGradient></defs><path d="M62 6c3 22-6 32-18 44C32 62 22 76 22 96c0 24 18 40 40 40s40-16 40-40c0-16-8-28-16-38-2 10-8 16-14 19 4-26-2-52-12-71z" fill="url(#fg1)"/><path d="M62 70c-8 12-22 22-22 42 0 12 10 20 22 20s22-8 22-20c0-14-10-22-22-42z" fill="url(#fg2)"/></svg>`;
function openStreak() {
  if (typeof trainWeek !== 'function') return;
  const w = trainWeek(), n = w.streak;
  openSheet(`<div class="stk">${FLAME_BIG(n > 0)}<div class="stn">${n}</div><h3>${n ? dayWord(n) : 'Серии пока нет'}</h3><p>${n ? (n === 1 ? 'Серия началась, вперёд к своей цели!' : 'Так держать, не прерывай серию!') : 'Потренируйся сегодня, и серия начнётся.'}</p>
    <div class="stw">${w.cells.map(c => `<div><span class="${c.today ? 'tdy' : ''}">${c.n}</span><i class="${c.done ? 'dn' : c.rest ? 'rs' : ''}">${c.done ? '<svg viewBox="0 0 24 24"><path d="M6 12.500l4 4 8-9"/></svg>' : ''}</i></div>`).join('')}</div></div>
    <button class="big" id="stkok">Продолжить</button>`, () => { $('#stkok').onclick = closeSheet; });
}
document.addEventListener('click', e => { const t = e.target.closest('.tws'); if (t && !e.target.closest('[data-twd]') && !e.target.closest('button')) openStreak(); });
