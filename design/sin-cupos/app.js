// Prototipo: sin cupos con el barbero elegido (propuesta 1). Datos de ejemplo.
const T = {
  es: {
    locale: 'es-CO', height: 'Alto:', language: 'Idioma:',
    crumbLocation: 'Sede', crumbService: 'Servicio/Barbero', crumbDate: 'Fecha y hora', crumbConfirm: 'Confirmar',
    title: 'Horarios disponibles', next: 'Siguiente',
    noAvail: 'No hay disponibilidad en esta fecha', choose: 'Elige cómo quieres seguir',
    nextAvail: 'Próximo disponible', otherBarber: 'Otro barbero este día', options: (n) => `${n} opciones con cupos`,
    waitTitle: 'Unirse a la lista de espera', waitSub: 'Recibe aviso si se libera un cupo',
    back: '‹ Volver a las opciones',
    backupTitle: 'Barbero de respaldo', backupLead: 'Según tus preferencias anteriores, te sugerimos estos barberos.',
    recommended: '★ Recomendado para ti', available: (n) => `${n} disponibles`, match: 'Coincide con tu servicio:',
    morning: 'Mañana', afternoon: 'Tarde', night: 'Noche', anyTime: 'Cualquier hora', allDay: 'Todo el día',
    waitText: 'Selecciona cuándo estás disponible este día. Si se libera un cupo, te avisaremos.',
    waitlist: 'Lista de espera', added: 'Agregado a la lista de espera ✓',
    level: (n) => `Nivel ${n}`,
    anyName: 'Sin preferencia', anySub: 'Cualquier barbero disponible',
  },
  en: {
    locale: 'en-US', height: 'Height:', language: 'Language:',
    crumbLocation: 'Location', crumbService: 'Service/Barber', crumbDate: 'Date & time', crumbConfirm: 'Confirm',
    title: 'Available times', next: 'Next',
    noAvail: 'No availability on this date', choose: 'Choose how you want to continue',
    nextAvail: 'Next available', otherBarber: 'Another barber this day', options: (n) => `${n} options with openings`,
    waitTitle: 'Join the waitlist', waitSub: 'Get notified if a spot opens up',
    back: '‹ Back to options',
    backupTitle: 'Backup barber', backupLead: 'Based on your past preferences, we suggest these barbers.',
    recommended: '★ Recommended for you', available: (n) => `${n} available`, match: 'Matches your service:',
    morning: 'Morning', afternoon: 'Afternoon', night: 'Evening', anyTime: 'Any time', allDay: 'All day',
    waitText: "Select when you're available this day. If a spot opens up, we'll let you know.",
    waitlist: 'Waitlist', added: 'Added to the waitlist ✓',
    level: (n) => `Level ${n}`,
    anyName: 'No preference', anySub: 'Any available barber',
  },
};
let lang = 'es';
const t = (k, ...a) => (typeof T[lang][k] === 'function' ? T[lang][k](...a) : T[lang][k]);
const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const nameOf = (b) => (b.id === 'any' ? t('anyName') : b.name);
const subOf = (b) => (b.id === 'any' ? t('anySub') : b.level ? t('level', b.level) : b.sub);

const photo = (g, n) => `https://randomuser.me/api/portraits/${g}/${n}.jpg`;

const BARBERS = [
  { id: 'any', name: 'Sin preferencia', sub: 'Cualquier barbero disponible', photo: null },
  { id: 'thomas', name: 'thomas arango', level: 1, photo: photo('men', 32) },
  { id: 'joker', name: 'joker jokerbusta', sub: '-', photo: photo('men', 45), rec: true,
    match: "High End Service , Beard Trim , Men's Haircut , servicio Elkin prueba, Excutive Service , prueb flujo combo, Prueba Elkin web app e, Prueba Elkin web app" },
  { id: 'diana', name: 'diana carolina', level: 1, photo: photo('women', 65) },
  { id: 'elkin', name: 'Elkin Renta', sub: 'Master', photo: photo('men', 12) },
  { id: 'marcela', name: 'marcela vera', sub: 'Senior', photo: photo('women', 44) },
];
const byId = (id) => BARBERS.find((b) => b.id === id);

// 08:00 AM … 06:00 PM cada media hora, como en la referencia.
const FULL = Array.from({ length: 21 }, (_, i) => {
  const mins = 8 * 60 + i * 30;
  const h24 = Math.floor(mins / 60);
  const h12 = ((h24 + 11) % 12) + 1;
  return { h24, label: `${String(h12).padStart(2, '0')}:${mins % 60 === 0 ? '00' : '30'} ${h24 < 12 ? 'AM' : 'PM'}` };
});
const pick = (labels) => FULL.filter((s) => labels.includes(s.label));

