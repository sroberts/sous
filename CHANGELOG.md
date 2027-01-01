# Changelog

What changed for people running Sous. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and Sous uses
[semantic versioning](https://semver.org/): before 1.0, a minor release may
include breaking changes, and they're called out here.

## [Unreleased]

### Added
- Under Outpost, Sous follows the theme picked for the Outpost portal:
  its colours, fonts and corners, in light and dark. Errors and a finished
  timer show in the theme's red, never its accent; the main button is
  the theme's ink; tickets stay lighter than the counter; and the phone's
  status bar and an offline installed app keep the theme too. A step
  running late takes the theme's warning colour, not its red, and every
  corner follows the theme's. Without Outpost it looks as it always has.
- Under Outpost, Sous also takes its sizes from the theme: text, headings'
  weight, spacing and the height of buttons and fields follow the theme's
  type scale and density, so a compact theme makes Sous tighter on a desk.
  On a touch screen buttons are never smaller than they were. Without
  Outpost the sizes are unchanged.
- Under Outpost, the masthead starts with a link back to the Outpost
  portal, and the person menu has a Sign out that signs you out of
  Outpost. Sous also follows the rest of the theme: the weight of its
  lines, shadows on buttons and menus where the theme has them (a menu
  stands off even in a flat theme), the dimming behind a dialog, the focus
  ring, how fast things move, and the size and line of its icons. With
  reduced motion asked for, the import's progress bar holds still.
  Without Outpost nothing changes.

### Changed
- The library's sidebar lists every tag, not just each recipe's first one,
  and a recipe shows under each of its tags. Past twelve tags, a Filter
  tags field narrows the list on a desk (Enter opens the first match,
  arrows move through it, Escape clears it), and arriving on a tag scrolls
  the list to it, on a desk and along the phone's strip.
- Warnings and errors are logged on stderr, the rest on stdout, still one
  JSON object per line, so Outpost's logs mark trouble by its stream too.
- Paths under `/.outpost/` that reach Sous answer 404 rather than the app.

### Fixed
- Leaving cook mode puts the recipe name back in the tab title, even if
  the cook page finishes loading after you leave.

### Security
- Behind the Outpost gateway, Sous now checks that an identity token was
  minted for Sous (its `svc` is `OUTPOST_SERVICE`, which Outpost sets),
  rather than for whichever host the request named. Before, another service
  on the same Outpost could replay a token it was given and act as that
  person in Sous.
- Behind the gateway, the tokenless `X-Sous-Person` header and
  `sous_person` cookie are refused by default, since any process on the
  machine can reach Sous's port and name anyone. Connect assistants through
  the gateway with an Outpost access token instead (the Assistants page
  shows how); `SOUS_REQUIRE_GATEWAY=false` restores the old behaviour.
  **Upgrading:** an MCP client set up on loopback with `X-Sous-Person`
  under Outpost stops working until it's moved to a token.

## [0.10.2] - 2026-12-03

### Fixed
- A draft that names the served dish some other way (a description such as
  "Lemon almond butter cake with whipped cream on the side", or an item a
  later step still uses) serves the one thing its steps finish with,
  instead of failing with "no node makes …, which is served".

## [0.10.1] - 2026-12-02

### Fixed
- Drafting step graphs with a Claude model as Outpost's LLM: Anthropic
  refused Sous's request ("response_format.json_schema.strict: Field
  required"). Sous now asks for strict structured output, and asks again
  without a temperature when a model refuses one.
- A draft that names an item by its label where its id belongs (Claude
  often writes "serve": "French omelette") no longer fails with "no node
  makes French omelette, which is served".
- A long recipe's draft has room to finish (32,000 tokens, up from
  16,000); one cut off says so, and an answer that isn't JSON is reported
  as the model's failure rather than "Sous can't reach its storage".

## [0.10.0] - 2026-12-01

### Added
- A recipe without a step graph offers **Draft a step graph** when Sous
  has a graph model (under Outpost, the LLM Outpost gives it). A dialog
  drafts the recipe, says how many actions it found and how many to check,
  and **Review it** opens the graph to confirm or correct them. A draft
  that fails lists what was wrong, to try again.

## [0.9.0] - 2026-12-01

