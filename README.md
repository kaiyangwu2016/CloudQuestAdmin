# CloudQuest Arcade

A browser game starring ChatGPT, Gemini, Claude and Joey the Shadow Lord.
32 parts, 58 chapters, and nine heroes. No build or installation is needed.
Open `index.html` to play, or publish the files with GitHub Pages.

## Arcade menu

- **Adventure:** an unfolding rescue story with bosses, markets and rhythm rooms.
- **Chess Pieces:** earn pawn coins from capture duels; buy upgrades and special
  Kaiju, Area 51, top-hat and Gotham rook forms with their own moves and powers.
- **Meet the Cast:** see the nine heroes and their abilities.
- **Sound:** toggle game audio.
- **Practice:** spawn up to 2,000 training robots, adjust NPC power, test heroes,
  build levels and create practice weapons and armories.
- **Help:** three topics with three paragraphs each, plus the creator's prank card.
- **Endings:** collect and replay cosmetic ending animations.
- **Epic Roast Battle:** choose jokes, type your own or dictate your roast;
  opponents have different, rotating replies. Includes qualifiers and finals.
- **Lead the Beat:** type or dictate words, record a rhythm and challenge the
  cast to copy it. Successful followers advance to the championship.

## Progress and controls

Use the Player button to create named profiles. Each profile keeps its own
adventure, gear, ending collection, chess pieces, training level, custom levels,
roast tournament and beat tournament. Profiles are saved in this browser and
are not accounts or passwords; they do not sync across devices. Clearing browser
site data removes the saves. Other people can switch profiles on the same browser.

Move with WASD or arrows, attack with Space, use a power with E, and pause with P.
Touch controls are included. Speech typing depends on browser speech-recognition
support and microphone permission; typing works without a microphone.

Adventure chapters unlock in order. Practice, roast battles and Lead the Beat
are accessible from the menu without unlocking later adventure chapters.
Adventure equipment is earned: select one weapon at a time. The punching gun
costs 500 coins and is required to hit Joey's head in Part Seven.

Capture battles have unlimited retries. After losing, Second chance retries the
same capture with full health, preserving the board and turn. On the board it
starts a fresh match; Undo last turn is a separate button. Enemy captures resolve
on the board and return control to White. Custom piece powers can be turned off
for classic chess.

Survivor mode preserves items when you respawn. Hardcore unlocks permanently at
1,000,000 earned coins and never charges an entry fee. A real Hardcore defeat
loses gear and chess upgrades and restarts the whole adventure. Coins and cosmetic
endings remain. Scripted captures advance normally.

Practice creations, weapon damage and training levels stay inside practice.
Practice armories use separate test credits. This public edition contains no
admin console, owner chess panel, Infinite Mint, passive free currency, combined
arsenal, stacked evolution powers, secret advanced armory or free chest economy.
It never imports private admin saves.

## Publish to GitHub

Create an empty repository named **CloudQuest-Arcade** under your account. Upload
this folder's contents so `index.html` is at the repository root. Do not upload the
ZIP itself as the playable game. Keep the private admin game's files separate.

The easiest setup is **Settings → Pages → Deploy from a branch → main → /(root)**.
Save the settings and wait for GitHub's Pages deployment to finish. For the
`kaiyangwu2016` account, the expected URL after successful deployment is:
`https://kaiyangwu2016.github.io/CloudQuest-Arcade/`.

Alternatively, choose **GitHub Actions** as the Pages source. The included
`.github/workflows/pages.yml` workflow runs the checks and publishes only the
HTML, JavaScript, CSS and `.nojekyll` file when pushed to `main`.

## Checks

Run `node --test tests/*.test.cjs` with Node.js. There are no external packages.
The checks cover all chapter entries, legal chess and custom moves, second-chance
captures, profile isolation, practice boundaries, ending replays, roast replies,
speech-recognition mocks and beat qualification. Real microphone access depends
on the browser and was not verified by these automated checks.

A fictional fan adventure with imagined AI characters.