// Cupos del lun 28 tal como están en la referencia: joker 2, Elkin 6, marcela 2, diana ninguno.
const ON_28 = {
  joker: pick(['10:00 AM', '10:30 AM']),
  elkin: pick(['09:00 AM', '09:30 AM', '11:00 AM', '02:00 PM', '03:30 PM', '05:00 PM']),
  marcela: pick(['11:00 AM', '04:00 PM']),
  diana: [],
  thomas: [],
};

const START = new Date(2026, 11, 14); // lun 14 dic
const TODAY = new Date(2026, 11, 16);
const DAYS = Array.from({ length: 21 }, (_, i) => new Date(START.getFullYear(), START.getMonth(), START.getDate() + i));
const key = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const fmtDay = (d) => cap(d.toLocaleDateString(t('locale'), { weekday: 'short', month: 'short', day: 'numeric' }).replace(/\./g, ''));

function slotsFor(barberId, date) {
  if (barberId === 'any') {
    const all = new Set(BARBERS.filter((b) => b.id !== 'any').flatMap((b) => slotsFor(b.id, date).map((s) => s.label)));
    return FULL.filter((s) => all.has(s.label));
  }
  const day = date.getDate();
  const isDec = date.getMonth() === 11;
  if (isDec && day === 28) return ON_28[barberId] ?? [];
  if (barberId === 'thomas') return isDec && day < 17 ? [] : FULL;
  const seed = barberId.length * 7 + day;
  return FULL.filter((_, i) => (i + seed) % 3 === 0);
}

const state = {
  barber: 'thomas',
  day: key(new Date(2026, 11, 28)),
  view: 'times', // times | backup | wait
  open: null,
  slot: null, // { barber, day, label }
  wait: null, // franja elegida
  menu: false,
  fromDay: null, // día sin cupos desde el que se saltó a «Próximo disponible»
};

const $ = (id) => document.getElementById(id);
const currentDate = () => DAYS.find((d) => key(d) === state.day);
const USER = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2753c5" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
const CHEV = '<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const RIGHT = (c) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;
const avatar = (b) => (b.photo ? `<img class="avatar" src="${b.photo}" alt="">` : `<span class="avatar none">${USER}</span>`);

function nextAvailable() {
  // Desde hoy (mié 16 dic), el primer día con cupos que no sea el que está viendo.
  return DAYS.filter((d) => d >= TODAY && key(d) !== state.day).find((d) => slotsFor(state.barber, d).length > 0) ?? null;
}

function backups() {
  const date = currentDate();
  return BARBERS.filter((b) => b.id !== state.barber && b.id !== 'any')
    .map((b) => ({ ...b, slots: slotsFor(b.id, date) }))
    .filter((b) => b.slots.length > 0)
    .sort((a, b) => Number(Boolean(b.rec)) - Number(Boolean(a.rec)))
    .concat(state.barber === 'any' ? [] : [{ ...byId('any'), slots: slotsFor('any', date) }]);
}

function pillGroups(slots, owner) {
  const groups = [[t('morning'), (h) => h < 12], [t('afternoon'), (h) => h >= 12 && h < 17], [t('night'), (h) => h >= 17]];
  return groups.map(([title, test]) => {
    const list = slots.filter((s) => test(s.h24));
    if (!list.length) return '';
    const pills = list.map((s) => {
      const on = state.slot && state.slot.barber === owner && state.slot.day === state.day && state.slot.label === s.label;
      return `<button class="pill" data-slot="${owner}|${s.label}" aria-pressed="${Boolean(on)}">${s.label}</button>`;
    }).join('');
    return `<div class="group-t">${title}</div><div class="pills">${pills}</div>`;
  }).join('');
}

function renderDays() {
  const date = currentDate();
  $('monthLabel').textContent = cap(date.toLocaleDateString(t('locale'), { month: 'long', year: 'numeric' }));
  $('days').innerHTML = DAYS.map((d) => `<button class="day" data-day="${key(d)}" aria-pressed="${key(d) === state.day}">
    <small>${cap(d.toLocaleDateString(t('locale'), { weekday: 'short' }).replace('.', ''))}</small><b>${d.getDate()}</b></button>`).join('');
  const sel = $('days').querySelector('[aria-pressed="true"]');
  $('days').scrollLeft = sel.offsetLeft - $('days').offsetLeft - ($('days').clientWidth - sel.offsetWidth) / 2;
}

