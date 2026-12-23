# Living Monterey Bay

**A miniature Monterey Bay that runs on the real bay's live data, from Carmel to Santa Cruz.** The tide at Monterey Harbor, NDBC and MBARI buoys, CeNCOOS water quality, USGS gauges, California beach samples, MST and Santa Cruz Metro buses, and Santa Cruz BCycle docks move with the real bay. The weather is the METAR at KMRY.

Part of [Living World](https://world.pja.fyi), a globe of places other people have built. Built on [Living Boston](https://github.com/RealMithrandir/living-boston).

**Build your own city:** [Start a city](docs/NEW_CITY.md). One folder holds the place; the worldwide bake builds its map from open data.

![Monterey Harbor, Cannery Row and the bay as a 3D miniature](docs/media/skyline.jpg)

| | |
|---|---|
| ![Monterey after dark](docs/media/night.jpg) | ![Monterey Harbor](docs/media/harbor.jpg) |
| ![Monterey Bay Aquarium and Cannery Row](docs/media/aquarium.jpg) | ![Fog preview over the harbor](docs/media/fog.jpg) |
| ![Cannery Row](docs/media/cannery.jpg) | ![Carmel Bay](docs/media/carmel.jpg) |
| ![Monterey Bay from Carmel to Santa Cruz](docs/media/whole.jpg) | ![Santa Cruz Wharf](docs/media/wharf.jpg) |

## What it does

- **A real place.** Buildings, streets, rail, Monterey Harbor, Cannery Row, Pacific Grove, Carmel, Moss Landing, Elkhorn Slough and Santa Cruz come from OpenStreetMap, Overture Maps and open elevation tiles, baked for the bay from Carmel to Santa Cruz.
- **Real motion.** MST and Santa Cruz Metro buses move where they are. Santa Cruz BCycle docks fill and empty with the live station list. Aircraft around Monterey Regional and vessels on the bay come from the worldwide feeds.
- **Real conditions.** Sun, moon, cloud, rain, fog, visibility and wind shape the scene. The 48-hour forecast, precipitation radar and air quality follow the same live feeds. The weather is the METAR at KMRY, filled in by Open-Meteo. The bay in the model rises and falls with the NOAA tide gauge at Monterey.
- **Water.** NOAA tide and harbor water temperature, NDBC and MBARI buoys, CeNCOOS readings at the Aquarium intake, OA1 and M1, USGS river gauges, and California beach postings and bacteria samples.
- **A city that notices things.** Rules read across sources: an NWS warning, gusts at KMRY, high surf, a high tide, a beach posting, a satellite fire detection, a US holiday. Each note says whether it is observed and what it rests on.
- **Roads and landmarks.** Caltrans District 5 lane closures sit on the map. The Monterey Bay Aquarium, Cannery Row, Fisherman's Wharf, Lovers Point, Point Pinos Lighthouse, Elkhorn Slough, the Santa Cruz Wharf and the Beach Boardwalk are marked as venues. Satellite fire detections appear when a pass sees one inside the bay. Safecast is watched and drawn only if a current local reading appears.
- **Also:** search, saved views, weather and time previews, playback, ambient mode, source health.

Every item shows its source, its age, and whether it is *observed, estimated, scheduled, historical* or *simulated*.

## Run it

Needs Node 22.12 or newer. Node 20.19 and later 20 releases also work.

```sh
git clone https://github.com/twinfile/living-monterey-bay && cd living-monterey-bay
npm install
npm run bake      # needs uv; builds the map from the Northern California OSM extract
npm run build
npm start         # http://localhost:8787
```

`.env.example` already sets `CITY=monterey-bay`. Tide, buoys, CeNCOOS, USGS, beach samples, MST, Santa Cruz Metro, BCycle and Caltrans need no key. `npm run dev` gives hot reload on port 5173.

The bake needs [uv](https://docs.astral.sh/uv/), several GB of disk, and a few minutes. All of it runs on Linux and macOS, and on Windows inside WSL.

**Deploy it** on a small server with Docker and Cloudflare: [docs/DEPLOY.md](docs/DEPLOY.md).

## How it works

```
 public sources ──► adapters ──► store ──► one shared stream ──► browser
                       │           ├──► rules ──► observations
                       │           └──► SQLite history
 OSM · Overture · elevation ──► bake ──► compressed tiles ──► browser
```

Three.js with hand-written shaders, one Node process, SQLite, server-sent events. Everything about this place is in `cities/monterey-bay/`. `cities/boston/` and `cities/seattle/` stay as engine references. Details: [ARCHITECTURE.md](ARCHITECTURE.md), [writing an adapter](docs/ADAPTERS.md).

## Data

The records live in `cities/monterey-bay/registry/` and `registry/engine.json`. Probe one with `CITY=monterey-bay npm run probe -- '<id>' 10`.

Monterey Bay feeds in use: weather at KMRY, the 48-hour forecast, radar, air quality, NWS alerts for Monterey and Santa Cruz counties, storm reports from MTR, the Monterey tide, NDBC and MBARI buoys, USGS water gauges, CeNCOOS water quality, California beach samples, MST and Santa Cruz Metro vehicles, Santa Cruz BCycle, Caltrans District 5 lane closures, FIRMS fire detections, a Safecast watch, NOAA space weather, US holidays that apply in California, and mapped landmarks.

Worldwide feeds: aircraft, ships, Open-Meteo, sky, earthquakes and iNaturalist.

Privacy: no named people, no 311 street addresses, no camera video.

## Other cities

A city is one folder, `cities/<id>/`. To start yours, follow [docs/NEW_CITY.md](docs/NEW_CITY.md). The engine default remains Boston when `CITY` is unset; this fork sets Monterey Bay in `.env.example`, the Dockerfile and Compose.

Keep the OpenStreetMap attribution with the tiles. The default aircraft feed is for personal, non-commercial use.

About still shows **Built on Living Boston** and **Part of Living World**. That credit is how people find the other places.

## Using it

Drag to pan, right-drag to turn and tilt, scroll to zoom. On touch, pinch and twist. Click anything; double-click a vehicle to ride along.
`/` search · `L` layers · `P` places · `T` time and playback · `M` ambient · `H` hide interface · `?` about

## Known limits

- Building heights come from mapped values or from the kind of building. Trees, lit windows and some street detail are stylized.
- Tide is the NOAA gauge at Monterey Harbor, not a survey of every beach.
- OA1 pH stuck near 9.4 and M1 salinity near 5 psu are omitted as implausible. Beach Watch dump samples can lag the live sensors.
- BCycle docks in this feed are in Santa Cruz and at UCSC. The Monterey Peninsula has none.

## Development

`npm test` · `npm run typecheck` · `CITY=monterey-bay npm run probe -- 'tide|ndbc|cencoos|usgs|beach|mst|scmtd|bike|caltrans' 20`

Code is [MIT](LICENSE). Data keeps its own licenses. Not affiliated with or endorsed by NOAA, MBARI, the Monterey Bay Aquarium or any data provider. Not for navigation, safety or swimming decisions.