### Added
- Units convert temperatures in the method and notes too: with Metric or
  US chosen, "Preheat the oven to 350°F" reads 180°C, on the recipe page
  and in Cook mode. Oven heats round as dials are marked (350°F is 180°C,
  180°C is 350°F); a meat's or a sugar's heat keeps its degree. Where a
  step already gives both ("400°F (200°C)"), the recipe's own figure is
  kept and the other dropped. Amounts in the method's wording are still as
  written.

## [0.8.0] - 2026-11-30

### Added
- US ↔ metric: choose Units beside the ingredients (As written, Metric or
  US, or the `U` key), and the amounts convert, scaled or not. Metric
  weighs in grams and measures cups in millilitres, keeping teaspoons and
  tablespoons under a quarter cup; US goes to ounces, pounds, spoons and
  cups. Where a line already gives the other measure ("1 cup flour,
  125 g"), the recipe's own figure is used. The choice is kept on each
  device, and Cook mode follows it. Volumes don't become weights (a cup of
  butter is millilitres, not grams). Ounces are read as weight, since
  that's how Sous reads "oz"; write "fl oz" for a liquid to convert it to
  millilitres. The method's wording, oven temperatures included, stays as
  written.
- Step graphs: a finer description of a recipe's method, as single actions
  joined by what they make and use, each with a time range, how much of the
  cook it needs (all of them, the odd check, or none), what it occupies and
  how long what it makes can wait, and each labelled with where that came
  from and how sure it is. Assistants read, check, save and remove them over
  MCP (`get_recipe_graph`, `validate_recipe_graph`, `set_recipe_graph`,
  `delete_recipe_graph`) and REST (`/v1/recipes/{id}/graph`). A graph shows
  the step timing it comes to.
- Assistants can draft step graphs and Sous labels them locally: the
  assistant writes the actions and what joins them (`draft_recipe_graph`,
  with `list_recipes_without_graph` to work through the library), and a
  small decision model on Ollama (Laya) classifies each action and says how
  sure it is. Review only what it wasn't sure of, most consequential first;
  corrections are kept to learn from (`list_review_items`,
  `resolve_review_items`, and the `upgrade_step_graphs` and `review_session`
  prompts; REST too). With a local graph model (`SOUS_GRAPH_MODEL`), Sous
  can draft by itself, one recipe or many in the background
  (`upgrade_recipe`, `upgrade_recipes`, `get_upgrade_job`,
  `cancel_upgrade_job`). Set up with `SOUS_OLLAMA_URL`,
  `SOUS_DECISION_MODEL` and `SOUS_AUTO_VERIFY`; under Outpost, Sous uses
  the installation's own models (`outpost ai`): the System 1 model to
  label, and the LLM, when Outpost gives it to Sous, to draft by itself.
- Step graphs in the app: **Step graphs** (from Meals) counts recipes by
  status, explains how to get the rest drafted, and lists what Sous wasn't
  sure of across the library, by recipe: only what a plan depends on
  (how much of the cook an action needs, what it uses, whether it can
  wait), about two questions an action. Each recipe's graph (linked at the end of
  its method) shows its steps beside their actions, the words each action
  came from marked, and asks only the unsure labels, one tap each, with
  Something else for any other answer; then Accept as verified. A meal's
  menu says which dishes have graphs to review or none yet.
- Meal plans use step graphs: a dish whose graph is past a draft is planned
  from its actions, so a recipe's independent work happens side by side
  (the rice boils while the curry simmers), an action needing only the odd
  check takes a little of a cook rather than all of one, and pans,
  containers and counter space are planned around. Dishes without a usable
  graph plan from their steps as before, and a meal mixing the two says
  which.
- Your kitchen lists pans and containers (a Dutch oven, sheet pans) and
  counter space, for step graphs to use. An update that leaves them out
  keeps them as they are. A meal plan's timeline gives each its own lane,
  named as you named it.
- Drafting a graph again after editing a recipe keeps what you reviewed of
  every action whose words didn't change, so a fixed typo only asks about
  the action it was in.
- When an action's own words contradict Laya ("toast in a dry skillet" that
  it labels as the oven), the words' answer is the label, still asked about,
  with Laya's offered as the other choice.
