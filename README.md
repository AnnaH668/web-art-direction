# Web Art Direction

**English** | [简体中文](README.zh-CN.md)

An agent skill that makes AI design before it codes: look at references, choose from three real samples, approve the first screen, then build the site.

## Made with this skill

| | |
|---|---|
| <img src="showcase/breeze.webp" width="100%" alt="Breeze: a botanical print of a sweet pea in front of large script lettering, bending as the pointer moves"> | <img src="showcase/clay.webp" width="100%" alt="Clay: a wall of glazed relief tiles, some turning over in a new colour"> |
| **Breeze** · Move the pointer and the stem bends in the wind. | **Clay** · Pick a glaze, tap a tile, and it turns over. |
| <img src="showcase/suzhou.webp" width="100%" alt="Suzhou: scrolling through a painted handscroll, from the hills to a lake to an opera stage"> | <img src="showcase/fifty-three.webp" width="100%" alt="Fifty-Three: scrolling along the Tokaido road through layered woodblock prints"> |
| **Suzhou** · Scroll to walk into a scroll painted in 1759. | **Fifty-Three** · Scroll to walk the Tokaido through Hiroshige's prints. |

The brands are invented. Each site was made with the skill plus rounds of human feedback, so expect to steer it, not to get this in one go.

## How it works

| Step | What happens |
|---|---|
| 1 | Asks about your material, audience, goal and the feeling you want |
| 2 | Shows a board of real websites. **You pick** |
| 3 | Makes three very different first screens. **You choose** |
| 4 | Writes the chosen look into `DESIGN.md`, so later pages stay consistent |
| 5 | Builds the first screen for desktop and phone. **You approve** |
| 6 | Builds the full site, checks it and hands it over |

It also includes:

- **Eight interaction techniques**, each with a demo you can open: bending in wind, light that follows the pointer, brushing aside, turning over, dragging with momentum, walking in by scrolling, thumbnails that grow into pages, and small motion.
- **Rules for Chinese type**: line breaks, weight, punctuation, mixed scripts and font loading.

## Install

There is an English and a Chinese version of the skill. Install one, not both, or they will compete.

Download this repository, open a terminal in its folder, and run this for Claude Code:

```bash
mkdir -p ~/.claude/skills && cp -R en/web-art-direction ~/.claude/skills/
```

For other tools that read `SKILL.md`, copy `en/web-art-direction` into their skills directory.

## Use

> Make a site for my ceramics studio. The photos are in the photos folder.

Say "you decide, just finish it" to skip the stops.

## Check scripts

They need Node 22+ and Chrome, Chromium or Edge, with nothing else to install.

- `check` reads the code.
- `shoot` captures the page at rest.
- `motion` plays with the page and captures how it moves.

The scripts find mistakes; they do not judge beauty.

## Licence

[MIT](LICENSE). The images in `showcase/` are for display only and are not covered by it. Sources of inspiration and art are in [CREDITS.md](CREDITS.md).
