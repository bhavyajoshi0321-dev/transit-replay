# Transit Replay
A static TypeScript transit schedule explorer for Bhavya Joshi. All routes, geography, schedules and delays are original fictional fixtures, not real transit data or live tracking. Positions use equal-time interpolation between schematic stops; simulated delays shift departure times without changing trip duration. Headways are mean consecutive departure gaps across the fixture, not observed service reliability.

## Run
Serve `dist/` using `python -m http.server 8000 --directory dist` and open http://localhost:8000. No network dependencies at runtime. To rebuild: `npm install && npm test` (Node 22). Deploy the `dist` directory to any static host; no environment variables needed.

## Controls
Use the timeline slider (arrow keys, Home, End), play/pause, route selector, delay toggle and reset. Times after midnight retain the original service day with a +1 day label. Select No routes to inspect the empty state.

## Tests
`npm test` compiles TypeScript and runs model tests. Optional browser checks: install Python Playwright and Chromium, serve dist on port 8765, then run `python tests/browser.py`. The local model tests passed (3/3); browser navigation was blocked by the execution environment, so browser checks are unverified. CI configuration is included but has not run remotely.
