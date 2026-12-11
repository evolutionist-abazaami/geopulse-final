# Legacy dependency migration status

The active app uses Supabase Auth directly, calls its configured AI providers
from Edge Functions, and builds without hosted-platform plugins. The active
functions and migrations are under `supabase/`.

The `geopulse-migration/` copies are historical snapshots. For current
deployments, use the active `supabase/functions/` and `supabase/migrations/`
directories and the environment-variable list in `.env.example`.

The frontend is a static Vite SPA. `npm run build` emits `dist/`; configure the
hosting provider to rewrite application routes to `/index.html`.
