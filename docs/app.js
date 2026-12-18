import { routes, clock, active, metrics } from './model.js';
const $ = (id) => document.getElementById(id);
const slider = $('time');
const filter = $('route');
const mode = $('sim');
const play = $('play');
let timer;
function render() { const t = Number(slider.value); $('clock').textContent = clock(t); slider.setAttribute('aria-valuetext', clock(t)); const selected = routes.filter(r => filter.value === 'all' || r.id === filter.value); let count = 0; const svg = selected.map(r => { const vehicles = active(r, t, mode.checked); count += vehicles.length; return `<polyline points="${r.points.map(p => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="${r.color}" stroke-width="7" stroke-linejoin="round"/>${r.points.map(p => `<circle cx="${p.x}" cy="${p.y}" r="6" fill="white" stroke="${r.color}" stroke-width="3"/>`).join('')}${vehicles.map(v => `<circle cx="${v.point.x}" cy="${v.point.y}" r="12" fill="${r.color}" stroke="white" stroke-width="3"><title>${r.name} trip ${v.trip}</title></circle>`).join('')}`; }).join(''); $('map').innerHTML = svg; $('status').textContent = count ? `${count} ${mode.checked ? 'simulated' : 'scheduled'} vehicles in service` : 'No vehicles in service at this time. Try another time or route.'; $('metrics').innerHTML = selected.map(r => { const m = metrics(r); const fmt = (n) => n === null ? '—' : `${n.toFixed(1)} min`; return `<tr><th scope="row">${r.name}</th><td>${fmt(m.scheduled)}</td><td>${fmt(m.simulated)}</td><td>${fmt(m.delay)}</td></tr>`; }).join('') || '<tr><td colspan="4">No routes selected.</td></tr>'; }
function stop() { if (timer !== undefined)
    window.clearInterval(timer); timer = undefined; play.textContent = 'Play'; play.setAttribute('aria-pressed', 'false'); }
play.addEventListener('click', () => { if (timer !== undefined) {
    stop();
    return;
} if (Number(slider.value) >= Number(slider.max))
    slider.value = slider.min; play.textContent = 'Pause'; play.setAttribute('aria-pressed', 'true'); timer = window.setInterval(() => { slider.value = String(Number(slider.value) + 1); render(); if (slider.value === slider.max)
    stop(); }, 300); });
$('reset').addEventListener('click', () => { stop(); slider.value = '1380'; filter.value = 'all'; mode.checked = true; render(); });
[slider, filter, mode].forEach(e => e.addEventListener('input', render));
render();
