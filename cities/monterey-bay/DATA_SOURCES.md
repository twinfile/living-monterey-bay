# Data sources

Generated 2026-12-22 20:28 UTC by `npm run registry` from the registry files. Do not edit by hand; edit the registry.

**33 sources investigated.** 30 integrated with no credentials, 3 integrated but waiting for a key, 0 baked into the city, 0 verified but not integrated, 0 restricted by terms or access, 0 unavailable, 0 rejected.

Classes: *live*, *near-real-time*, *scheduled*, *historical*, *static*, *simulated*. "Age" is how old the newest observation was when we last heard from the source. Full fields (endpoints, limits, licenses, caveats) are in the registry files and in the app under data sources.

## Waiting for a key

| Source | What it adds | To activate |
|---|---|---|
| Birds | JSON | EBIRD_API_KEY |
| AIS Stream | AIS position and static messages over websocket | AISSTREAM_API_KEY (free at aisstream.io) |
| AISHub data exchange | Latest vessel positions JSON | AISHUB_USERNAME (run and share an AIS receiver) |

## Integrated (29)

| Source | Provider | Class | State | Age | Response | License | Known limitations |
|---|---|---|---|---|---|---|---|
| [AirNow monitoring sites](https://docs.airnowapi.org/docs/HourlyDataFactSheet.pdf) | EPA AirNow | near-real-time | – | – | – | US Government work, public domain | Preliminary AirNow values, not regulatory AQS data. A listed site is drawn only when the hourly file has a pollutant reading newer than 6 h… |
| [AQI, pollutants and UV](https://docs.airnowapi.org/) | EPA AirNow file + CAMS via Open-Meteo | near-real-time | – | – | – | US Government work, public domain; CAMS via Open-Meteo CC B… | Official AQI is area-wide; concentrations are modelled. Station readings are a separate feed. |
| [Live aircraft positions (adsb.fi, fallback adsb.lol)](https://github.com/adsbfi/opendata) | adsb.fi / adsb.lol | live | – | – | ~0.2 s HTTP, position a… | adsb.fi: personal, non-commercial use, must cite and link a… | PIA, LADD, military, government, police, medical and unowned rotorcraft are withheld. Private aircraft carry a salted id and no registratio… |
| [Public holidays](https://date.nager.at/api) | Nager.Date | scheduled | – | – | – | Nager.Date public holiday API; credit Nager.Date | A calendar of public holidays, not a local events listing. |
| [Bay landmarks](https://www.openstreetmap.org/) | OpenStreetMap locations | static | – | – | – | Locations from OpenStreetMap (ODbL) | Points only. No live occupancy or ticket feed. |
| [Earthquakes](https://earthquake.usgs.gov/fdsnws/event/1/) | USGS | live | – | – | 0.29 s | US Government work, public domain | Small events can appear hours later, after review. |
| [FIRMS fire detections](https://firms.modaps.eosdis.nasa.gov/) | NASA FIRMS | near-real-time | – | – | – | NASA FIRMS public data; credit NASA FIRMS | Satellite hotspots, not confirmed fires. Low-confidence hits are dropped. |
| [Wildlife seen in the last 48 h](https://api.inaturalist.org/v2/docs/) | iNaturalist | near-real-time | – | – | 0.69 to 1.2 s | per observation, mostly CC BY-NC | People excluded by taxon. Positions rounded to 100 m, obscured ones to 0.1 degree and kept obscured. No observer names; photos only when CC… |
| [Safecast air](https://safecast.org/) | Safecast / Blues Airnote | near-real-time | – | – | – | Safecast ingest CC BY-NC; Airnote CC0 | Pins appear only when a PM reading inside the city is newer than 14 days. The public Safecast ingest dump ends in July 2024; recent devices… |
| [Safecast radiation](https://api.safecast.org/) | Safecast | live | – | – | – | CC0 | Pins appear only when a reading inside the city is recent. A city that rejects this source replaces the record. |
| [Caltrans District 5 lane closures](https://cwwp2.dot.ca.gov/documentation/lcs/lcs.htm) | Caltrans Commercial Wholesale Web Portal | live | – | – | – | Caltrans CWWP2 open data; credit Caltrans | Planned and current lane closures, not CHP collisions. The district file is about a megabyte. |
| [Buoys and coastal stations](https://www.ndbc.noaa.gov/docs/) | NOAA NDBC | live | – | – | – | US Government work, public domain | Wave height is not always in the latest-obs row; the adapter then reads the station file. MEYC1 is skipped as the tide gauge. |
| [Asteroid close approaches](https://ssd-api.jpl.nasa.gov/doc/cad.html) | NASA JPL CNEOS | scheduled | – | – | 0.36 to 0.64 s | US Government work, public domain | Sizes are a range inferred from brightness. |
| [Kp, aurora, flares, solar wind](https://www.swpc.noaa.gov/products) | NOAA SWPC | live | – | – | – | US Government work, public domain | Aurora notices use the city's Kp threshold. Products may arrive as objects or as arrays of arrays. |
| [Moon, planets, meteor showers, eclipses](https://www.imo.net/) | Computed (Meeus; JPL approximate elemen… | scheduled | – | – | – | own computation | Moon 0.02 degree, planets a few arcminutes; planet magnitudes rough. |
| [Satellites overhead and ISS/Tiangong/Hubble passes](https://celestrak.org/NORAD/documentation/gp-data-formats.php) | CelesTrak + local SGP4 | live | – | – | 0.46 to 3.8 s | free, credit CelesTrak (as commonly published by the provid… | Basis is estimated. Near-Earth orbits only. Elements refreshed every 6 h (limit 1 per 2 h). Reboosts shift passes by seconds to minutes unt… |
| [Monterey-Salinas Transit](https://mst.org/developer-resources/) | Monterey-Salinas Transit | live | – | – | – | MST public GTFS-realtime; credit Monterey-Salinas Transit | Vehicles older than 10 minutes are dropped. Route names come from the static GTFS zip. |
| [Santa Cruz BCycle docks](https://santacruz.bcycle.com/) | Santa Cruz BCycle | live | – | – | – | BCycle GBFS; credit Santa Cruz BCycle | The Monterey Peninsula has no BCycle docks in this feed. |
| [Santa Cruz Metro](https://developer.scmetro.org/) | Santa Cruz Metropolitan Transit District | live | – | – | – | SCMTD public GTFS-realtime; credit Santa Cruz Metro | Vehicles older than 10 minutes are dropped. Route names come from the static GTFS zip. |
| [Open Waters AIS](https://openwaters.io/api/ais/) | Open Waters | live | – | – | median 40 s, 90% under … | Free personal use, beta, no SLA. Volunteer-receiver data CC… | Depends on volunteer receivers near the harbor; one station supplies most positions. Aids to navigation and base stations are dropped. Boat… |
| [Beach postings and bacteria samples](https://publish.data.ca.gov/dataset/beach-water-quality-postings-and-closures) | California State Water Resources Contro… | near-real-time | – | – | – | Open Data Commons Attribution License | The open-data dump is not a live Beach Watch feed. Samples older than 21 days and closed advisories older than 30 days are omitted. County-… |
| [CeNCOOS water quality: aquarium intake, OA1 and M1](https://erddap.cencoos.org/erddap/index.html) | CeNCOOS, MBARI and Monterey Bay Aquarium | live | – | – | – | CeNCOOS / MBARI / Aquarium open data with attribution | OA1 and M1 drop individual sensors as NaN; the last finite value in two days is used. ERDDAP's published OA1 time_coverage_end can lag the … |
| [Monterey tide and harbor water temperature](https://api.tidesandcurrents.noaa.gov/api/prod/) | NOAA CO-OPS | live | – | – | – | US Government work, public domain | Preliminary data, before NOAA's quality review. |
| [USGS river and water-quality gauges](https://api.waterdata.usgs.gov/ogcapi/v0/) | USGS Water Data | live | – | – | – | US Government work, public domain | Dissolved oxygen, turbidity and water temperature at some sites last reported in 2025; those stale readings are dropped. |
| [Current weather at the city's centre](https://open-meteo.com/en/docs) | Open-Meteo | near-real-time | – | – | – | CC BY 4.0, non-commercial free tier | A weather model, not a station: readings are marked estimated. A city with its own weather service replaces this feed with one of the same … |
| [Daily climate normals](https://www.rcc-acis.org/docs_webservices.html) | NOAA ACIS | historical | – | – | – | US Government work, public domain | Skipped when the city file has no normals station. |
| [Hourly and daily weather forecast](https://open-meteo.com/en/docs) | Open-Meteo | near-real-time | – | – | – | CC BY 4.0, non-commercial free tier | A weather model, not a station. Station climate history is added when the city names a climate station. |
| [NEXRAD composite frames](https://mesonet.agron.iastate.edu/ogc/) | Iowa Environmental Mesonet | live | – | – | – | NOAA data public domain; IEM asks for credit | Composite reflectivity, not a local warning product. |
| [Storm reports](https://mesonet.agron.iastate.edu/lsr/) | Iowa Environmental Mesonet | live | – | – | – | US Government work, public domain | Preliminary local storm reports. Skipped when the city names no storm offices. |
| [Weather watches and warnings](https://www.weather.gov/documentation/services-web-api) | National Weather Service | live | – | – | – | US Government work, public domain | Civil and AMBER messages are excluded. A city with its own alert feed replaces this one by the same name. |
