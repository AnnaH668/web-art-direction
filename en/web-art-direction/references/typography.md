# Type

These values are starting points. With a new face, look again using the real headline.

## Choosing faces

- Two families at most, plus one with a single job if needed (a wordmark, large figures).
- Do not choose by reputation. Set the **real headline** in three candidates, enlarge the captures, compare, then decide.
- Inter, Roboto, Poppins, Playfair Display and Space Grotesk are good faces that turn up by default. Use them with a reason.
- Check the licence. Commercial use and web embedding are separate rights, and a desktop licence is not a web licence. Record it in `DESIGN.md`.
- Load only the weights in use. Never let the browser fake bold or italic.

## Size and leading

| Use | Latin | Chinese |
|---|---|---|
| Opening headline | 56–120px, line-height 1.0–1.1 | 44–96px, line-height 1.15–1.3 |
| Section heading | 36–64px, line-height 1.1–1.2 | 30–52px, line-height 1.25–1.35 |
| Body | 16–18px, line-height 1.5–1.6 | 16–18px, line-height 1.75–1.9 |
| Small text | 13–14px | 13–14px, never under 12px |
| Line length | 45–75 characters | 28–38 characters |

- Hierarchy comes from **distance**. The largest size is at least four times the body, or it is small with a lot of space around it. Tiny steps make a flat page.
- Keep to 5–6 sizes and 2–3 weights per page.
- Leave at least twice as much space above a heading as below, so it belongs to what follows.
- Use `clamp()` for fluid sizes and check both ends, 390 and 1920.

## Chinese

Latin rules do not carry over.

- **There is no italic.** Browsers slant the characters and it looks bad. Emphasise with weight, size, a different face or emphasis dots.
- **Break headlines by hand**, by meaning, never inside a word, never leaving one or two characters on the last line. Use `<br>`, or wrap phrases in a `white-space: nowrap` span, and break separately for phones. `text-wrap: balance` helps but does not know what words mean.
- **Tracking**: 0 for body. Try 0 to -0.02em on large headlines; Songti-style serifs often look better slightly open (0.02–0.08em). The -0.04em common in Latin makes characters collide.
- **Weight**: characters have many strokes and look darker than Latin at the same weight. 500–600 often outlasts 900 on a headline. Nothing under 300 below 18px.
- **Use Songti-style serifs large**, and a sans for small screen text. Enlarge the serif and check for hairlines that vanish or rough outlines.
- **Check for missing characters.** Many display faces have partial sets, or only Traditional forms. Run all page text through the face and change it if anything falls back.

### Mixing scripts

- List the Latin face first in `font-family`, then the Chinese one, so figures and Latin words use the Latin face.
- The two often look different in size, with Latin usually smaller. Add `size-adjust: 104%–110%` to the Latin `@font-face`, or pick a face with a large x-height.
- Leave a little space between Chinese and Latin or figures. Use `text-autospace: normal` where supported, and do not also type spaces into the text.
- A large English headline with small Chinese is fine only if the intended reader still gets the main point at a glance.

### Punctuation

- Use full-width marks (，。：；) and one quotation style throughout.
- No punctuation at the start of a line: `line-break: strict`.
- Adjacent marks close up: `text-spacing-trim: normal`, the default where supported. Hang an opening quotation mark on a large headline by hand so the edge looks aligned.
- The name dot in 安娜·阿特金斯 is often taken over by the Latin face and shrinks. Look at any paragraph with names, and list the Chinese face first there if needed.
- Do not set Simplified body text in a Traditional face: commas and full stops move to the centre of their square. It can work for a headline once you have checked the forms.
- Large headlines usually drop the final full stop.

### Loading Chinese fonts

One face is often several megabytes. Choose:

1. A service that slices by character, such as Google Fonts. Check that it is reachable where the audience lives; for mainland China, plan to self-host.
2. Self-hosted woff2 slices with `unicode-range`.
3. A subset, when only a few headline characters use the face. Rebuild it when the copy changes.

System fonts for body and a special face for headlines is fast and steady:

```css
:root {
  --font-display: "Your Latin display", "Your Chinese display", "Songti SC", "Noto Serif SC", serif;
  --font-body: "Your Latin body", "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
}
```

Set the language: `<html lang="zh-CN">`, or `zh-Hant` for Traditional. The wrong value can bring up Japanese forms.

## Details

- Prices, timers and table figures: `font-variant-numeric: tabular-nums`.
- Phone inputs at 16px or more, or iOS zooms the page.
- `text-wrap: pretty` on paragraphs, `balance` on headings.
- Curly quotes, a real ellipsis and en dashes in English.
- Put text over a picture where the picture is already quiet, not under a heavy black gradient.
