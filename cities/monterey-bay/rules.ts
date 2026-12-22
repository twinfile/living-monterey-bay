import type { Rule } from '../../server/src/intel/engine.ts';

const F = (c: number) => Math.round(c * 1.8 + 32);

export const RULES: Rule[] = [
  { id: 'weather', run(c) {
    const w = c.env('weather');
    if (w?.tempC != null && (w.gustMps ?? 0) > 13.4) c.emit({ id: 'wind', kind: 'weather', text: `${F(w.tempC)}° with gusts to ${Math.round(w.gustMps * 2.237)} mph at Monterey Regional.`, certainty: 'observed', lat: 36.5868, lon: -121.8442, weight: 0.55, sources: ['weather-now'] });
  } },
  { id: 'alerts', run(c) {
    const alerts = c.events('weather-alert').filter((e) => e.source === 'nws-alerts' && e.severity >= 2 && (!e.end || e.end > c.now));
    if (alerts[0]) c.emit({ id: 'nws:' + alerts[0].id, kind: 'weather', text: alerts[0].title, certainty: 'observed', lat: alerts[0].lat, lon: alerts[0].lon, weight: 0.9, evidence: alerts.slice(0, 3), sources: ['nws-alerts'] });
  } },
  { id: 'sea', run(c) {
    const s = c.env('sea');
    if (s?.waveM != null && s.waveM >= 3) c.emit({ id: 'high-surf', kind: 'weather', text: `Waves ${s.waveM.toFixed(1)} m at ${s.station ?? 'the bay buoy'}.`, certainty: 'observed', weight: 0.7, sources: ['ndbc'] });
  } },
  { id: 'tide', run(c) {
    const t = c.env('tide'); if (t?.levelMsl == null) return;
    if (t.levelMsl >= 0.7) c.emit({ id: 'high-tide', kind: 'flood', text: `The tide at Monterey is ${t.levelMsl.toFixed(2)} m above mean sea level, ${t.trend ?? 'high'}.`, certainty: 'observed', lat: 36.6089, lon: -121.8914, weight: 0.55, sources: ['tide-monterey'] });
  } },
  { id: 'beach', run(c) {
    const posts = c.events('water-quality').filter((e) => e.source === 'ca-beaches' && e.severity >= 2 && (!e.end || e.end > c.now));
    if (posts[0]) c.emit({ id: 'beach:' + posts[0].id, kind: 'city', text: posts[0].title, certainty: 'observed', lat: posts[0].lat, lon: posts[0].lon, weight: 0.8, evidence: posts.slice(0, 4), sources: ['ca-beaches'] });
  } },
  { id: 'air', run(c) {
    const a = c.env('air'); if (a?.aqi != null && a.aqi > 100) c.emit({ id: 'aqi', kind: 'weather', text: `Air quality near Monterey Bay is ${a.category ?? 'unhealthy'} (AQI ${a.aqi}).`, certainty: a.stations?.length ? 'observed' : 'inferred', weight: 0.7, sources: ['air-quality'] });
  } },
  { id: 'fire', run(c) {
    const fires = c.events('fire').filter((e) => e.source === 'firms-fires');
    if (fires[0]) c.emit({ id: 'firms', kind: 'weather', text: `${fires.length === 1 ? 'A satellite fire detection is' : fires.length + ' satellite fire detections are'} inside the bay bounds.`, certainty: 'observed', lat: fires[0].lat, lon: fires[0].lon, weight: 0.75, evidence: fires.slice(0, 4), sources: ['firms-fires'] });
  } },
  { id: 'holiday', run(c) {
    const today = c.events('community').find((e) => e.source === 'us-holidays' && e.start && e.start <= c.now && (e.end ?? e.start) >= c.now);
    if (today) c.emit({ id: 'holiday:' + today.id, kind: 'city', text: `Today is ${today.title}.`, certainty: 'observed', weight: 0.4, evidence: [today], sources: ['us-holidays'] });
  } },
];
