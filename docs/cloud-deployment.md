# Cloud deployment migration

Production is the static `/rogue-dice/` bundle inside the personal website's
existing Pages deployment. The standalone source and existing public history
stay in this repository. No private app data or deployment credential belongs here.

The current uncommitted runtime changes were compared against published assets:
app.js, engine.js, catalog.js, style.css and theme.css match. The site HTML has a
site-specific analytics include; the standalone build intentionally remains
independent of that tracker. The migration branch preserves existing code and
tests rather than introducing a feature.

From a fresh checkout: `npm ci --ignore-scripts`, `npm test`, `npm run build`.
The complete standalone bundle is `dist/`. The cloud workflow tests/builds and
returns that artifact; it does not deploy. Do not replace the full personal site
with this standalone directory. Site integration must preserve every other page
and the currently deployed site-only includes.

Production deployment stays disabled until isolated preview verification and
owner approval. Existing domains, site access policy, routes and analytics remain
unchanged. Roll back the entire Pages release using its recorded previous
deployment; this app stores run state in the browser and requires no live data
migration or reset.
