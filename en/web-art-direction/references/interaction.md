# The signature interaction

Read this when the first screen should be remembered. An information page or a form does not need it; ordinary controls done well are enough.

## Find the gesture in the material

Do not start from an effect. Ask: **how would someone touch this thing in the real world?** Bring that gesture to the screen.

| Material | Real gesture | On screen |
|---|---|---|
| A cut flower | it sways in a draught | the pointer stirs the air; flower and shadow bend together |
| A glazed tile | tilt it to the window, turn it over | the reflection follows the pointer; a tap turns the tile and changes the glaze |
| A scroll or map | unroll it, lean in | drag to travel, brush aside what covers it |
| Paper or cloth | lift, fold, hold to the light | a corner lifts to show the next sheet |

Write one sentence: "When the visitor does ___, ___ will ___." If it still works for another trade, it is too general. Particles, glows and cursor trails usually fail here.

## What makes it work

1. **It looks good at rest.** Make the still picture worth a poster, then add interaction. Motion cannot rescue weak composition.
2. **It explains itself.** Let the page move slightly on its own as a hint, with one short line of text. No tutorial.
3. **It answers at once.** The picture changes in the same frame as the pointer, then settles according to its weight. It never stops dead.
4. **It varies.** Position, speed and direction change the result, so people try again.
5. **It leads somewhere.** The next stem, a new wall, further along the scroll; not a wobble on the spot.
6. **The headline belongs to the scene.** Give it a place in depth: a flower crosses it, a peak hides one corner, it is fired into the tile. It stays readable throughout.
7. **It helps them decide.** Playing should bring people closer to the goal: pull down cloth and see the metres, repaint the wall and see whether it suits. A gesture that answers nothing is not touched twice.
8. **There is only one.** Everything else is quiet, and small text sits on a steady ground.

## Making it feel real

- **Start from the real thing.** Museum scans and product photographs carry their own detail. Remove yellowed paper, stains and captions, then check the subject is unharmed.
- **Keep the light consistent.** One source sets highlights, shading and shadows. A shadow grows fainter and softer with distance.
- **Give materials depth.** Glaze is dark in hollows and thin on edges; mist has thick and thin parts. Perfectly even color looks like plastic.
- **Bend without squashing.** A stem turns along its length and the petals turn with it; do not skew the whole picture.
- **Allow small irregularities** in edges, angles and color, just below the level people notice.

`techniques.md` explains how to build each gesture and where it goes wrong. CSS or Canvas is enough for small deformations; use WebGL for light, flow and many pixels. To read an image's pixels, its server must allow cross-origin use. Otherwise use a local file.

## Choosing the face

Set the real headline in 8–12 faces and view them beside the picture. The face should relate to the material: engraver's script for flower engravings of the same period, a fat rounded serif for thick clay. English headlines suit an international audience. For Chinese headlines, look for a face with a trace of the hand, so that large characters do not turn stiff.

## Always check

`scripts/motion.mjs` captures these four moments: **at rest, in motion, at its most violent, after release**. The violent one gives you away: squashing, gaps, smearing.

- Go through every item it can switch to, and look at each.
- A finger can do it on a phone, and the page still scrolls.
- The keyboard can do the same thing, with visible focus.
- With reduced motion, the picture is complete and the buttons still work.
- If the picture fails to load, the headline and text remain.
- It stops computing when the page is in the background.

When someone says "ugly", first ask whether it is too full or too busy. One lead, plenty of space and two or three colors often help more than another effect.
