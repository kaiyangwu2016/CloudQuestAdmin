# CloudQuest Player

A browser adventure starring ChatGPT, Gemini, Claude and Joey the Shadow Lord.
27 parts, 53 chapters, boss battles, two real chess matches with capture duels,
rhythm rooms and a suspicious farmer’s market. Keyboard and touch controls.

Open `index.html` in a browser to play. No build, account or installation is needed.
Progress is saved in this browser. Use WASD or arrows to move, Space to attack,
E for the current hero’s power, and P to pause.

## Player rules

- Chapters unlock in story order. Replay unlocked parts from the part selector.
- Earn coins through the adventure. Buy normal armor, sword, boots and charm.
- Equip one weapon at a time. The punching gun costs 500 coins and is required
  to hit Joey’s head in Part Seven. The encounter provides missing quest coins.
- Endings are collectible story scenes with no extra combat powers.
- Playable Joey has normal health and a shadow-burst cooldown; his boss form
  keeps its story powers.
- Capture duels have unlimited retries. Second chance restarts a chess match;
  Undo last turn is a separate action. The giant’s captures resolve on the board.

This repository contains only the player edition. It has no Mint, passive currency,
secret armory, combined arsenal, evolution powers, chests, owner panel, level-clear
button, private saves, credentials, or admin source history. Saves use their own
`cloud-quest-player-` keys and never import data from another edition.

## GitHub Pages

In this repository’s **Settings → Pages**, choose **GitHub Actions** as the source.
The included **Publish player game** workflow publishes the game when changes
are pushed to `main`, or when run manually. The game files are at the repository
root, so it also works with Pages’ **Deploy from a branch → main → /(root)** option.

## Checks

Run `node --test tests/*.test.cjs` with Node.js. No dependencies are required.

A fictional fan adventure; character names belong to their respective owners.
