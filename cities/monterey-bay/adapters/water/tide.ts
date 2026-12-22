import { tide, waterTemperature } from '@twinfile/feeds';
import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { readings } from '../../../../server/src/adapters/env/_readings.ts';

/** NOAA CO-OPS station 9413450 on Municipal Wharf No. 2. The scene follows levelMsl. */
const STATION = 9413450, AT = { lat: 36.6089, lon: -121.8914 };

export default defineAdapter({
  id: 'tide-monterey',
  intervalMs: 6 * 60e3,
  staleAfterMs: 45 * 60e3,
  async poll(ctx) {
    const rec = await tide({ station: STATION });
    let water: { v: number; station: string } | undefined;
    try {
      const w = await waterTemperature({ station: STATION });
      if (Number.isFinite(w.valueC)) water = { v: w.valueC, station: `NOAA ${STATION} Monterey` };
    } catch { /* tide still stands if the thermometer is quiet */ }
    ctx.env('tide', {
      levelMsl: +rec.levelMsl.toFixed(2), trend: rec.trend, rateMPerH: +rec.rateMPerH.toFixed(2),
      datum: 'MSL', station: `NOAA ${STATION} Monterey`, waterTempC: water?.v, waterTempStation: water?.station,
    }, rec.t);
    ctx.setEntities([{
      id: `tide-monterey:${STATION}`, kind: 'gauge', source: 'tide-monterey', basis: 'observed', label: 'Monterey tide gauge', ...AT, t: rec.t,
      props: { readings: readings([['Water level', rec.levelMsl, 'm above mean sea level'], ['Change', rec.rateMPerH, 'm an hour'], ['Water', water?.v, '°C']]), status: rec.trend, url: `https://tidesandcurrents.noaa.gov/stationhome.html?id=${STATION}` },
    }]);
  },
});
