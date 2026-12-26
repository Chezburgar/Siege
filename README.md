# DRYWALL

An original 5v5 breach-and-hold shooter for the browser. Static files only, no build step.
Every map, operator, weapon, sound and piece of music in it is the game's own.

- **Map:** Saltmarsh Radio, a decommissioned coastal station: a basement, two floors, a tower and a courtyard, 62 rooms, seven sites and five attacker spawns. Walls, floors and hatches can be opened.
- **Operators:** ten attackers and ten defenders, each with a role, an outfit, a gadget, three second gadgets to choose from and its own animations (`js/data.js`, `js/outfits.js`, `js/anims.js`).
- **Modes:** 5v5 with bots, an empty building for practice, and online lobbies with six-character invite codes.

## Run locally
```
python3 -m http.server 8000
```
Open `http://localhost:8000/` from this folder.

## Online
The host's browser runs the match (`js/sim.js`). Browsers find each other through the public PeerJS broker; traffic is
peer to peer, or relayed through the Metered TURN server set in `js/net.js`. That API key ships to every visitor, so set
a usage cap on it in the Metered dashboard. `?broker=host:port` uses a self-hosted PeerJS server.

## Custom matches
The host picks a preset (Standard, Quick, Competitive, Duel without bots, Headshots only) or sets the rules one by one:
bots on each side from none to a full team, bot skill, rounds, phase lengths, friendly fire, damage, headshots only,
side swaps, operator bans and kill replays. The host can move players between teams or remove them.

## A round
1. **Bans** (Competitive): each team votes one attacker and one defender out of the match.
2. **Pick:** operator, weapons, sight, barrel and grip. Attackers choose an entry point, defenders vote for the site.
3. **Preparation:** attackers scout with drones and can still change operator and entry point (B). Defenders barricade, set gadgets and share ten steel panels.
4. **Action:** attackers plant the uplink or clear the building; defenders hold it.

## How it behaves
- **Walls** wear out where they are hit. One bullet leaves a mark; it takes about three to six on one spot to open a small hole. A shotgun shell tears a ragged hole up close and does less with distance. Studs hold out longer, and pieces that are no longer attached fall out. Explosives or a ram make a doorway.
- **Throws** show their arc and where they land while the button is held. Gadgets that are set down show a see-through copy first.
- **Crosshairs** differ by gun class and open with movement and fire. Settings can force one style, colour and opacity.
- **Scan (X)** from a drone or camera has to be held on the target. It pings the spot where the enemy is at that moment and reveals which operator it is. The ping does not follow them; let go and hold again for a new one. On foot, X detonates your charges.
- **Ping (middle mouse)** marks what you look at. Hold it for a wheel of call-outs.
- **Recoil** is a pattern per gun (`kick` in `js/data.js`): each climbs, drifts and settles differently, and the loadout screen says how.
- **Defenders outside** the building for more than 3 seconds are revealed to the attackers until they get back in.
- **Rappelling** works on every outside wall. Crouch turns you upside down, and moving sideways carries you around outside corners.
- **Fire extinguishers** burst into foam when shot. **Gas bottles** burn for a moment and then go off.
- **Second gadgets** include a Bollard Mine that guards your back, a Jolt Cap that knocks out electronics, a Dock Whistle that shrieks when an attacker comes near, and a Bulkhead Camera that is bulletproof from the front.
- **What hangs on a wall falls with it:** a camera, mine or charge goes when the spot it sits on is shot or blown away.
- **The Porthole** is a one-way window. A punch cracks it, three punches turn it opaque from both sides, and shooting the red canister drops the glass out.
- **After you die** you see the kill from the other player's view, then watch teammates through their eyes. Everyone sees the kill that ended a round.
- **Voice chat** is for your team, or for everyone if you choose so, with open mic, push to talk (U) or listen only. Every player can be muted. T opens team chat, Y chat with everyone.
- **Sound** reaches you through the openings it can really take, so opening a wall changes what you hear.
- **Bots** notice, react and turn at limited speed, share what they have seen, and attack in two groups that enter together.

## Practice
The empty building has standing targets, refilling gadgets and a stopped clock. B changes operator and guns at any time. After each burst a card shows where the shots went, how the gun pulls on its own, hits, distance, spread and how long the target took to go down. Settings can turn it off.

Settings lists every key and lets players change them.

## Code
`map.js` layout · `acoustics.js` how sound travels through doorways and holes · `world.js` collision, destruction, movement, navigation · `sim.js` match rules · `bots.js` AI ·
`game.js` local player and camera · `aim.js` throw arcs and placement preview · `range.js` shooting readout · `replay.js` kill replays · `anims.js` gadget animations · `gfx.js`, `shapes.js`, `models.js`, `outfits.js`, `fx.js` drawing ·
`audio.js` synthesised sound · `theme.js` menu theme · `net.js` lobbies · `talk.js` voice and text chat · `hud.js`, `main.js`, `admin.js` interface

The menu theme, "Low Water", is generated in code. In Settings, players can use a music file of their own instead; it stays in their browser. The game does not use `assets/menu.mp3`.

Libraries: three.js and PeerJS (MIT). Fonts: Big Shoulders Display and Barlow (SIL OFL).
