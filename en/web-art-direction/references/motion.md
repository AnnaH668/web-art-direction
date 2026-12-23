# Motion

## Should it move?

Each movement must help the visitor understand something: where it came from, what it became, what can be clicked, where they are. If it doesn't, cut it.

A page has **one** main moment of motion, usually the memorable thing. The rest supports it quietly. When every section fades up, nothing stands out and everyone waits.

## Pick one kind

- **Entrance**: the first screen arrives in reading order, 1.2 seconds in all, once.
- **Scroll story**: the picture holds while content changes with the scroll. It suits a true sequence or a product taken apart. Keep the camera continuous: each scene starts where the last one ended, with no jump cuts.
- **Direct handling**: drag, switch or follow the pointer, so visitors try it themselves. Always give touch an equivalent.
- **A living scene**: water, light or cloth changing slowly. Barely noticeable is best.

## Values

| Case | Duration | Easing |
|---|---|---|
| Press, hover | 100–180ms | `ease-out` |
| Menu or overlay in | 180–260ms | `cubic-bezier(.2,.8,.2,1)` |
| Overlay out | about a third shorter than in | `ease-in` or the same |
| Large entrance | 500–900ms | `cubic-bezier(.16,1,.3,1)` |
| Text line by line | 50–80ms apart | same |
| Tied to scroll | no duration | linear, or lightly smoothed |

- Animate `transform` and `opacity`, with `clip-path` and `filter` when needed. Never `width`, `height`, `top` or `left`, which stutter.
- Never `transition: all`. Name the properties.
- A press scales to about 0.97, no further.
- Any animation can be interrupted. Scrolling back and fast input must not break it.

## Required

- Under `prefers-reduced-motion: reduce`, show the result directly with nothing missing.
- Content is visible without scripts. Do not start at `opacity: 0` and wait to be rescued; let the script add a class first, then hide.
- Never take over scrolling. Visitors can always scroll away.
- Hover effects sit inside `@media (hover: hover)`, and touch has another way to the same information.
- Anything that plays by itself for over 5 seconds can be paused. Stop computing when it leaves the screen.
- Keyboard focus appears at once, without animation.

CSS is enough for small motion. Bring in a library such as GSAP for complex timelines and scroll stories. Use what the project already has, and do not add a dependency for one fade.

When the picture changes, small text stays on a steady ground. A moving boundary may cross a large headline, never body text.

One screenshot cannot judge motion. Run `scripts/motion.mjs` for a sheet, then scroll it yourself and watch the start, the middle, the end and the way back. `assets/motion/small.html` shows buttons, a menu and a headline entrance.
