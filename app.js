'use strict';

/* ================= Datos de la demo ================= */
const SERVICES = [
  { id: 1, name: 'Consulta veterinaria general', price: 35, duration: 30, desc: 'Chequeo completo y evaluación general.' },
  { id: 2, name: 'Vacunación y revisión', price: 25, duration: 20, desc: 'Vacunas y revisión general.' },
  { id: 3, name: 'Desparasitación', price: 30, duration: 20, desc: 'Desparasitación intestinal y pulmonar.' },
  { id: 4, name: 'Corte de pelaje y uñas', price: 45, duration: 45, desc: 'Estética y cuidado de pelaje y uñas.' },
  { id: 5, name: 'Grooming', price: 60, duration: 90, desc: 'Higiene completa: baño, corte y uñas.' },
];

const WORK_START = 9;  // 09:00
const WORK_END = 18;   // cierre 18:00
const STEP_MIN = 15;   // intervalo entre slots
const DAYS_AHEAD = 21;

const LS_CITAS = 'pawvet_demo_citas';
const LS_MSGS = 'pawvet_demo_whatsapp';

const PAW = `<svg class="ico" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="15.8" rx="7" ry="5.2"/><ellipse cx="5.2" cy="9.8" rx="2.7" ry="3.4"/><ellipse cx="12" cy="7.8" rx="2.7" ry="3.4"/><ellipse cx="18.8" cy="9.8" rx="2.7" ry="3.4"/></svg>`;
const CHECK = `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
const CLOCK = `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
const PHONE = `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.5 2.8.7a2 2 0 0 1 1.7 2z"/></svg>`;
const CAL = `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>`;
const WA = `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;

/* ================= Storage ================= */
function loadCitas() { try { const c = JSON.parse(localStorage.getItem(LS_CITAS) || '[]'); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
function saveCitas(c) { localStorage.setItem(LS_CITAS, JSON.stringify(c)); }
function loadMsgs() { try { const m = JSON.parse(localStorage.getItem(LS_MSGS) || '[]'); return Array.isArray(m) ? m : []; } catch (e) { return []; } }
function saveMsgs(m) { localStorage.setItem(LS_MSGS, JSON.stringify(m)); }

function seedCitas() {
  let citasLS = loadCitas();
  if (citasLS.length > 0) { citas = citasLS; return; }
  const key = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return keyDe(d); };
  citasLS.push(
    { id: 1, serviceId: 3, date: key(1), time: '09:30', whatsapp: '34600111222', petName: 'Luna', petType: 'perro', status: 'confirmed', createdAt: new Date().toISOString() },
    { id: 2, serviceId: 1, date: key(3), time: '11:00', whatsapp: '34600111222', petName: 'Max', petType: 'perro', status: 'pending', createdAt: new Date().toISOString() },
    { id: 3, serviceId: 5, date: key(5), time: '15:00', whatsapp: '34677888999', petName: 'Mishi', petType: 'gato', status: 'pending', createdAt: new Date().toISOString() }
  );
  saveCitas(citasLS);
  citas = citasLS;
}

/* ================= Utilidades de fecha ================= */
function keyDe(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function dateKey(d) { return keyDe(d); }
function parseKey(k) { const [y, m, dd] = k.split('-').map(Number); return new Date(y, m - 1, dd); }
function diasSiguientes(n) { const arr = []; const hoy = new Date(); for (let i = 0; i < n; i++) { const d = new Date(hoy); d.setDate(hoy.getDate() + i); arr.push(d); } return arr; }
function nombreDia(key) { const d = parseKey(key); return ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][d.getDay()]; }
function nombreMes(key) { const d = parseKey(key); return ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][d.getMonth()]; }
function fmtDisplay(key) { const d = parseKey(key); return `${nombreDia(key)}, ${d.getDate()} de ${nombreMes(key)}`; }
function horaMin(t) { return parseInt(t.slice(0, 2), 10) * 60 + parseInt(t.slice(3, 5), 10); }
function minutosAHora(m) { const h = Math.floor(m / 60); const mm = m % 60; return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; }

/* ================= Estado en memoria ================= */
let citas = loadCitas();
seedCitas();

function citasActivas() { return citas.filter(c => c.status !== 'cancelled'); }

/* ================= Slots disponibles (estilo Google Calendar) ================= */
function slotsDisponibles(serviceId, key) {
  const service = SERVICES.find(s => s.id === serviceId);
  const appts = citas.filter(c => c.date === key && c.serviceId === serviceId && c.status !== 'cancelled');
  const slots = [];
  const inicio = WORK_START * 60;
  const fin = WORK_END * 60 - service.duration;
  for (let t = inicio; t <= fin; t += STEP_MIN) {
    const ocupado = appts.some(c => {
      const s = horaMin(c.time);
      const e = s + service.duration;
      const ns = t, ne = t + service.duration;
      return s < ne && ns < e;
    });
    slots.push({ time: minutosAHora(t), ocupado });
  }
  return slots;
}

/* ================= WhatsApp (simulado en demo) ================= */
function enviarWhatsApp(numero, mensaje) {
  const msgs = loadMsgs();
  const entry = { id: Date.now() + Math.random(), numero, mensaje, ts: new Date().toISOString(), status: 'sent' };
  msgs.unshift(entry);
  saveMsgs(msgs);
  return entry;
}
function mensajeConfirmacion(cita) {
  const s = SERVICES.find(x => x.id === cita.serviceId);
  return `Hola ${cita.petName}, tu cita en PawVet fue CONFIRMADA:\n- Servicio: ${s.name}\n- Fecha: ${cita.date}\n- Hora: ${cita.time}\n- Mascota: ${cita.petName} (${cita.petType})`;
}
function mensajeCancelacion(cita) {
  const s = SERVICES.find(x => x.id === cita.serviceId);
  return `Hola ${cita.petName}, tu cita fue CANCELADA:\n- Servicio: ${s.name}\n- Fecha: ${cita.date}\n- Hora: ${cita.time}`;
}

/* ================= Citas ================= */
function crearCita(datos) {
  const cita = { id: Date.now(), ...datos, status: 'pending', createdAt: new Date().toISOString() };
  citas.push(cita);
  saveCitas(citas);
  return cita;
}
function actualizarCita(id, patch) {
  const idx = citas.findIndex(c => c.id === id);
  if (idx >= 0) { citas[idx] = { ...citas[idx], ...patch }; saveCitas(citas); }
}

/* ================= Toast ================= */
let toastTimer;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 4500);
}

/* ================= Navegación ================= */
function setView(v) {
  document.querySelectorAll('.view').forEach(s => s.hidden = true);
  document.getElementById('view-' + v).hidden = false;
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  if (v === 'reservar') reiniciarFlujo();
  if (v === 'admin') renderAdmin();
}

/* ================= FLUJO DE RESERVA ================= */
let paso = 'servicio';
let sel = { serviceId: null, date: null, time: null };
let lastWhatsapp = '';

const STEP_ID = { servicio: 'paso-servicio', fecha: 'paso-fecha', hora: 'paso-hora', datos: 'paso-datos', exito: 'exito' };
const STEP_NUM = { servicio: 1, fecha: 2, hora: 3, datos: 4, exito: 4 };

function reiniciarFlujo() { paso = 'servicio'; sel = { serviceId: null, date: null, time: null }; renderPaso(); }

function renderPaso() {
  Object.keys(STEP_ID).forEach(k => { document.getElementById(STEP_ID[k]).hidden = true; });
  const el = document.getElementById(STEP_ID[paso]);
  el.hidden = false;
  el.classList.remove('anim');
  void el.offsetWidth;
  el.classList.add('anim');
  document.querySelectorAll('.paso-indicador').forEach((ind, i) => {
    const n = i + 1;
    ind.classList.toggle('activo', n === STEP_NUM[paso]);
    ind.classList.toggle('listo', n < STEP_NUM[paso]);
    ind.innerHTML = n < STEP_NUM[paso] ? CHECK : String(n);
  });
}

function renderServicios() {
  const grid = document.getElementById('servicios-grid');
  grid.innerHTML = '';
  SERVICES.forEach(s => {
    const t = document.createElement('div');
    t.className = 'tarjeta-servicio';
    t.innerHTML = `
      <div class="servicio-top">
        <span class="servicio-icon">${PAW}</span>
        <div>
          <h3>${s.name}</h3>
          <div class="desc">${s.desc}</div>
        </div>
      </div>
      <div class="row">
        <span class="precio">$${s.price}</span>
        <span class="duracion">${CLOCK} ${s.duration} min</span>
      </div>`;
    t.addEventListener('click', () => { sel.serviceId = s.id; paso = 'fecha'; renderPaso(); renderFechas(); });
    grid.appendChild(t);
  });
}

function renderFechas() {
  const grid = document.getElementById('fechas-grid');
  grid.innerHTML = '';
  diasSiguientes(DAYS_AHEAD).forEach(d => {
    const key = keyDe(d);
    const disponible = slotsDisponibles(sel.serviceId, key).some(sl => !sl.ocupado);
    const t = document.createElement('div');
    t.className = 'tarjeta-fecha' + (sel.date === key ? ' seleccionado' : '');
    t.innerHTML = `<div class="dow">${nombreDia(key).slice(0, 3)}</div><div class="dia">${d.getDate()}</div><div class="mes">${nombreMes(key)}</div>`;
    t.disabled = !disponible;
    if (disponible) t.addEventListener('click', () => { sel.date = key; paso = 'hora'; renderPaso(); renderHorarios(); });
    grid.appendChild(t);
  });
}

function renderHorarios() {
  const grid = document.getElementById('horarios-grid');
  grid.innerHTML = '';
  const slots = slotsDisponibles(sel.serviceId, sel.date);
  slots.forEach(sl => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'boton-horario';
    b.textContent = sl.time;
    b.disabled = sl.ocupado;
    b.addEventListener('click', () => { sel.time = sl.time; paso = 'datos'; renderPaso(); renderResumen(); });
    grid.appendChild(b);
  });
}

function renderResumen() {
  const s = SERVICES.find(x => x.id === sel.serviceId);
  document.getElementById('resumen').innerHTML = `
    <p><strong>${s.name}</strong> · $${s.price} · ${s.duration} min</p>
    <p><strong>Fecha:</strong> ${fmtDisplay(sel.date)}</p>
    <p><strong>Hora:</strong> ${sel.time}</p>`;
}

document.getElementById('form-datos').addEventListener('submit', (e) => {
  e.preventDefault();
  const petName = document.getElementById('inp-mascota').value.trim();
  const petType = document.getElementById('inp-tipo').value;
  const whatsapp = document.getElementById('inp-whatsapp').value.trim();
  if (!petName || !whatsapp) { toast('Completa el nombre de la mascota y el WhatsApp'); return; }
  const num = whatsapp.replace(/\D/g, '');
  if (num.length < 7) { toast('El WhatsApp no es válido'); return; }
  const cita = crearCita({ serviceId: sel.serviceId, date: sel.date, time: sel.time, whatsapp: num, petName, petType, status: 'pending' });
  lastWhatsapp = num;
  paso = 'exito';
  renderPaso();
  document.getElementById('exito-msg').innerHTML = `
    Reserva <strong>pending</strong> creada.<br>
    Servicio: ${SERVICES.find(s => s.id === cita.serviceId).name}<br>
    Fecha: ${cita.date} · Hora: ${cita.time}<br>
    WhatsApp: ${cita.whatsapp}<br>
    El admin debe confirmar para enviar el mensaje.`;
});

document.getElementById('btn-ver-citas').addEventListener('click', () => {
  document.getElementById('inp-cliente-wa').value = lastWhatsapp;
  setView('cliente');
});

/* ================= VISTA ADMIN ================= */
function renderAdmin() {
  const stats = { total: citas.length, pending: 0, confirmed: 0, completed: 0 };
  citas.forEach(c => { if (c.status) stats[c.status] = (stats[c.status] || 0) + 1; });

  document.getElementById('stats-admin').innerHTML = `
    <div class="stat"><div class="num">${stats.total}</div><div class="lbl">Total</div></div>
    <div class="stat"><div class="num">${stats.pending || 0}</div><div class="lbl">Pendientes</div></div>
    <div class="stat"><div class="num">${stats.confirmed || 0}</div><div class="lbl">Confirmadas</div></div>
    <div class="stat"><div class="num">${stats.completed || 0}</div><div class="lbl">Completadas</div></div>`;

  const list = document.getElementById('admin-list');
  list.innerHTML = '';
  const sorted = [...citas].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  sorted.forEach(c => {
    const s = SERVICES.find(x => x.id === c.serviceId);
    const t = document.createElement('div');
    t.className = 'tarjeta-cita';
    t.innerHTML = `
      <div class="info">
        <h4>${c.petName} · ${s.name}</h4>
        <div class="sub"><span class="ico">${CAL}</span>${c.date}</div>
        <div class="sub"><span class="ico">${CLOCK}</span>${c.time} · $${s.price}</div>
        <div class="sub"><span class="ico">${WA}</span>WhatsApp: ${c.whatsapp}</div>
      </div>
      <div class="accion">
        <span class="badge ${c.status}">${c.status}</span>
        <div style="display:flex; gap:8px; flex-wrap: wrap; justify-content: flex-end;">
          ${c.status === 'pending' ? `<button class="btn-accion" data-act="confirmar" data-id="${c.id}">Confirmar</button>` : ''}
          ${c.status === 'confirmed' ? `<button class="btn-accion" data-act="completar" data-id="${c.id}">Completar</button>` : ''}
          ${(c.status === 'pending' || c.status === 'confirmed') ? `<button class="btn-accion rojo" data-act="cancelar" data-id="${c.id}">Cancelar</button>` : ''}
        </div>
      </div>`;
    t.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => accionCita(Number(btn.dataset.id), btn.dataset.act));
    });
    list.appendChild(t);
  });

  const msgs = loadMsgs();
  const cont = document.getElementById('mensajes-admin');
  cont.innerHTML = '';
  if (!msgs.length) { cont.innerHTML = '<p class="muted">Sin mensajes enviados todavía.</p>'; }
  msgs.slice(0, 10).forEach(m => {
    const div = document.createElement('div');
    div.className = 'tarjeta-cita';
    div.innerHTML = `
      <div class="info">
        <h4 style="display:flex; align-items:center; gap:8px;"><span class="servicio-icon" style="width:34px;height:34px;border-radius:10px">${WA}</span>${m.numero}</h4>
        <div class="sub">${m.mensaje}</div>
      </div>
      <div class="accion"><span class="badge confirmed">sent</span></div>`;
    cont.appendChild(div);
  });
}

function accionCita(id, accion) {
  const cita = citas.find(c => c.id === id);
  if (!cita) return;
  if (accion === 'confirmar') {
    actualizarCita(id, { status: 'confirmed' });
    const e = enviarWhatsApp(cita.whatsapp, mensajeConfirmacion(cita));
    toast(`Cita confirmada · WhatsApp enviado a ${cita.whatsapp}`);
  }
  if (accion === 'cancelar') {
    actualizarCita(id, { status: 'cancelled' });
    const e = enviarWhatsApp(cita.whatsapp, mensajeCancelacion(cita));
    toast(`Cita cancelada · WhatsApp notificado a ${cita.whatsapp}`);
  }
  if (accion === 'completar') { actualizarCita(id, { status: 'completed' }); toast('Cita marcada como completada'); }
  renderAdmin();
}

/* ================= VISTA CLIENTE ================= */
function buscarCliente() {
  const num = document.getElementById('inp-cliente-wa').value.trim().replace(/\D/g, '');
  const cont = document.getElementById('cliente-resultados');
  cont.innerHTML = '';
  if (num.length < 7) { cont.innerHTML = '<p class="muted">Ingresa un WhatsApp válido.</p>'; return; }
  const mis = citas.filter(c => c.whatsapp === num && c.status !== 'cancelled');
  if (!mis.length) { cont.innerHTML = '<p class="muted">No encontramos citas para ese WhatsApp.</p>'; return; }
  mis.forEach(c => {
    const s = SERVICES.find(x => x.id === c.serviceId);
    const t = document.createElement('div');
    t.className = 'tarjeta-cita';
    t.innerHTML = `
      <div class="info">
        <h4>${c.petName} · ${s.name}</h4>
        <div class="sub"><span class="ico">${CAL}</span>${c.date}</div>
        <div class="sub"><span class="ico">${CLOCK}</span>${c.time}</div>
        <div class="sub"><span class="badge ${c.status}">${c.status}</span></div>
      </div>`;
    cont.appendChild(t);
  });
}

/* ================= Init ================= */
document.addEventListener('DOMContentLoaded', () => {
  seedCitas();

  document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  document.getElementById('btn-buscar-cliente').addEventListener('click', buscarCliente);
  document.getElementById('inp-cliente-wa').addEventListener('keydown', e => { if (e.key === 'Enter') buscarCliente(); });

  renderServicios();
  renderPaso();
  renderAdmin();
});
