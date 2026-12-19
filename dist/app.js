import { routes, clock, active, metrics } from './model.js';
const $ = (id) => document.getElementById(id);
const slider = $('time'), filter = $('route'), mode = $('sim'), play = $('play');
const stationSelect = $('station-select');
let timer, station = 'Junction', stationOptionsKey = '';
const stops = { A: ['Harbor', 'Junction', 'Museum', 'East Pier'], B: ['North Bank', 'Junction', 'Glasshouse', 'Gardens'] };
const colors = { A: '#66e8cd', B: '#ffb382' };
const names = [...new Set(Object.values(stops).flat())];
const g = (selector) => document.querySelector(selector);
function renderRoutes() {
    const seen = new Set();
    const traces = routes.map(r => `<polyline data-line="${r.id}" points="${r.points.map(p => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="${colors[r.id]}" stroke-width="4" stroke-linejoin="round"/>`).join('');
    g('#lines').innerHTML = traces;
    g('#stops').innerHTML = routes.map(r => r.points.map((p, i) => {
        const name = stops[r.id][i];
        if (seen.has(name))
            return '';
        seen.add(name);
        const anchor = p.x > 350 ? 'end' : p.x < 100 ? 'start' : 'middle', offset = p.x > 350 ? -12 : p.x < 100 ? 12 : 0;
        return `<g class="station" tabindex="0" role="button" aria-label="${name} departures" data-stop="${name}"><circle class="hit" cx="${p.x}" cy="${p.y}" r="26"/><circle class="node" cx="${p.x}" cy="${p.y}" r="6"/><text x="${p.x + offset}" y="${p.y + (offset ? 4 : -14)}" text-anchor="${anchor}">${name}</text></g>`;
    }).join('')).join('');
    document.querySelectorAll('[data-stop]').forEach(e => {
        const select = () => { station = e.dataset.stop; render(); };
        e.addEventListener('click', select);
        e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            select();
        } });
    });
}
function render() {
    const t = Number(slider.value);
    $('clock').textContent = clock(t);
    slider.setAttribute('aria-valuetext', clock(t));
    const selected = routes.filter(r => filter.value === 'all' || r.id === filter.value);
    const available = names.filter(n => selected.some(r => stops[r.id].includes(n)));
    if (!available.includes(station) && available.length)
        station = available.includes('Junction') ? 'Junction' : available[0];
    const availableKey = available.join('|');
    if (availableKey !== stationOptionsKey) {
        stationOptionsKey = availableKey;
        const options = available.map(name => new Option(name, name));
        stationSelect.replaceChildren(...(options.length ? options : [new Option('No stations', '')]));
        stationSelect.disabled = !available.length;
    }
    if (available.length && stationSelect.value !== station)
        stationSelect.value = station;
    document.querySelectorAll('[data-line]').forEach(e => e.classList.toggle('off', !selected.some(r => r.id === e.dataset.line)));
    document.querySelectorAll('[data-stop]').forEach(e => { e.classList.toggle('off', !available.includes(e.dataset.stop)); e.setAttribute('aria-pressed', String(e.dataset.stop === station)); });
    let count = 0;
    g('#vehicles').innerHTML = selected.map(r => { const vehicles = active(r, t, mode.checked); count += vehicles.length; return vehicles.map(v => `<circle cx="${v.point.x}" cy="${v.point.y}" r="10" fill="${colors[r.id]}" stroke="#111b27" stroke-width="3"><title>${r.name} trip ${v.trip}</title></circle>`).join(''); }).join('');
    const status = count ? `${count} ${mode.checked ? 'simulated' : 'scheduled'} in service` : selected.length ? 'No departures active at this time' : 'No routes selected';
    if ($('status').textContent !== status)
        $('status').textContent = status;
    $('station').textContent = available.length ? station : 'No station';
    const departures = selected.flatMap(r => {
        const i = stops[r.id].indexOf(station);
        if (i < 0)
            return [];
        const lag = i * r.duration / (r.points.length - 1);
        return r.starts.map((s, j) => ({ plan: s + lag, sim: s + lag + r.delays[j], delay: r.delays[j], name: r.name, id: r.id }));
    }).filter(d => (mode.checked ? d.sim : d.plan) >= t).sort((a, b) => (mode.checked ? a.sim - b.sim : a.plan - b.plan)).slice(0, 3);
    const next = departures[0];
    $('map-next').textContent = next ? station + ' · next ' + clock(mode.checked ? next.sim : next.plan).slice(0, 5) : available.length ? station + ' · no upcoming trains' : 'Choose a route to see departures';
    $('departures').innerHTML = departures.map(d => `<tr><th scope="row"><span class="line-dot" style="--line:${colors[d.id]}"></span>${d.name}</th><td>${clock(d.plan).slice(0, 5)}</td><td>${clock(d.sim).slice(0, 5)}</td><td class="${d.delay ? 'late' : ''}">${d.delay ? `+${d.delay}` : '—'}</td></tr>`).join('') || '<tr><td colspan="4">No upcoming departures here. Try an earlier time.</td></tr>';
    $('metrics').innerHTML = selected.map(r => { const m = metrics(r); const fmt = (n) => n === null ? '–' : n.toFixed(1); return `<tr><th scope="row">${r.name}</th><td>${fmt(m.scheduled)}</td><td>${fmt(m.simulated)}</td><td>${fmt(m.delay)}</td></tr>`; }).join('') || '<tr><td colspan="4">No routes selected.</td></tr>';
    document.querySelectorAll('[data-time]').forEach(e => e.setAttribute('aria-pressed', String(e.dataset.time === slider.value)));
}
function stop() { if (timer !== undefined)
    window.clearInterval(timer); timer = undefined; play.textContent = '▶ Play'; play.setAttribute('aria-pressed', 'false'); }
play.addEventListener('click', () => { if (timer !== undefined) {
    stop();
    return;
} if (Number(slider.value) >= Number(slider.max))
    slider.value = slider.min; play.textContent = 'Ⅱ Pause'; play.setAttribute('aria-pressed', 'true'); render(); timer = window.setInterval(() => { slider.value = String(Number(slider.value) + 1); render(); if (slider.value === slider.max)
    stop(); }, 300); });
$('reset').addEventListener('click', () => { stop(); slider.value = '1380'; filter.value = 'all'; mode.checked = true; station = 'Junction'; render(); });
stationSelect.addEventListener('change', () => { station = stationSelect.value; render(); });
[slider, filter, mode].forEach(e => e.addEventListener('input', render));
document.querySelectorAll('[data-time]').forEach(button => button.addEventListener('click', () => { stop(); slider.value = button.getAttribute('data-time') || slider.min; render(); }));
renderRoutes();
render();