function renderSelector() {
  const b = byId(state.barber);
  $('selAvatar').outerHTML = `<span id="selAvatar">${avatar(b)}</span>`;
  $('selName').textContent = nameOf(b);
  $('selSub').textContent = subOf(b);
  $('selBtn').setAttribute('aria-expanded', String(state.menu));
  $('menu').classList.toggle('hidden', !state.menu);
  $('menu').innerHTML = BARBERS.filter((x) => x.id !== state.barber).map((x) => `
    <button role="option" data-barber="${x.id}">${avatar(x)}
      <span class="txt"><span class="name" style="font-size: 15px; font-weight: 700">${nameOf(x)}</span><span class="sub" style="font-size: 13px; color: var(--faint)">${subOf(x)}</span></span>
    </button>`).join('');
}

function renderOptions(panel) {
  const next = nextAvailable();
  const others = backups();
  const stack = others.filter((b) => b.photo).slice(0, 3).map((b) => `<img src="${b.photo}" alt="">`).join('');
  panel.innerHTML = `
    <div class="panel-head"><b>${t('noAvail')}</b><span>${t('choose')}</span></div>
    ${next ? `<button class="opt next" data-go="next">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2753c5" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
      <span class="txt"><span class="t">${t('nextAvail')}</span><span class="s">${fmtDay(next)} · ${nameOf(byId(state.barber))}</span></span>${RIGHT('#2753c5')}
    </button>` : ''}
    ${others.length ? `<button class="opt other" data-go="backup">
      <span class="stack">${stack}</span>
      <span class="txt"><span class="t">${t('otherBarber')}</span><span class="s">${t('options', others.length)}</span></span>${RIGHT('#9aa0a8')}
    </button>` : ''}
    <button class="opt wait" data-go="wait">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2753c5" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
      <span class="txt"><span class="t">${t('waitTitle')}</span><span class="s">${t('waitSub')}</span></span>
    </button>`;
}

function renderWait(panel) {
  const options = [['morning', t('morning'), '06–12'], ['afternoon', t('afternoon'), '12–17'], ['night', t('night'), '17–21'], ['any', t('anyTime'), t('allDay')]];
  panel.innerHTML = `<div class="wl">
    <button class="backlink" data-go="options" style="margin-top: 0">${t('back')}</button>
    <h4>${t('waitTitle')}</h4>
    <p>${t('waitText')}</p>
    <div role="radiogroup" aria-label="Franja">${options.map(([id, t, s]) => `
      <button class="radio" role="radio" data-wait="${id}" aria-checked="${state.wait === id}"><span class="dot"></span><span><b>${t}</b><small>${s}</small></span></button>`).join('')}
    </div></div>`;
}

function renderBackup(section) {
  section.innerHTML = `
    <button class="backlink" data-go="options">${t('back')}</button>
    <h3 class="sec" id="backupTitle">${t('backupTitle')}</h3>
    <p class="lead">${t('backupLead')}</p>
    <div class="list">${backups().map((b) => {
      const open = state.open === b.id;
      return `<div class="card bcard ${b.rec ? 'rec' : ''}">
        ${b.rec ? `<span class="tag">${t('recommended')}</span>` : ''}
        <button class="barber" data-open="${b.id}" aria-expanded="${open}" style="padding-top: ${b.rec ? 18 : 14}px; padding-bottom: 14px">
          ${avatar(b)}
          <span class="txt"><span class="name">${nameOf(b)}</span><span class="sub">${subOf(b)}</span><span class="count">${t('available', b.slots.length)}</span></span>${CHEV}
        </button>
        ${b.match ? `<div class="match"><i></i><span>${t('match')} ${b.match}</span></div>` : ''}
        ${open ? `<div style="padding: 0 14px 4px">${pillGroups(b.slots, b.id)}</div>` : ''}
      </div>`;
    }).join('')}</div>`;
}

function renderBody() {
  const panel = $('panel');
  const section = $('backup');
  const slots = slotsFor(state.barber, currentDate());
  const showBackup = slots.length === 0 && state.view === 'backup';
  panel.classList.toggle('hidden', showBackup);
  section.classList.toggle('hidden', !showBackup);
  $('selCard').style.borderRadius = showBackup ? 'var(--radius)' : 'var(--radius) var(--radius) 0 0';
  panel.style.paddingTop = '';
  if (slots.length > 0) {
    const back = state.fromDay ? `<button class="backlink" data-go="back" style="margin: 0 0 10px">${t('back')}</button>` : '';
    panel.innerHTML = back + pillGroups(slots, state.barber);
    panel.style.paddingTop = '16px';
  } else if (state.view === 'wait') {
    renderWait(panel);
  } else if (showBackup) {
    renderBackup(section);
  } else {
    renderOptions(panel);
  }
}

