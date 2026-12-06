# Warung Tengah Malam

![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/udantrus74/warung-tengah-malam/rank.svg)
![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/udantrus74/warung-tengah-malam/reward.svg)

A small original point-and-click adventure for the make.fun bounty
[Make the best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000).

On a rainy night at the market, Sari — a night courier — stops at the
only food stall still lit: Pak Darma's stall. His midnight soup is
missing its sambal, which sits in a basket in the dark corner of the
stall, and the recipe card that finishes the soup is locked in a wooden
box. Talk to Pak Darma, light the dark corner with Sari's lantern, fetch
the sambal, and read the last step of the recipe at the pot. Pak Darma
remembers what you did — his greeting changes after the soup is done.

Everything is drawn in code on a canvas: the stall, the rain, the
steaming pot, the sleeping cat on the rice sack. No external assets,
no network requests; the game is plain static files.

## Play

Open `game/index.html` from any static file server in a desktop browser.

- Click the ground to walk, click a hotspot to use it.
- Click an inventory item, then click its target to use it.
- Click the dialogue bar (or press Space) to continue a conversation.
- Esc cancels a selected item.

Optional screenshot states: `game/index.html?shot=talk`,
`?shot=lantern`, `?shot=end` set up repeatable scenes.

## Hand in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes
`out/dossier.json` with the vendored `vendor/makefun-game.ts` library.

## License

MIT — see `LICENSE`.
