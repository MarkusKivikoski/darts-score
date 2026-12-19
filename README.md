# 🎯 Darts Score Tracker

Score an X01 game (501/401/301/201 or a custom start) throw by throw, for any
number of players. Choose the out-rule (**single / double / master out**), and
it enforces bust logic and offers **checkout suggestions** for the shortest
legal finish. Supports **legs and sets** match formats with rotating throw
order, and a per-player running total and history.

Everything runs in the browser and is saved in `localStorage` — a reload or a
locked phone doesn't lose the game.

Split out of the [toolbox](https://github.com/MarkusKivikoski/toolbox) repo.

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # vitest (domain logic + storage)
npm run lint
npm run build    # static export to out/
```

## Deploy

`.github/workflows/deploy.yml` builds the static export and deploys `out/` to
Netlify on every push to `main` (and a preview for each pull request). It
needs two repository secrets:

- `NETLIFY_AUTH_TOKEN` — a Netlify personal access token
- `NETLIFY_SITE_ID` — the site's API ID (Site configuration → Site details)

Keep the Netlify site **not** linked to the Git repo, so Actions is the only
source of deploys.
