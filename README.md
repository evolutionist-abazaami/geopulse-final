# GeoPulse

GeoPulse is a geospatial environmental monitoring application. It combines
satellite measurements, weather observations, geocoding, and
model-generated explanations while keeping measurement provenance explicit.

## Data flow and provenance

- **Location search:** place names and coordinates come from an explicit
  Nominatim/OpenStreetMap search. Returned GeoJSON boundaries are used for
  map outlines and polygon-based analysis; results without a boundary are
  explicitly point locations. No model-generated coordinates or environmental
  search findings are accepted. Nominatim is a community service with a strict
  usage policy and no application-wide rate limit in this prototype; see
  [`docs/DATA_SOURCES.md`](./docs/DATA_SOURCES.md) before increasing traffic.
- **Live location sharing:** browser location tracking starts only after the
  user selects **Share my live location** and grants browser permission. While
  sharing is on, the map follows the device location and the latest coordinates,
  reported accuracy, and capture time are included with AI assistant requests.
  Location is held in page memory, not saved to the user's account, and is
  cleared when sharing is stopped or the page is reloaded.
- **Satellite measurements:** `analyze-satellite` requests Sentinel-2 MSI L2A
  statistics for studies starting on or after June 23, 2015. Older study
  periods use the date-appropriate Landsat Collection 2 Level-2 collection
  (TM, ETM+, or OLI-TIRS) through Google Earth Engine. Historical Landsat
  statistics require an Earth Engine-enabled Google Cloud project and a
  service account; Sentinel-2 continues to use the Copernicus Data Space
  credentials. The earliest supported Landsat Level-2 date is August 1982.
  The selected sensor is reported with the results; cross-mission comparisons
  are identified rather than presented as same-sensor measurements. The AOI is
  approximately 11 km across (±0.05° around the selected point), or uses the
  supplied selected boundary, aggregated on a 128×128 statistics grid.
  Boundary results are regional aggregates, not fine-grained affected-area
  maps. Sentinel-2 scenes are limited to 60% cloud
  coverage; Landsat cloud and quality flags are masked at the pixel level.
  Sentinel-2 SCL classes 3, 8, 9, and 10 are masked; Landsat Collection 2
  fill, dilated cloud, cirrus, cloud, shadow, and snow QA flags are masked.
  Landsat surface-reflectance scale and offset are applied before computing
  spectral indices.
- **Measured versus generated output:** NDVI, NDWI, NBR, valid-pixel ratio,
  change, and sampled temporal values come from satellite statistics. Future
  projections and R²-derived confidence are disabled pending independent
  validation. When measurements are unavailable, numeric satellite fields
  are null.
  Groq-generated narrative is separately identified; its percentages and
  index-like values are checked against measurements, retried once, and
  replaced with a deterministic summary if mismatches remain.
- **Narrative model availability:** `analyze-satellite` rotates to another
  configured Groq model when a model ID is unavailable. Keep its model list
  aligned with Groq's active model catalog as models are deprecated.
- **Visualizations:** `generate-visualization` prefers source-backed Sentinel
  Hub imagery. Gemini can produce prompt-based illustrations only when a
  caller explicitly opts in; they are not satellite measurements.
  Classification and pixel-wise change-detection maps are rejected while
  those analysis methods are disabled, rather than generated as illustrations.
  The PDF report generator opts out, and creates its tables and measured NDVI
  chart locally from analysis results.
- **Weather and alerts:** `ingest-weather` stores Open-Meteo observations and
  the returned daily data. Open-Meteo `current.rain` is the preceding-interval
  value, not a daily accumulation. Thresholds can use `daily_rain_sum` to read
  the matching date's `daily.rain_sum`. Hazard evaluation skips provider
  observations older than 90 minutes or whose timestamp cannot be verified;
  repeat alerts are emitted only after a fresh reading clears and later
  re-triggers the threshold. This freshness limit is an initial engineering
  default, not a validated operational standard.
- **Sharing:** Shared reports are retrieved through the restricted
  `get_shared_report` RPC, which returns only active, unexpired reports.

Analysis constants and the corresponding test coverage are summarized in
[`docs/PAPER_CLAIMS.md`](./docs/PAPER_CLAIMS.md). No manuscript document was
included in this repository snapshot, so that ledger is a code-based reference,
not a completed sentence-by-sentence manuscript audit.

