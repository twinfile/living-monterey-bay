import { defineAdapter, ts } from '../../../../server/src/core/adapter.ts';
import { readings } from '../../../../server/src/adapters/env/_readings.ts';
import { inBounds, type CityEvent, type Entity } from '../../../../shared/model.ts';

const CKAN = 'https://publish.data.ca.gov/api/3/action/datastore_search';
const ADVISORY = 'd5cd6a23-829c-426d-a63e-689a55a3db9c';
const SAMPLE = '7bd961cf-abe4-433b-8033-378161237ff3';
const STATIONS = '98e628ff-d012-4982-ad32-b9f9ad8ab524';
const COUNTIES = ['Monterey', 'Santa Cruz'] as const;
const PAGE = 'https://www.waterboards.ca.gov/water_issues/programs/beaches/';
const DAY = 864e5;

type Rec = Record<string, unknown>;
const q = (resource: string, county: string, sort: string, limit: number) =>
  `${CKAN}?resource_id=${resource}&limit=${limit}&sort=${encodeURIComponent(sort)}&filters=${encodeURIComponent(JSON.stringify({ County: county }))}`;

const num = (v: unknown) => { const n = typeof v === 'number' ? v : +String(v ?? ''); return Number.isFinite(n) ? n : undefined; };
const day = (v: unknown) => { const t = ts(String(v ?? '').slice(0, 10)); return t; };
const dummy = (name: string) => /^All_/i.test(name);

/** County beach postings and the latest bacteria samples from California Beach Watch. */
export default defineAdapter({
  id: 'ca-beaches',
  intervalMs: 60 * 60e3,
  async poll(ctx) {
    const stations = new Map<number, { name: string; beach: string; lat: number; lon: number }>();
    const samples = new Map<number, { t: number; r: [string, number, string][]; beach: string; lat: number; lon: number }>();
    const ev: CityEvent[] = [];
    const now = Date.now();

    for (const county of COUNTIES) {
      const [stn, adv, bac] = await Promise.all([
        ctx.json<{ result?: { records?: Rec[] } }>(q(STATIONS, county, 'Station_id asc', 80), { timeoutMs: 40_000 }),
        ctx.json<{ result?: { records?: Rec[] } }>(q(ADVISORY, county, 'DateofAdvisory desc', 80), { timeoutMs: 40_000 }),
        ctx.json<{ result?: { records?: Rec[] } }>(q(SAMPLE, county, 'SampleDate desc', 200), { timeoutMs: 45_000 }),
      ]);
      for (const r of stn.result?.records ?? []) {
        const id = num(r.Station_id), lat = num(r.Station_UpperLat), lon = num(r.Station_UpperLon);
        const name = String(r.Station_Name ?? ''), beach = String(r.Beach_Name || r.Station_Description || name);
        if (id == null || lat == null || lon == null || dummy(name) || dummy(beach) || !inBounds(lat, lon, 0.05)) continue;
        stations.set(id, { name, beach, lat, lon });
      }
      for (const r of bac.result?.records ?? []) {
        const id = num(r.Station_id), lat = num(r.Station_UpperLat), lon = num(r.Station_UpperLon), t = day(r.SampleDate);
        const name = String(r.Station_Name ?? ''), beach = String(r.Beach_Name || r.Station_Description || name);
        if (id == null || lat == null || lon == null || !t || dummy(name) || dummy(beach) || !inBounds(lat, lon, 0.05)) continue;
        stations.set(id, { name, beach, lat, lon });
        if (now - t > 21 * DAY) continue;
        const param = String(r.Parameter ?? ''), value = num(r.Result), unit = String(r.Unit || 'MPN/100ml');
        if (!param || value == null) continue;
        const cur = samples.get(id) ?? { t, r: [], beach, lat, lon };
        if (t >= cur.t && !cur.r.some((x) => x[0] === param)) cur.r.push([param, value, unit]);
        cur.t = Math.max(cur.t, t); samples.set(id, cur);
      }
      for (const r of adv.result?.records ?? []) {
        const start = day(r.DateofAdvisory); if (!start) continue;
        const opened = r.DateOpened ? day(r.DateOpened) : undefined;
        const live = !opened;
        if (!live && now - (opened ?? start) > 30 * DAY) continue;
        const id = num(r.Station_id), st = id != null ? stations.get(id) : undefined;
        const beach = st?.beach || String(r.HistoricalStationName || r.DescriptionofArea || `${county} beach`);
        const kind = String(r.AdvisoryType || 'Advisory');
        ev.push({
          id: `ca-beaches:${r['Advisory id'] ?? `${county}-${start}`}`, kind: 'water-quality', source: 'ca-beaches',
          title: live ? `${kind} at ${beach}` : `${kind} lifted at ${beach}`,
          detail: [r.AdvisoryCause, r.DescriptionofArea].filter(Boolean).join('. ') || undefined,
          ...(st ? { lat: st.lat, lon: st.lon } : {}), place: beach, t: start, start, end: opened,
          severity: live ? (kind === 'Closure' ? 3 : 2) : 0, basis: live ? 'observed' : 'historical',
          url: PAGE, props: { county, type: kind },
        });
      }
    }

    const ents: Entity[] = [...samples.entries()].map(([id, s]) => ({
      id: 'ca-beaches:' + id, kind: 'sensor', source: 'ca-beaches', basis: 'observed',
      label: s.beach, lat: s.lat, lon: s.lon, t: s.t,
      props: { readings: readings(s.r), status: 'Beach sample', url: PAGE },
    }));
    ctx.setEntities(ents);
    ctx.setEvents(ev.slice(0, 40));
  },
});