- A draft Sous's own graph model still gets wrong after a second try isn't
  saved: review can't fix its structure, so it could never be planned from.
  Drafting says what was wrong, and a background job counts that recipe
  failed.
- A dish planned from its step graph is kept together on the day: what
  one action makes is used by the next at once, to the minute, rather than
  each action waiting for a gap in another dish's work and the dish
  spreading over hours. When that can't fit near serving, the dish is done
  earlier, still together, and the plan says when it'll be ready more than
  half an hour early.

### Changed
- Metric amounts print as decimals (1.5 kg, not 1½ kg).
- Upgrading runs database migrations 4 and 5, which add the step graph,
  review and upgrade job tables. As
  with any migration, take a backup first; an older Sous will refuse to open
  the upgraded library.
- At most 10 background upgrade jobs wait or run at once; queueing another
  is refused until one finishes or is cancelled. Sous doesn't follow
  redirects from its models' endpoint, and refuses an `OUTPOST_AI_URL` that
  isn't a plain http(s) URL.

### Fixed
- Scaling no longer gets a line like "1 cup plus 2 tablespoons sugar"
  wrong: Sous reads only its first amount, so the line now stays as
  written and is marked "not scaled".
- Scrolling to something (a link's target, the next question in a review)
  stops clear of the sticky header and a page's sticky foot, rather than
  under them.

## [0.7.0] - 2026-11-30

### Added
- Scale a recipe: − and + beside the ingredients (or the `-` and `+` keys)
  set how many it serves, or a multiple from ×½ to ×4 when the recipe
  doesn't say. Amounts round to what a cook measures (eighths and thirds of
  a spoon or cup, halves of a carrot, quarters of a pound, whole grams),
  spoons and cups move to the unit that reads best, and a note's opening
  amount ("170 g") scales with its line. Cook mode reads the same amounts
  and says it's scaled. Nothing is saved: the recipe stays as written, and
  amounts in the method aren't changed.

## [0.6.0] - 2026-11-25

### Added
- Meals: plan several recipes for one sitting, such as a holiday dinner.
  Sous lays out every step around your ovens (one temperature at a time,
  as many dishes as racks), burners, appliances and the number of cooks,
  works back from when each dish is served, moves make-ahead work into the
  days before, adds preheats, and checks every dish has a serving dish.
  On the day, Cook the meal runs it as a live checklist that counts down
  what's started and re-plans when you fall behind. Find it under Meals.
  A meal holds up to 40 dishes and 600 steps in all.
- When a meal is running late, both its page and the cook screen say
  which dish is holding it up and why, and lead with one fix: move the
  meal so nothing is rushed. Other late dishes fold away, and every fix can
  be undone. The old serving time steps back to "Planned for", To the table
  shows when each dish will really be ready, and Meals shows how late
  today's meal is. Moved steps say where they were planned, and the cook
  screen replans from now, giving the oven and your hands to the dish in
  most trouble first. Make-ahead work that didn't happen is listed apart,
  to start now or mark made.
- When a meal is late, the planner works out what would help (another
  cook, the meal without the dish holding it up, or the meal served later)
  and leads with the one that brings it in soonest, offering only those that
  gain real time. It names what's in the way ("the oven is busy with Pumpkin
  pie at 400°F until 12:20 AM"), says when a later time is past the
  kitchen's hours, and points out dishes that would be ready long before.
  REST and MCP plans carry these as `options`.
- On the cook screen, a step that hasn't come up yet says when it starts
  ("Starts in 4 min") rather than that it's late, Start is the button to
  press until a step is under way (Done before then is a quieter "Already
  done"), every tick can be undone from the message it leaves, and another
  cook's ticks, and what came up while you were away, are announced.
- Ovens aren't assumed to be on: a due preheat is a "Turn the oven on" ticket
  with It's on, and only then counts down.
- A meal's page refreshes itself on the day, leads with when the meal now
  lands when it's late, and lists its keys under ? (C cooks, D adds a dish).
  Pin is always shown, reordering the menu can be undone, and the lanes say
  which day midnight starts.
- A meal's page: C cooks the meal, D adds a dish (arrow keys pick from the
  matches), the menu stays in view beside a long plan, settings changes say
  how many steps moved and can be undone, and a meal is called breakfast,
  lunch or dinner by when it's served.