The code-based scientific methods review and staged path to research,
operational advisory, and public-safety readiness are documented in
[`docs/SCIENTIFIC_METHODS_AND_SYSTEM_ASSESSMENT.md`](./docs/SCIENTIFIC_METHODS_AND_SYSTEM_ASSESSMENT.md)
and [`docs/REQUIREMENTS_AND_DELIVERY_ROADMAP.md`](./docs/REQUIREMENTS_AND_DELIVERY_ROADMAP.md).
The standalone expert methods dossier is at
[`docs/GEOPULSE_EXPERT_METHODS_DOSSIER.md`](./docs/GEOPULSE_EXPERT_METHODS_DOSSIER.md).
The selected Ghana research pilot has a draft, partner-reviewable requirements
register at [`docs/GHANA_VEGETATION_CHANGE_PILOT.md`](./docs/GHANA_VEGETATION_CHANGE_PILOT.md).

## GIS import and export

The map's Import GIS Data tool supports the following formats:

| Format | Import | Export | Notes |
|---|---|---|---|
| Shapefile (`.zip` or `.shp` plus sidecars) | Yes | Yes, as ZIP | ZIP archives must contain one `.shp`. Include matching `.dbf` and `.prj` files; `.prj` is required for projected coordinates. |
| GeoJSON (`.geojson`, `.json`) | Yes | Yes | Imported point, line, and polygon geometries are retained and displayed. |
| KML / KMZ (`.kml`, `.kmz`) | Yes | KML | KMZ import reads a KML document from the archive. |
| CSV | Yes | Yes | Import needs latitude/longitude columns or a WKT geometry column. |
| GeoTIFF (`.tif`, `.tiff`) | Yes | Yes, map export | Imported supported rasters are displayed as map overlays. Browser import currently supports EPSG:4326, EPSG:3857, EPSG:4269, and WGS84 UTM rasters; unsupported CRS or pixel formats produce an error. |

The GeoTIFF export captures the current flat, north-up map view as a
georeferenced EPSG:3857 RGB raster, suitable for adding as a raster layer in
QGIS, ArcGIS, and other GIS software. GeoTIFF import is for map visualization;
it converts raster pixels to an image overlay and does not expose pixel values
for analysis. GeoPackage, Esri File Geodatabase, CAD formats, and remote GIS
services are not currently supported as direct file imports or exports.

## Environment variables

Set values in the appropriate Supabase project settings and local frontend
environment. Never commit `.env` files or secret values.

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` or `VITE_SUPABASE_PUBLISHABLE_KEY` | Public Supabase client key |
| `VITE_ENABLE_DEMO_RECORDER` | Optional demo recorder feature flag |
| `VITE_MAP_STYLE_URL` | Optional MapLibre style URL (defaults to OpenFreeMap Liberty) |
| `VITE_TERRAIN_TILE_URL` | Optional Terrarium DEM tile URL |

### Supabase Edge Functions

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Public key used by the assistant function's Supabase client |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side database access for Edge Functions |
| `GROQ_API_KEY` | Generated analysis, assistant, and hazard narratives |
| `SENTINELHUB_CLIENT_ID` | Sentinel Hub client credentials for measured imagery/statistics |
| `SENTINELHUB_CLIENT_SECRET` | Sentinel Hub client credentials for measured imagery/statistics |
| `EARTH_ENGINE_PROJECT_ID` | Google Cloud project registered for Earth Engine |
| `EARTH_ENGINE_SERVICE_ACCOUNT_JSON` | Service-account key JSON for server-side Earth Engine requests |
| `GEMINI_API_KEY` | Gemini-generated visualization fallback |
| `CRON_SHARED_SECRET` | Shared authorization value for scheduled Edge Function calls |

`CRON_SHARED_SECRET` must match the value stored in Supabase Vault. Rotate it
manually in Vault and the Edge Function configuration; do not generate or
include a replacement in source control.

## Local development

Requirements: Node.js/npm and Deno.

```sh
npm ci
npm run dev
```

Run the frontend smoke test and production build:

```sh
npm test
npm run build
```

Run Deno tests and type-check the Edge Function entry points:

```sh
deno test supabase/functions
deno check supabase/functions/ai-assistant/index.ts
deno check supabase/functions/analyze-files/index.ts
deno check supabase/functions/analyze-satellite/index.ts
deno check supabase/functions/evaluate-hazards/index.ts
deno check supabase/functions/generate-visualization/index.ts
deno check supabase/functions/ingest-weather/index.ts
deno check supabase/functions/process-search/index.ts
```

GitHub Actions runs the same Deno checks/tests and frontend smoke/build checks.

## Deployment

Apply migrations from `supabase/migrations/` and deploy the functions from
`supabase/functions/` using the Supabase CLI. Configure the environment
variables above before enabling scheduled jobs.

The `geopulse-migration/` directory contains historical migration artifacts;
the active functions and migrations are under `supabase/`.
