# RAIDER EDGE

See what to bring back from your next ARC Raiders run. Pick a workshop upgrade, check what’s missing and tap a material for loot hints. Built for the 2560 × 720 Corsair XENEON EDGE, it also works in a Windows browser on a second monitor.

[**Download for Windows**](https://github.com/Kronnartist/Raider-EDGE/releases/latest/download/Raider-EDGE-Windows.zip) · [Five full-size screenshots](https://github.com/Kronnartist/Raider-EDGE/releases/latest/download/Raider-EDGE-Screenshots.zip) · [Report a problem](https://github.com/Kronnartist/Raider-EDGE/issues)

![Speranza workshop showing two missing Motors and two missing ARC Circuitry for Refiner 3](docs/01-workshop.png)

All screenshots show the app with sample counts. Your installation starts without a linked account.

## Get started on Windows

1. Install [Node.js 24 or newer](https://nodejs.org/). No npm install is needed.
2. Extract the Windows ZIP to a writable folder and double-click **Start Raider EDGE.cmd**. Leave the minimized helper running. The first launch downloads the public catalog from ARC Tracker.
3. Use the [browser dashboard](http://127.0.0.1:8793/widget) or add an **iFrame** widget in iCUE on your XENEON EDGE. Set its URL to `http://127.0.0.1:8793/widget` and expand it to fill the display.
4. Choose **Speranza** and select an upgrade. Track quantities manually in that browser or connect ARC Tracker below.

To stop the helper, close its console window. If the browser opens too early, refresh after a few seconds. If the catalog stays empty, check your internet connection and run `node server.cjs` from the extracted folder with the previous helper closed to see any errors.

## Optional ARC Tracker sync

Open [Connect](http://127.0.0.1:8793/connect) in a regular browser on the same PC. Use your own app key from [ARC Tracker’s developer dashboard](https://arctracker.io/developers/docs) and a personal key from Settings → Developer Access with `stash:read` and `hideout:read`. Keep both private. If you don't have access to keys, manual tracking works without them.

- Import once or enable automatic updates every five minutes while the helper runs. Data is only as current as your ARC Tracker account. The helper reads from ARC Tracker and does not connect directly to Steam or the game.
- The stash view covers tracked materials and collectibles. Supported upgrades include Refiner, Research Station, Utility Station, Gear Bench, Medical Lab and Scrappy. Open **Completed** to review finished tiers. Having enough materials alone doesn't mark a tier complete.
- The helper listens on this PC only. Imports stay in memory. Automatic sync saves keys encrypted with Windows DPAPI for the current user under `%LOCALAPPDATA%\Raider EDGE`. Use **Disconnect** to remove saved keys. Manual progress uses browser storage, so iCUE and a separate browser can have different manual counts.
- Internet access is needed for catalog updates, icons and sync. The public catalog is cached locally and refreshed daily.

## Explore the dashboard

### Where to find

Tap a material, then **Where to find** for loot categories, specific tips where available, crafting or recycling sources when listed, and an ARC Tracker link. Loot hints do not guarantee a spawn.

![Motor details with loot suggestions and the amount still needed](docs/02-finder.png)

### ARC

Focus on one upgrade and see how much of each material you have.

![ARC layout showing Research Station progress](docs/03-arc.png)

### Topside

Filter the quest directory by location before choosing where to go.

![Topside quests filtered to Dam Battlegrounds](docs/04-topside.png)

### Stash

Search your imported materials without leaving the widget.

![Stash with sample quantities](docs/05-stash.png)

## Run from source

On Windows with Node.js 24+, run `node server.cjs`. To test, first run `node catalog.cjs`, then `node test.cjs`, `node sync-test.cjs` and `node verify.cjs`. The display checks use Chrome.

Unofficial fan project. Game data and icons are served by [ARC Tracker](https://arctracker.io/). RAIDER EDGE is independent of Embark Studios, ARC Tracker and Corsair. All trademarks and artwork belong to their respective owners.
