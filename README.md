# ⚽ Football Tactics Board

An interactive football tactics board modelled on a physical magnetic whiteboard — with **multi-phase animated tactics**, football-aware drawing rules, and a built-in **AI analyst**. The whole application is a single self-contained HTML file with zero external dependencies.

**Live:** https://shazidaraf.github.io/Football_Tactics_Board/

---

## The board

- Drag-and-drop pitch with 22 player magnets and a draggable ball
- Opens with **no squad** on either team (plain numbered magnets). Preset squads (**Real Madrid**, **Barcelona**) can be loaded from the squad menu, with ratings across nine attributes, eight formations per team, substitutions from the bench
- Toggle **Number / Name / Face** display per magnet — photos supported
- The ball can be picked up and assigned to any player at any time, in any mode
- **Reset** returns to the default 4-3-3 v 4-3-3 at kickoff positions with no squads loaded

## Drawing tactics

Tools: **RUN · PASS · LOB · THROUGH · LOB THRU · DRIBBLE · SHOT · MARK · PRESS · ZONE**, with a colour dropdown. By default each team draws in its own colour (Red team yellow, Blue team white); both colours can be changed there, or you can pick one colour for everything. Every line is drawn straight from start to end, and each team has its own sequence badges.

The board enforces real football grammar:

| Rule | Meaning |
|---|---|
| Possession | Pass / lob / dribble / shot can only start from the player with the ball |
| Receivers | A pass or lob must end on a teammate (auto-snapped to the closest) |
| Through balls | **THROUGH / LOB THRU** play into space — the closest teammate is auto-assigned a run to receive |
| One ball action per phase | Receive-then-play is always two phases |
| Off-ball | Runs must start from a player; the ball carrier dribbles, he doesn't "run" |
| Marking | A mark must pair a player with an **opposite-team** player |
| Pressing | A **PRESS** starts on a player without the ball and ends on an **opposite-team** player. It is drawn as a line of chevrons ending in a bar, and the presser stands in front of his man in the next phase |
| Zones | Auto-numbered Z1, Z2… with their own id series |

Click any drawing to edit it directly — drag its ends or body, press **Delete** to remove. No separate edit/erase tools needed.

## Phases — tactics that unfold

A tactic isn't one frozen picture. Draw the first moment, press **NEXT PHASE**, and the move *executes*: players glide along their runs, the ball travels the pass chain, and you draw what happens next on the resulting picture.

- Movers appear as solid magnets at their new positions (matching your Number/Name/Face settings); their originals hide so the board reads as one picture
- The ball follows passes automatically, settling at the receiver's feet
- Step back and forth, or press **play** to animate the whole move
- Earlier phases linger faintly as a trail
- **Silent repositions:** in phase 2 or later, drag a player to record where he stands as that phase opens. No arrow is drawn, so a whole block can slide across without clutter
- **Phase notes:** a caption bar under the pitch holds one note per phase. Notes and repositions export and import with the board

## Play-by-play

Every player action is narrated under the board, split by team side:

> *1. Yamal (10) passes to Raphinha (11).*
> *2. Raphinha (11) runs onto it.*

Click a sentence to highlight its arrow on the board (jumping to the right phase); click an arrow to highlight its sentence.

## Tactics

The **Tactics** button opens one folder that holds every sequence you can play step by step. Each one sets both teams, then plays the move with a caption for every step and, for lessons, a question at the end. You are always Red. Blue is the opponent. Arrows follow the team colours set in the colour dropdown.

When you press **Play**, every step stays on screen for the same time. Set it with the **Step time** control under the pitch (1 to 30 seconds, 4 by default).

### Basics

The **Basics** folder holds the sixteen built-in lessons:

