---
name: Sous
description: The household's recipes as tickets on a kitchen pass, clipped to a steel rail and read time first.
colors:
  red: "#bb1c14"
  red-press: "#981610"
  red-wash: "#fbe5e2"
  pass: "#dfe3e6"
  pass-deep: "#d0d6da"
  ticket: "#fafbfc"
  ticket-press: "#eef1f3"
  ink: "#141516"
  ink-2: "#404447"
  ink-3: "#5f6367"
  perf: "#adb4ba"
  field: "#787e84"
  steel-hi: "#d2d6d9"
  steel: "#959ba0"
  steel-lo: "#5d6368"
typography:
  display:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.4rem + 1.8vw, 3rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  step:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 0.95rem + 1.5vw, 2.25rem)"
    fontWeight: 500
    lineHeight: 1.32
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "\"tnum\", \"lnum\""
  ui:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1
  label:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.12em"
  figure:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontFeature: "\"tnum\", \"lnum\""
    fontVariation: "\"wdth\" 62"
  wordmark:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 850
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontVariation: "\"wdth\" 112"
  code:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  ticket: "0px"
  badge: "2px"
  control: "3px"
  rail: "5px"
  round: "50%"
spacing:
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-5: "24px"
  space-6: "32px"
  space-7: "48px"
  space-8: "64px"
  gutter: "clamp(16px, 2.5vw, 32px)"
  bar: "56px"
  tear: "7px"
components:
  button:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  button-hover:
    backgroundColor: "{colors.ticket-press}"
  button-active:
    backgroundColor: "{colors.pass-deep}"
  button-primary:
    backgroundColor: "{colors.red}"
    textColor: "{colors.ticket}"
    typography: "{typography.ui}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.red-press}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  button-quiet-hover:
    backgroundColor: "{colors.pass-deep}"
  button-pressed:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.red}"
  search-field:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.control}"
    height: "40px"
    padding: "0 12px"
  chip:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 0 0 8px"
  ticket-card:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ticket}"
  ticket-card-hover:
    backgroundColor: "{colors.ticket-press}"
  rail-ticket:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ticket}"
    padding: "16px 16px 23px"
    width: "15rem"
  panel:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ticket}"
    padding: "16px 24px 32px"
  course-link:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    typography: "{typography.ui}"
    padding: "6px 16px"
  course-link-active:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
  masthead:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
    height: "{spacing.bar}"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ticket}"
    rounded: "{rounded.control}"
    width: "min(32rem, calc(100vw - 32px))"
---

# Design System: Sous

## Overview

**Creative North Star: "The Ticket Rail"**

Sous is the pass in a working kitchen. Recipes are thermal-white tickets laid on a cool grey counter and clipped to a steel rail, and they are scanned the way an expo reads orders: time first, then what it takes, then the name. The system is printed in two inks, black and one red, and the red is spent only on what is live, selected or actionable, so a glance across any screen finds the next thing to do.

Density is a working density. The library is a tight grid of small tickets with a figure foot; the recipe is one large ticket clipped under a rail with straight-edged panels below it; cook mode fires the current step as a big ticket on the rail with the queue and running timers hanging beside it, legible from across the counter. One family, Archivo, carries everything: condensed and heavy for figures, regular width for titles and reading text, small tracked capitals for ticket headers.

The world refuses the cookbook page and the rounded photo-card grid. There are no drop shadows, no soft radii on tickets, and no filters on photographs.

**Key Characteristics:**
- Two inks on thermal paper: black for everything, red only for live, selected or actionable.
- Thermal-white tickets with a torn bottom edge on a cool grey pass.
- One steel rail with clips as the only ornament, and it always holds a ticket.
- Archivo throughout; times and counts in condensed heavy tabular figures in fixed columns.
- Square ticket corners, dashed perforations between a ticket's head and body, flat surfaces.
- Photos as shot.

## Colors

A cool, near-monochrome kitchen palette (grey counter, white paper, black print) with a single red second ink.

### Primary
- **Expo Red** (`red`): the second ink. Primary actions (Begin cooking, Next step, Save), the selected ticket's top edge and figures, the active course count, the fired step number, running timer clocks, ingredients the cook has on hand, focus rings, caret, field-focus underlines, hover on text links, field errors. Contrast 6.2:1 on ticket, 5.0:1 on pass.
- **Pressed Red** (`red-press`): hover and pressed state of red buttons, and hover inside a done timer.
- **Red Wash** (`red-wash`): text selection highlight only.

### Neutral
- **Pass Grey** (`pass`): the counter. Page background behind every ticket and panel; the active masthead nav item.
- **Deep Pass** (`pass-deep`): hover on the pass, pressed buttons, loading ghosts, the empty photo slot.
- **Thermal White** (`ticket`): ticket and panel paper, the masthead and cook bars, the selected course row.
- **Ticket Press** (`ticket-press`): hover and pressed on a ticket; the faint dashed rules between ingredient and method rows.
- **Print Black** (`ink`): all primary text, button strokes, the heavy 3px rules that head a section or a facts block, the avatar, the toast.
- **Second Grey** (`ink-2`): secondary text and inactive navigation. 7.6:1 on pass.
- **Third Grey** (`ink-3`): tertiary text, labels inside facts, units, counts. 5.9:1 on ticket, 4.7:1 on pass.
- **Perforation** (`perf`): perforations, hairline dividers and quiet strokes. Never text, and never the edge of a field (2.0:1 on ticket).
- **Field Edge** (`field`): the edge of anything you type into (editor and import underlines, the Using box), so a field can be found without guessing. 4.0:1 on ticket, 3.2:1 on pass, above WCAG's 3:1 for controls.
- **Steel** (`steel-hi`, `steel`, `steel-lo`): the rail's three-stop gradient and the clips (`steel` to `steel-lo`). Used nowhere else except the scrollbar thumb.