- A meal's page shows its day as lanes (ovens, stovetop, hands), with a
  now line in the timeline; dishes can be served before the meal.
- Your kitchen (from Meals): ovens and racks, burners, other appliances,
  serving dishes and the hours of your cooking day.
- Recipe steps can carry timing for meal plans (minutes, hands-on, oven
  temperature, make-ahead), set in the editor, which offers what it reads
  in the step's words. Steps without it are guessed.
- REST: `/v1/kitchen`, `/v1/meals`, `/v1/meals/{id}/plan`,
  `/v1/meals/{id}/tasks/{task}`, `/v1/steps/suggest`, and `step_timing` on
  recipes. MCP: ten meal-planning tools.
- Filling in step timing for recipes saved before meal plans: an assistant
  over MCP can list recipes needing it (`list_recipes_needing_timing`), read
  each step beside Sous's guess (`get_step_timing`) and save timing without
  touching a step's words (`set_step_timing`); the `fill_step_timing` prompt
  walks it through the library or one meal. The editor can fill every
  untimed step from Sous's reading at once, and the Assistants page shows
  how to ask an assistant.

### Changed
- Upgrading runs database migration 3, which adds the meal tables and a
  `timing` column on recipe steps. As with any migration, take a backup
  first; an older Sous will refuse to open the upgraded library.

## [0.5.0] - 2026-11-19

### Added
- `GET /v1/images/{hash}?w=320`, `640` or `1280` returns a photo scaled to
  that width, upright and with its colours kept. Copies are made the first
  time they're asked for and kept in a `thumbs` folder in the storage
  directory, which can be deleted at any time. WebP and HEIC photos, and any
  already that small, come as they are.

### Changed
- The library, preview and recipe pages show photos as smaller copies sized
  for the screen, rather than the originals, some of which are tens of
  megapixels. The library downloads about a quarter as much, and Safari no
  longer stalls drawing new results while you search. Photos kept for offline
  before this release still show offline.
- Moving between pages fades from one to the next, as an app's screens do,
  with the masthead holding still. It doesn't happen under reduced motion,
  while you're typing, or after an iPhone swipe back.
- The phone app no longer pinch-zooms or double-tap-zooms, so it can't be
  left half-zoomed by a stray touch. Recipe text stays at 17px or larger,
  and the phone's own Zoom accessibility setting still works.
- Tapping a recipe ticket or a course shows a press instead of a grey
  flash, and number runs in recipes ("350-400") are no longer turned into
  phone-number links on iPhone.

### Fixed
- Typing a search in the library no longer lags behind the keys in Safari,
  on a Mac or an iPhone. Each letter was held up while the tickets slid to
  their new places, which took Safari about a tenth of a second on a Mac
  and longer on a phone. Results now take their places at once.

## [0.4.0] - 2026-11-18

### Added
- A Connect an AI assistant page, in the person menu, shows how to connect
  Claude Code, Claude Desktop or Crush to the library over MCP, with the
  address and your name filled in and each set-up ready to copy. It says why
  ChatGPT can't connect yet.

### Changed
- The recipe page starts the recipe sooner: on a laptop or an iPad in
  landscape the ingredients and method now show in the first screen. The
  description sits under Begin cooking, held to three lines with Show all at
  the end of the last (which fades out rather than ending in "…"), and the
  photo is shorter.
- A recipe's notes come before its method, so make-ahead and timing advice is
  read before you start. The first lines of advice show, with Show all for the
  rest, so the steps aren't pushed down; a credit line ("Inspired by…") waits
  behind Show all rather than taking that place, and comes last when the
  notes are open.
- On a laptop or an iPad in landscape, the ingredients stay beside the method
  all the way down, scrolling on their own when the list is long. A long
  list says how many more are below it, and it follows the method: reading
  into "The garnish" brings "For the garnish" into view. On a phone the
  ingredient sheet opens at the part of the method you're reading.
- A recipe without a photo gives its header the full width instead of a grey
  placeholder.
- On an iPad held upright, the ingredients open from a Show ingredients
  button in the tab strip, beside Cook, instead of a button in the corner, so
  the steps use the full width of the screen.
- Opening the ingredients near the end of the method keeps the step you're
  on in view above them, instead of hiding it under the sheet. The Show
  ingredients button on an upright iPad stays put as Cook changes beside it.
