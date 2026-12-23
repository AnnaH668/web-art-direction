# Composition, color, pictures

## Composition

**One lead per screen.** Ask what is largest here. The second thing should be clearly smaller, about half. Equal weight everywhere is where the template look comes from.

**Set a few lines first.** The whole page shares a small number of vertical alignments. Put most things on them, then let one thing cross on purpose. All aligned is stiff; nothing aligned is a mess.

**Choose by content:**

| Content | Try |
|---|---|
| One very good photograph | full bleed, very few words |
| Many works or goods | uneven sizes, or an index with previews |
| One important sentence | a screen of its own, set large |
| Specs, prices, hours | a well-set table or list, not cards |
| A true sequence | steps, with picture and text changing together |
| Two states | a slider or a switch |
| A system, relationship or flow | a diagram labelled on the drawing |
| How a product works | the real interface or object, as large as possible |

**Pacing.** Alternate full and empty. Leave 120–200px between sections on desktop and 64–104px on phones, and vary it. A new ground, a change of scale or a picture running to the edge can all mark a new passage.

**Space needs a purpose.** It should push the eye to the lead. If there is simply not enough content, merge the section or enlarge the lead.

**Wide screens and phones.** At 1920 the content has a maximum width; only pictures and grounds reach the edge. On phones, decide order and crop again so the lead still leads.

**Radius and shadow.** Nested outer radius = inner radius + padding. Two or three radii across the site. Shadow means "raised", not "important". Where space can separate, skip the box.

## Color

- Take color from the material or the client's real world: wood, glaze, old tickets, shop signs.
- Set proportions first: one large ground, one ink, one accent. The accent marks only the most important action or moment; used often, it stops being one.
- One bold saturated field is often more memorable than pale grey with a little blue.
- Greys with a trace of the brand hue hold together better than pure grey. If the brand is pure black and white, use pure black and white.
- Mix in OKLCH, where lightness is easier to control.
- Contrast: 4.5:1 for body; 3:1 for large text (24px, or 18.7px bold) and control edges.
- Color alone never carries a state. Add words or an icon.

Declare every color as a variable named by use: `--color-paper`, `--color-ink`, `--color-accent`.

## Pictures

Picture quality sets the ceiling for the whole page.

- **Few and good**: three strong ones beat ten fillers. Nothing blurred, watermarked or badly lit.
- **Consistent**: pictures on one page should look as if one person shot them on one day. Match light, temperature and crop; failing that, convert all of them to one color or one treatment.
- **Compare several scans of the same work**: museums and printings differ a lot, one greenish, another on warm paper. Look at them side by side before choosing, and keep to one source per page where you can. Then leave its colors alone; do not brighten or saturate by habit.
- **Crop with nerve**: enlarging the subject and cutting some of it off is stronger than centring all of it. Keep the information a buyer needs.
- **Large enough**: a full-bleed picture is 2400px or more on its long side. Check at 2× density.
- **People**: library portraits never pose as customers, staff or reviewers.
- **Texture**: grain, halftone and paper must relate to the content and be judged at real size. A layer of noise added for "texture" does nothing.
- Load the main opening picture at once and the rest lazily. Give every image dimensions so the page does not jump.
- `alt` says what is in the picture; purely decorative ones get an empty `alt`.

For library or open-collection pictures, record source, author and licence, and credit as the licence asks.
