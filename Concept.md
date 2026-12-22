# Karata Mind Game
**Version 0.1 · Game design brief · 22 December 2026**

A portrait mobile game about keeping your eyes on a moving target. The player gets a fresh puzzle every round, a reward for every win and a cheeky rival who celebrates a comeback.

[Explore the mind map](Mind-Map.html) · [Open the work plan](Work-Plan.md)

## One round

1. Pick a mode and an unlocked level. Preview the objects, target count and reward.
2. Highlight the targets for two seconds with a glow and a ring. In the cup game, lift the correct cover to show the gold. Let beginners start when ready.
3. Fade the cues or lower the cover. Move the objects along continuous paths. Keep the timer outside the play area.
4. Freeze and number the positions. Tap to select, tap again to deselect, then confirm. No answer timer in the first release.
5. Reveal the actual targets alongside the guesses using rings, check marks and crosses. Show the reward or a playful line, then offer Next Level, Retry or Home.

## Two starting modes

**Track the Balls** takes inspiration from the 12.10.38 PM clip. Follow the highlighted objects after they blend in. A win requires the exact target set. Show partial accuracy even on a miss.

**Follow the Gold** takes inspiration from the 12.10.50 PM clip. Follow the cover hiding the gold through a series of swaps. Tap the final cover to win. The gold stays with its original cover throughout.

Use original artwork and generate fresh motion each round. Keep objects visually identical within a group once the cues disappear. Prevent full overlaps, teleports and ambiguous swaps. Save the movement seed for debugging.

## First six levels per mode

Proposed playtest settings. Each row gives the starting objects for two independent paths. Time measures movement only.

| Level | Track the Balls | Follow the Gold | Motion | Time |
|---|---|---|---|---|
| 1 | 1 of 4 marbles | 2 × 2 cups | Slow | 10 s |
| 2 | 1 of 6 stars | 2 × 3 hats | Slow | 12 s |
| 3 | 2 of 6 gems | 3 × 3 shells | Steady | 15 s |
| 4 | 2 of 8 bubbles | 3 × 4 baskets | Steady | 20 s |
| 5 | 3 of 10 coins | 4 × 4 gift boxes | Fast | 25 s |
| 6 | 3 of 12 planets | 5 × 5 treasure chests | Fast | 30 s |

Reserve longer 45–60 second challenges for players who choose them. Check tap sizes on small phones before shipping the 5 × 5 board.

## Three misses, fresh look

Count consecutive completed losses separately for each player, mode and level. Save progress across app restarts. A cancelled round gives no reward and leaves the count unchanged.

| Trial after uninterrupted losses | Example for Track level 1 |
|---|---|
| 1–3 | Aqua marbles |
| 4–6 | Amber buttons |
| 7–9 | Violet beads |
| 10–12 | Mint marbles |

Before trials 4, 7, 10 and so on, switch the object set. If no alternate art is available, switch to a visibly different high-contrast palette. Never repeat the immediately preceding look at a rotation. Keep speed, count and duration unchanged. Generate new paths even on trials 2 and 3. A win resets the failure count. On the next level, always use a different object family from the one just played, including any retry variant.

## Rewards and tokens

Proposed starting economy for testing. Both first levels are free.

- **Every win**, including a replay, gives 100 points and 1 Karata Token. Points track lifetime achievement. Tokens open levels.
- **First win** also awards a permanent level star. Show a brief celebration and the updated token balance.
- **Unlock** the next level in that mode for 1 token after beating its predecessor. Show the cost and require a tap. Unlocks are permanent. Replaying an open level is free.
- **Loss** costs nothing. Never remove earned progress. Offer unlimited retries.
- **Extra tokens** can buy optional visual themes after the first release. Warn before spending the last token on a theme when a level is waiting.
- Save the result, star and reward once per round ID. Save each unlock and deduction together. Reopening the results screen cannot pay twice.

Example — Win level 1, earn 100 points, one star and one token. Open level 2 and the balance returns to zero. Lose three times and trial 4 gets new art for free. Win that round and the totals become 200 points, two stars and one token.

## Karata’s voice

Give the game the personality of a mischievous friend. Tease the moment, keep it brief, and let players turn banter off. Keep messages off the board during tracking. Avoid insults, fake failure statistics and pressure to keep playing.

| Moment | Example line |
|---|---|
| Miss | “That marble had an escape plan.” |
| One of two correct | “You caught one. The other hired a stunt double.” |
| Wrong cup | “Excellent cup. Very empty.” |
| Third miss | “The marbles have had their fun. Bring on the buttons!” |
| Palette change | “Same crew, new outfits. Ready?” |
| Comeback | “Okay, who taught you that?” |
| Win | “Caught them! I’m going to need faster shoes.” |

Choose lines that match the actual object and outcome. Avoid repeating the last three lines. After repeated misses, offer a slower practice round with no progression rewards, clearly labelled before play. Practice leaves the main attempt count intact.

## Look and future features

Use a deep navy board, bright outlines, gold rewards and restrained 3D shading. Pair colors with shapes and text. Provide separate sound, vibration, reduced effects and banter settings.

After the first release, test daily challenges, personal bests, accuracy history, optional streaks, achievements and cosmetic themes. Then consider same-sequence friend challenges, shareable result cards and opt-in leaderboards. Future modes include Memory Grid, Color Recall, Reaction Rush and Spot the Odd One.