- Back from cook mode, a rule beside the step you left marks it for a few
  seconds. On a phone the Method tab says how many steps there are.
- On a laptop, the ingredients column's Cook button fades in without the
  rows behind it showing through. On a phone, Show as written no longer
  overlaps the first ingredient, and a group heading held at the top of the
  ingredient sheet keeps a little room under its rule.
- The button after the last step cooks from the step you're reading ("Cook
  from step 8"), like the others, instead of starting the recipe over, with a
  Start from the top link beside it. It's always there, so a short recipe
  never ends without one, and stays out of sight while the header's Begin
  cooking is in view.
- On a tall screen, such as an iPad held upright, Cook offers the last step
  once you reach it, and back from cook mode it offers the step you left,
  not the one before.
- On a laptop, jumping back to the top of a recipe brings the ingredients
  column back to its first group.
- On an upright iPad, Show ingredients sits at the end of the tab strip, with
  Cook beside it. On a phone, opening the ingredients lifts the whole step
  above them, and coming back from cook mode no longer shows the masthead
  sliding away.
- On a laptop, the ingredients column no longer cuts off its last row at the
  bottom of the page, and a row cut in half counts towards "N more".
- Back from cook mode on a phone, the site's masthead is out of the way, so
  the screen is the method.
- A Keys button beside Edit recipe lists the recipe's keyboard shortcuts, and
  the ingredients column can be reached with Tab and scrolled with the arrow
  keys.
- With tabs, the Ingredients panel no longer repeats its tab's name. A recipe
  without a photo lines its header up with the panels under it, and a stuck
  ingredient heading keeps the room under the column's rule it has at rest.
- Ingredient group headings stay at the top of the list only while their own
  rows are passing under them, so a heading no longer sits over an empty
  group at the end of the list.
- Quantities take less room on an iPad or a phone, and the ingredients column
  is a little wider on an iPad in landscape, so items wrap less.
- With tabs, Show as written sits on the first group heading's line instead
  of over a rule of its own.
- On a laptop, a toast (Added to your favorites) rises over the method, not
  over the ingredients column's Cook button.
- Opening the ingredient sheet brings the step's section heading up with it
  when the step starts a section; the sheet's handle is a larger target; a row
  hidden under "N more" counts towards it; and coming back from cook mode,
  a screen reader starts at the step you left.
- Section headings ("For the sauce") are set at reading size on a heavy rule.
- "Show as written" says "Show tidied" while the original lines are showing.
- Links in recipe text are easier to see, carry an external-link mark, and
  tell screen readers they open a new tab. Screen readers now hear each step's
  number ("Step 7").
- On a touch screen (a phone, or an iPad either way up), method steps and
  ingredients are set larger for reading from the counter; on an iPad held upright they're
  also held to a readable line. A laptop keeps the usual size.
- Ingredient notes keep asides where they belong: "cut into 2-inch (5 cm)
  chunks" now reads as written, instead of the "(5 cm)" being moved out
  ahead of it. This applies to recipes added or edited from now on.
