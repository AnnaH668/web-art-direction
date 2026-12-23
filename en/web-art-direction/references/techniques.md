# Technique library

Use `interaction.md` first to decide what the visitor does and what happens. Come here for how. Each technique has a demo you can open, in `assets/motion/`.

**Take the mechanics, not the look.** The words, colors and shapes in the demos are only there to make the movement visible. Copied as they are, they would make every site look alike again. Use this project's material, type and color, and tune the numbers to the material.

| The gesture | Suits | Demo |
|---|---|---|
| Bend in the wind | plants, cloth, hair, anything that hangs | `sway.html` |
| Light follows the pointer | ceramics, leather, paper, metal, print | `light.html` |
| Brush aside | mist, dust, snow, old photographs, before and after | `brush.html` |
| Turn over | cards, tiles, tickets, menus | `flip.html` |
| Drag with momentum | portfolios, records, shelves, timelines | `drag.html` |
| Scroll to walk in | spaces, hotels, exhibitions, product teardowns | `scroll.html` |
| Thumbnail grows into the page | work lists, products, case studies | `expand.html` |
| Buttons, menus, headline entrance | every site | `small.html` |

**One** large gesture per page, plus the small ones in `small.html`, is enough.

## Four shared parts

All in `kit.js`. Copy what you need; there is nothing to install.

- **`Spring`**: behind almost everything that follows the hand or settles. `hz` is how quick, `damp` is how firmly it stops. A new target midway never causes a jump.
- **`loop`**: stops when nothing moves, when off screen and in background tabs.
- **`follow`**: gives the pointer's position and its **speed**. Many gestures should be pushed by speed, not set by position.
- **`fit`**: keeps a canvas sharp and redraws on resize.

Set the spring by material. Start here, then tune by eye:

| Material | `hz` | `damp` |
|---|---|---|
| Grass, flowers, thin paper | 0.7–1.4 | 0.15–0.3, keeps swinging |
| Cards, tiles | 1.2–2 | 0.5–0.7, slight overshoot |
| Lamps, cameras, heavy things | 1.5–3 | 0.9–1, no wobble |
| Buttons, menus | no spring; CSS, with durations from `motion.md` | |

## Bend in the wind `sway.html`

- **How**: divide the stem into joints and walk up from the root, turning a little more at each, most at the tip. The pointer's speed pushes the spring; closer stems get more.
- **What matters**: wind crosses from one side to the other. Each stem has a slightly different pace.
- **Goes wrong**: rotating or skewing the whole thing looks like cardboard. Without a soft limit on the bend, a hard shake folds it over.
- **With a photograph**: lay it on a mesh bent along the same arc, so petals turn with the stem. Draw the shadow separately, with the same bend, a little offset.

## Light follows the pointer `light.html`

- **How**: make a height map (letters, pattern) and blur it slightly so edges have a slope. Shade by slope, then step toward the lamp a few times to find shadows.
- **What matters**: the lamp stays low. From straight above, relief disappears. Before anyone touches it, light comes from the upper left or right, so the letters are clear.
- **Goes wrong**: a hot spot washes out the letters. Roll the highlights off; never let them clip to white. Store height as floating point, because 8 bits show as terraces.
- **Simpler**: for a reflection on one panel, a CSS gradient that follows the pointer is enough. No WebGL needed.

## Brush aside `brush.html`

- **How**: prepare the same picture twice, clear and covered. A small grid remembers how far each spot has been cleared, and is enlarged as a mask.
- **What matters**: clear one stroke for the visitor on arrival, so the headline shows and the gesture explains itself. Then let it close slowly.
- **Goes wrong**: wiping only at each pointer event leaves a string of dots when the hand is fast. Wipe along the line between them.
- **For flow**: store a direction too, so the cover is pushed along. Good for mist and water.

## Turn over `flip.html`

- **How**: change the content at the instant the piece is edge-on, when nobody can see. Always draw the near face, and lettering is never mirrored.
- **What matters**: repeated taps carry on from the current angle. To turn a whole wall, stagger by distance, 40–60ms apart, like a wave.
- **Goes wrong**: fixed-length animations jump back on the second tap. Pieces that do not lift while turning cut into their neighbours.

## Drag with momentum `drag.html`

- **How**: use the browser's own horizontal scrolling, so touch, trackpad and keyboard already work. Add dragging and throwing for the mouse only.
- **What matters**: pausing before letting go means no throw. Past the end it stretches less and less, then springs back.
- **Goes wrong**: rewriting scrolling from scratch, which stutters on phones and blocks vertical movement.
- **For character**: things lean with speed and stand up when they stop.

## Scroll to walk in `scroll.html`

- **How**: the view stays put and scrolling only moves one camera forward. Everything has its own depth, and its size is 1 divided by distance.
- **What matters**: the next scene is visible in the distance from the start, and arriving is getting close to it. Nothing cuts and no screen is empty.
- **Length**: about 3–5 screens of scrolling per shot. Shorter is dizzying, longer is tiresome.
- **The whole page is one road**: carry one thing from start to finish, such as a small figure who walks along, a ground color that changes with the place, or a cloud that returns. The middle falls apart most easily, into a list of text on the left and a picture on the right, and the mood breaks there.
- **Total length**: 5–7 sections, usually 12–20 screens on desktop. Every screen of scrolling shows something new.
- **Goes wrong**: fading each scene in and out turns it into slides. A camera that lags too much keeps drifting after the hand has stopped. Nothing but background between two scenes looks broken.

**When cutting one picture into layers**: as the foreground moves, parts that were never drawn come into view, and large automatic fills look smeared. Choose pictures with clear depth and little overlap. Move the foreground only slightly, or have the next scene take over as it leaves. Look at every filled area at full size. If it is not clean, do not cut the picture; slowly moving in on the whole image is beautiful too.
- **Reduced motion**: do not pin the view; lay the content out in order.

## Thumbnail grows into the page `expand.html`

- **How**: use View Transitions and give the small and large pictures the same name, so the browser moves them as one object. Browsers without it simply switch.
- **What matters**: going back shrinks into the same thumbnail. The address changes too, so Back works.
- **Goes wrong**: two elements sharing the name at the same moment cancels the transition. If the two crops differ a lot, the middle shows a double image; keep the subject in the same place.

## Small motion `small.html`

- A link's line enters on one side and leaves on the other.
- A menu grows from the corner of its button and closes faster than it opens.
- Each headline line rises from its own edge, 70ms apart, once.
- A button's answer replaces its label in place; the width does not change.

## Gestures not listed

Write the physics in one sentence: what is pushed, where the force comes from, how heavy it is, how it stops. Then adapt the nearest technique above. Build a rough version from plain gray blocks and get the feel right before adding material. No amount of light and shadow rescues a wrong feel.
