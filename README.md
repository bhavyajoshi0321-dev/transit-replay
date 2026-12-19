# Transit Replay

A no-backend TypeScript railway replay by Bhavya Joshi. All geography, schedules and delays are synthetic. This is a simulation, not live tracking.

## Try it in 20 seconds

1. Open [the demo](https://bhavyajoshi0321-dev.github.io/transit-replay/) and select **Past midnight**.
2. Select **Junction** on the map or in the station menu. The departure board shows the Harbor line's 00:10 planned departure slipping to 00:17 in the simulation.
3. Press Play or move the timeline to follow the trains. Switch off simulated delays to see the planned movement instead.

The map stations and the matching station menu are keyboard-accessible; the timeline also supports arrow keys, Home, and End. Times after midnight explicitly stay on the previous service day's clock as **+1 day**.

## Run and test

- `npm ci && npm test` builds TypeScript and checks interpolation, after-midnight service time, empty service, and delay math.
- `python -m http.server 8000 --directory docs` serves the GitHub Pages build. No runtime network dependencies.
- Browser tests: install Python Playwright and its Chromium (`pip install playwright`, then `python -m playwright install chromium`), then run `python tests/browser.py`. The test runs its own local server and checks core interactions at desktop and mobile widths. Set `TRANSIT_BROWSER=chrome` to use installed Chrome.
- Copy updated files from `dist/` into `docs/` when shipping to GitHub Pages.

## Model and tradeoffs

The fixture interpolates equal time between schematic stations, not transit-grade GPS distances. Injected delays shift the origin time without changing trip duration. Headways are mean gaps across this fixture and are not observed service reliability. The full-timetable comparison is collapsed so the map and departure board stay the first task.
