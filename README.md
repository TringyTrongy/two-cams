# Two Cams

Type a name, or sign the card. The page works out the two metal discs a machine needs to write it, and then turns them.

**[Turn it](https://tringytrongy.github.io/two-cams/)**

![Two rollers ride the wobbly edges of a blue and a brass disc, and a pen writes Hello.](media/two-cams.gif)

## How it works

1. **Letters to a path.** The letters are a single-line script, so the pen has one stroke to follow and no outlines. It slows down for corners.
2. **Path to angles.** The pen sits where two rods meet. For every spot on the card there is one angle for each lever that puts it there.
3. **Angles to discs.** Each lever carries a roller. The path of that roller, seen from the turning disc, is where a cutter as wide as the roller has to go. What is left over is the disc.
4. **Discs to ink.** Then I forget the letters. The rollers are pushed against the finished metal, moment by moment, and the pen goes wherever that puts it. That is the ink you see.

Step 4 is why the roller slider matters. A roller cannot get into a bend tighter than itself, so fat rollers write badly. The page says by how much.

A third, small disc lifts the pen between strokes.

## Take it with you

"Save the drawings" gives you an SVG at full size in millimetres: three discs, two levers, the rods, two rollers and a base plate with its holes in place. Not in it: screws, the spring, a holder for the card, and whatever carries the bumps of the lifting disc to the pen.

## Limits

- Nobody has built this. If you do, please show me.
- The red lifting disc is drawn but not simulated. The pen goes up when the plan says so.
- It would probably jam. At the steepest places the edge pushes about 70° away from the way the lever wants to move. A real machine would need gentler slopes, so bigger discs, smaller writing or fewer letters.
- I did not check whether plates and screws bump into each other, how strong anything is, or how stiff the spring must be. Wobble and friction are left out.
- Letters are Latin only. For any other script, sign the card.
- A roller is only checked against the edge at 2,400 places round the disc.
- Tested in desktop Chromium, also at phone size. Not on a real phone, and not with a screen reader.

## Tests

`npm test` runs 12 checks. Among them: thin rollers write six different names to within a tenth of a millimetre on average, fat rollers always do worse, no roller is ever inside the metal and each one touches it, for several names and roller sizes, and the drawing has the parts it says it has. The first published version cut the discs wrong where a roller doubles back, and left square tabs on them. A review caught it, and there is a test for it now.

## The people who did build one

Jaquet-Droz's [writer](https://en.wikipedia.org/wiki/Jaquet-Droz_automata) from the early 1770s can be set to write any text of up to 40 letters, and still works. [Maillardet's automaton](https://en.wikipedia.org/wiki/Maillardet%27s_automaton) from around 1800 keeps drawings and poems in brass cams.

## Run it

`npm start`, then open http://localhost:4186. No build step and nothing to install.

Letters: EMS Allure by Sheldon B. Michaels, after Allura by Rob Leuschke. Type: Federo and Cabin. All SIL Open Font License. Code: MIT. Built with Claude Code.
