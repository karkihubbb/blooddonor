# BiratnagarBloodNetwork — Cinematic V2 Preview

This branch is an isolated design and build preview. The production `main` branch and the live Cloudflare Pages site are not changed by this work.

## Safety defaults
- The V2 app does not connect to Supabase unless `VITE_SUPABASE_STAGE=staging` is explicitly set.
- The production Supabase project URL is blocked by the V2 guard.
- Do not add production database credentials to preview deployments.
- Use a separate staging Supabase project and public anon/publishable key only if backend testing is required.
- Preview HTML is marked `noindex` to avoid competing with the live site's search listing.

## Build
- Node.js 20
- `npm install`
- `npm run build`

The `v2-cinematic` branch is included in the build-check workflow. It is not the production deployment branch.
