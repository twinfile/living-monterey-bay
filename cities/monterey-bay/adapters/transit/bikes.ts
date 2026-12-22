import { gbfsStations, SOURCES } from '@twinfile/feeds';
import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { BOUNDS, type Entity } from '../../../../shared/model.ts';

/** Santa Cruz BCycle docks (GBFS 1.1), clipped to the bay. */
export default defineAdapter({
  id: 'santa-cruz-bikes',
  intervalMs: 60e3,
  async poll(ctx) {
    const rows = await gbfsStations({ system: 'santaCruzBcycle', bounds: BOUNDS });
    const out: Entity[] = rows.map((row) => {
      const out0 = !row.renting && !row.returning;
      return {
        id: 'santa-cruz-bikes:' + row.id.replace(/^gbfs:/, ''), kind: 'bikeshare', source: 'santa-cruz-bikes', label: row.name, lat: row.lat, lon: row.lon, t: row.t, basis: 'observed', expires: Date.now() + 15 * 60e3,
        props: { bikes: row.bikes, ebikes: row.ebikes, docks: row.docks, status: out0 ? 'Out of service' : !row.renting ? 'Returns only' : !row.returning ? 'Rentals only' : undefined, url: SOURCES.gbfs.systems.santaCruzBcycle.page },
      };
    });
    if (!out.length) throw new Error('no Santa Cruz BCycle stations in bounds');
    ctx.setEntities(out);
  },
});
