// Retro Vault game list: one entry per game folder, in the order they appear in the lobby.
// The arcade-game-builder skill adds new games here. After any change, run:
//   python3 .claude/skills/arcade-game-builder/scripts/vault_sync.py .   (from this folder)
// which checks every entry, refreshes sw.js (offline file list + version) and the README games table.
// Keep it strict JSON between the brackets (quoted keys, no trailing commas): the sync script reads it.
window.VAULT_GAMES = [
  {
    "slug": "starswarm",
    "title": "Starswarm",
    "genre": "Formation shooter",
    "players": "1",
    "screen": "portrait",
    "pitch": "Blast a swooping alien swarm. Let a Warden beam up your ship, then win it back for double fire.",
    "controls": {
      "keys": "Arrows move, Space fires",
      "pad": "D-pad or stick moves, A fires",
      "touch": "Buttons move and fire"
    },
    "colors": {
      "marquee": "#ff3d7f",
      "cabinet": "#211a52",
      "title": "#ffd23f"
    },
    "added": "2026-12-13",
    "version": "starswarm-v24"
  },
  {
    "slug": "hivefall",
    "title": "Hivefall",
    "genre": "Fixed shooter",
    "players": "1",
    "screen": "portrait",
    "pitch": "Hold the line behind crystal shields as the hive marches down. Count your shots: couriers pay more on some.",
    "controls": {
      "keys": "Arrows move, Space fires",
      "pad": "D-pad or stick moves, A fires",
      "touch": "Buttons move and fire"
    },
    "colors": {
      "marquee": "#ff7a1a",
      "cabinet": "#0f3640",
      "title": "#fff3b0"
    },
    "added": "2026-12-13",
    "version": "hivefall-v20"
  },
  {
    "slug": "glowbug",
    "title": "Glowbug",
    "genre": "Maze chase",
    "players": "1",
    "screen": "portrait",
    "pitch": "Eat every glow seed in a night-garden maze while four spiders hunt you. Sunberries dazzle them so you can turn the tables.",
    "controls": {
      "keys": "Arrows or WASD steer",
      "pad": "D-pad or stick steers",
      "touch": "Swipe or buttons steer"
    },
    "colors": {
      "marquee": "#3a1f6e",
      "cabinet": "#12301f",
      "title": "#e6ff6a"
    },
    "added": "2026-12-13",
    "version": "glowbug-v17"
  },
  {
    "slug": "lavaleap",
    "title": "Lavaleap",
    "genre": "Lane crossing",
    "players": "1",
    "screen": "portrait",
    "pitch": "Hop a frost newt through a busy volcano mine, then ride basalt slabs over a lava river to fill five cool caves before time runs out.",
    "controls": {
      "keys": "Arrows or WASD hop",
      "pad": "D-pad or stick hops",
      "touch": "Tap or swipe to hop"
    },
    "colors": {
      "marquee": "#5a1408",
      "cabinet": "#2a1212",
      "title": "#ffd23a"
    },
    "added": "2026-12-13",
    "version": "lavaleap-v15"
  },
  {
    "slug": "bumperbrawl",
    "title": "Bumper Brawl",
    "genre": "Party arena",
    "players": "1-4",
    "screen": "landscape",
    "pitch": "Ram glowing bumper cars off a crumbling neon platform. Solo against the CPU, or plug in up to four controllers and brawl.",
    "controls": {
      "keys": "WASD or arrows drive, Space dashes",
      "pad": "Stick drives, A dashes",
      "touch": "Buttons drive and dash"
    },
    "colors": {
      "marquee": "#0fa3c8",
      "cabinet": "#0d1838",
      "title": "#ffd23f"
    },
    "added": "2026-12-13",
    "previewAt": 4.5,
    "version": "bumperbrawl-v16"
  },
  {
    "slug": "endzonerush",
    "title": "Endzone Rush",
    "genre": "Arcade football",
    "players": "1-2",
    "screen": "landscape",
    "pitch": "Seven-on-seven gridiron: secretly call a play, guess the other side's, then throw, juke and mash free of tacklers. Climb the CPU ladder or go head to head.",
    "controls": {
      "keys": "WASD or arrows run, Space acts, Shift switches",
      "pad": "Stick runs, A acts, B switches",
      "touch": "Buttons run, act and switch"
    },
    "colors": {
      "marquee": "#b02020",
      "cabinet": "#13321c",
      "title": "#ffd23f"
    },
    "added": "2026-12-13",
    "previewAt": 6,
    "version": "endzonerush-v23"
  },
  {
    "slug": "shatterwall",
    "title": "Shatterwall",
    "genre": "Brick breaker",
    "players": "1",
    "screen": "portrait",
    "pitch": "Steer a skimmer, bounce a glowing spark into walls of crystal bricks and catch falling capsules for a wide skimmer, triple sparks, lasers and more. Ten hand-made walls, then round again faster.",
    "controls": {
      "keys": "Arrows move, Space launches",
      "pad": "Stick or d-pad moves, A launches",
      "touch": "Drag to move, tap to launch"
    },
    "colors": {
      "marquee": "#13b8a6",
      "cabinet": "#1b1240",
      "title": "#fff36b"
    },
    "added": "2026-12-14",
    "previewAt": 8,
    "version": "shatterwall-v14"
  },
  {
    "slug": "cornered",
    "title": "Cornered",
    "genre": "Arena shooter",
    "players": "1-4",
    "screen": "landscape",
    "pitch": "One hit and you're out. Duck behind pillars, bank shots off the walls and roll through fire while the walls close in. Solo against the CPU, or up to four players.",
    "controls": {
      "keys": "WASD or arrows move and aim, Space fires, E rolls",
      "pad": "Left stick moves, right stick aims, A fires, B rolls",
      "touch": "Stick moves and aims, FIRE and ROLL buttons"
    },
    "colors": {
      "marquee": "#b0127a",
      "cabinet": "#140a2e",
      "title": "#5ff6ff"
    },
    "added": "2026-12-14",
    "previewAt": 6,
    "version": "cornered-v11"
  },
  {
    "slug": "driftfire",
    "title": "Driftfire",
    "genre": "Survival space shooter",
    "players": "1",
    "screen": "portrait",
    "pitch": "Fly anywhere on the screen through endless rocks and enemy ships, grab shields, rapid fire and multi-shot, and see how long you can last as every level gets harder.",
    "controls": {
      "keys": "Arrows or WASD fly, Space fires (hold)",
      "pad": "D-pad or stick flies, A fires",
      "touch": "Arrow buttons fly, FIRE fires"
    },
    "colors": {
      "marquee": "#ff6a3d",
      "cabinet": "#101a3a",
      "title": "#fff06a"
    },
    "added": "2026-12-15",
    "previewAt": 55,
    "version": "driftfire-v10"
  },
  {
    "slug": "wakeline",
    "title": "Wakeline",
    "genre": "Light-trail duel",
    "players": "1-4",
    "screen": "landscape",
    "pitch": "Your wake is a wall. Box rivals in, boost to cut them off and grind along the glow: the last rider moving wins the round.",
    "controls": {
      "keys": "WASD or arrows steer, Space or / boosts (hold)",
      "pad": "D-pad or stick steers, A boosts (hold)",
      "touch": "Arrow buttons or swipe steer, BOOST boosts"
    },
    "colors": {
      "marquee": "#07222e",
      "cabinet": "#0b1622",
      "title": "#3ff0ff"
    },
    "added": "2026-12-16",
    "previewAt": 14,
    "version": "wakeline-v3"
  },
  {
    "slug": "fusefield",
    "title": "Fusefield",
    "genre": "Bomb-maze battle",
    "players": "1-4",
    "screen": "landscape",
    "pitch": "Drop fuse orbs that burst in a firework cross, blast crates for power-ups and trap your rivals: the last one standing wins the round.",
    "controls": {
      "keys": "WASD or arrows walk, Space or / drops an orb",
      "pad": "D-pad or stick walks, A drops an orb",
      "touch": "Arrow buttons walk, DROP drops an orb"
    },
    "colors": {
      "marquee": "#c2401c",
      "cabinet": "#2a1f10",
      "title": "#ffe9a0"
    },
    "added": "2026-12-16",
    "previewAt": 20,
    "version": "fusefield-v3"
  },
  {
    "slug": "skidway",
    "title": "Skidway",
    "genre": "Top-down micro racer",
    "players": "1-4",
    "screen": "landscape",
    "pitch": "Slide tiny cars round single-screen circuits, dodge the oil, hit the boost pads and bump rivals aside; grab bolts to upgrade your car between races.",
    "controls": {
      "keys": "A/D or arrows steer, W, up or Space is gas, S or down brakes",
      "pad": "Stick or d-pad steers, A is gas, B brakes",
      "touch": "Arrows steer, GAS or up is gas, down brakes"
    },
    "colors": {
      "marquee": "#16181c",
      "cabinet": "#26282e",
      "title": "#ffd400"
    },
    "added": "2026-12-16",
    "previewAt": 14,
    "version": "skidway-v3"
  },
  {
    "slug": "fizztag",
    "title": "Fizztag",
    "genre": "Hot-potato tag party",
    "players": "1-4",
    "screen": "landscape",
    "pitch": "Pass the shaken-up fizz bottle by bumping into someone, and don't be holding it when it pops: dash to catch or escape, and be the last one in.",
    "controls": {
      "keys": "WASD or arrows run, Space or / dashes",
      "pad": "Stick or d-pad runs, A dashes",
      "touch": "Stick runs, DASH dashes"
    },
    "colors": {
      "marquee": "#d81e5b",
      "cabinet": "#2b0a1f",
      "title": "#b8fff0"
    },
    "added": "2026-12-17",
    "version": "fizztag-v3"
  },
  {
    "slug": "last-outpost",
    "title": "Last Outpost",
    "genre": "Co-op base defense",
    "players": "1-4",
    "screen": "landscape",
    "pitch": "Keep the reactor alive together: shoot the creatures, fix the walls, build and reload turrets and revive your crew through waves that never stop.",
    "controls": {
      "keys": "WASD or arrows move, Space or / fire, E or . work",
      "pad": "Stick moves, right stick aims, A fires, X works",
      "touch": "Stick moves, FIRE shoots, WORK fixes"
    },
    "colors": {
      "marquee": "#c8501a",
      "cabinet": "#152330",
      "title": "#e8fbff"
    },
    "added": "2026-12-17",
    "previewAt": 82,
    "version": "last-outpost-v7"
  }
];
