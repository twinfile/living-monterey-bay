import { defineAdapter } from '../../../../server/src/core/adapter.ts';

const CHECKED = Date.parse('2026-12-22T20:00:00Z');
const VENUES = [
  { key: 'aquarium', name: 'Monterey Bay Aquarium', kind: 'landmark', lat: 36.6181, lon: -121.9015 },
  { key: 'cannery-row', name: 'Cannery Row', kind: 'landmark', lat: 36.6177, lon: -121.9016 },
  { key: 'fishermans-wharf', name: "Fisherman's Wharf", kind: 'landmark', lat: 36.6044, lon: -121.8906 },
  { key: 'lovers-point', name: "Lovers Point", kind: 'landmark', lat: 36.6256, lon: -121.9164 },
  { key: 'point-pinos', name: 'Point Pinos Lighthouse', kind: 'landmark', lat: 36.6333, lon: -121.9339 },
  { key: 'elkhorn-slough', name: 'Elkhorn Slough', kind: 'landmark', lat: 36.8170, lon: -121.7380 },
  { key: 'santa-cruz-wharf', name: 'Santa Cruz Municipal Wharf', kind: 'landmark', lat: 36.9603, lon: -122.0170 },
  { key: 'boardwalk', name: 'Santa Cruz Beach Boardwalk', kind: 'landmark', lat: 36.9641, lon: -122.0176 },
];

/** Mapped landmarks around the bay. */
export default defineAdapter({
  id: 'venues',
  intervalMs: 24 * 3600e3,
  async poll(ctx) {
    ctx.setEntities(VENUES.map((v) => ({
      id: 'venues:' + v.key, kind: 'venue' as const, source: 'venues', label: v.name, lat: v.lat, lon: v.lon, t: CHECKED, basis: 'observed' as const,
      props: { venue: v.key, kind: v.kind },
    })));
  },
});
