export const routes = [
    { id: 'A', name: 'Harbor line', color: '#087f8c', points: [{ x: 50, y: 230 }, { x: 160, y: 230 }, { x: 240, y: 120 }, { x: 420, y: 120 }], starts: [1380, 1400, 1420, 1440, 1460], duration: 30, delays: [0, 4, 2, 7, 0] },
    { id: 'B', name: 'Garden line', color: '#a84e18', points: [{ x: 90, y: 50 }, { x: 160, y: 230 }, { x: 310, y: 280 }, { x: 420, y: 220 }], starts: [1385, 1415, 1445, 1475], duration: 35, delays: [3, 0, 8, 2] }
];
export function clock(m) { const n = ((Math.floor(m) % 1440) + 1440) % 1440; return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}${m >= 1440 ? ' +1 day' : ''}`; }
export function interpolate(points, fraction) { if (!points.length)
    return null; if (points.length === 1)
    return points[0]; const p = Math.max(0, Math.min(1, fraction)) * (points.length - 1); const i = Math.min(points.length - 2, Math.floor(p)); const f = p - i; return { x: points[i].x + (points[i + 1].x - points[i].x) * f, y: points[i].y + (points[i + 1].y - points[i].y) * f }; }
export function active(r, t, simulated) { return r.starts.flatMap((s, i) => { const start = s + (simulated ? r.delays[i] : 0); const f = (t - start) / r.duration; const point = f >= 0 && f <= 1 ? interpolate(r.points, f) : null; return point ? [{ point, trip: i + 1 }] : []; }); }
export function metrics(r) { const gaps = (a) => a.slice(1).map((v, i) => v - a[i]); const mean = (a) => a.length ? a.reduce((s, v) => s + v, 0) / a.length : null; return { scheduled: mean(gaps(r.starts)), simulated: mean(gaps(r.starts.map((s, i) => s + r.delays[i]))), delay: mean(r.delays) }; }