function renderFoot() {
  const waiting = state.view === 'wait' && slotsFor(state.barber, currentDate()).length === 0;
  const ready = waiting ? Boolean(state.wait) : Boolean(state.slot);
  $('cta').disabled = !ready;
  const sum = $('summary');
  sum.classList.toggle('hidden', !ready);
  if (!ready) return;
  const date = currentDate();
  if (waiting) {
    const franja = { morning: t('morning'), afternoon: t('afternoon'), night: t('night'), any: t('anyTime') }[state.wait];
    sum.textContent = `${t('waitlist')} · ${nameOf(byId(state.barber))} · ${fmtDay(date)} · ${franja}`;
  } else {
    sum.textContent = `${nameOf(byId(state.slot.barber))} · ${fmtDay(date)} · ${state.slot.label}`;
  }
}

function render() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  renderDays();
  renderSelector();
  renderBody();
  renderFoot();
}

function selectDay(dayKey, fromDay = null) {
  Object.assign(state, { day: dayKey, view: 'times', open: null, slot: null, wait: null, fromDay });
  render();
}

document.addEventListener('click', (e) => {
  const hit = (sel) => e.target.closest(sel);
  const size = hit('[data-h]');
  if (size) {
    document.querySelectorAll('[data-h]').forEach((b) => b.setAttribute('aria-pressed', String(b === size)));
    $('phone').style.height = `${size.dataset.h}px`;
    return;
  }
  const langBtn = hit('[data-lang]');
  if (langBtn) { lang = langBtn.dataset.lang; render(); return; }
  if (hit('#selBtn')) { state.menu = !state.menu; renderSelector(); return; }
  const barber = hit('[data-barber]');
  if (barber) {
    Object.assign(state, { barber: barber.dataset.barber, menu: false, fromDay: null, view: 'times', open: null, slot: null, wait: null });
    render();
    return;
  }
  if (state.menu && !hit('#menu')) { state.menu = false; renderSelector(); }
  const day = hit('[data-day]');
  if (day) { selectDay(day.dataset.day); return; }
  const arrow = hit('.strip > .arrow');
  if (arrow) { $('days').scrollBy({ left: arrow === document.querySelector('.strip > .arrow') ? -162 : 162, behavior: 'smooth' }); return; }
  const go = hit('[data-go]');
  if (go) {
    const v = go.dataset.go;
    if (v === 'next') { selectDay(key(nextAvailable()), state.day); return; }
    if (v === 'back') { selectDay(state.fromDay); $('scroll').scrollTo({ top: 0, behavior: 'smooth' }); return; }
    Object.assign(state, { view: v === 'options' ? 'times' : v, open: null, slot: null, wait: null });
    render();
    const target = v === 'backup' ? $('backup') : null;
    $('scroll').scrollTo({ top: target ? target.offsetTop - $('scroll').offsetTop - 8 : 0, behavior: 'smooth' });
    return;
  }
  const open = hit('[data-open]');
  if (open) { state.open = state.open === open.dataset.open ? null : open.dataset.open; renderBody(); return; }
  const slot = hit('[data-slot]');
  if (slot) {
    const [owner, label] = slot.dataset.slot.split('|');
    const same = state.slot && state.slot.barber === owner && state.slot.label === label && state.slot.day === state.day;
    state.slot = same ? null : { barber: owner, day: state.day, label };
    renderBody();
    renderFoot();
    return;
  }
  const wait = hit('[data-wait]');
  if (wait) { state.wait = wait.dataset.wait; renderBody(); renderFoot(); }
});

$('cta').addEventListener('click', () => {
  const waiting = state.view === 'wait';
  $('cta').textContent = waiting ? t('added') : `${t('next')} ✓`;
  setTimeout(() => { $('cta').textContent = t('next'); }, 1600);
});

render();
new ResizeObserver(() => $('phone').classList.toggle('short', $('phone').clientHeight < 640)).observe($('phone'));

// Los días se arrastran con el mouse (en táctil ya se deslizan solos).
(() => {
  const strip = $('days');
  const DRAG_THRESHOLD = 5;
  let start = null;
  let dragged = false;
  strip.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    start = { x: e.clientX, left: strip.scrollLeft };
    dragged = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    if (!dragged && Math.abs(dx) > DRAG_THRESHOLD) { dragged = true; strip.classList.add('dragging'); }
    if (dragged) strip.scrollLeft = start.left - dx;
  });
  window.addEventListener('pointerup', () => { start = null; strip.classList.remove('dragging'); });
  // Si fue arrastre, el clic que llega al soltar no elige día.
  strip.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); dragged = false; } }, true);
})();
