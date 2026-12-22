# Karata Mind Game
Open index.html in a modern browser. No build or server required. Progress is stored locally when browser storage is available.

## Prototype milestones
1. Track the Balls and mobile layout
2. Follow the Gold and 60 stages per game
3. Rewards, retries and playtesting on phones

See [design](Concept.md) and [map](Mind-Map.html). The original six-week plan is background only. The prototype targets three working days, subject to testing.

Run node test.cjs for scripted gameplay checks using simulated controls and board coordinates. For phone testing, check the smallest numbered targets on Gold 60, pause during motion, and confirm progress after reopening the same browser and file. Slow practice becomes available after three consecutive misses.

Track the Balls starts with a two-second preview. Every object moves continuously until selection, with no manual pause. Cancel ends an attempt without a penalty. Follow the Gold retains its pause control. Existing level progress carries over.

Use the level range menu to browse six levels at a time. Track the Balls scales from 4 to 19 objects and 1 to 6 targets. Both modes progress from 10 to 39 seconds. play-v4.html is a standalone snapshot with the script embedded.

## Version 5
Open play-v5.html for a standalone copy, or index.html alongside game.js. Existing karata1 saves continue on the same browser and origin. The daily challenge alternates modes at local midnight. The first qualifying win adds two tokens. Practice and cancelled games do not affect the streak. Sunset and Amethyst unlock at three and ten distinct stars. Music, effects and vibration are opt-in. Haptics require browser support.

## Version 6
Open play-v6.html to play offline. Players share a local ranking, with separate saves per browser origin. Player 1 inherits the original save. Survival gives one life and eight seconds to confirm each pick. A clear earns 100 points, 10 extra per prior round, and 2 per remaining tenth of a second rounded up. Scores are saved after each clear. Survival leaves regular progression untouched. The WhatsApp draft includes the local best and, on HTTPS, the game URL. No scores are uploaded automatically.

## Version 7 · Online beta
Run Node 26 with `node server.cjs` and open http://127.0.0.1:3000. The server serves the game and its API. Run `node test.cjs` and `node test-server.cjs` for offline and database checks. Opening index.html directly still supports offline play.

Use Ranked Gold to create a public handle and store the generated private key in a password manager. The key is the only login credential. There is no reset flow. Sign out before sharing your device. Back up player replaces the account's previous snapshot. Restore copy creates a new local player. Existing saves from other origins stay in those browsers. Ranked scores are independent of uploads.

For a shared deployment run one server instance behind HTTPS with HOST=0.0.0.0, PORT set by the host and DB_PATH pointing to a private persistent volume. Back up SQLite separately. Serve only the server's allowlisted assets. Static previews cannot run the online features. Set rate limits at the proxy, particularly for account creation. Built-in request limits use the socket address and may group users behind a proxy.

A challenge link looks up a player's current best. Play is asynchronous. Each correct round adds 100 points plus 10 for each preceding clear. Server timing allows two seconds beyond the eight-second choice countdown for latency. The server checks swaps, answer, timing and ticket reuse. Clients can still automate visible moves. Treat these as casual rankings only.