### Named Rules
**The Second Ink Rule.** Red marks only what is live, selected or actionable. If the cook could not act on it, has not selected it, and it is not running, it prints in black or grey. Status marks (a card's favorite heart and want-to-cook bookmark), field labels and menu icons are grey; New recipe and Import are default buttons, so the one red button on a page is the step forward (Begin cooking, Next step, Save).

**The Thermal Paper Rule.** Every reading surface is `ticket` white on the `pass` grey. There are no tinted cards, gradients or overlays on paper; only the rail and its clips carry a gradient.

**The Outpost Theme Rule.** Under Outpost, Sous wears the theme the operator picked for the portal (Outpost's service spec §18), and **under a theme the theme wins**: where this rule and the rest of this file disagree, this rule holds, and only while a theme is loaded. Sous's palette, Archivo and its 3px corners give way to the theme's colours, faces and radius; nothing of Sous's own look has to survive but the shapes (the rail and clips, square torn tickets, perforations), and even their corners scale with the theme's radius. `index.html` links `/.outpost/theme.css` ahead of the build's CSS, and `tokens.css` is the one place its `--op-*` properties are taken, by role rather than by colour:

- **Paper on the counter.** In light the ticket is the theme's `bg` and the pass a shade under its `surface-raised`; in dark the pass is `bg` and the ticket a lifted `surface-raised` (chosen with `light-dark()` from the theme's `color-scheme`). Either way a ticket stands at least 1.25:1 off the pass, and `perf` is mixed from `text-dim` and `rule` to keep 2.2:1 on it. `pass-deep` and `ticket-press` are mixed to match.
- **Three greys.** `ink` is `text`; `ink-2` and `ink-3` are `text` mixed into `text-dim` (40% and 15%), so the three levels stay apart and every one passes 4.5:1 on ticket and pass. `field` is mixed toward `text-dim` to keep 3:1 on both.
- **Red splits by meaning.** `red` is the theme's `accent` and is only a mark: selection, the fired step, running timers, links on hover. The primary action is ink: `primary` fills with `text` and labels with `bg` (`primary-on-ink` is the same on the ink toast). `focus` (`focus`) draws the ring, the caret and a field in use; the selection wash is mixed from it. `danger` (`danger-ink`) is an error's text and an invalid field's edge, `alarm`/`on-alarm` (`danger-plate`/`on-danger`) fill a finished timer, and a step past its time and a late meal's landing time are `late` (`warn`, as a wash under `text` and as text pulled toward `text`), since running late is routine, not broken. Corners take `radius` (`--op-radius`), the rail, clips, handles and code chips in proportion to it. Without a theme every one of these is Expo Red, as above.
- **The theme's faces.** All text, figures and the wordmark included, is set in the theme's `font-sans`, and code in `font-mono`; some themes make both monospace. `font-stretch` does nothing outside Archivo, so where a row of figures is sized for condensed Archivo it gives a little under a theme through `--themed` (1px with a theme, 0 without): the recipe's facts on a phone drop a size, the masthead's links close up.
- **The theme's sizes.** Reading text is the theme's `text-base` at its `leading`; a Title (`title-m`) is its `text-lg`, a Headline (`title-l`) its `text-2xl`, and captions at 0.875rem its `text-sm`. Every other size (the Display title, UI text, hints, labels, figures, cook mode's type) is written in `--rem`, which is 1rem alone and under a theme the theme's base over Sous's 17px, so it keeps its proportion to the reading text; under a theme nothing is under 12px, the tracked labels included. Headings and titles take `weight-strong`. Buttons and fields are `control-height` tall, never under 44px on a touch screen, and a control Sous makes bigger (52px, cook mode's 56 to 72px) keeps its proportion to it, so it never shrinks on a touch screen. The spacing scale is `space` times ½, 1, 1½, 2, 3, 4, 6 and 8. Under a compact theme Sous is tighter on a desk; layout (the gutter, the masthead's 56px, breakpoints, column widths) stays Sous's.
- **The theme's corners**, except a checkbox and a keycap, which stop at 4px: round, a checkbox reads as a radio.
- **The rail in the theme's greys** (`rule` to `field-edge`, lit from above in both renditions), not light steel, which glares on a dark ground. The scrim behind a sheet or dialog is the theme's `overlay`.
- **The theme's strokes.** Every border is a multiple of `--line`, the theme's `border-width` (1px without one): hairlines 1×, perforations 1½×, control edges 2×, the rules under a heading or along a ticket's top 3 and 4×. A box's own edge (a button, a field, an underline you type on) is never under 1px, since a theme may set the weight to 0. Focus is an outline of the theme's `focus-width` in `focus`, offset by its `focus-offset`.
- **The theme's depth.** Sous's own print is flat, and so are some themes, whose shadows are `none`. A button takes the theme's `shadow-1`. The masthead's menus are the one floating layer of their own: under a theme they sit on its `surface-raised` (a step lighter than the lifted paper in dark), with a hairline in `perf` (the theme's rule alone vanishes on a dark surface) and its `shadow-2`, so they stand off in a flat theme too. Dialogs, the ingredient sheet and the toast keep their paper, their contents being drawn against it, and take the same hairline (dialogs) and `shadow-2`.
- **The theme's motion.** A hover or press takes `duration-fast`, a menu, sheet, page change or the sliding masthead `duration`, both on its `ease`; each keeps Sous's own timing as the fallback, and a highlight that fades slowly is three times `duration`. The theme's durations are 0 under reduced motion; base.css stops the rest, and the import's progress bar holds still. Nothing waits on a `transitionend`. Cook mode's own moments (the fired step, the drawn check, a ringing timer) keep their timing.
- **The theme's icons.** Lucide's outline icons take the theme's `icon-stroke` (on Lucide's own 24-unit grid), `icon-join` and `icon-cap`, and its `icon-size`: Sous sizes each icon for its 15px UI text, so under a theme an icon is the theme's size times its own over 15, and keeps its proportion to the text beside it.
- **The way home.** Behind the gateway the masthead opens with a link to the portal, from `/.outpost/frame.json` (`lib/frame.js`), labelled with the portal's name and set off from the wordmark by a hairline; on a phone it is the arrow alone, its name kept for a screen reader. Sous already shows who is signed in, so the person menu stays; it gains a Sign out that posts to the frame's `sign_out` (a form, never a link), and Account no longer says it signs out. Without the frame (Sous on its own) there is no link home.
- **The browser's bar** takes the masthead's colour at run time (`main.js`); `index.html`'s `theme-color` stays Sous's paper for without a theme. The service worker keeps the last theme it saw, so the installed app keeps it offline.

Without Outpost every value falls back to the palette above and nothing changes. New colours go in `tokens.css` with a token or a mix, never as a literal in a component.

## Typography

**Display Font:** Archivo Variable (with Archivo, system-ui)
**Body Font:** Archivo Variable
**Label/Mono Font:** Archivo Variable, as tracked capitals and as condensed figures
**Code Font:** the system monospace (ui-monospace, SF Mono, Menlo, Consolas), only for set-up snippets that are copied as they stand (the assistant page's commands and config). It is never used for display or for figures.

**Character:** One grotesque doing every job by width and weight: a ticket printer's heavy condensed numerals beside plain, sturdy reading text.

### Hierarchy
- **Display** (800, clamp(2rem, 1.4rem + 1.8vw, 3rem), 1.04): the recipe title on its ticket and the editor's title field.
- **Headline** (800, 1.625rem, 1.1): the library heading, the preview pane's title, empty and error page headings.
- **Title** (700, 1.1875rem, 1.2): titles on rail tickets, the cook bar's recipe name (800).
- **Step** (500, clamp(1.5rem, 0.95rem + 1.5vw, 2.25rem), 1.32, max 36ch): the fired step in cook mode. Steps over 280 characters drop to clamp(1.25rem, 0.85rem + 1.1vw, 1.75rem) at 44ch.
- **Body** (400, 1.0625rem, 1.55, max 65ch): all recipe reading text: ingredients, method, notes, descriptions.
- **UI** (600 to 700, 0.9375rem): buttons, navigation, course list, search.
- **Label** (700, 0.6875rem, 0.12em, uppercase): ticket headers and field labels: Ingredients, Method, Total, Up next, Step 3 of 5.
- **Figure** (800, width 62%, tabular lining numerals, line-height 1): every time, count, quantity and step number. Sized by context: 1.625rem in a card foot, 2.25rem in facts (3rem large, back to 2.25rem at 1180px and below and 1.875rem on a phone, so the facts stay on one row), 2.75rem on rail tickets, up to clamp(4rem, 2.6rem + 4vw, 6.5rem) for the fired step number. Units follow in small uppercase at 0.4em, regular width.
- **Wordmark** (850, width 112%, 1.5rem): "Sous" in the masthead only.

### Named Rules
**The One Reading Size Rule.** Recipe text reads at one size (1.0625rem / 1.55) everywhere outside cook mode. Hierarchy comes from figures, weight and labels, not from a ladder of body sizes.

**The Printed Figure Rule.** A number the cook scans (minutes, hours, ingredient count, quantity, step, timer) is set as a condensed heavy tabular figure, never in body weight.

## Layout

A sticky 56px masthead over full-bleed grids on the pass. Below 760px it slides up out of view while the page scrolls down and back on any scroll up, at the top of the page, or when focus is in it; `--bar-shown` carries how much of it is showing, for anything sticky beneath. Gutter is clamp(16px, 2.5vw, 32px); spacing follows a 4px base (4, 8, 12, 16, 24, 32, 48, 64).

- **Library:** a 200px course list with figure counts, then the pass. When there are want-to-cook recipes, the rail runs across the top with 15rem tickets hanging from it; below, the library is an auto-fill grid of tickets (min 176px; 16px row and 12px column gaps). From the wide breakpoint a third column, minmax(360px, 26vw), holds the selected ticket's preview as a sticky panel: a click selects a ticket and a second click on the selected one opens it. Arrow keys move through the grid (moving focus when a ticket has it, the selection from the search field), and Enter opens the selected ticket only from the search field; on any other link it follows that link. A "Skip to recipes" link, first in the tab order, jumps past the masthead and course list to the first ticket. The rail is shown above the library heading but follows it in the page, so headings read in order. The tag list holds every tag in the library, and a recipe appears under each of its tags; past twelve tags a Filter tags field narrows it: Everything and the field stay pinned at the top of the column with rows fading under them, matches that start with the words typed lead ("in" finds Indian before Dinner), the tag being shown stays at the head of the list apart from the matches, Enter goes to the first match other than the tag being shown, Down steps into those matches (Up and Down move through them), Escape clears it from the field or the list and brings the tag being shown back into view, and choosing a tag empties it. When nothing else matches it says so and offers Search recipes for the same words (Search all recipes when on a tag), which Enter also does, leaving the words and focus in the masthead search. Rows are set in from the column's edges by the focus ring and its gap, so the scrolling column never cuts a ring off. Arriving on a tag scrolls the list, not the page, to centre it, on the column and on the phone strip; tags that differ only in case or a plural (Side, Sides) are one entry, named as most recipes spell it. A tag view lists exactly the recipes its count names: those carrying that tag. A search inside a tag names the tag in its count ("0 recipes in Dessert"); when nothing there matches but the rest of the library does, it says how many and offers Search all recipes. A search result whose title doesn't explain the match says why in place of its source, in `ink-2` ("Uses chicken stock", "Tagged Main"). Favorites and Want to cook count their own recipes in the course list, and a selected count of 0 is `ink-3`, not red. With no one picked, they say they're kept for each cook and offer Who's cooking?, and an empty view drops the Using field. Below 860px the course list becomes a horizontal strip of ticket chips, and the Using field folds to a quiet "Using ingredients" button beside the count until it's opened or holds an ingredient, so the first tickets sit higher.
- **Recipe:** a rail across the content width with the recipe's header ticket clipped beneath it (7fr text, 5fr photo, the photo no taller than min(22rem, 46vh); without a photo the text takes the full width). A recipe in the trash opens with a ticket-white strip on a 3px `ink` rule above everything, saying so, with Restore. The header reads title, source, facts, then the actions, then the description held to three lines (two from 901 to 1180px) with Show all set at the end of the last line on a patch of ticket white; that line fades out rather than taking an ellipsis. So the recipe body starts in the first screen on a laptop or an iPad in landscape. Below, two straight-edged panels: the ingredients panel (17 to 25rem, up to 27rem from 1280px) and the method panel, which opens with the Notes in `ink-2` (make-ahead and timing advice is read before the steps). Collapsed, the Notes show their first paragraph of advice, not a credit line ("Inspired by…"), held to two lines, with Show all at the right of their head, as Show as written sits in the ingredients' head. Open, the advice still leads and the credit comes last in `ink-3` at 0.9375rem. Disclosures read Show all and Show less (open, the description's Show less sits at the right, as the notes' does); Show as written and Show tidied name the view the toggle switches to. The method closes with a second hand-off and then Nutrition; past step 1 it reads "Cook from step N" for the step at the reading line, as the strip, column and sheet do, so at the end of the method it carries on rather than starting over, with a quiet underlined "Start from the top" link beside it for someone who read the recipe through. While the header's Begin cooking is in view (a short recipe), the end's button and link keep their place unseen, so the same button doesn't show twice. That button is a default button until the header's has scrolled under the masthead, then red: one red button in view. From 901px a recipe without a photo hangs a ticket no wider than 52rem, starting where the panels under it do. Method steps are held to 58ch, about 78 characters of Archivo, at every width. Nutrition written as labelled values ("**Calories** 1063") is set like the facts, label over figure with a small lowercase unit (g, mg, kcal), rounded as a label would be. The ingredient count sits after the Ingredients label in `ink-3` (not in the facts), as the step count sits in the Method head. Side by side, the ingredients panel is sticky the whole way down the method, no taller than the window under the masthead, and a longer list scrolls inside it (thin `ink-3` scrollbar; the panel is in the Tab order while it scrolls, so keys scroll it). The column's head (the Ingredients label and Show as written) sticks at its top, and group headings stick under it while their own rows scroll (each group is a block of its own, so a heading leaves with its last row); once stuck (only then) a heading lays a 16px fade (solid ticket white for its first half, then out) over the row passing under it, and keeps 12px under the column's rule as at rest. Before the column sticks, it ends at the foot of the window (8px clear), so its foot and Cook band are on screen from the start; at the page's end it ends with the panels' row, so its head stays pinned under the masthead, and a list scrolled to its end stays there as it shrinks, unless the method has just sent it back up. While rows are hidden below (a row more than half under the foot's solid fade counts), its foot fades the last of them out over a `perf` hairline and says how many ("5 more ↓", a button that scrolls the panel on and is named for screen readers); keys scroll the panel from any control in it. The panel follows the method: method sections and ingredient groups pair by name ("The garnish", "For the garnish"), and as a section passes 45% of the way down the screen the panel scrolls to its group (instantly under reduced motion, and on returning from cook mode); a section with no group of its own keeps the last. Collapses to one column at 900px in the same order; the facts drop the ingredient count. From 900px down the photo is a thumbnail beside the title (112px, 88px on a phone), so an iPad held upright reaches the ingredients in the first screen. Wherever the pointer is coarse (a phone, an iPad either way up), method steps (set on the row, so their 58ch measure grows too) are set at 1.1875rem with 1.5 leading, and ingredient rows (tab, column, sheet) at 1.1875rem with 1.45, for reading from the counter; a fine pointer keeps 17px at every width. Short of 1180px, or under a finger, the quantity column narrows from 5.25rem to 4rem ("1½ cups" is about 53px at the touch size), giving the room to the item. Without a photo, the facts' rule spans its figures (at least 32rem), not the header's width. On a phone (760px and below) the crumb row goes (the masthead leads back to the library), Edit ends the source line (or the tags' line, or with neither, the title's row), the description holds to two lines, and Favorite and Want to cook become 52px icon buttons on Begin cooking's row, 12px from it, named for screen readers. A recipe whose two panels fit in about a screen and a half stays stacked. A longer one turns Ingredients and Method into two tabs on a `pass` strip that sticks under the masthead (700, `ink-2` with an `ink-3` figure count; the selected tab `ink` with a 3px `ink` underline). The tabs take their own width, as a tab bar's do, and a red Cook button (44px) sits at the strip's far end (in the Method tab, past step 1, it reads "Cook from step 7" and opens cook mode at the step at the reading line, 45% down the screen, or the last step once the page is at its foot with that step whole in view, as on a tall screen it never reaches the line; cook mode takes `?step=N` once and drops it from the address) once the header's Begin cooking has scrolled away, hiding again once the Begin cooking after the last step is in view (on a phone, once that button clears the Ingredients bar, 84px from the foot): one red button at a time, and never none. On a phone (480px and below) the tabs drop their visible counts and sit 24px apart to make room; below 390px, 16px apart with the Cook button at 0.9375rem; below 360px it reads just Cook, the step kept in its accessible name. Each tab keeps its own scroll position, and switching tabs never brings the hidden masthead back; in the Method tab it returns only after 120px of scrolling up (`data-steady-bar`), not on a nudge. A tab panel opens 24px under the strip. In tab mode on a phone the Method tab also gets an Ingredients bar fixed to the foot of the screen (ticket white, `perf` hairline above, a chevron-up mark). It is inert until it slides in, and steps aside only when the last Begin cooking reaches its strip (84px from the foot), so it stays through the last steps. On an iPad held upright (761 to 900px) nothing sits over the steps, which keep their full measure: the Method tab's strip carries a default Show ingredients button (chevron-up, 44px) at its far end, there from the top of the tab, with Cook before it (in the Tab order too) in an 11.5rem slot whatever it reads, or while it's hidden, so neither moves. It opens the ingredient list as a bottom sheet with a 3px `ink` top rule over a dimmed page, no taller than its list or 58% of the screen so the step stays in view above it, scrolled to the group for the part of the method being read (that group's own rule tucked under the sheet's; a last group that can't reach the top shows whole at the foot). Its group headings stick under the sheet's rule, 12px under it as in the side column, and when a group is above, its name sits at the right of the sheet's head with an up arrow and scrolls back to it. The sheet has a `perf` grab handle, a 44px button too (tap or pull up to open it to 85%, following the finger; down to shrink it, then to close) and a fixed foot of two buttons, Back to the method (default), which takes focus, and a red Cook from step N (Begin cooking at step 1; the strip's red is under the backdrop), over a line naming that step by its first words ("Step 6 · Bring to a simmer…", `ink-2`, the figure in `ink`). N is the step at the reading line, as on the strip: opening the sheet scrolls the page so that step's top (or its section heading's, when it opens a section and both fit) sits 12px under the strip, above the sheet, unless it already shows there whole (or, taller than the room, from its top); near the end of the method, where the page can't scroll that far, it gains room under the method while the sheet is open, so the step still lifts above it; closing it scrolls the page back where it was and takes the room away. A pull is followed on the window from the press on the head, so a flick that leaves the head counts, and the click that ends a pull is swallowed; a press that starts on the sheet and lets go on the backdrop doesn't close it, and the head can't select text. Escape closes it too. In tab mode the tab names the Ingredients panel, so its own label is left to screen readers and Show as written sits at the right of the first group heading's row, on that heading's rule, the row as tall as the button so it never reaches the first ingredient (a list without groups keeps the head); the Method label stays, as it divides the method from the notes, and on a phone, where the tab drops its count, it keeps "11 steps" beside it. Side by side, once the header's Begin cooking has scrolled away and until the one after the last step is in view, the ingredients column's foot holds a red "Cook from step N" for the step at the reading line, on a ticket-white band over a `perf` hairline (4.5rem; "N more" sits above it). The band's paper arrives at once and only the button fades in (160ms), so no row shows through it. Back from cook mode, every hand-off offers the step cook mode left on until the reader moves the page themselves (even where the page can't scroll it to the line), and the method opens (in the Method tab, in tab mode) with the step cook mode left on at the reading line; on a phone the masthead is already away (`data-bar-away`, without its slide), as if the reader had scrolled down to it. The step takes focus, without a ring, so a screen reader starts there, and a 3px `ink` rule in the margin beside it marks it for about three seconds before fading. The hand-off is called "Cook from step N" everywhere it's offered (strip, column foot, sheet, the method's end), "Begin cooking" at step 1. The header's Begin cooking counts as scrolled away once half of it is out of view under the masthead as it stands (on a phone the masthead slides away), so the next red button arrives as it goes. Below 360px the header drops the thumbnail so the title has the width, and Begin cooking and the marks (44px) close up to 8px apart. Keys: C cooks from the step at the reading line (from the start at the top of the page), E edits, F and W set the marks (confirmed in a toast with Undo), A switches Show as written, I and M switch tabs, and ? opens a small dialog listing them (as does a Keys button, a `kbd` ?, beside Edit recipe in the crumb row, whose links are 44px tall) (ticket white on a 3px `ink` rule, keys in `kbd` boxes); the controls carry them as `aria-keyshortcuts` and in their tooltips. Errors from a failed request say Sous couldn't be reached, not the browser's message.
- **Cook:** full-height. A ticket-white bar, then a 18 to 24rem ingredients panel beside the stage. The stage is a sticky rail with the fired step (up to 50rem), then up to two queued steps and a lane of timers, all hanging from it. The second queued ticket drops away at 1439px. At 1180px and below the timers hang from the rail in a strip of their own above the step (scrolling sideways when more than fit), never over its words, held under the rail on a `pass` ground while the step scrolls beneath, and one Up next ticket (two lines) sits under the step; at 900px ingredients become a sheet that fills the stage and scrolls inside itself, its head (count and a Done button) held at the top. Opening it moves focus to Done and makes the step and pager behind it inert; closing returns focus to the Ingredients button. That button says what's left to gather ("17 left", then a check once everything is), in `ink-2`, not red; on a phone the word Ingredients gives way to its list icon so the title keeps its room. The step text grows with the screen's height as well as its width (up to 3.4vh, 2.25rem at most), so a tall laptop reads it larger and an iPad in landscape keeps its timer buttons above the pager. A short screen (wider than 900px, 920px tall or less) sets the step number smaller (3.5 to 4.5rem by height). On a portrait tablet the step text is set larger (2.125 to 2.5rem by height, 1.625 to 1.875rem for a long step) and Up next shows three lines. Up next is 1.0625rem in `ink-2`. A timer is labelled with its step and the start of the clause its duration ends ("Step 2 · Cook the bacon", "Step 3 · Brown the beef"), so a finished one says what to check. The label is read from across the counter: sentence case, 0.9375rem bold in `ink-2`, not the label caps; its Pause and Cancel are 52px, and the timer ticket is 15rem; a duration said twice in one step ("1 minute… 1 minute more") is two timers, and each button names its clause ("Time 1 minute · Sprinkle in the flour"). The timer lane is held under the rail at every width while a long step scrolls, and finished timers lead it (the strip scrolls back to show one as it finishes). A running timer's button in the step stays ink with only its icon red, since its clock on the rail is already the red live thing; timer buttons wrap a long label inside the ticket. A "Skip to the step" link, shown only on keyboard focus, leads past the ingredients to the step; it chimes when it finishes and again every 10 seconds, for three minutes or until it's cleared. A pager of Previous (1fr) and Next step (2fr), 72px tall, closes the screen; on the last step Next step reads Done. Past the last step comes the end card, the last ticket on the rail: a red check that draws itself in as the ticket fires, "That's <recipe>." at 800 under the step count ("11 steps"), the time from the first step to the last as a figure, and "Time to eat." in `ink-3`; the pager's primary becomes Finish. Each step opens scrolled to its top. Swipes and keys stop at the end card, so only Finish ends the cook and forgets its place. Leaving (the X, Esc or Finish) while a timer is still counting asks first in a strip under the bar: "A timer is still running. Leaving stops it." with Stop the timer and leave, and Keep cooking, focused (Stay, on the end card); Esc keeps cooking. Leaving before the end returns to the recipe's method at the step you were on (`?step=N`, dropped from the address once read). Cancelling a running timer offers Undo in a toast, which sits above the pager in cook mode. Each new step is announced to screen readers from one quiet live region.
- **Editor:** a sticky toolbar (back, unsaved state, Cancel, Save) over a main panel and a 20rem side panel, sticky only while all of it fits, so Move to trash at its foot is always in reach. Single column at 960px, the main panel first and the side panel (ending in Move to trash) after it. Below 760px Cancel and Save move to a ticket-white bar fixed along the bottom with a `perf` top hairline. Prep, Cook and Total take minutes (90) or hours and minutes (1:30, 1h30) and show H:MM once left, as the ticket prints it; a time that doesn't read gets a red underline and a line saying how to write it, and holds up Save. Leaving with unsaved changes asks in place of those actions: "Discard your changes?" with Keep editing, focused, in Save's place and a quiet Discard to its left; Esc keeps editing.

- **Meals:** `/meals` and `/kitchen` are plain pages on paper like `/import`: a ticket-white panel on a 3px `ink` rule to plan a meal (Name, Served, Plan it), a row leading to Your kitchen, then meals as ticket-white rows led by the date as a figure (the day of the month over a label of month and weekday); every meal being cooked within the day carries Cook it, the soonest red and the rest default, and Plan it steps down to a default button (it's red only with a name typed when no meal is today). The kitchen is one panel of fieldsets divided by perforations, counts as condensed figures beside small units, with Save the kitchen the one red button. A meal (`/m/{id}`) opens with a header panel: title at display size, then, when late, "Dinner now lands 1:05 AM tomorrow · 4 hr 5 min late" at title size with the time a 2rem red figure, and Served (when late, "Planned for", stepped back to `ink-3`); the facts row (Dishes, Starts, On the day, Made ahead; each day said as Today, Tomorrow or the weekday, as the header says it; the meal is named by its hour, Breakfast from 5 to 11, Lunch until 4, else Dinner, past midnight too); then, when late, one sentence at title size naming the dish holding the meal up and what's in its way, then, when the cause is missed make-ahead, Start its make-ahead now (red) and a quiet It's already made, each with a line saying what it does; then the planner's options in the planner's order, earliest landing first, each a 52px button with its outcome beside it in `ink-2` (Plan for 2 cooks, Take … off the menu, Move dinner to…; the first that keeps the menu whole is red unless the make-ahead fix is, and taking a dish off is never red; a move past the kitchen's hours says so in bold ink), a line naming dishes ready long before the meal lands, and an Other fixes disclosure (serving that dish on its own, and other late dishes). Every fix ends in a toast with Undo. Cook the meal is red when the meal is on time and its first task is within 18 hours, and a default button otherwise (days ahead, or while the late block's red is in view). When make-ahead work was missed, a line under Served in `ink-2` says it has been replanned, and from when. Below, a side column (24rem, 20rem from 1100px, 15.5rem on an iPad held upright, so the plan stays beside the menu down to 761px; one column on a phone, the plan first) with Menu then The meal's settings, beside the Plan panel. Each dish is its title over a summary line in `ink-2` (its serving dish, led by when it's served if that isn't with the meal: "1 hr 30 min after · Pie dish") with an underlined Change; open, its fields carry visible labels (Served, Goes to the table in) over the move arrows and a quiet Take off the menu. Icon buttons are bare (no stroke or fill), `ink-3`, 44px. Your kitchen is its own 44px link. Warnings are rows of `ink-2` text with a triangle; those about a dish or task are buttons with a chevron that scroll to it and wash it in `ticket-press` for a moment. On a phone (600px and below) the lanes give way to a line per oven (each oven's name over rows of a temperature figure and its times). Elsewhere the run-up to the meal is drawn as lanes (each oven, the stovetop, any appliance, Hands), from half an hour before now once the day is under way, hour labels in `ink-3`, centred and at least 12% apart; midnight labelled with the day it begins, in ink; bars (24px on 28px rows) are buttons that jump to their step, one Tab stop for the chart with the arrow keys walking it, labelled at 0.8125rem inside when the label fits and just after when there's room, falling back to the recipe's last word (the dish: "Turkey", "Casserole"): hands-on bars solid `ink` with ticket text, a 2px ticket-white seam where two meet; bars that look after themselves hatched (`pass-deep` and `ticket-press`) with a `steel` hairline; preheats a 6px `steel` strip along the foot of the row, keyed in the legend as Oven heating; done ones faded; now a 2px red rule. The plan reads by day under 3px `ink` rules ("the meal" labelled on its day): a 5.5rem time figure column, the task at reading size, a line of `ink-2` meta (recipe and step, minutes, oven and temperature, a bold "hands-on" with a hand icon, a bold "moved from 9:40 PM", or "make-ahead, was for Sun 8:00 AM"); preheats and finished tasks are `ink-3`; a red rule labelled Now with the time sits before the first task not yet started. Pin is a quiet button in `ink-3`: its icon always shown, its word (Pin, Pinned) shown on the row being pointed at or focused, under a finger, and once pinned, when it turns red. Ovens and To the table are headed by small labels on a dashed rule, not day headings; To the table shows each dish's real ready time, with "planned for 9:00 PM" under a late one in `ink-2`. A Keys button (? ) beside Meals opens the meal's keys. Oven spans shared across temperatures show the range ("325–350°"). The run of show (`/m/{id}/cook`) is full-height like cook mode: a ticket-white bar (close, the meal over "Served" or, when late, "Planned for", "On time · dinner at 5:00 AM" in `ink-2` or, when late, the red button below, then the time as a 2.25rem figure). Make-ahead still to do sits above the rail as one ticket-white row on a 3px `ink` rule ("Make-ahead still to do: Cranberry sauce, Pumpkin pie", Start or tick off), opening to a row per dish with Start it now and It's already made (default, 52px). When late, the bar's status is an ink-stroked 52px button with only the landing time in red, "Dinner 6:25 AM · 25 min late", that opens the planner's lateness fixes in a ticket-white panel under the bar. The rail sticks under the bar. From it hang one hands-on ticket per cook, plus any hands-off work that's due: the start time or, once started, a red countdown (2.75 to 3.5rem), the step at cook-mode size (1.5 to 2.125rem, 36ch), meta at reading size, Start at 72px (red on the first ticket) beside a quiet "Already done", set apart; once under way, Done at 72px takes its place; each named for its task for screen readers; ticking off leaves a toast with Undo; a due preheat is a ticket of its own, first on the rail ("Turn the oven on to 350°F", one It's on button with a flame) and the oven counts as off until it's pressed; the state label at 1.125rem bold `ink-2`; the state label says "Starts in 4 min" while the start is ahead and "Start now · was 7:40" once a moved task's time has come, and "The recipe at step N" as a 44px quiet link with a book icon. Beside them (below, side by side, on an iPad held upright) a 16rem lane of small timer tickets for hands-off work and heating ovens, each with a red clock followed by a small "left" or "over" so it never reads as a time of day, and a 52px Done; an oven a cook has turned on counts down to "Hot". A ticket or timer whose time is up turns solid red and its buttons turn to paper, Done ticket-white with red text. With nothing due, the rail holds the next task ("Next · in 25 min", or its day when more than half a day off) with a calm line under it; with one ticket and nothing running, the next task hangs beside it, receding, so the rail is never half empty. Missed make-ahead whose replanned time has come hangs on the rail like any due work; the strip lists the rest with their times ("Pumpkin pie at 6:30 AM"). At the end, a closing ticket: a red check that draws itself, the task count, "That's <meal>.", the time from first start to last tick as a figure, and "Time to eat." Up next (due work waiting for free hands first, "when a cook is free" with a Start button), Ovens (a red temperature figure while on or heating) and Done (a disclosure with Undo) sit below; Start over asks again with Keep it and Forget progress.
- **Step graphs:** review is by action, not by label. An action reads as one sentence of its labels in `ink-2` ("Cook · 5 min · A check now and then · A burner · Use at once"), the parts Sous isn't sure of in `ink`, semibold, with a dashed `ink-3` underline and a "?" (named "Sous isn't sure" for screen readers), over a default 44px Looks right (which confirms every label of the action as it stands) and an underlined Fix, which opens every label as a question (the unsure ones first, in one field order) under a perforation, closed by Done (which confirms what wasn't changed, so the action counts as checked). An action Sous was sure of is its sentence and Fix. A checked action says so beside its name with a small check in `ink-2`. `/graphs` is a plain page on paper like `/meals`, with a 44px back link to Meals: a lede, then a facts row (To check counts recipes, with the actions under the figure in `ink-2`; Verified; Edited since, shown only when there are any; No graph yet, as 2.25rem figures under small labels, on a 3px `ink` rule), a panel on how the rest gets drafted (Draft all when Sous has a graph model; otherwise a line pointing to the Assistants page's Draft step graphs), then "To check · N recipes, N actions", grouped by recipe, each group a ticket-white block on a 3px `ink` rule: the recipe as a row (title at title size, "N to check" in `ink-2`, a chevron) over its first three actions in the recipe's order, each with the step's words it came from quoted, divided by perforations, and "All N actions, beside its steps" when there are more. One sticky foot, once anything is checked, holds "Not yet saved" and a red Save. A recipe's graph (`/r/{id}/graph`) leads back to the recipe, then "Step graph", a status badge (small tracked capitals in a 2px `ink` box; Verified is filled `ink`) and "N actions · N to check", a hint in `ink-2` (its keys line, J and K between actions, hidden below 900px); problems are `ink-2` rows with a triangle, each naming the action by its words and leading to it, opened for fixing. Each step is a ticket-white row on a 3px `ink` rule: the step's words (5fr, 58ch, the number a 2rem figure, held in view beside its actions from 901px) with the words each action came from underlined in `perf`, the one pointed at or focused washed in `ticket-press` and underlined in `ink`, beside its actions (7fr, a perforation between). A question is its words in bold over the answers as 44px buttons (2px `ink` stroke, 3px corners; the chosen one red, stroke and text; focus a 2px `ink` ring set 3px off) and an underlined Something else. When Sous is 60% sure or more its answer leads, dashed as its guess, each answer followed by its probability in `ink-3`; when it isn't, the answers come in their natural order with no guess or figures. Answers under 5% are left to Something else; "What does it use?" always offers Nothing, A burner and Oven, and "Can it wait?" Use at once. Pressing an answer, or its number key, picks it and moves to the next question (scrolled to the middle, clear of the foot); pressing it again clears it. A sticky foot holds "N of M actions checked" (and, while the graph has problems, "fix its problem to accept", leading to it), Save and Accept as verified (red once every action is checked and there are no problems), 52px; the page asks before it's left with anything unsaved. Below 900px the words sit over the actions. On the recipe page, a recipe with a graph ends its method with a quiet `ink-2` link ("Step graph · actions to check"); on a meal, a dish with a graph to check gets a menu note like Set its timing, and the menu's foot says how many dishes have none.
- **Step timing (editor):** under each step, a quiet `ink-3` "Timing for meal plans" with a clock icon, always shown (36px, 44px under a finger), in `ink-2` as its summary once set. Open, a row of small fields over a perforation, led by "Sous reads: …" with a red Use it link (44px). `?timing=N` opens the editor with step N's timing open and in view, as a meal plan's "Set its timing" does.
### Named Rules
**The Fixed Column Rule.** Figures sit in fixed columns so they align down a list: 5 to 5.25rem for quantities, 3rem for step numbers in the method, 2.25rem in the editor, 4.5rem minimum for each facts cell, 4.2ch for a timer clock.

## Elevation & Depth

The system is flat. There are no drop shadows anywhere; depth comes from paper on counter (white `ticket` on grey `pass`), from the steel rail and its clips (gradients, not shadows), and from tickets overlapping the rail by 4px so they visibly hang from it. Where `box-shadow` appears in code it is used as a stroke (a 3px inset red underline on the active mobile course chip) or to bleed a hover fill sideways, never to lift a surface.

### Named Rules
**The Flat Pass Rule.** Nothing floats. A surface is either paper on the pass or a ticket on the rail; the rail clip is the only thing with modelled depth.

## Shapes

Tickets are square-cornered thermal paper with a torn bottom edge: a repeating 7px zigzag cut by mask, with matching bottom padding. A dashed 1.5px perforation in `perf` separates a ticket's head from its body. Panels (the recipe's ingredient and method sheets, the preview pane, cook ingredients, editor panels) are the same paper with straight edges. Section heads and facts blocks open on a heavy 3px black rule. A section head inside a panel ("For the sauce") is 800 at reading size; the first one under the panel's own rule draws no second rule.

Controls take a small, almost-square 3px radius: buttons, inputs, chips, menus, the toast. The match badge is 2px. The rail is a 10px bar with a 5px radius; clips are 36 to 44px wide, 9 to 10px tall, rounded only at the bottom (0 0 3px 3px). Each of these is written from `radius` (5px is ⁵⁄₃ of it, 2px ⅔), so under a theme they keep their proportion to its corners. The avatar is the one circle.

### Named Rules
**The Torn Edge Rule.** The torn edge belongs only to tickets that stand for a recipe, a step or a timer (library cards and their loading ghosts, rail tickets, the recipe header, the fired and queued steps, timers). Panels, bars, dialogs and controls have straight edges.

**The Rail Rule.** The steel rail with clips is the one ornament, and it always holds something. It appears only where tickets hang from it: the library's want-to-cook rail (omitted when empty), above the recipe header, and in cook mode, where the fired step, the queue and the timers all hang from it.

## Components

### Buttons
Ticket-printed and square-shouldered.
- **Shape:** near-square corners (3px), 2px stroke, 44px minimum height (52px on the recipe header, 60px for timer buttons, 72px for the cook pager).
- **Default:** thermal white with a black stroke and black UI text; 18px line icons at stroke 2.
- **Primary:** solid red with a red stroke and white text; one per view, for the action that moves the cook forward.
- **Hover / Active / Focus:** hover fills `ticket-press` (red buttons go to `red-press`), active fills `pass-deep`, 120ms colour transitions. Focus is a 2px red outline offset 2px.
- **Pressed toggles:** `aria-pressed` buttons (Favorite, Want to cook, a running timer's control) turn stroke and text red.
- **Quiet:** no stroke, transparent; `pass-deep` on hover.
- **Disabled:** `perf` stroke, `ink-3` text, transparent.

### Chips
- **Style:** thermal white, 2px black stroke, 3px corners, 0.875rem bold text, a 26 to 30px remove button that turns red on hover. Used for "Using" ingredients and editor tags. The Using box around them has a 2px `field` edge that turns red on focus, and its label is `ink-3`.
- **Match badge:** a 2px-corner outlined figure (matched/asked); red stroke and figure when every asked ingredient is in the recipe.

### Cards / Containers
- **Library ticket:** thermal white, square corners, torn bottom edge, photo inset 8px at 4:3, title and source, a perforation, then the foot: time figure left, ingredient count right. A 3px top edge in paper colour sits ready for selection.
- **Selected ticket:** the top edge turns red and the time figure turns red. Nothing else changes.
- **Pressed ticket:** under a finger a ticket fills `ticket-press` as it does on hover, in place of the browser's grey tap flash.
- **Panel:** thermal white, straight edges, 16 to 24px padding, opened by a 3px black rule under its label header.
- **Shadow Strategy:** none (see Elevation & Depth).

### Inputs / Fields
- **Search:** 40px, 2px black stroke, 3px corners, white; stroke turns red on focus. Shows a ⌘K hint key on desktop.
- **Editor fields:** borderless with a 1.5px `field` underline that turns red on focus; the title field is a display-size line over a 2px black underline. The caret is red. Ingredient and step lines grow to fit their text rather than cut it off. Placeholders are instructions or start "e.g." in general words, never a plausible value.
- **Error:** red underline and red 0.875rem/600 message beneath.

### Navigation
- **Changing page:** the page cross-fades to the next in 160ms (ease-out) while the masthead holds still. No fade under reduced motion, while typing in a field, or after an iOS swipe back, which animates on its own.
- **Zoom:** the installed app doesn't pinch- or double-tap-zoom, as an app doesn't. Reading text is 17px (larger under a finger and in cook mode), and fields are never under 16px.
- **Masthead:** 56px ticket-white bar with a `perf` bottom hairline: wordmark, text nav (600, `ink-2`; hover `ticket-press`; current item on a `pass` fill), search, Import and New recipe as default buttons, and the cook's name with a black initial avatar. At 1080px and below, Import and New recipe fold into one default Add button with a two-item menu (New recipe, Import from a link); on a phone it sits in the top row beside the cook's name. Menus close on Esc or a click elsewhere, and their icons are `ink-2`. From 761 to 1080px the bar stays one 56px row: the ⌘K hint goes, the gaps close up (tighter again below 860px, where search may narrow to 8rem with its hint ending in …), and the connection note keeps only its icon. Below 760px the bar wraps to three rows and hides on scroll down (see Layout).
- **Course list:** UI text with figure counts in `ink-3`; hover and press on `pass-deep`; the active course sits on thermal white in bold with its count in red.

### Facts
The recipe's figures read across the top of a ticket in fixed cells: label over figure with a small unit, between a 3px black top rule and a dashed perforation below. Wordy values (a yield like "4 to 6 servings") set in body weight.

### The Rail (signature)
A 10px steel bar (`steel-hi` to `steel` to `steel-lo`) with tickets overlapping it by 4px, each held by a centred steel clip. Rail tickets show a big time figure and ingredient count, a perforation, then the title and source; on hover a ticket swings 1deg from its clip (240ms). In cook mode a new step fires onto the rail with a short slide and settle (420ms); queued steps hang beside it with their text in `ink-2`, then `ink-3`, so they recede without dropping below 4.5:1; timers hang in their own lane with a red clock (2.25rem, on a phone too), grey when paused, and turn solid red and swing when done. A timer's Pause and Cancel sit 12px apart, Cancel at the far edge.

### Import page
`/import` is a plain page on paper, not a panel. With no link it holds one field and a primary Fetch button, with the "Send recipes from anywhere" section below: three closed ticket-white rows, each a one-time set-up (Desktop browser with the bookmarklet, iPhone and iPad with the Shortcut steps, Siri for saving without opening Sous). Each row reads its name at 800, a line of what it does in `ink-2` and an `ink-2` chevron that turns as it opens; open, a dashed perforation separates it from its steps. While a link is read it says "Reading <host>…" in a polite live region, and adds a slow-site note after 5 seconds. On success the banner sits above the ordinary editor; on failure it shows a ticket-voiced message for the error code, then the paste box. A line under the set-ups points to connecting an AI assistant.

`/assistants` (Connect an AI assistant, from the person menu and the Import page) is a plain page in the same build as `/import`. A ticket-white panel on a 3px `ink` rule says who the assistant acts for: running on its own, a Person select, drawn as a field (2px `ink` stroke, 3px radius, Lucide chevron), picks anyone in the household (it doesn't change who's cooking); under Outpost it's whoever is signed in. Below it, closed rows like the Import set-ups, one per client: Claude Code (one `claude mcp add` command, address and header single-quoted), Claude Desktop (an `mcp-remote` bridge in its config file, since its Connectors reach servers from Anthropic's cloud), Crush (a `crush.json` entry), Another MCP client (the bare address and header: `X-Sous-Person` on its own, `Authorization: Bearer opat_…` under Outpost), and ChatGPT, which says plainly that it can't reach Sous: it connects from OpenAI's servers and can't send the header. The address is this page's origin plus `/mcp`; under Outpost assistants come through the gateway with an access token from `outpost token create`, as the note under the picker says. Each snippet sits on `pass` in the code font, kept as written and scrolling sideways rather than breaking inside an address, with its own Copy button, a plain bordered `.btn` on `ticket` (above the snippet on phones); Copy selects the text where the browser won't copy over plain http. Until someone is chosen, the snippets show `<username>` in `ink-3`, Copy is off, and one bold line under the picker asks to choose someone. A "Check it works" row, before ChatGPT, gives a question to ask (the chosen person's want-to-cook list, which only answers right with the header) and a symptom-to-cause list. The Claude Code command is two lines, the header on its own after a `\` continuation.

### Import banner
A thermal-white strip under a 3px black rule, above the editor. The headline reads "Read from <host>" with an external-link icon; beneath it, one line on how the page was read. Counts (ingredients, steps, sections) sit to the right as label-over-figure cells under 3px black rules, like Facts. Missing items and warnings follow a dashed perforation as icon rows (dashed circle for missing, triangle for warnings), 18px line icons in `ink-2`. A duplicate adds another perforated block: the existing recipe's title, then default buttons (Open it, Update it with this version, Save as new; Restore it if trashed), with chosen options `aria-pressed`. The recipe stays hidden until one is chosen. No colour is added; red stays with the primary action.

### Paste box
A panel (3px black rule under its label header) titled "Paste the recipe", with a Title field and a ten-row text area in the editor-field style (borderless, `perf` underline turning red on focus), an intro line saying why the link failed, and a "Read the recipe" button. It is primary on the error view, where it is the next step, and default on the blank form. Errors are the standard red message beneath the field.

### Offline indicator
A quiet "Offline" (or "Can’t reach Sous") in the masthead before the cook's name: a cloud-off line icon and UI text at 600 in `ink-2`, a polite status region. It never turns red, and stays in the top row on phones. Offline reading and cooking are normal, so nothing else on the page changes.

### Offline notices
Writes that need a connection are disabled, not hidden: Save, Move to trash, photo upload, Favorite, Want to cook, Fetch and Read, Add a person. Beside the main one sits one plain line, "You’re offline. Saving needs a connection.", in `ink-2`. The form stays editable. A recipe that was never saved to the device says so, with a Back to the library button.

### App icon
A chef's toque in solid ink `#141516` on ticket white `#fafbfc`: three overlapping circles for the puff with three pleats cut up into it, a gap, then a plain band. Home-screen icons are full-bleed squares with the toque inside the maskable safe zone; the browser-tab icon fills a rounded tile and drops the pleats. `scripts/icons/icons.py` draws every size from the same shapes. The masthead keeps the "Sous" wordmark; the icon is for the home screen and browser tab.

### Toast
Black slip with white text and a white-stroked button, 3px corners, rising 12px into place over 320ms. Centred at the foot of the screen; a page can centre it over part of itself (`--toast-x`), as a recipe side by side does over its method, clear of the ingredients column's Cook band. "Sous has been updated." with Reload waits until cook mode is closed.

## Do's and Don'ts

### Do:
- **Do** print every scanned number (time, count, quantity, step, timer) as a condensed heavy tabular figure in a fixed-width column.
- **Do** give red to one primary action per view, and otherwise only to live, selected or actionable things: the fired step number, running timers, on-hand ingredients, focus.
- **Do** show selection as a red top edge plus red figures, and nothing more.
- **Do** hang tickets from the rail only when they stand for a recipe, a step or a timer, and only when there is at least one to hang.
- **Do** keep recipe reading text at 1.0625rem / 1.55 within 65ch.
- **Do** separate a ticket's head from its body with the 1.5px dashed perforation.
- **Do** show photos as shot: cropped to the slot with object-fit, never filtered or tinted. A missing photo prints the dish's initial as a figure on `pass-deep`, except in the recipe header's one-column layout, where the slot is left out.

### Don't:
- **Don't** add drop shadows, glows or lifted cards; the rail clip is the only modelled depth.
- **Don't** put a torn edge on panels, bars, dialogs or controls.
- **Don't** add a second ornament or an empty rail.
- **Don't** round ticket corners or use pill shapes; controls stop at 3px (under an Outpost theme, the theme's radius; see the Outpost Theme Rule).
- **Don't** use red for decoration, static headings or inert labels.
- **Don't** introduce a second typeface; Archivo's width and weight axes carry every role (under an Outpost theme, the theme's faces carry them instead).
- **Don't** place kickers or eyebrow labels above titles; tracked capitals are for ticket headers and field labels only.