| Group | Lessons |
|---|---|
| Build-up against a high press | The 6 drops to make a back three · The third man · The pressing trap on the touchline |
| Progression against a mid block | The switch of play · The player between the lines · Mid block: compact, then press on the trigger |
| Chance creation against a low block | Overlap and cutback · The wall pass · Low block: slide, cover, protect the box |
| Transitions | Counter-attack · Counter-press |
| FC 27 · Attacks to practise in the game | Curved run and lobbed through ball · Pass and follow, then cut back · Drop, lay off, winger curves in · Counter against a high line · Switch, overlap decoy, finesse from the edge |

Built-in lessons live in the `LESSONS` array in `index.html`. Each step lists its caption, its actions, and any silent repositions.

### Folders kept in the repo

Every folder inside `tactics/` that is listed in `tactics/index.json` loads by itself under **Tactics**, tagged **GitHub**, on every device that opens the site. Right now that is `pep_guardiola`, `jurgen_klopp`, `hansi_flick`, `marcelo_bielsa` and `mikel_arteta`. To add one, put a folder of board exports in `tactics/` and add it to `tactics/index.json`. Deleting a GitHub folder in the Tactics list only hides it in that browser. **Restore Basics** brings it back.

### Importing a file or a folder

**Import** asks for **a file** or **a folder**.

- **A file** is one board export (`.json`). It opens straight away in the lesson bar, with its steps, captions and question, and it is saved in the Tactics folder next to Basics.
- **A folder** loads every board `.json` inside it as its own tactic, sorted by name (`1-…`, `2-…`, `10-…`). It appears in the Tactics folder under the folder's own name, for example *Pep Guardiola*, and its first tactic opens. Files that are not board exports are skipped, and the message says how many.
- Importing the same file or folder name again replaces the old copy.
- A file without a `lesson` field takes its title from the file name, and plays every drawn phase.

Imports are saved in **this browser only** (localStorage, key `ftb.tactics`). They stay after a refresh, but they do not reach other devices, other people or GitHub. **Export** downloads the tactic on the board as JSON, so you can keep a copy.

### Deleting

Every folder and every tactic in the list has a delete button. The first click asks, the second deletes. This works for an imported folder, a file inside it, a single imported file, a built-in lesson and the whole Basics folder. Deleting only changes your own browser, never the files on GitHub. **Restore Basics** brings back any built-in lessons you removed.

## Analysis

The **Analysis** button sits next to **Tactics**. It analyses the picture on the board right now: the phase on screen, with every player where he stands in that phase. Pick one map from the menu and it is drawn straight onto the pitch, with a bar underneath that explains it. The map updates by itself when you drag a player, change phase or give someone the ball. Pick it again, or press **Off**, to clear it.

| Group | Map | What it shows |
|---|---|---|
| Heatmaps | Pitch control | Which team reaches each area first |
| | Space | Where the pitch is open |
| | Possession | Where the team on the ball has bodies |
| | Danger | Threat zones near the opposition goal |
| | Carry | Where the ball carrier can run with the ball |
| Measure | Distances | Each player to his nearest opponent, in metres (green 10 m+, amber 5 to 10 m, red under 5 m) |
| | Passing lanes | Which passes from the ball carrier are open, and which defender blocks the others |
| Team shape | Whole team | Width, depth and area of each team's ten outfield players |
| | Around the ball | Players of each team within 20 m of the ball, with the local count (for example Red 4 v 3 Blue) |
| | Around a player | Click a player: his teammates within 20 m with distances, and the opponents pressing him |

Heatmaps have a **Colours** choice (Auto, Red to Blue, Rainbow, Viridis, Inferno, Greyscale). The analyst's heatmaps are drawn on the board the same way.

## How to use

A short **How to use** list sits at the top of the Home tab: one line each for Tactics, Scenarios, Analysis, 3D View, drawing, moving players, and Export / Import. It starts folded to one line: press **Show** to open it and **Hide** to fold it again. The board remembers your choice.

## Full screen

