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
    "hiKey": "starswarm-hi",
    "hiDefault": 20000,
    "colors": {
      "marquee": "#ff3d7f",
      "cabinet": "#211a52",
      "title": "#ffd23f"
    },
    "added": "2026-12-13",
    "version": "starswarm-v18"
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
    "hiKey": "hivefall-hi",
    "hiDefault": 5000,
    "colors": {
      "marquee": "#ff7a1a",
      "cabinet": "#0f3640",
      "title": "#fff3b0"
    },
    "added": "2026-12-13",
    "version": "hivefall-v14"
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
    "hiKey": "glowbug-hi",
    "hiDefault": 10000,
    "colors": {
      "marquee": "#3a1f6e",
      "cabinet": "#12301f",
      "title": "#e6ff6a"
    },
    "added": "2026-12-13",
    "version": "glowbug-v11"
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
    "hiKey": "lavaleap-hi",
    "hiDefault": 10000,
    "colors": {
      "marquee": "#5a1408",
      "cabinet": "#2a1212",
      "title": "#ffd23a"
    },
    "added": "2026-12-13",
    "version": "lavaleap-v9"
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
    "hiKey": "bumperbrawl-hi",
    "hiDefault": 10000,
    "colors": {
      "marquee": "#0fa3c8",
      "cabinet": "#0d1838",
      "title": "#ffd23f"
    },
    "added": "2026-12-13",
    "previewAt": 4.5,
    "version": "bumperbrawl-v10"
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
    "hiKey": "endzonerush-hi",
    "hiDefault": 20000,
    "colors": {
      "marquee": "#b02020",
      "cabinet": "#13321c",
      "title": "#ffd23f"
    },
    "added": "2026-12-13",
    "previewAt": 6,
    "version": "endzonerush-v17"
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
    "hiKey": "shatterwall-hi",
    "hiDefault": 10000,
    "colors": {
      "marquee": "#13b8a6",
      "cabinet": "#1b1240",
      "title": "#fff36b"
    },
    "added": "2026-12-14",
    "previewAt": 8,
    "version": "shatterwall-v8"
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
    "hiKey": "cornered-hi",
    "hiDefault": 10000,
    "colors": {
      "marquee": "#b0127a",
      "cabinet": "#140a2e",
      "title": "#5ff6ff"
    },
    "added": "2026-12-14",
    "previewAt": 6,
    "version": "cornered-v5"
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
    "hiKey": "driftfire-hi",
    "hiDefault": 20000,
    "colors": {
      "marquee": "#ff6a3d",
      "cabinet": "#101a3a",
      "title": "#fff06a"
    },
    "added": "2026-12-15",
    "previewAt": 55,
    "version": "driftfire-v4"
  }
];
