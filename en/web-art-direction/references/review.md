# Check

Fix errors first, then judge the design, then the details. Tuning a button radius is pointless while the first screen is weak.

## 1. Run the scripts

`check.mjs` reads code. `shoot.mjs` takes screenshots and measures what was rendered. Every `ERROR` must be fixed. A `WARN` may be intended: fix it, or give the reason at handover.

## 2. Look at the screenshots

Look as someone who did not make it. If your tool supports an independent reviewer and the user allows it, give that reviewer only the screenshots and `DESIGN.md`, without explaining your thinking.

**First screen**
1. Within three seconds, is it clear who this is, what they do and where to click?
2. Squint. Is the first thing you see the thing you should see?
3. Swap in a competitor's name and logo. If it still works, it is not specific enough.
4. Cover the picture: is there still a design? Cover the words: does the picture still make sense?
5. Does it trip the template-look list in `directions.md`?

**Screen by screen**
1. What leads each screen? The one where you cannot say is the weakest.
2. Do two screens in a row share a composition?
3. Is the opening idea still there at the footer?
4. Read only the headings. Do they tell one complete story?
5. Is there decoration nobody would miss? Remove it.

**At 100%**
1. Do headlines break by meaning? Is any word stranded?
2. Are pictures sharp, well cropped and evenly lit?
3. Is everything that should align aligned? Icons with text, labels inside buttons?
4. Do scripts, figures and punctuation sit well together?

Mark each screen good, fine or weak. **Fix the weak ones first**, usually with a new composition or new material rather than adjusted values.

## 3. Use it

- The main action works from start to finish. If a form has no backend, say so; do not fake a success message.
- The keyboard alone gets through, focus is visible, and overlays close with Esc and return to where you were.
- The phone menu opens and closes, and tap areas are at least 44×44px.
- Nothing is lost at 200% zoom or 320px width.
- Look again with reduced motion on.
- Where there is data, look at loading, empty and error states.

## 4. Report

Order by effect on the visitor, one line per cause:

```
1. [Serious / Moderate / Detail] where · what happens · how to fix
```

- Serious: cannot be understood, clicked or read, misleads, or the first screen's direction fails.
- Moderate: clearly hurts the look or the reading, but works.
- Detail: visible only up close.

If there are no findings, say so; do not pad. Anything untested is "not verified", never "passed".
