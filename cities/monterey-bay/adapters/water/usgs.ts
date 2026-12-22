import { waterGauges } from '@twinfile/feeds';
import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { readings } from '../../../../server/src/adapters/env/_readings.ts';
import { CITY } from '../../../../shared/city.ts';
import type { Entity } from '../../../../shared/model.ts';

const QUALITY = new Set(['Water', 'Dissolved oxygen', 'pH', 'Turbidity', 'Conductance']);

const title = (s: string) => s.toLowerCase().replace(/(^|[\s,(/-])([a-z])/g, (_, a, b) => a + b.toUpperCase())
  .replace(/\b(At|Near|Nr|In|Of|On|To|The|Below|Above)\b/g, (w) => (w === 'Nr' ? 'near' : w.toLowerCase()))
  .replace(/,?\s+(Ca|CA)$/, '').replace(/\bR\b/, 'River').replace(/\bC\b/, 'Creek').replace(/\bA\b/g, 'at');

/** USGS gauges in the bay watershed: stage and flow, plus any current temperature, oxygen, pH or turbidity. */
export default defineAdapter({
  id: 'usgs-water',
  intervalMs: 15 * 60e3,
  optional: ['USGS_API_KEY'],
  async poll(ctx) {
    const rows = await waterGauges({ bounds: CITY.bounds, apiKey: ctx.secret('USGS_API_KEY'), skipWells: true, timeoutMs: 45_000 });
    const out: Entity[] = [];
    for (const g of rows) {
      const rd = readings(g.readings.map((r) => [r.param, r.value, r.unit]));
      if (!rd.length) continue;
      const wq = g.readings.some((r) => QUALITY.has(r.param));
      out.push({
        id: g.id, kind: wq ? 'sensor' : 'gauge', source: 'usgs-water', basis: 'observed',
        label: g.name ? title(g.name) : g.id.replace('usgs-water:', 'USGS '),
        lat: g.lat, lon: g.lon, t: g.t,
        props: { readings: rd, status: g.siteType, url: `https://waterdata.usgs.gov/monitoring-location/${g.id.replace(/^usgs-water:/, '')}/` },
      });
    }
    if (!out.length) throw new Error('no current USGS readings in bounds');
    ctx.setEntities(out);
  },
});
