# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

LurkerSite (shown to users as "Plyd") is a Flask app with small React/TypeScript bundles that displays how long Discord users have played each game.

It only reads data. The sibling project [LurkerBot](https://github.com/Goyatuzo/LurkerBot) (usually checked out at `../LurkerBot`), a Kotlin Discord bot, tracks presence and writes everything to the shared MongoDB database. See [Shared database](#shared-database) for what that means here.

## Commands

The project targets Python 3.8 (`Pipfile`) and Node 14 with npm 6 (`package.json`).

```sh
# Backend
pipenv install --dev
FLASK_APP=web pipenv run flask run       # FLASK_APP is required; auto-detection fails
FLASK_APP=web pipenv run flask routes    # List all endpoints
pipenv run gunicorn -w=2 web.wsgi:app    # How production runs it (Procfile)
pipenv run pylint web

# Frontend: writes to web/static/dist, which is gitignored, so build before running the site
npm ci
npm run watch                            # Development build, rebuilds on change
npm run build-prod
npx tsc --noEmit -p .                    # Type check only
```

- `node-sass` 7.0.1 does not compile on recent Node versions (it fails on Node 22), which makes `npm ci` fail. If Node 14 isn't available, `npm ci --ignore-scripts` still lets webpack build every JS bundle, but `main.css` is not produced.
- There are no tests in either language. `npm test` fails because `jest` and `ts-jest` are not in `package.json`, even though `jest.config.js` and `.gitlab-ci.yml` refer to them.

### Database connection

`LURKER_SITE_DB` must hold a MongoDB connection string. `flask run` also loads it from a `.env` file; gunicorn does not.

`web/db.py` appends `&ssl=true&ssl_cert_reqs=CERT_NONE` to the value, so:

- The string must already contain a query string, e.g. `mongodb://user:password@host/?retryWrites=false`.
- The server must support TLS. The plain MongoDB in LurkerBot's `docker-compose.yml` does not work without changing `web/db.py`.

## Architecture

`create_app` in `web/__init__.py` registers every blueprint:

- `web/routes/`: HTML pages rendered from `web/templates/`. The user pages run their aggregations inline in `routes/user.py`.
- `web/api/`: JSON endpoints under `/api/time` and `/api/search`. The aggregation pipelines behind `/api/time/stats` and `/api/time/game` are in `web/api/stats/`, one module per graph.

The frontend is not a single-page app. Each entry in `webpack.config.js` becomes its own `<name>-bundle.js` that mounts onto an element in one template. To add one:

1. Add the entry to `webpack.config.js`.
2. Load it in the template's `scripts` block with `static_url_for('dist/<name>-bundle.js')`, which adds a cache-busting query string. Don't use plain `url_for`.
3. Pass server data to it through `data-*` attributes or inline globals. For example, `user-time.html` defines `userId` and `gameName`, which `js/apps/user-game-summary.tsx` declares as globals.

Response shapes are typed by hand in `js/models/`, so update them together with the Python endpoints. Newer components fetch with `react-query` and draw with `react-chartjs-2`; older ones are class components using `fetch` and Chart.js directly. jQuery and Fomantic UI come from a CDN in `root.html`.

The `user-time` bundle (`js/user/user-time.ts`) is still built, but no template loads it.

## Shared database

The database is `lurker-bot`. LurkerBot's Kotlin data classes define the schema, and nothing here validates it: field names are plain strings inside the aggregation pipelines.

- `game_time` (`TimeRecord` in LurkerBot): `userId`, `gameName`, `sessionBegin`, `sessionEnd`, and the nullable `gameDetail`, `gameState`, `largeAssetText`, `smallAssetText`.
- `discord_db_user` (`UserInDiscord`): `userId`, `username`, `discriminator`.
- `currently_playing`: exists, but this project does not read it.

When working with this data:

- The bot writes a new `game_time` document whenever a user's in-game status changes, so one sitting spans many documents. Always sum durations; never count documents as sessions.
- Durations are not stored. Every pipeline computes hours as `(sessionEnd - sessionBegin) / 3600000`.
- `gameType` is still referenced here, but LurkerBot does not write it.
- Timestamps come back as naive datetimes that represent UTC. Add the offset before sending them to the browser, as `get_feed` does. Date filters compare against a naive `datetime.now()`, so they are only exact when the server runs in UTC.
- Schema changes have to be made in LurkerBot first, with matching changes here.
