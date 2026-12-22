import { defineAdapter, ts } from '../../../../server/src/core/adapter.ts';
import { readings } from '../../../../server/src/adapters/env/_readings.ts';
import type { Entity } from '../../../../shared/model.ts';
import { enc, erddapRows, lastNum } from './_erddap.ts';

const BASE = 'https://erddap.cencoos.org/erddap/tabledap';
const MAX_AGE = 36 * 3600e3;

type Spec = { id: string; dataset: string; label: string; lat: number; lon: number; kind: 'buoy' | 'sensor'; vars: [string, string, string, ((v: number) => number)?][]; page: string };

/** Live CeNCOOS stations: aquarium intake, MBARI OA1 off Cannery Row, and M1 in the bay. */
const STATIONS: Spec[] = [
  {
    id: 'aquarium', dataset: 'monterey-bay-aquarium-seawate', label: 'Monterey Bay Aquarium seawater intake',
    lat: 36.618553, lon: -121.901536, kind: 'sensor', page: 'https://erddap.cencoos.org/erddap/tabledap/monterey-bay-aquarium-seawate.html',
    vars: [
      ['sea_water_temperature', 'Water', '°C'],
      ['sea_water_ph_reported_on_total_scale', 'pH', ''],
      ['mass_concentration_of_chlorophyll_in_sea_water', 'Chlorophyll', 'µg/L'],
      ['fractional_saturation_of_oxygen_in_sea_water', 'Oxygen saturation', '%'],
      ['sea_water_electrical_conductivity', 'Conductivity', 'mS/cm'],
      ['pco2', 'pCO2', 'µatm'],
    ],
  },
  {
    id: 'oa1', dataset: 'oa1-mbari-buoy-1', label: 'MBARI OA1 buoy',
    lat: 36.62298, lon: -121.90055, kind: 'buoy', page: 'https://erddap.cencoos.org/erddap/tabledap/oa1-mbari-buoy-1.html',
    vars: [
      ['sea_water_temperature', 'Water', '°C'],
      ['sea_water_practical_salinity', 'Salinity', 'psu'],
      ['mass_concentration_of_chlorophyll_in_sea_water', 'Chlorophyll', 'µg/L'],
      ['moles_of_oxygen_per_unit_mass_in_sea_water', 'Dissolved oxygen', 'µmol/kg'],
      ['sea_water_ph_reported_on_total_scale', 'pH', ''],
    ],
  },
  {
    id: 'm1', dataset: 'org_mbari_m1', label: 'MBARI M1 mooring',
    lat: 36.751133, lon: -122.0292, kind: 'buoy', page: 'https://erddap.cencoos.org/erddap/tabledap/org_mbari_m1.html',
    vars: [
      ['sea_water_temperature', 'Water', '°C'],
      ['sea_water_practical_salinity', 'Salinity', 'psu'],
      ['wind_speed_sonic', 'Wind', 'm/s'],
    ],
  },
];

const plausible = (name: string, v: number) => {
  if (name === 'Salinity') return v >= 20 && v <= 40;
  if (name === 'pH') return v >= 7.2 && v <= 8.8;
  return true;
};

export default defineAdapter({
  id: 'cencoos-water',
  intervalMs: 20 * 60e3,
  async poll(ctx) {
    const out: Entity[] = [];
    for (const s of STATIONS) {
      const keys = ['time', ...s.vars.map((v) => v[0])].join(',');
      const pull = async (days: number) => {
        const since = new Date(Date.now() - days * 864e5).toISOString();
        return ctx.text(`${BASE}/${s.dataset}.csv?` + enc(`${keys}&time>=${since}`), { timeoutMs: 40_000 }).catch(() => '');
      };
      // ERDDAP refuses now-2days when its published time_coverage_end lags the rows it still serves.
      let text = await pull(2); if (!text) text = await pull(7);
      const rows = text ? erddapRows(text) : []; if (!rows.length) continue;
      const pairs: [string, number | undefined, string][] = []; let newest = 0;
      for (const [key, name, unit] of s.vars) {
        const hit = lastNum(rows, key); if (!hit || !plausible(name, hit.v)) continue;
        const t = ts(hit.t); if (!t || Date.now() - t > MAX_AGE) continue;
        pairs.push([name, hit.v, unit]); newest = Math.max(newest, t);
      }
      const rd = readings(pairs); if (!rd.length || !newest) continue;
      out.push({
        id: 'cencoos-water:' + s.id, kind: s.kind, source: 'cencoos-water', basis: 'observed',
        label: s.label, lat: s.lat, lon: s.lon, t: newest,
        props: { readings: rd, status: 'CeNCOOS', url: s.page },
      });
    }
    if (!out.length) throw new Error('no current CeNCOOS water-quality readings');
    ctx.setEntities(out);
  },
});