Press **Full screen** in the top-left corner of the board. The pitch fills the screen, with the step strip on top when a lesson or sequence is loaded. The tools and the player panel (name, shirt, ratings) start hidden. In the bottom-right corner, **Analysis** opens the map menu, **Show tools** floats the tool column beside the pitch without moving it, and **Player panel** brings the panel back. **Exit full screen** or Esc returns to the normal page. On a phone, turn it sideways for a bigger pitch.

## 3D view

Press **3D View** in the top bar. The board turns into a 3D pitch, with a wide view of the whole pitch and nobody selected. Click a player to select him. There are three cameras.

- **Orbit**: the camera circles around the selected player from above, or the whole pitch when nobody is selected. Drag to circle, scroll to zoom.
- **Player's eyes**: you stand where he stands and look around. Drag to turn your head, scroll to zoom in or out.
- **Ball**: the camera sits low behind the ball and follows it as it is passed. Drag to circle, scroll to zoom.
- **The ball**: with Move picked, drag the ball (no Ctrl needed). Drop it beside a player to give him possession, or in open space to leave it loose, the same as on the 2D board.
- **Analysis in 3D**: any Analysis map (heatmaps, distances, passing lanes, team shape) is painted on the 3D grass, under the players, and follows Back, Next and Play.
- **On phones and narrow screens** a small blue Analysis button sits on the board, next to Full screen, so you can change maps without scrolling up. It works in 2D and 3D.
- When the mouse is over a player or the ball, it lights up with a ring, so you know you can click or drag it. The same happens on the 2D board.
- Click any player in 3D to switch to him. Press **✕** or Esc to go back to 2D.
- **Ctrl + drag** uses the tool picked in the left column, shown in the 3D bar as "Ctrl + drag: Move" and so on. With **Move** (the default) it moves a player: at step 1 this changes the starting position, at a later step it records where he stands for that step only. With **Run, Pass, Lob, Through, Dribble, Shot, Mark, Press or Zone** it draws that line from the player, with the same rules as the 2D board (only the man on the ball passes, a press ends on an opponent, and so on). Cmd works too on a Mac.
- **On a phone**: drag to look, pinch to zoom, tap a player to select him, and press and hold a player, then drag, to use the tool on the left.
- Back, Next and Play in the step strip still work, so the players move through the lesson in 3D.

The 3D library (`vendor/three-lite.js`, a trimmed build of three.js, MIT licence in `vendor/three-LICENSE`) loads only when you first open 3D.

## Scenarios

Fifteen built-in match situations — low block, high press, **suffocating press**, gegenpress, positional attack (3-2-5), offside trap, long goal-kick battle, corners and more — plus your own saved scenarios. Everything exports/imports as JSON, phases included.

## The ANALYST

An in-app AI analyst (Claude, bring your own API key) that answers tactical questions **and draws on the board**:

- A three-path deterministic router decides how much board context the model needs — none, a sampled slice, or full agentic tool access — before the model is ever called
- The **Sampler** skill extracts only the relevant slice of the board per question instead of dumping raw JSON
- Fourteen tools, including four render tools: phased purple coaching arrows with per-team letter badges, zone highlights (Z-ids), locally-computed heatmaps, radar/bar charts
- The analyst knows each team's **direction of play**, is barred from drawing own-goal shots, and obeys the same one-ball-action-per-phase rule you do
- Suggestions land on an overlay with **Keep / Dismiss** — Keep converts them into your own editable drawings, phases intact
- All rendering degrades gracefully offline

## Architecture notes

- **Single file.** Everything — styles, logic, the inlined Sampler skill — ships in `index.html`
- **Context efficiency over completeness.** The model receives computed facts and sampled slices, never the full board dump
- **Deterministic routing before LLM autonomy.** Rules decide the autonomy level; agentic tool-calling is reserved for genuinely complex questions
- Tested with jsdom test suites (~300+ assertions)

## License

**All rights reserved.** This project may not be shared, re-uploaded, re-hosted, or reused. Only can be used with the author's hosting.
See [LICENSE](LICENSE).

---

*Built by Md Shazid Islam as a study tool for learning football tactics.*