- On a phone or an iPad held upright the recipe comes up sooner, with the
  first ingredients in the first screen: the photo is a thumbnail beside the
  title. On a phone, Edit sits at the end of the source line (or the tags'
  line, or the title's), Favorite and Want to cook are icon buttons beside
  Begin cooking, and the times fit on one row. A short
  recipe shows its ingredients and method in one scroll; a long one splits
  them into Ingredients and Method tabs. Switching tabs no longer hides the
  first step under the bar at the top, and once Begin cooking scrolls away a
  Cook button rides along with the tabs.
- In the Method tab on a phone or tablet, an Ingredients bar at the foot of
  the screen pulls the ingredient list up over the step you're reading. Pull
  the sheet down by its handle, or tap Back to the method, to close it. The
  sheet opens at about half the screen so the step stays in view above it;
  tap or pull the handle up for more. Group headings stay at the top of the
  sheet and of the ingredient column as their rows scroll, and the sheet
  offers the group above ("For the stew ↑"). The bar stays through the last steps, stepping
  aside only when the Begin cooking after the last step reaches it, and on an
  iPad held upright it's a button at the corner that stays put.
- One red button at a time: the Begin cooking after the last step turns red
  only once the one at the top has scrolled away, and on a phone the Cook
  button with the tabs hides while it's in view. Tap
  targets on the recipe page are at least 44px.
- Begin cooking also closes the method, so you can start from where you read.
- Partway down the method, the recipe offers "Cook from step 7": cook mode
  opens at the step you were reading. On a phone or tablet it's the Cook
  button with the tabs and the ingredient sheet; on a laptop or an iPad in
  landscape, the foot of the ingredients column. It's called "Cook from step
  7" wherever it's offered. Opening the ingredient sheet lifts the step
  you're reading into view above it, so the number doesn't change, and
  closing it puts the page back where it was. The sheet names it by its first words ("Step 7 · While the beef braises…"). C
  cooks from that step too. Leaving cook mode brings you back to the method
  at the step you'd got to, with the ingredients column at its part of the
  list.
- Side by side, the ingredients column's head stays at its top as the list
  scrolls, so Show as written is always in reach, down to the end of the
  page.
- Reading the method on a phone, a small scroll back up to re-read a line
  no longer brings the masthead down over it.
- A short recipe shows one Begin cooking, not a second one just below it,
  and without a photo its header is as wide as what's on it. The ingredient
  count sits with the Ingredients heading instead of in the times.
- Keys on the recipe page: C begins cooking, E edits, F and W set Favorite
  and Want to cook (with Undo), A shows the ingredients as written, I and M
  switch tabs, and ? lists them.
- A recipe in the trash says so at the top of its page, with Restore. A link
  to a recipe that doesn't exist says the link may be wrong.
- Nutrition written as "**Calories** 1063" lines shows as figures, like the
  times, rounded the way a label is (1064 kcal, 55.3 g) with short units. A
  sample recipe says it came with Sous instead of "Added by Sous". The ingredient column is wider on large screens.
- The source link tells screen readers it opens a new tab, and a recipe that
  fails to load says so plainly instead of showing a raw error.
- On a phone or an iPad in portrait, an Add button in the masthead opens New
  recipe and Import from a link, which were hidden below desktop width.
- Leaving Cook mode while a timer is running asks first, and a cancelled
  timer can be brought back with Undo. Timer clocks are larger on phones,
  with more room between Pause and Cancel.
- Red is kept for the next step forward: New recipe, the favorite and
  want-to-cook marks, and the Using label are now black or grey.
- In the library on a wide screen, a click selects a recipe for the preview
  and a second click opens it.
- The editor says that a recipe's first tag is its course in the library.
- Saving the library to a phone for offline use takes a few requests
  instead of one per recipe: a library of 1,500 recipes is stored in about
  16, so the first visit, and the first after each Sous update, finishes in
  seconds and uses less data. `POST /v1/recipes/batch` returns up to 100
  full recipes at once.

- Cook mode ends on a last ticket, "That's Boeuf Bourguignon.", with how long
  the cook took. Only Finish leaves it, so a stray swipe or key on the last
  step no longer ends the cook and forgets your place.
- Timers say which step they're for in its own words ("Step 2 · Cook the
  bacon"), and a finished timer chimes again every 10 seconds for three
  minutes until you clear it.
- On an iPad or a phone, timers hang in a strip of their own above the step,
  and the next step shows under the current one. The step is larger on an
  iPad in portrait.

- In cook mode, timers stay in view under the rail while the step scrolls,
  and on an iPad in landscape the step is set a little smaller so its timer
  buttons sit above Previous and Next.
- A search result that matched on an ingredient or a tag says so ("Uses
  chicken stock"). Courses that differ only in a plural or capital letters,
  like Side and Sides, are listed once.
- The Import page's set-up guides (bookmarklet, iPhone and iPad Shortcut,
  Siri) are folded away until you open one.
- Cook mode reads better from the counter: a timer says which step it's
  for in larger, darker type, its Pause and Cancel buttons are bigger, Up
  next is larger, and the step grows to fill a tall laptop or iPad screen.
- The Ingredients button in cook mode says what's left ("17 left"), and
  shows a check once everything is gathered.
- The editor takes times as minutes (90) or hours and minutes (1:30), and
  shows them back as 1:30, the way the recipe does.
- Favorites and Want to cook, with no one picked, say they're kept for each
  cook and offer Who's cooking?. The course list counts the view you're on.
- On a phone, the library's Using field folds into a button until you need
  it, so more recipes show in the first screen.
- The end card counts the steps ("11 steps") instead of "11 of 11", and
  the leave prompt there says Stay.

### Fixed
- On a phone, Sous feels more like an app and less like a web page. Tapping
  the search box or the Using field no longer zooms the page in. A double tap
  on a button doesn't zoom. The page doesn't bounce or pull to refresh at
  its ends. Turned on its side, a phone's notch no longer covers the edge of
  the page or of cook mode. Pinch zoom still works everywhere.
- Searching the library in Sous added to an iPhone's Home Screen stopped
  after the first letter: the next letters never reached the search box. The
  search no longer changes the page's address or rewrites the box while you
  type; the address catches up when you leave the box or open a recipe, so
  Back still returns to your search.
- After the recipe page's list of keys (?) or the ingredient sheet was
  closed, the page's keys stopped working until you clicked the page.
- A cook mode timer for "2 1/2 to 3 hours" ran for 2 hours; written
  fractions (1/2, 2 1/2, 1¼) now count.
- Group headings that stay at the top of an ingredient list no longer show
  the tops of the row passing under them.
- Pulling the ingredient sheet's head with a mouse no longer selects text or
  closes the sheet when you meant to make it taller, and a quick flick of the
  head up or down is no longer missed.
- On the narrowest phones (320px), a recipe page no longer scrolls sideways,
  and a long title isn't squeezed beside the photo.
- On a phone, a short recipe no longer shows its two Begin cooking buttons in
  red at once while the masthead is out of the way.
- On a wide screen, there's no longer a stretch just under the header with
  no Begin cooking or Cook button in view.
- Screen readers hear the description's and the notes' Show all apart, and
  the tabs' names without a stray pause.
- In cook mode, a new step opens at its top; it could open scrolled down
  from the last step, hiding its number.
- A course in the library lists the recipes its count says it has: those
  whose first tag is that course. "Vegetarian 1" could list 4 recipes that
  only had Vegetarian as a later tag.
- On a phone, long timer button labels in cook mode ran off the side of
  the step; they wrap now. A timer that finishes out of sight in the strip
  of timers moves to the front where you can see it.
- A search that finds nothing in a course says how many recipes match in
  the rest of the library, with a button to search them all.
- In cook mode, a step that says the same time twice ("1 minute… then 1
  minute more") gets two timers, each named for its own part of the step;
  starting the second no longer paused the first. Timers are named for what
  they time ("Brown the beef"), not just the step's first words.
- On a laptop, running timers stay in view while a long step scrolls.
- Opening the ingredient list on a phone moves focus into it, and closing
  it puts focus back on the Ingredients button.
- On touch screens a tapped button no longer stays in its hover colour.
- On a phone, a search with few or no results no longer pushes the heading
  down the screen.
- In cook mode on a phone or an iPad in portrait, the ingredient list
  couldn't be scrolled, hiding everything past the first ten or so items. It
  scrolls now, with a Done button at the top.
- On an iPad in portrait the masthead ran off the side of the screen,
  cutting off "Who's cooking?".
- Starting a timer in cook mode keeps keyboard focus on its Pause button.
- Searching the library no longer freezes on a phone. The library draws its
  tickets a page at a time as you scroll, rather than every recipe at once,
  and search waits for a pause in typing instead of re-sorting the whole
  library on every keystroke.
- Back from a recipe, or between library views, returns to the same place
  in the library, with the ticket you left on still selected and focused.
- Pressing Enter on a link in the library (the menu, a course, another
  recipe) followed that link instead of opening the selected recipe.
- On a wide screen, clicking a recipe in the library opened it instead of
  showing it in the preview.
- Keyboard and screen-reader access: a "Skip to recipes" link, arrow keys
  that move focus through the library, headings in order, each Cook mode step
  announced as it changes, and form fields with edges that meet WCAG contrast.
  The library grid is one stop in the tab order, so Tab reaches the preview
  pane; Home and End jump through the grid; and a ticket's focus ring is no
  longer hidden by its torn edge.
- Cook mode's error page has a heading and a way back to the library.
- A recipe's description, steps, notes and nutrition render their Markdown
  (bold, italics and links), as Mela writes them, instead of showing the raw
  asterisks. Steps render it in Cook mode too.

### Removed
- The footer with the version and GitHub links.

## [0.3.0] - 2026-11-02

### Added
- A footer shows the running version of Sous, linked to its release notes,
  and a link to the source on GitHub.
- Sous installs as an app and works offline. The library, recipes and Cook
  mode keep working without a connection, with the library saved to the device
  and photos saved as you view them. Saving changes needs a connection. Under
  the Outpost gateway, a lapsed sign-in still opens the saved library
  read-only. See "On your phone or tablet" in `docs/running.md`.
- `POST /v1/recipes/import` reads a recipe link and saves it in one call,
  returning a short `summary` to speak. A link already in Sous returns the
  existing recipe, restoring it from the trash if needed.
- A "Save to Sous" Siri Shortcut, with setup steps on the `/import` page, to
  save a recipe from your phone without opening Sous.
- A new Sous comes with twelve recipes, credited to "Sous": seven historic
  ones (Glasse 1751 to Escoffier 1907), each with a modern adaptation, the
  original text and a period illustration, and five classics written for
  Sous, four inspired by Julia Child, Paul Bocuse, Anthony Bourdain and
  Jacques Pépin, plus a flourless chocolate torte. They're added only to a library that has
  never been used, and deleting them is permanent. Set `SOUS_SAMPLES=false`
  to skip them.
- `SECURITY.md`, `SUPPORT.md`, and issue forms for feedback, import
  failures, bugs and feature requests.

### Changed
- The database upgrades to schema version 2 on start, so Sous can be named as
  the author of its own changes. Migrations now run with foreign keys checked
  before they commit. The username `_sous` is reserved: it isn't listed, can't
  be chosen, and a gateway sign-in with it is refused.
- A recipe's source must be an http or https link when it's added or
  changed, over the REST API and MCP alike. A source saved earlier that isn't
  one (a book title from Mela, say) can still be saved back unchanged, and
  shows as plain text. The Mela import script now puts such a source at the
  end of the notes.
- The editor asks before you leave it with unsaved changes ("Discard your
  changes?"), and Cmd/Ctrl+S saves.
- On a phone, the masthead slides away while you scroll down and comes back
  when you scroll up, and a recipe's ingredients and method are two tabs, each
  keeping its place.
- Undo after moving a recipe to the trash stays on screen for 15 seconds.

### Fixed
- A long ingredient list on a recipe no longer runs past the bottom of the
  screen, and Move to trash in the editor can always be reached.
- A pre-existing person named `_sous` could still make changes credited to
  "Sous".
- The Mela import script won't send your token on to another site if the
  server redirects there.

## [0.2.0] - 2026-10-30

### Added
- Under Outpost's login gateway, Sous uses your Outpost sign-in: no
  "who's cooking?" prompt, and your name links back to Outpost for your
  account, signing out and other apps.
- A notice when your Outpost sign-in ends while a page is open, with a way
  to sign in again.
- `--data DIR` to run Sous on its own without Outpost's environment
  variables, plus `--help` and `--version`.
- The Outpost portal lists Sous as "Sous · Household recipes".

### Fixed
- A long website name on a recipe card made the library scroll sideways on
  phones.

## [0.1.0] - 2026-10-29

First release.

### Added
- The recipe library, recipe pages, cook mode with step timers, and the
  editor, in the Ticket Rail design.
- Import a recipe from a link, with a bookmarklet and an iOS Shortcut, and a
  paste fallback for sites that block it.
- REST API with an OpenAPI description, and MCP tools for AI agents.
- Running under Outpost, with its login gateway.
- A script to import a Mela export.

[Unreleased]: https://github.com/sroberts/sous/compare/v0.10.2...HEAD
[0.10.2]: https://github.com/sroberts/sous/compare/v0.10.1...v0.10.2
[0.10.1]: https://github.com/sroberts/sous/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/sroberts/sous/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/sroberts/sous/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/sroberts/sous/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/sroberts/sous/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/sroberts/sous/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/sroberts/sous/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/sroberts/sous/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/sroberts/sous/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/sroberts/sous/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/sroberts/sous/releases/tag/v0.1.0
