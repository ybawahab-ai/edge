# Edge — daily brain training

A 5 to 10 minute daily brain-training session with 16 adaptive games: Split Focus, Dual N-Back, Arrow Storm, Rule Switch, Number Logic, Word Pairs, Turn & Match, Glow Trail, Swarm Watch, Rule Hunter, Missing Piece, Odd One Out, Hold It, Peg Planner, Word Forge and Dot Flash. Plus untrained benchmarks every 4 weeks, a daily check-in, and progress charts.

This is the web version of the Edge app that also lives as a Claude artifact. It works offline once opened, and can be installed to the home screen (Chrome menu, then Install app).

## Your data
- Saved on this device in two places (localStorage `edge.v1` and IndexedDB `edge`). Nothing is sent anywhere.
- Backups use the same format as the Claude version, so a backup from either one restores into the other. Restoring merges: nothing you already have is deleted.
- The Claude version syncs across devices through your Claude account. This web version doesn't sync; use Download backup and Restore to move progress.

## How it's built
`index.html` is generated from the artifact's HTML (`tools/artifact.html`) by `tools/build.sh`, which runs `tools/build_web.py` (swaps Claude-only parts for web ones: IndexedDB copy, file downloads, service worker, self-hosted fonts) and stamps a version into `index.html` and `sw.js`. `tools/patch.py`, `new.js` and `new.css` added the four December 2026 games to the artifact.

## Notes for changes (Dec 22, 2026)
- Edit `tools/artifact.html`, update the Claude artifact with it, then run `tools/build.sh`, so both versions stay in step.
- A session is saved after every game (`plan` = its game list); an unfinished one from today can be continued. `lvAt[game]` = when that level last changed; the sync merge takes each level from the device that played it last. `resetAt` makes a reset stick on other devices.
- Streak: up to 2 rest days per Monday-to-Sunday week.

## Round 6 (Dec 22, 2026, evening)
- Daily session = Split Focus + Dual N-Back + one attention game (`FOC`) + one from `ROT`. `slot()` picks them by day and by the week's focus.
- `PRACTICE` + `runPractice()`: a guided, unscored practice, offered first when a game is new or the last try was under 45%. It runs the real game with `ctx.practice` set; levels are put back afterwards. Game loops use `ctx.more(t0, DUR)`.
- `freshPick(key, pool, n)` avoids words, names and patterns used lately (localStorage `edge.seen`, this device only).
- New level fields with defaults: `switch.st` (1-3), `pairs.f` (faces). Longer ranges: split stage 4, rotate cells 8-9 (3D), series and matrix tier 7, hunt level 8, search level 12.
- Number grids and line grids are only used when exactly one answer fits every rule the game knows.
