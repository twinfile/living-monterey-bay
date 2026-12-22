import { describe, expect, it } from 'vitest';
import { loadAdapters, loadRegistry } from '../../../server/src/core/load.ts';
import { localTime } from '../../../server/src/core/adapter.ts';
import { Intelligence } from '../../../server/src/intel/engine.ts';
import { Store } from '../../../server/src/core/store.ts';
import { RULES } from '../rules.ts';
import { SEA } from '../adapters/water/buoys.ts';

describe('time', () => {
  it('parses times on the Pacific coast across PST and PDT', () => {
    expect(localTime('2026-01-15 09:05')).toBe(Date.parse('2026-01-15T09:05:00-08:00'));
    expect(localTime('2026-07-04T21:30:00')).toBe(Date.parse('2026-07-04T21:30:00-07:00'));
  });
});

describe('feeds', () => {
  it('loads tide, buoy and water-quality adapters', async () => {
    const ids = (await loadAdapters()).map((a) => a.id);
    expect(ids).toEqual(expect.arrayContaining(['tide-monterey', 'ndbc', 'usgs-water', 'cencoos-water', 'ca-beaches', 'venues', 'nws-alerts', 'weather-now', 'transit-mst', 'transit-scmtd', 'santa-cruz-bikes', 'caltrans-lcs', 'storm-reports']));
    expect(ids.filter((id) => /boston|mbta|london|tfl|santander|seattle/i.test(id))).toEqual([]);
  });
  it('describes every local feed in the registry', () => {
    const ids = new Set(loadRegistry().map((r) => r.id));
    expect(['tide-monterey', 'ndbc', 'usgs-water', 'cencoos-water', 'ca-beaches', 'venues', 'transit-mst', 'transit-scmtd', 'santa-cruz-bikes', 'caltrans-lcs'].filter((id) => !ids.has(id))).toEqual([]);
  });
  it('keeps the offshore buoy box wider than the city streets', () => {
    expect(SEA.west).toBeLessThan(-122.4);
    expect(SEA.north).toBeGreaterThan(37);
  });
  it('notices high surf, a beach posting and a holiday', () => {
    const now = Date.parse('2026-12-25T20:00:00Z'), s = new Store();
    s.setEnv({ key: 'sea', value: { waveM: 3.4, station: 'NDBC 46236' }, t: now, source: 'ndbc', basis: 'observed' });
    s.setEvents('ca-beaches', '', [{ id: 'ca-beaches:1', kind: 'water-quality', source: 'ca-beaches', title: 'Posting at Del Monte Beach', t: now, severity: 2, basis: 'observed', props: {} }]);
    s.setEvents('us-holidays', '', [{ id: 'us-holidays:2026-12-25:Christmas Day', kind: 'community', source: 'us-holidays', title: 'Christmas Day', t: now, start: Date.parse('2026-12-25T00:00:00Z'), end: Date.parse('2026-12-25T23:59:59Z'), severity: 0, basis: 'scheduled', props: { allDay: true } }]);
    new Intelligence(s, null, RULES).tick(now);
    expect([...s.observations.values()].map((o) => o.id)).toEqual(expect.arrayContaining(['high-surf', 'beach:ca-beaches:1', 'holiday:us-holidays:2026-12-25:Christmas Day']));
  });
});
