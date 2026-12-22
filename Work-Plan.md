# Karata Mind Game · Work plan
[Design brief](Concept.md) · [Mind map](Mind-Map.html)

**Goal** — Deliver a playable phone beta with two modes, six levels each, persistent rewards and visual changes after every three misses.

**Planning assumption** — One full-time developer with part-time design and testing support. Allow roughly six weeks to beta, then schedule release based on testing and store review. This estimate assumes local saves, original lightweight art and no accounts, ads or purchases.

## Week 1 · Prove the challenge
- Designer sketches Home → Level Select → Preview → Play → Pick → Reveal → Results. Include locked, completed and retry states.
- Developer prototypes four moving marbles and four swapping cups. Try Flutter with Flame for a shared Android and iOS codebase. Confirm device targets and engine after the prototype.
- Test with five people. Ask each to explain the goal and play unaided.
- **Exit** — At least four can complete the interaction without coaching. Review confusing movement before adding content.

## Week 2 · Build both games
- Implement stable object identities, seeded motion, collision handling, swap paths, pause and resume, selection and reveal.
- Add a debug replay that displays target paths. Test 100 seeds per mode against the recorded answer.
- **Exit** — Every answer matches the tracked identity. No objects leave the board or fully hide one another in test runs.

## Week 3 · Add levels and variety
- Designer supplies 12 base object families, alternate looks, contrast-safe palettes and reward icons.
- Developer moves level settings into editable data. Add persistent loss counters, rotation and fresh movement on every attempt.
- **Exit** — Play through all 12 levels. Verify trials 3, 4, 6 and 7, including a restart after loss 3 and a level transition after using alternate art.

## Week 4 · Connect progress and personality
- Implement the token wallet, level locks, first-clear stars, points, replay rewards and local save recovery.
- Add outcome-specific banter, practice, accessible feedback and settings. Show the token cost before every unlock.
- **Exit** — A player can reach the end of either path without paying or replaying a win. Double taps and restarts cannot duplicate rewards or charges.

## Week 5 · Test on phones
- Test small and large screens, interruptions, offline play, muted audio and color-independent cues. Measure frame pacing on the slowest supported device.
- Run a second playtest. Record first-round comprehension, wins by level, missed taps, retry choices and reactions to the jokes with participant consent.
- **Exit** — Resolve tracking ambiguity, frustrating difficulty spikes and repeated or unwelcome jokes. Confirm that players notice the fourth-trial change.

## Week 6 · Prepare the beta
- Fix blockers, rerun regression tests and create signed test builds for the selected platforms. Prepare an icon, screenshots, onboarding and feedback form.
- Check save upgrades, permissions, asset rights, privacy disclosures and distribution account access. Document known issues and rollback steps.
- **Exit** — Clean installation and update both pass. Testers can complete both paths offline. Review beta feedback before authorizing public release.

## Regression checklist

- [ ] A new profile has both first levels open and zero tokens.
- [ ] A first win pays 100 points, one star and one token. A replay pays points and a token without another star.
- [ ] Opening a level twice costs one token in total. A balance alone cannot bypass a prerequisite.
- [ ] Three losses switch the next look. Six switch it again. A win resets the count.
- [ ] Switching modes, restarting, cancelling and practising preserve the correct counters.
- [ ] A new level always changes the object family. Palette fallback remains readable.
- [ ] A wrong answer shows both the guess and the correct target. Banter can be disabled.
- [ ] A final-level win pays normally and offers replay or the other mode.

## After beta

Prioritize daily seeded challenges and personal records first. Add cosmetic token spending once the team sees actual balances. Estimate online challenges and rankings separately because they need shared data, abuse controls and privacy review. Prototype one additional mode at a time.
