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

## Version 8 · Cloudflare Workers and Supabase
The cloud deployment uses the existing browser game and a new Worker. The Node server remains a separate local fallback. Only the generated public directory is uploaded as assets. Existing browser profiles are tied to their original origin. This release creates a fresh Supabase account store. It does not transfer V7 accounts, keys or ranked records.

1. Use a dedicated Free Supabase project. Run supabase/migrations/202612230001_karata.sql once in its SQL editor. Check the project exposes public tables through the Data API. Leave email confirmation enabled. Default test email delivery is restricted to team addresses.
2. Use a Workers Free account. In the Karata directory run node cloud/test.mjs and npx wrangler@4.173.1 login. Then run python3 cloud/publish.py in a private terminal. The script checks the build and account and prompts for the project URL and two keys from Supabase API settings. Verify the selected account before proceeding. Never commit credentials or include them in browser files.
3. Set the Supabase Auth Site URL to the HTTPS Worker URL. Start with a team email. Confirm registration, sign in, upload a save, restore it on a second device, complete a Ranked Gold round and verify the top 20. Configure a suitable SMTP provider before opening public registration.
4. Only the Worker has database access. Sessions stay in memory. Sign in again after expiry or reload. Cloud copies are manual. Leaderboard and friend challenges are asynchronous. Do not enable paid add-ons or cash prizes. Monitor free usage and keep independent backups.

The automated Worker test simulates Auth and the Data API. It does not verify email delivery or a hosted deployment.

## Version 12 · New games and rewards

Memory Grid, Find the Odd One and Sequence Master each have 60 levels. A win opens the next level automatically. Speed Challenge lasts 60 seconds. Every wrong tap removes two seconds. Reach ten correct picks to win. All four modes award 100 points and one token per win and count toward your win streak. Classic level stars and the ranked leaderboard stay separate.

Claim one daily reward per local calendar day. A consecutive week pays 1, 1, 2, 2, 3, 3 and 5 tokens. A missed day starts a new cycle. Badges are based on saved achievements and have no cash value. These local rewards use the device clock. Cloud backup and restore remain manual. Deploy the Worker and assets together so the backup validator preserves the new fields. No database migration is needed.

Run node test-arcade.cjs for the new game modes and reward checks, plus node test.cjs, node test-motion.cjs, node test-server.cjs, node test-online.cjs and node cloud/test.mjs.
