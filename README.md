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

## Lessons

The **Lessons** button opens eleven built-in teaching sequences. Each lesson sets both teams, then plays a full sequence step by step with a caption for every step and a question at the end. You are always Red. Blue is the opponent. Arrows follow the team colours set in the colour dropdown.

When you press **Play**, every step stays on screen for the same time. Set it with the **Step time** control under the pitch (1 to 30 seconds, 4 by default).

| Group | Lessons |
|---|---|
| Build-up against a high press | The 6 drops to make a back three · The third man · The pressing trap on the touchline |
| Progression against a mid block | The switch of play · The player between the lines · Mid block: compact, then press on the trigger |
| Chance creation against a low block | Overlap and cutback · The wall pass · Low block: slide, cover, protect the box |
| Transitions | Counter-attack · Counter-press |

Lessons live in the `LESSONS` array in `index.html`. Each step lists its caption, its actions, and any silent repositions.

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
