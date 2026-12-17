# Genre notes

What to capture and what to test for common arcade genres. Find the genre that matches the requested game (many games mix two). These notes list **mechanics**, which are free to reuse. The look, names, layouts and sounds must still be original (see SKILL.md).

## Contents
- Fixed shooter with formations (Galaga, Galaxian, Space Invaders, Phoenix)
- Maze chase (Pac-Man, Lady Bug, Mouse Trap)
- Inertia space shooter (Asteroids, Space Duel)
- Lane crossing (Frogger, Freeway)
- Climbing platformer (Donkey Kong, Crazy Climber)
- Single-screen platform action (Joust, Mario Bros., Bubble Bobble, Burger Time)
- Digging (Dig Dug, Mr. Do!)
- Bat and ball (Breakout, Arkanoid)
- Bug-blaster with mushrooms (Centipede, Millipede)
- Scrolling shooter (Defender, Scramble, Xevious, 1942)
- Isometric hopper (Q*bert)
- Twin-stick arena (Robotron, Berzerk)
- Party arena, 1-4 players (bumper and sumo games; the vault's Bumper Brawl)
- Couch arena shooter, 1-4 players (Combat-style bank-shot duels; the vault's Cornered)
- Arcade sports, 1-2 players (Tecmo Bowl, Double Dribble, Ice Hockey; the vault's Endzone Rush)
- Light-trail duel, 1-4 players (Tron light cycles, Blockade, Surround; the vault's Wakeline)
- Bomb-maze battle, 1-4 players (Bomberman's battle mode, Dyna Blaster; the vault's Fusefield)
- Top-down racer, 1-4 players (Super Sprint, Micro Machines, Ivan 'Ironman' Stewart's Super Off Road; the vault's Skidway)
- Hot-potato tag party, 1-4 players (the playground game; the vault's Fizztag)
- General tuning notes

---

## Fixed shooter with formations
Galaga, Galaxian, Space Invaders, Phoenix. Portrait 224×288.

- **Capture:**
  - Formation that marches (Invaders) or sways and breathes (Galaxian family).
  - Enemies fly in along spline paths.
  - Dive attacks that loop out and swoop at the player, aiming shots.
  - A limit on shots on screen (often 1–2).
  - Escorts. Destructible bunkers (Invaders).
  - A bonus UFO crossing the top. The formation speeds up as enemies thin out (Invaders).
  - Bonus or challenge stages.
- **Signature tests:**
  - The capture/rescue loop.
  - The formation speeding up as enemies are destroyed.
  - Bunkers wearing away.
  - The UFO score.
  - All enemies reaching formation within a reasonable time.
- **Watch:** slow opening waves; special attacks that almost never happen.

## Maze chase
Pac-Man, Lady Bug, Mouse Trap. Portrait 224×288 using a tile grid (8 px tiles).

- **Capture:**
  - Tile-based movement where turns can be queued slightly before a junction.
  - Dots to clear.
  - Power items that turn the hunters vulnerable for a limited time, with rising points for eating hunters in a row.
  - Hunters with *distinct* chase personalities: direct chase, ambush ahead, flank, shy/random.
  - Hunters alternating between scatter and chase phases.
  - A tunnel that wraps around and slows hunters. A bonus fruit-type item.
  - Short intermissions between levels.
- **Design your own maze**, and check it in a test: every dot reachable by flood fill, no dead pockets, tunnel rows line up.
- **Signature tests:**
  - A power item makes the hunters vulnerable, and eaten hunters return to their pen.
  - Clearing all dots advances the level.
  - Each hunter's chase targeting behaves differently. Expose `target(g)` in the hook and assert each hunter's target tile for a fixed player position, rather than relying on emergent movement.
- **Lessons from Glowbug** (`games/glowbug`, the reference maze game):
  - Lay the maze out as corridor segments in a small script, mirror the left half, and check it before writing the game: all dots reachable, no dead ends, no open 2×2 areas.
  - Movement on corridor centre lines with one `move(e, dist, turn)` that calls `turn` at each tile centre keeps the player and the hunters consistent. Guard the "leaving a centre" step so an actor placed onto a centre never walks into a wall.
  - Steering is a queued direction, not a held key. Record the direction on keydown, touch-button press and swipe (`tapWant`), because a quick tap can come and go between two frames and be missed.
  - There is no fire button: drop `#bf`, centre the touch pad in portrait, add swipe steering on the canvas, and rewrite the template's controller checks around turning instead of moving left/right and firing.
  - A breadth-first-search bot (nearest dot, tiles near hunters blocked) clears several mazes in a 30-minute soak.

## Inertia space shooter
Asteroids, Space Duel. Landscape 256×224 or 320×240.

- **Capture:**
  - Rotate, thrust with momentum and drag, and wrap around all screen edges.
  - Hyperspace with a risk of dying.
  - Rocks that split large → medium → small.
  - Saucers: a large one that shoots randomly, a small one that aims.
  - A background "heartbeat" that speeds up.
  - The new wave adds more rocks.
- **Graphics:** vector-style line drawing (ctx.strokeStyle lines) suits the genre better than pixel sprites. Make the shapes original.
- **Signature tests:**
  - A large rock splits into two medium rocks, and so on.
  - The ship wraps around the edges.
  - The ship respawns only when the centre is clear.

## Lane crossing
Frogger, Freeway. Portrait 224×256.

- **Capture:**
  - Hop-based movement (one tile per press).
  - Road lanes with vehicles at different speeds and directions.
  - River lanes where the player must ride floating platforms, some of which sink.
  - Home slots to fill. A countdown timer. Bonus pickups.
- **Signature tests:**
  - Riding a platform carries the player along.
  - Touching water off a platform kills.
  - Filling every home slot advances the level.
  - The timer running out kills.
- **Lessons from Lavaleap** (`games/lavaleap`, the reference lane-crossing game):
  - Put each lane object on a loop wider than the screen (`p` along a loop of length `W + 2*w + 16`), so `xOf(lane, obj, dt)` can predict any object's position ahead of time. The bot, the tests and the hazard checks all use the same prediction.
  - The bot must look ahead: for each possible hop, check the landing row for the hop time plus half a second (traffic, platforms with the newt's drift, sinking phases, edges). A greedy bot that only checks "now" dies constantly.
  - One press = one hop, using the `tapWant` buffer for keys, buttons, controller pushes, taps and swipes; holding repeats on a timer. Ignore the browser's own key repeat (`ev.repeat`).
  - Check traffic in mid-hop too (use the row the newt is closest to), but check lava only on landing.
  - Lane fairness tests (no overlaps, minimum gaps in traffic, maximum gaps between platforms, platforms that never sink) catch layout mistakes at every level.

## Climbing platformer
Donkey Kong, Crazy Climber. Portrait 224×256.

- **Capture:**
  - Girders or levels connected by ladders, some broken.
  - Rolling hazards that randomly take ladders down.
  - A jump arc with fixed horizontal momentum, and points for jumping over hazards.
  - A temporary weapon pickup.
  - Several distinct stage layouts in a cycle. A bonus timer.
  - A villain at the top and a rescue goal.
- **Design your own stages.** Don't copy the original's girder layouts.
- **Signature tests:**
  - Jumping a hazard scores.
  - Ladders are climbable only when lined up.
  - Reaching the goal advances the stage.
  - The bonus timer reaching zero kills.

## Single-screen platform action
Joust, Mario Bros., Bubble Bobble, Burger Time. Landscape 256×224.

- **Capture:**
  - The genre's core interaction: higher lance wins, bump the enemy from below, trap enemies in bubbles, or walk over ingredients to drop them.
  - Enemies that get angrier and faster.
  - Wrap-around screen sides. Waves. Bonus items.
- **Signature test:** the core interaction defeats an enemy only under the right conditions.

## Digging
Dig Dug, Mr. Do!. Portrait 224×288.

- **Capture:**
  - The player carves tunnels through dirt; enemies follow tunnels or ghost through dirt.
  - The weapon (inflate pump, bouncing ball).
  - Rocks that fall when undermined and crush enemies (score multiplier).
  - Bonus pickup after rocks drop. The last enemy flees.
- **Signature tests:**
  - A falling rock kills enemies beneath it.
  - Dug tunnels persist.
  - The last enemy runs for the exit.

## Bat and ball
Breakout, Arkanoid. Portrait 224×256.

- **Capture:**
  - The bounce angle depends on where the ball hits the paddle.
  - The ball speeds up over time and per brick row.
  - Brick types (multi-hit, indestructible).
  - Power-up capsules: wide paddle, multi-ball, laser, catch, slow. Lives.
  - Your own level layouts.
- **Signature tests:**
  - The paddle edge changes the bounce angle.
  - The ball never escapes through corners (test many angles).
  - Every level can be cleared, with no only-indestructible blocks left over.

## Bug-blaster with mushrooms
Centipede, Millipede.

- **Capture:**
  - A segmented crawler that drops a row when it hits a mushroom or wall.
  - Shooting a segment splits the crawler into two and leaves a mushroom.
  - The player confined to the bottom zone. A trackball-style fast cursor.
  - Bouncing spider, dropping flea, poisoning scorpion.
  - Mushrooms restored for points on death.
- **Signature tests:**
  - Hitting a middle segment produces two crawlers.
  - Mushrooms block and redirect the crawler.

## Scrolling shooter
Defender, Scramble, Xevious, 1942. Landscape for horizontal scrolling, portrait for vertical.

- **Capture:**
  - The scrolling terrain or world. Fuel or radar systems.
  - Ground targets versus air targets (two weapons).
  - Humans to rescue (Defender). Smart bombs. Boss at the end of a section.
- **Signature tests:**
  - The terrain kills on contact.
  - A smart bomb clears the screen.
  - Each mechanic special to the game works (fuel runs out, rescued humans count).

## Isometric hopper
Q*bert.

- **Capture:**
  - A pyramid of cubes. Hopping diagonally changes cube colours, including rules for colour cycles that revert.
  - Falling off the edge kills. Escape discs.
  - Enemies bouncing down. A chaser that follows. A colour reverter.
- **Graphics:** draw isometric cubes with filled polygons.
- **Signature tests:**
  - Completing all cubes advances the level.
  - Hopping off the pyramid kills.
  - The disc carries the player to the top and lures the chaser off the edge.

## Twin-stick arena
Robotron, Berzerk.

- **Capture:**
  - Move and fire in separate directions: use WASD to move and the arrow keys to fire, plus two on-screen pads.
  - Waves of grunts that rush the player, enemies that spawn others, indestructible hulks, humans to rescue.
  - Maze rooms and an unkillable chaser if the player lingers (Berzerk).
- **Template changes:**
  - The input map needs separate fire-direction keys.
  - `pollPad()` aims with the right stick (axes 2/3) or the face buttons as directions.
- **Signature tests:**
  - Firing direction is independent of movement direction.
  - The chaser appears after a set time.
  - Rescues score more each time.

---

## Party arena, 1-4 players
Bumper-car and sumo arenas. In the vault: Bumper Brawl.

- **Capture:**
  - Each player has their own controller; two can share the keyboard (WASD and arrows); touch drives player 1.
  - A join screen: A on a controller or a key joins; B leaves.
  - Computer drivers fill empty seats, at a chosen skill.
  - Short rounds and first to N wins. A shrinking or crumbling floor keeps rounds from stalling.
  - In a solo game, stages against computer drivers with a score, so it has a high score too.
- **Template changes:**
  - Read every controller separately: `VC.pads[index]`, mapped into per-player inputs (Bumper Brawl's `PADIN`).
  - Give each player one input source ('kA', 'kB' or 'p0'..'p3').
  - Rumble only that player's controller: `VC.rumble('p'+index,...)`.
  - The preview demo can let the computer driver logic steer player 1 (Bumper Brawl's `inputFor`).
- **Signature tests:**
  - Two and four fake controllers each drive only their own car.
  - Joining and leaving work.
  - Computer drivers knock an idle player off within a set time, but rarely fall off on their own.
  - A round with idle players still ends.

---

## Couch arena shooter, 1-4 players
Combat-style tank duels with bouncing shots, and modern one-hit couch shooters. In the vault: Cornered.

- **Capture:**
  - One hit knocks a player out; last one standing wins the round; first to N rounds wins the match.
  - Walls block shots; shots bounce (Cornered: once), so bank shots round corners work.
  - A small clip and a reload, a dodge-roll with a cooldown, and a way to end stalled rounds (closing walls).
  - Twin-stick on controllers (right stick aims, axes 2 and 3 of the raw gamepad, `VC.pads[i].gp`); on the keyboard, aim the way you move with a hold-to-aim key; on touch, a stick where a small push turns without walking.
  - The same join screen, input sources and computer fill-ins as the party arena (below).
- **Template changes:** a touch stick (`.pad .stk`) plus FIRE and ROLL buttons (`.btns .tb`); a per-player input object (`mx, my, ax, ay, fire, roll, still`).
- **Map design:** draw one quarter and mirror it both ways so every corner start is fair; test that every floor tile is reachable and that there are no one-tile squeezes (every floor tile in a 2 x 2 block of floor), and that the middle box left by closing walls still has cover.
- **Computer players:** the first version is almost always too deadly. Give them a reaction time before the first shot, aim error, a pause between shots, a hold-fire moment after GO, and only a chance to notice each bullet. Measure bots-only round lengths (Cornered: about 6–12 s) and how long a player who stands still survives at each skill. A shot tracer that steps exactly like a real bullet makes their bank shots land.
- **Signature tests:** one hit knocks out; walls stop shots; one bounce then stop; a bank shot hits a hidden target; your own shot fired into a wall comes back at you; the clip and reload; no hits mid-roll; closing walls crush and end an idle round; HARD beats EASY; each controller drives only its own player. Fire test shots at an angle: a shot straight into a wall comes back and knocks out the shooter.

---

## Arcade sports, 1-2 players
Tecmo Bowl, Double Dribble, Ice Hockey. In the vault: Endzone Rush.

- **Capture:**
  - Small teams, one controlled player at a time; a button switches to the defender nearest the ball.
  - A tiny playbook (4 plays): each side picks secretly, and a correct defensive guess changes the play.
  - Visible formations for each play, a short game clock, and simple special teams (kicks, punts).
  - 1 player against a ladder of computer teams, or 2 players head to head.
- **Template changes:**
  - Per-controller input as in the party arena.
  - Two actions (act and switch) mapped through `buttons:{act:[...],sw:[...],back:[1]}`.
  - Teach the controls on screen: a hint bar for what each button does right now, a how-to page from the title, and the controls on the pause screen.
  - Start slower than feels right. A `PACE` constant scales every speed.
  - The preview demo runs both teams with the computer coaches and players.
- **Signature tests:**
  - Each play runs its formation.
  - A correct guess stops the play more often (median of many runs, not a single run).
  - Tackles, and tackle-breaking odds, work with a second tackler.
  - Exploits stay closed (for example diving through the line), with a check that fails on the old code.
  - Even computer teams score a believable, balanced amount.
  - A full 2-player game finishes.

---

## Light-trail duel, 1-4 players
Riders that leave a solid wall behind them. In the vault: Wakeline.

- **Capture:**
  - Movement on a grid of cells, one cell at a time, four directions; a wake cell for every cell ridden. Any wake (your own too), wall or border crashes you; the last rider moving wins the round, first to N rounds wins the match.
  - Turns are presses, not holds: queue a few (Wakeline: up to 3) and take one per cell, so two quick presses make a tight U-turn. Ignore straight back.
  - Move everyone in lock-step, a cell at a time, and resolve all moves together: two riders reaching the same cell crash head-on (neither gets in). Without that, the result depends on who moved first.
  - Something to end stalled rounds (riders sealed in separate areas can last minutes): a slow speed-up, then closing walls.
- **Template changes:** the 4-way arrow pad and one held button (boost); turns come from new presses (`tA`/`tB` lists on keydown, a new d-pad or stick direction per controller), not from held keys. A swipe on the canvas is a natural phone control. The same join screen, input sources and computer fill-ins as the party arena.
- **Drawing:** keep a canvas layer per rider and paint each new cell onto it as it's laid, rather than redrawing thousands of cells a frame; a `link` bit per cell lets the wake draw as one unbroken line.
- **Computer players:** a flood fill of the open floor reachable from each of the three choices (capped, and the cap is the skill), then small preferences (straight on, long clear runs, a pickup, heading off a rival) to break ties between equally safe moves. Keep the random part small: too much and they zigzag. Weaker ones occasionally miss a needed turn.
- **Signature tests:** a rival's wake, your own wake and the wall each crash you; straight back is ignored; two quick presses make a U-turn into the next lane; boost speed and meter; head-on in the same cell; the last rider wins and a head-on between the last two is a draw; any extras (dissolving wakes, grinding, closing walls); every arena's start lines clear and its floor connected; the computer turns away from a dead end at every skill.

---

## Bomb-maze battle, 1-4 players
Timed bombs in a grid of indestructible posts and breakable blocks. In the vault: Fusefield.

- **Capture:**
  - Tile-based walking (finish the step you've started; the newest held direction is taken at the next corner; reverse at once). Drop a bomb on the tile you're mostly on, even mid-step.
  - After a fuse, a cross-shaped blast of the bomb's range: it stops at posts and at the first breakable block (which breaks), and sets off any bomb it reaches (chains). Bombs block walking, except the one you're walking off.
  - Blocks hide power-ups (more bombs, longer blast, speed). The blast that uncovers one must not burn it, including a second blast right behind it.
  - The last one standing wins the round; call the round a moment after the last knockout so a double knockout is a draw. Something to end long rounds (Fusefield: firework strikes near the players, faster and faster).
- **Template changes:** the 4-way arrow pad and one drop button; held directions newest first per input source. The same join screen, input sources and computer fill-ins as the party arena. A side panel per player for their power-ups.
- **Computer players:** a danger map (when a flame will reach each tile, chains included), then: escape if in danger; drop only if a safe tile is reachable before the fuse runs out (search with the new bomb counted as blocking); otherwise walk on safe tiles toward power-ups, blocks and rivals. Two traps found in Fusefield: a thinking delay that only counts down while standing still makes slow players walk straight into blasts, and with no pull toward a far-off rival they stand idle once the blocks are gone.
- **Signature tests:** the cross reaches exactly its range; posts stop it and the first block breaks and stops it; chains; your own bomb knocks you out; double knockout is a draw; walking off your own bomb but not through others; bomb limits; power-ups (uncovered, survive, taken, burned later); the end-of-round hazard; every layout mirrored, walled, connected, with clear corners; the computer players rarely blow themselves up and hunt down an idle player. A test bot that drops only while standing still barely drops at all: drop mid-step like a player.

---

## Top-down racer, 1-4 players
Tiny cars on a whole circuit seen from above, one screen. In the vault: Skidway.

- **Capture:**
  - The car has a heading and a separate velocity: gas pushes along the heading, and the sideways part of the velocity decays by a grip rate each frame. That one rule gives slides through bends (and skid marks when the sideways speed is high). Steering scales with speed, so a stopped car barely turns; holding brake when stopped reverses.
  - Surfaces from a per-pixel map: road, a grass shoulder that caps top speed, a solid barrier that bounces you off its normal and costs speed, plus hazards on the road (oil: low grip for a moment) and boost pads.
  - Lap counting by progress along a sampled centre line: track the nearest sample in a small window ahead and behind each frame, add up the steps, and count a lap at every multiple of the sample count. Backing over the line takes the lap back, and jumping across the infield gets nowhere, because only small steps count.
  - Cars bump with impulses and never overlap. A race ends when everyone finishes, with fast forward once the humans are home and a cut-off after the winner (placing the rest by distance).
- **Template changes:** landscape screen; steer left/right, a held gas button and a brake/reverse button (two new `buttons` actions); the stick steers by how far it's pushed. Touch: ◀ ▶ and ▼ on the left, GAS on the right. The same join screen, input sources and computer fill-ins as the party arena.
- **Tracks:** draw each as a closed list of points, round it with a spline and resample it evenly; road, shoulder and barrier come from each pixel's distance to that line. Separate parts of the track must stay far enough apart (Skidway: 48 px between samples at least 80 px apart along the path) or cars cut across; check it in the tests, plus that every road and grass pixel is connected. Paint the track once into a canvas layer, not every frame.
- **Computer drivers:** aim at a point ahead on the centre line (further ahead at speed) in a chosen lane, steer round hazards and slower cars, set a target speed from how sharply the road bends ahead, and reverse out when stuck. The trap found in Skidway: if sharper drivers also brake harder for bends, skill barely changes lap times. Make skill raise top speed and lower bend braking together, and measure lap time against skill on every track.
- **Signature tests:** a hard turn at speed slides and the grip pulls it back; grass caps speed, oil spins, pads boost; the barrier is solid at several angles; bumps never overlap; laps count only going all the way round (reversing over the line, jumping the infield); the finish, fast forward and cut-off; every track's clearance, bounds and connected surface; sharper drivers lap faster.

---

## Hot-potato tag party, 1-4 players
One player carries something that goes off on a hidden timer and passes it by touching someone. In the vault: Fizztag.

- **Capture:**
  - Free movement (8 ways, analog on a stick), bodies that push apart, and a pass on contact. The holder runs a little faster (Fizztag: 20%) or nobody gets caught.
  - Rules that stop a pass bouncing straight back: the new holder is briefly slowed and can't pass at all for a moment (Fizztag: 0.5 s), and can't pass back to the giver for longer (1.2 s); the giver gets a knock-back.
  - A hidden timer with a warning near the end (shaking, flashing, faster ticks); when it goes off the holder is out, and after a short gap a new, shorter one goes to a random player still in, who stands still for a moment first (a head start for everyone else). Only one is ever out, so rounds always end and can't be a draw.
  - One action button: a short dash on a cooldown, for catching and escaping. A pick-up that blocks one tag gives runners a second chance.
  - The same join screen, input sources, computer fill-ins and 1-player ladder as the party arena.
- **Template changes:** a touch stick (Cornered's `.stk`) and one big button; per-source input `{mx, my, dash}`; the arena painted once into its own canvas.
- **Arenas:** mirrored both ways, every floor tile connected, and **no dead ends** (every floor tile has two or more open neighbours): a runner caught in a pocket has no chance. Test it; Fizztag's first boardwalk failed it. Loops round counters or pillars are what make chases fun.
- **Computer players:** walking-distance fields (8-way, no corner cutting) from the holder and from yourself. The holder chases whoever it can reach soonest (skipping the one it can't pass back to) and heads straight at them once in sight. A runner picks a tile nearby that it reaches well before the holder (a big penalty where the holder gets there first), away from dead ends, and runs straight away and dashes when the holder closes in. Measure passes per bottle and the time to the first pass: Fizztag's first version (holder 12% faster) gave about 1.8 passes a bottle, too tame; 20% gives about 2.2.
- **Signature tests:** a pass on contact; no pass straight back, but to anyone else, and back after the wait; a close-call bonus; the pop knocks out the holder, a shorter bottle goes to someone still in, who stands still while shaking it; the last one in wins; dash distance and cooldown; holder speed; the tag-blocking pick-up; arenas without dead ends; a computer holder catches an idle player, and a sharp runner keeps away from a straight chase.

---

## General tuning notes
- The opening of stage 1 should get the player into action within about 5–10 seconds after the start jingle.
- Each signature mechanic should happen naturally within the first couple of minutes of play. Measure this in the soak test, and raise its chance if it's rare.
- Cap difficulty growth (for example `Math.min(stage,24)`) so late stages stay possible.
- After the player dies, wait for the screen to calm down before respawning, and give a short blinking invulnerability.
- Never start new attacks while the player is dead or a scripted sequence (capture, rescue, intermission) is running.
- Controller mapping: keep the template's default (d-pad or left stick to move, face buttons to fire, Start, Select), set through `buttons` in the `vaultCore({...})` call. Games with two actions put the main one (jump or fire) on A/Cross and the second on X/Square or B/Circle, and say so in the README's Controls table.
- New players need to see how to play: fill in the `controls` rows for the shared controls card (it shows on first visit and on pause), keep the title's controls line, and keep the early pace gentle. Endzone Rush first shipped too fast and unclear.
- Bat and ball: real clearing speed is about one brick per paddle bounce, so a 60–70 brick wall takes a good player 1.5–3 minutes; walls with lots of gold or silver take twice that. Time every wall with the test bot (Shatterwall's `levels` check prints seconds per wall), and add a small random wobble to the bounce so the ball can't loop forever.
