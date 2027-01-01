<script>
  import { tick } from 'svelte';
  import { ArrowLeft, Heart, Bookmark, Pencil, ExternalLink, ChevronUp, ArrowDown, ArrowUp, Network } from '@lucide/svelte';
  import { link, go } from '../lib/router.svelte.js';
  import { api } from '../lib/api.js';
  import { session, asPerson, patchSummary, toast, refreshIndex } from '../lib/session.svelte.js';
  import { getRecipe } from '../lib/library.js';
  import { isOffline } from '../lib/net.svelte.js';
  import { amount, ago, personName, webLink } from '../lib/format.js';
  import Plate from '../components/Plate.svelte';
  import Facts from '../components/Facts.svelte';
  import Scale from '../components/Scale.svelte';
  import { convertTemps } from '../lib/temps.js';
  import { scaleRow, flag, savedFactor, saveFactor, steps, stepAt, savedSystem, saveSystem, SYSTEMS } from '../lib/scale.js';
  import Markdown from '../components/Markdown.svelte';
  import DraftGraph from '../components/DraftGraph.svelte';
  import { scrollQuietly } from '../lib/stick.js';
  import { labelledFigures } from '../lib/markdown.js';

  let { id } = $props();
  let recipe = $state(null);
  // The recipe's step graph, if it has one: fetched quietly, so a recipe
  // read offline or without a graph shows nothing extra.
  let graph = $state(null);
  // Without one, whether Sous can draft it itself: then the page offers to.
  let canDraft = $state(false);
  let drafter = $state(null);
  $effect(() => {
    canDraft = false;
    if (!recipe?.id || recipe.deleted_at || isOffline()) return;
    api.recipeGraph(recipe.id).then(
      (v) => (graph = v),
      (err) => {
        graph = null;
        if (err.status === 404 && recipe.steps?.length)
          api.graphs().then((o) => (canDraft = !!o.upgrades?.graph_model), () => (canDraft = false));
      },
    );
  });
  let error = $state(null);
  let asWritten = $state(false);
  // How far the ingredients are scaled: kept for the tab, so cook mode
  // reads the same amounts.
  let factor = $state(savedFactor(id));
  $effect(() => saveFactor(id, factor));
  const scaled = $derived(Math.abs(factor - 1) > 1e-9);
  // The units the amounts read in: this device's preference, kept.
  let system = $state(savedSystem());
  $effect(() => saveSystem(system));
  function stepScale(by) {
    const list = steps(recipe.servings);
    const at = stepAt(list, factor);
    factor = list[Math.min(list.length - 1, Math.max(0, at + by))].factor;
  }

  const load = () =>
    getRecipe(id).then(
      (r) => {
        recipe = r;
        error = null;
      },
      (err) => (error = err),
    );
  load();

  // A server's own message reads as a sentence; a failed request has none.
  const why = (err) => (err.status ? err.message : 'Sous couldn’t be reached. Try again in a moment.');

  // A recipe in the trash still opens (from a link, or the change log), so
  // the page says so and brings it back from here.
  let restoring = $state(false);
  async function restore() {
    restoring = true;
    try {
      const r = await asPerson(() => api.restoreRecipe(id));
      if (!r) return;
      recipe = r;
      await refreshIndex();
      toast(`Restored ${r.title} from the trash.`);
    } catch (err) {
      toast(`Couldn’t restore it. ${why(err)}`);
    } finally {
      restoring = false;
    }
  }

  const groups = (rows) => {
    const out = [];
    for (const row of rows) {
      if (!out.length || out.at(-1).section !== row.section) out.push({ section: row.section, rows: [] });
      out.at(-1).rows.push(row);
    }
    return out;
  };

  async function toggle(flag, say = false) {
    const next = { ...recipe.mine, [flag]: !recipe.mine[flag] };
    let saved;
    try {
      saved = await asPerson(() => api.setMine(id, { [flag]: next[flag] }));
    } catch (err) {
      toast(`Couldn’t save ${flag === 'favorite' ? 'Favorite' : 'Want to cook'}. ${why(err)}`);
      return;
    }
    if (!saved) return;
    recipe.mine = saved;
    patchSummary(id, { mine: saved });
    // From a key there's no button under the pointer to show it changed.
    if (say) {
      const said = flag === 'favorite' ? (saved.favorite ? 'Added to your favorites.' : 'Taken out of your favorites.') : saved.want_to_cook ? 'Added to Want to cook.' : 'Taken off Want to cook.';
      toast(said, { label: 'Undo', run: () => toggle(flag) });
    }
  }

  const person = (u) => personName(u, session.people);

  // A long description is held to three lines so the recipe itself starts in
  // the first screen; More opens the rest.
  let descEl = $state();
  let descOpen = $state(false);
  let descLong = $state(false);
  let descClipped = $state(false);
  $effect(() => {
    if (!descEl) return;
    const measure = () => {
      descClipped = descEl.scrollHeight > descEl.clientHeight + 1;
      descLong = descOpen || descClipped;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(descEl);
    return () => ro.disconnect();
  });

  // Notes open the method, but read once and returned to never: collapsed,
  // one paragraph shows, held to two lines; Show all opens them all. That
  // paragraph is the first piece of advice, not a credit ("Inspired by…").
  let notesEl = $state();
  let notesOpen = $state(false);
  let notesLong = $state(false);
  let notesClipped = $state(false);
  const CREDIT = /^(inspired by|adapted from|based on|recipe (from|by)|source:|from the book)\b/i;
  const notesParas = $derived(recipe?.notes ? recipe.notes.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : []);
  const notesLead = $derived(notesParas.find((p) => !CREDIT.test(p)) ?? notesParas[0] ?? '');
  // Open, the advice still leads and the credit comes last, quietly, like a
  // source line, so the paragraph you were reading doesn't move.
  const notesInOrder = $derived([...notesParas.filter((p) => !CREDIT.test(p)), ...notesParas.filter((p) => CREDIT.test(p))]);
  $effect(() => {
    if (!notesEl) return;
    const measure = () => {
      notesClipped = notesEl.scrollHeight > notesEl.clientHeight + 1;
      notesLong = notesOpen || notesParas.length > 1 || notesClipped;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(notesEl);
    return () => ro.disconnect();
  });

  // Below 900px the columns stack. A short recipe stays that way, both lists
  // in one scroll. A long one would put the whole ingredient list between
  // you and the method, so there they become two tabs that stick under the
  // masthead, each keeping its own place on the page.
  let narrow = $state(false);
  let fits = $state(null); // both lists in about a screen and a half (null: not measured yet)
  let tabbed = $derived(narrow && fits === false);
  let tab = $state('ingredients');
  let tabs = $state();
  let tabsAt = $state(); // where the tabs sit before they stick
  let ingPanel = $state();
  let methodPanel = $state();
  const placeOf = { ingredients: null, method: null };
  $effect(() => {
    const mq = matchMedia('(max-width: 900px)');
    const set = () => {
      narrow = mq.matches;
      fits = null;
    };
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  });
  // Measured once, stacked, before the first paint; not again on scroll or
  // Show as written, so the layout doesn't change under you.
  $effect(() => {
    if (!narrow || fits !== null || !ingPanel || !methodPanel) return;
    fits = ingPanel.offsetHeight + methodPanel.offsetHeight <= innerHeight * 1.5;
  });

  // Where the tabs stick: the masthead's height when it's showing. Read from
  // --bar-shown, not the strip's own top, which is mid-transition as the
  // masthead slides.
  const stickTop = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-shown')) || 0;

  async function show(next, focus = false) {
    if (next !== tab) {
      const home = tabsAt.getBoundingClientRect().top + scrollY - stickTop();
      const stuck = scrollY > home;
      placeOf[tab] = stuck ? scrollY : null;
      tab = next;
      await tick();
      // Scrolled into one tab: open the other where you left it, or at its top.
      if (stuck) scrollQuietly(Math.max(placeOf[next] ?? home, home));
    }
    if (focus) document.getElementById(`tab-${next}`)?.focus();
  }
  // Once the header's Begin cooking is off screen, the strip carries a Cook
  // button of its own, except while the Begin cooking after the last step is
  // in view: one red button at a time. (Keyed to the header, not to the strip
  // sticking: a short tab may never scroll far enough to stick.)
  let tabsStuck = $state(false);
  let endCook = $state();
  let endInView = $state(false);
  let headCook = $state();
  let headInView = $state(true);
  $effect(() => {
    if (!tabbed || !tabsAt) return;
    const check = () => (tabsStuck = tabsAt.getBoundingClientRect().top < stickTop() + 1);
    check();
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  });
  $effect(() => {
    if (!endCook) return;
    const io = new IntersectionObserver(([e]) => (endInView = e.isIntersecting));
    io.observe(endCook);
    return () => io.disconnect();
  });
  // The Ingredients bar steps aside for the Begin cooking after the last step
  // only once that button reaches the bar's strip at the foot of the screen,
  // so it's there for the last steps. On an iPad held upright (corner) there
  // is no bar: the sheet opens from a button in the tab strip.
  let endAtBar = $state(false);
  let corner = $state(false);
  $effect(() => {
    const mq = matchMedia('(min-width: 761px)');
    const set = () => (corner = mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  });
  $effect(() => {
    if (!endCook) return;
    const io = new IntersectionObserver(([e]) => (endAtBar = e.isIntersecting), { rootMargin: '0px 0px -84px 0px' });
    io.observe(endCook);
    return () => io.disconnect();
  });
  const peekShown = $derived(tabsStuck && !endAtBar);
  // On a phone the last Begin cooking is under the bar until it reaches the
  // bar's strip, so the strip's Cook stays until then: a red button in view
  // the whole way down, never two.
  const tabCookShown = $derived(!headInView && !(corner ? endInView : endAtBar));

  // The Begin cooking after the last step is red only once the header's has
  // scrolled away; on a short recipe both can be on screen at once.
  $effect(() => {
    if (!headCook) return;
    // Under the masthead counts as scrolled away, and half under it is gone:
    // the next red button takes over as this one goes, not after the last
    // sliver of it has. Judged against where the masthead is now, since on
    // a phone it slides away as you scroll down.
    let frame = 0;
    const check = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = headCook.getBoundingClientRect();
        const shown = Math.min(r.bottom, innerHeight) - Math.max(r.top, stickTop());
        headInView = shown >= r.height / 2;
      });
    };
    check();
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', check);
      removeEventListener('resize', check);
    };
  });

  // In the Method tab the quantities are a tab away, so a bar at the foot of
  // the screen, in thumb reach, pulls them up over the step you're on. The
  // sheet opens no taller than its list or 58% of the screen, so the step
  // stays in view above it; the handle (a tap, or a pull up) opens it to 85%.
  let sheet = $state();
  let sheetList = $state();
  let sheetTall = $state(false);
  let drag = $state(0); // px the sheet is pulled down (positive) or up by its handle
  let dragFrom = null;
  // A press that began on the sheet and let go off it (a mouse pulling the
  // head) isn't a click on the backdrop.
  let pressedBackdrop = false;
  let dragBase = $state(0); // the sheet's height when the pull began
  let dragging = $state(false);
  let above = $state(null); // the group above the one at the top of the sheet: { name, el }
  // Where a group starts in its list. Group headings stick, so the heading's
  // own offset moves; the list under it doesn't.
  const groupTop = (h) => (h.nextElementSibling?.offsetTop ?? h.offsetTop) - h.offsetHeight;
  function openSheet() {
    if (!sheet) return;
    sheetTall = false;
    // The part of the method you're reading, before the page moves.
    const key = sectionNow();
    sheet.showModal();
    // The sheet would cover the step you were reading, so the page lifts it
    // into view above the sheet: Cook from step 7 still means the step you
    // can see.
    liftStep(readingStep);
    // Open at the ingredients for the part of the method you're reading. A
    // last group can't reach the top; it shows whole at the foot instead.
    if (!sheetList) return;
    const g = sheetList.querySelector(`[data-sect="${key}"]`);
    sheetList.scrollTop = !g || g === sheetList.querySelector('[data-sect]') ? 0 : groupTop(g) + 3; // its rule under the sheet's
    sheetScrolled();
  }
  // A heading that has stuck sits lower than its own place in the list. Only
  // then does it lay paper over the rows passing under it; at rest that would
  // cover its own first row.
  function markStuck(list) {
    for (const h of list?.querySelectorAll('h3.sect') ?? []) h.classList.toggle('stuck', h.offsetTop > groupTop(h) + 1);
  }
  function sheetScrolled() {
    markStuck(sheetList);
    const heads = [...(sheetList?.querySelectorAll('h3.sect') ?? [])];
    let i = -1;
    for (const [k, h] of heads.entries()) if (groupTop(h) <= sheetList.scrollTop + 8) i = k;
    above = i > 0 ? { name: heads[i - 1].textContent, el: heads[i - 1] } : null;
  }
  function toAbove() {
    if (above) sheetList.scrollTo({ top: above.el === sheetList.querySelector('h3.sect') ? 0 : groupTop(above.el) + 3, behavior: still() ? 'auto' : 'smooth' });
  }
  const closeSheet = () => sheet?.close();
  // Closed, the page goes back where it was before the lift, so the step at
  // the reading line is the one you were reading and a nudge doesn't move
  // Cook from step N on to the next.
  let liftedFrom = null;
  function sheetClosed() {
    sheetTall = false;
    if (liftedFrom !== null) scrollQuietly(liftedFrom);
    liftedFrom = null;
    document.body.style.removeProperty('padding-bottom');
  }
  function liftStep(n) {
    const li = methodPanel?.querySelectorAll('ol > li')[n - 1];
    if (!li) return;
    const under = stickTop() + (tabs?.offsetHeight ?? 0) + 12;
    // The first step of a section brings its heading up with it, when both
    // fit above the sheet.
    const head = !li.previousElementSibling && li.parentElement.previousElementSibling?.matches('h3.sect') ? li.parentElement.previousElementSibling : null;
    const fits = head && li.getBoundingClientRect().bottom - head.getBoundingClientRect().top <= innerHeight - sheet.offsetHeight - under;
    const top = (fits ? head : li).getBoundingClientRect().top;
    // Already in view above the sheet, whole (or, for a step taller than
    // the room, from its top).
    const room = innerHeight - sheet.offsetHeight;
    if (top >= under && (li.getBoundingClientRect().bottom <= room || top <= under + 16)) return;
    liftedFrom = scrollY;
    // Near the end the page can't scroll that far, so it gets room under
    // the method while the sheet is open; closing takes it away again.
    const to = top + scrollY - under;
    const short = to - (document.documentElement.scrollHeight - innerHeight);
    if (short > 0) document.body.style.paddingBottom = `${Math.ceil(short)}px`;
    scrollQuietly(to);
  }
  // A pull is followed on the window, not the head, so a quick flick that
  // leaves the head in one move still counts, and a mouse let go anywhere
  // ends it. Nothing is captured, so a tap on a button in the head (the
  // handle, the group above) stays a tap.
  function dragStart(e) {
    if (e.button !== 0) return;
    dragFrom = e.clientY;
    dragBase = sheet.offsetHeight;
    addEventListener('pointermove', dragMove);
    addEventListener('pointerup', dragEnd);
    addEventListener('pointercancel', dragEnd);
  }
  function dragMove(e) {
    if (dragFrom === null) return;
    const d = e.clientY - dragFrom;
    if (!dragging && Math.abs(d) > 6) dragging = true;
    if (dragging) drag = d;
  }
  // The click that ends a pull isn't a tap on whatever it was let go over.
  const swallow = (e) => {
    e.stopPropagation();
    e.preventDefault();
  };
  function dragEnd() {
    removeEventListener('pointermove', dragMove);
    removeEventListener('pointerup', dragEnd);
    removeEventListener('pointercancel', dragEnd);
    if (dragFrom === null) return;
    if (dragging) {
      addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', swallow, { capture: true }));
      if (drag < -40) sheetTall = true;
      else if (drag > 80 && sheetTall) sheetTall = false;
      else if (drag > 80) closeSheet();
    }
    dragFrom = null;
    dragging = false;
    drag = 0;
  }

  // The step at the reading line, a little under halfway down the screen,
  // so "Cook from step 7" starts cook mode where you are: in the Method tab,
  // and side by side, where the ingredients column offers it.
  let readingStep = $state(1);
  const tracking = $derived((tabbed && tab === 'method') || (!narrow && !!recipe));
  function stepNow(line = innerHeight * 0.45) {
    const steps = [...(methodPanel?.querySelectorAll('ol > li') ?? [])];
    let n = 1;
    for (const [k, li] of steps.entries()) {
      if (li.getBoundingClientRect().top > line) break;
      n = k + 1;
    }
    // On a tall screen the last steps can't scroll up to the line: at the
    // foot of the page with the last step whole in view, it is the one read.
    const last = steps.at(-1);
    if (last && scrollY >= document.documentElement.scrollHeight - innerHeight - 2 && last.getBoundingClientRect().bottom <= innerHeight) n = steps.length;
    return n;
  }
  // Back from cook mode at a step, that step is the one offered until the
  // reader moves the page themselves, even where the page can't scroll it to
  // the line.
  let held = null;
  const release = () => (held = null);
  $effect(() => {
    const opts = { passive: true, capture: true };
    for (const t of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(t, release, opts);
    return () => {
      for (const t of ['wheel', 'touchmove', 'keydown', 'pointerdown']) removeEventListener(t, release, opts);
    };
  });
  $effect(() => {
    if (!tracking) {
      readingStep = 1;
      return;
    }
    let frame = 0;
    const read = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!sheet?.open) readingStep = held ?? stepNow();
      });
    };
    read();
    addEventListener('scroll', read, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', read);
    };
  });
  const cookFrom = (n) => (n > 1 ? `/r/${id}/cook?step=${n}` : `/r/${id}/cook`);
  // One name for the hand-off wherever it's offered: the strip, the column's
  // foot, the sheet.
  const cookLabel = $derived(readingStep > 1 ? `Cook from step ${readingStep}` : 'Begin cooking');
  // A step's first words, to say which one "Cook from step 7" means.
  function stepWords(n) {
    const t = (recipe?.steps[n - 1]?.text ?? '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`#>]/g, '').trim();
    const clause = t.split(/[,.;:(]/)[0].trim();
    const words = clause.split(/\s+/);
    if (words.length <= 5) return clause;
    const cut = words.slice(0, 5);
    while (cut.length > 2 && /^(a|an|the|on|in|of|to|at|for|with|and|or|into|onto|over)$/i.test(cut.at(-1))) cut.pop();
    return `${cut.join(' ')}…`;
  }
  // Side by side, once the header's Begin cooking has gone and before the
  // one after the last step arrives, the ingredients column's foot offers
  // the hand-off: the one red button in view.
  const colCookShown = $derived(!narrow && !headInView && !endInView);

  // Back from cook mode (?step=7), the method opens at the step you left,
  // at the reading line. The address drops it, as cook mode's does.
  let backTo = (() => {
    const n = parseInt(new URLSearchParams(location.search).get('step') ?? '', 10);
    if (!(n >= 1)) return null;
    history.replaceState(history.state, '', location.pathname);
    return n;
  })();
  $effect(() => {
    if (!backTo || !recipe || !methodPanel || (narrow && fits === null)) return;
    const n = backTo;
    backTo = null;
    held = n;
    readingStep = n;
    (async () => {
      if (tabbed) {
        tab = 'method';
        await tick();
      }
      const li = methodPanel.querySelectorAll('ol > li')[n - 1];
      if (!li) return;
      // On a phone the masthead goes, as it would have scrolling down to the
      // step: back mid-cook, the screen is for the method.
      const root = document.documentElement;
      const away = tabbed && matchMedia('(max-width: 760px)').matches;
      if (away) root.dataset.barAway = '';
      const under = (away ? 0 : stickTop()) + (tabbed ? (tabs?.offsetHeight ?? 0) : 0) + 16;
      scrollQuietly(li.getBoundingClientRect().top + scrollY - Math.max(under, innerHeight * 0.45 - 32));
      requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.barAway));
      // Focus goes to the step, not the heading far above it.
      li.setAttribute('tabindex', '-1');
      li.focus({ preventScroll: true });
      // Marked for a moment, so the eye finds the step you left.
      li.dataset.back = '';
      li.addEventListener('animationend', () => delete li.dataset.back, { once: true });
      // Side by side, the column comes back at that part of the list too, at
      // once rather than gliding there.
      if (!narrow) requestAnimationFrame(() => requestAnimationFrame(() => alignColumn(sectionNow(), true)));
    })();
  });

  // Reading the method on a phone, a nudge back up doesn't bring the
  // masthead down over the line you're on.
  $effect(() => {
    if (!tabbed || tab !== 'method') return;
    document.documentElement.dataset.steadyBar = '';
    return () => delete document.documentElement.dataset.steadyBar;
  });


  // Method sections and ingredient groups pair by name: "The garnish" and
  // "For the garnish" are one key, "garnish". A method section with no
  // ingredients of its own ("To finish") keeps the last group that had some.
  const sectKey = (name) => (name ?? '').toLowerCase().replace(/[:.]/g, '').replace(/^(for|to make|to)\s+/, '').replace(/^the\s+/, '').trim();
  const ingKeys = $derived(new Set((recipe?.ingredients ?? []).map((i) => sectKey(i.section)).filter(Boolean)));
  // The ingredient group for the part of the method at the reading line,
  // a little under halfway down the screen, where the eye is.
  function sectionNow() {
    let key = '';
    for (const h of methodPanel?.querySelectorAll('h3.sect[data-sect]') ?? []) {
      if (h.getBoundingClientRect().top > innerHeight * 0.45) break;
      if (ingKeys.has(h.dataset.sect)) key = h.dataset.sect;
    }
    return key;
  }

  // Side by side, the ingredients column is no taller than the window. When
  // the list is longer, a foot says how much is below, and the column follows
  // the method: reading into "The garnish" brings "For the garnish" into it.
  let below = $state(0); // rows hidden under the column's foot
  let overflowing = $state(false);
  function measureBelow() {
    if (!ingPanel || narrow) {
      below = 0;
      overflowing = false;
      return;
    }
    // Group headings stick under the column's own head, however tall it is.
    ingPanel.style.setProperty('--col-head', `${ingPanel.querySelector('.col-head')?.offsetHeight ?? 0}px`);
    markStuck(ingPanel);
    overflowing = ingPanel.scrollHeight > ingPanel.clientHeight + 1;
    // Rows under the Cook band count as below too.
    const band = ingPanel.querySelector('.col-cook.shown')?.offsetHeight ?? 0;
    const edge = ingPanel.getBoundingClientRect().bottom - 8 - band;
    // The foot's fade is solid for its last 34px: a row more than half
    // under that can't be read, so it counts.
    const clear = edge - 34;
    below = overflowing
      ? [...ingPanel.querySelectorAll('li')].filter((li) => {
          const r = li.getBoundingClientRect();
          return r.top + r.height / 2 > clear;
        }).length
      : 0;
  }
  $effect(() => {
    if (!ingPanel || narrow) {
      measureBelow();
      return;
    }
    asWritten;
    factor;
    system;
    colCookShown;
    measureBelow();
    const ro = new ResizeObserver(measureBelow);
    ro.observe(ingPanel);
    ingPanel.addEventListener('scroll', measureBelow, { passive: true });
    return () => {
      ro.disconnect();
      ingPanel.removeEventListener('scroll', measureBelow);
    };
  });
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function scrollColumn(top, instant = false) {
    ingPanel.scrollTo({ top, behavior: instant || still() ? 'auto' : 'smooth' });
  }
  // The column at the ingredients for a part of the method, its heading just
  // under the column's own (which stays at the top).
  let colKey = null;
  let colWant = null; // where the column was sent, if it couldn't get there
  function alignColumn(key, instant = false) {
    colKey = key;
    const first = ingPanel.querySelector('[data-sect]');
    const g = ingPanel.querySelector(`[data-sect="${key}"]`);
    const head = ingPanel.querySelector('.col-head')?.offsetHeight ?? 0;
    colWant = !g || g === first ? 0 : groupTop(g) - head + 3;
    scrollColumn(colWant, instant);
  }
  // The Cook band arriving gives the list more room to scroll: a last group
  // that was held short of where it was sent goes the rest of the way, so
  // the column lands the same however the timing falls.
  $effect(() => {
    colCookShown;
    if (narrow || !ingPanel || colWant === null) return;
    tick().then(() => {
      if (colWant !== null && ingPanel.scrollTop < colWant - 2) scrollColumn(colWant, true);
    });
  });
  const moreBelow = () => {
    colWant = null;
    scrollColumn(ingPanel.scrollTop + ingPanel.clientHeight * 0.75);
  };
  $effect(() => {
    if (narrow || !ingPanel || !methodPanel || !ingKeys.size) return;
    // Seeded with nothing, so the column lines up with wherever the page
    // already is, reloaded mid-method.
    colKey = null;
    let frame = 0;
    const follow = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const key = sectionNow();
        if (overflowing && key !== colKey) alignColumn(key);
      });
    };
    follow();
    addEventListener('scroll', follow, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', follow);
    };
  });
  // Before the column sticks, its foot would sit below the fold, and with it
  // the Cook band: so it ends at the foot of the window from the start, and
  // at the foot of the panels' row at the page's end.
  $effect(() => {
    if (narrow || !ingPanel) return;
    let frame = 0;
    let lastRoom = Infinity;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // At the page's end the panels' row ends before the window does; the
        // column ends with it, so it stays pinned under the masthead rather
        // than being pushed up under it.
        const top = ingPanel.getBoundingClientRect().top;
        const end = ingPanel.parentElement.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(ingPanel).top) || 0);
        const room = Math.max(240, Math.min(innerHeight - top - 8, end));
        // A column scrolled to its end stays there as it shrinks, rather
        // than its last row being cut by the new foot. Only as it shrinks:
        // otherwise the column is left to glide where the method sends it.
        // Nor when the method has just sent it back up (a jump to the top).
        const sentUp = colWant !== null && colWant < ingPanel.scrollTop - 2;
        const atEnd = !sentUp && room < lastRoom && ingPanel.scrollTop > 0 && ingPanel.scrollTop >= ingPanel.scrollHeight - ingPanel.clientHeight - 2;
        lastRoom = room;
        ingPanel.style.setProperty('--col-room', `${room}px`);
        if (atEnd) ingPanel.scrollTop = ingPanel.scrollHeight;
      });
    };
    fit();
    addEventListener('scroll', fit, { passive: true });
    addEventListener('resize', fit);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', fit);
      removeEventListener('resize', fit);
      ingPanel.style.removeProperty('--col-room');
    };
  });

  // Side by side, a toast rises over the method, not over the column's foot
  // and its Cook band.
  $effect(() => {
    if (narrow || !methodPanel) return;
    const root = document.documentElement;
    const set = () => {
      const r = methodPanel.getBoundingClientRect();
      root.style.setProperty('--toast-x', `${r.left + r.width / 2}px`);
    };
    set();
    addEventListener('resize', set);
    return () => {
      removeEventListener('resize', set);
      root.style.removeProperty('--toast-x');
    };
  });

  // Keys, as in the library and cook mode. ? lists them.
  let keysDialog = $state();
  const KEYS = $derived([
    ['C', tabbed || !narrow ? 'Cook, from the step you’re reading' : 'Begin cooking'],
    ['E', 'Edit the recipe'],
    ['F', 'Favorite, or not'],
    ['W', 'Want to cook, or not'],
    ['A', 'Show the ingredients as written, or tidied'],
    ['− +', 'Scale the ingredients down or up'],
    ['U', 'Units: as written, metric or US'],
    ...(tabbed ? [['I', 'The Ingredients tab'], ['M', 'The Method tab']] : []),
    ['?', 'This list'],
  ]);
  function onkey(e) {
    if (!recipe || session.asking || e.altKey || e.ctrlKey || e.metaKey) return;
    const el = e.target;
    if (el.closest?.('input, textarea, select, [contenteditable], dialog[open]')) return;
    const k = e.key.toLowerCase();
    if (k === 'c') go(cookFrom(readingStep));
    else if (k === 'e') go(`/r/${id}/edit`);
    else if ((k === 'f' || k === 'w') && !isOffline()) toggle(k === 'f' ? 'favorite' : 'want_to_cook', true);
    else if (k === 'a') asWritten = !asWritten;
    else if (k === 'u') system = SYSTEMS[(SYSTEMS.indexOf(system) + 1) % SYSTEMS.length];
    else if (e.key === '-' || e.key === '_') stepScale(-1);
    else if (e.key === '+' || e.key === '=') stepScale(1);
    else if (tabbed && (k === 'i' || k === 'm')) show(k === 'i' ? 'ingredients' : 'method', true);
    else if (e.key === '?') keysDialog?.showModal();
    else return;
    e.preventDefault();
  }

  const nutrition = $derived(recipe?.nutrition_text ? labelledFigures(recipe.nutrition_text) : null);
  // A label's worth of precision: 1063.75 calories prints as 1064, 55.25 g as
  // 55.3 g, and units are the short ones a label uses.
  const UNITS = { gram: 'g', grams: 'g', milligram: 'mg', milligrams: 'mg', microgram: 'µg', micrograms: 'µg', kilocalorie: 'kcal', kilocalories: 'kcal', calories: 'kcal' };
  function figure(text) {
    const n = Number(text.replace(/,/g, ''));
    if (!Number.isFinite(n)) return text;
    return n >= 100 ? String(Math.round(n)) : String(Math.round(n * 10) / 10);
  }
  const unit = (u) => UNITS[u.toLowerCase()] ?? u;
  // Calories with no unit given are kilocalories, as on any label.
  const unitFor = (n) => (n.unit ? unit(n.unit) : /^(calories|energy)$/i.test(n.label) ? 'kcal' : '');

  function tabKey(e) {
    const to = { ArrowLeft: 'ingredients', Home: 'ingredients', ArrowRight: 'method', End: 'method' }[e.key];
    if (!to) return;
    e.preventDefault();
    show(to, true);
  }
</script>

<svelte:head>
  <title>{recipe?.title ?? 'Recipe'} · Sous</title>
</svelte:head>

<svelte:window onkeydown={onkey} />

{#if error}
  <main class="missing">
    {#if error.code === 'not_on_device'}
      <h1>This recipe isn’t on this device yet.</h1>
      <p>It will be once you’re back online.</p>
    {:else}
      {#if error.status === 404}
        <h1>That recipe isn’t in Sous.</h1>
        <p>The link may be wrong or cut short.</p>
      {:else}
        <h1>This recipe didn’t load.</h1>
        <p>{error.status ? 'Sous had a problem fetching it.' : error.message} Try again in a moment.</p>
      {/if}
    {/if}
    <a class="btn" href="/" use:link>Back to the library</a>
  </main>
{:else if !recipe}
  <main class="page loading" aria-busy="true"><span class="visually-hidden">Loading recipe</span></main>
{:else}
  <main class="page">
    {#if recipe.deleted_at}
      <div class="trashed" role="status">
        <p>This recipe is in the trash, so it’s gone from the library and from search.</p>
        <button class="btn" disabled={restoring || isOffline()} onclick={restore}>Restore</button>
      </div>
    {/if}
    <div class="crumbs">
      <a class="back" href="/" use:link><ArrowLeft size={16} aria-hidden="true" />Library</a>
      <span class="crumbs-end">
        <button class="back" aria-haspopup="dialog" aria-keyshortcuts="?" title="Keys on a recipe (?)" onclick={() => keysDialog?.showModal()}><kbd aria-hidden="true">?</kbd>Keys</button>
        <a class="back" href="/r/{id}/edit" use:link aria-keyshortcuts="e" title="Edit recipe (E)"><Pencil size={16} aria-hidden="true" />Edit recipe</a>
      </span>
    </div>

    <div class="rail" aria-hidden="true"></div>
    <header class="top ticket" class:has-photo={!!recipe.images[0]}>
      <span class="clip" aria-hidden="true"></span>
      <div class="head">
        <h1>{recipe.title}</h1>
        <!-- On a phone, Edit recipe ends the source line (the crumb row is gone). -->
        <p class="src" class:bare={!recipe.source_url && !recipe.tags.length} class:sourced={!!recipe.source_url}>
          {#if recipe.tags.length}<span>{recipe.tags.join(', ')}</span>{#if recipe.source_url}<span class="dot" aria-hidden="true">·</span>{/if}{/if}
          <span class="src-line">
            {#if webLink(recipe.source_url)}<a href={recipe.source_url.trim()} target="_blank" rel="noreferrer">{recipe.source_host ?? recipe.source_url}<ExternalLink size={13} aria-hidden="true" /><span class="visually-hidden">{' (opens in a new tab)'}</span></a>{:else if recipe.source_url}<span>{recipe.source_url}</span>{/if}
            <a class="edit-here" href="/r/{id}/edit" use:link><Pencil size={15} aria-hidden="true" />Edit</a>
          </span>
        </p>
        <div class="facts"><Facts {recipe} size="l" count={false} /></div>
        <div class="acts">
          <a class="btn primary cook" href="/r/{id}/cook" use:link bind:this={headCook} aria-keyshortcuts="c" title="Begin cooking (C)">Begin cooking</a>
          <!-- On a phone these are icon buttons beside Begin cooking; the
               name stays for screen readers and as a tooltip. -->
          <button class="btn mark" aria-pressed={recipe.mine.favorite} disabled={isOffline()} title="Favorite (F)" aria-keyshortcuts="f" onclick={() => toggle('favorite')}>
            <Heart aria-hidden="true" fill={recipe.mine.favorite ? 'currentColor' : 'none'} /><span class="mark-name">Favorite</span>
          </button>
          <button class="btn mark" aria-pressed={recipe.mine.want_to_cook} disabled={isOffline()} title="Want to cook (W)" aria-keyshortcuts="w" onclick={() => toggle('want_to_cook')}>
            <Bookmark aria-hidden="true" fill={recipe.mine.want_to_cook ? 'currentColor' : 'none'} /><span class="mark-name">Want to cook</span>
          </button>
        </div>
        {#if recipe.description}
          <div class="desc-wrap" class:clipped={descClipped && !descOpen}>
            <p class="desc" class:open={descOpen} class:fade-end={descClipped && !descOpen} id="desc" bind:this={descEl}><Markdown text={recipe.description} /></p>
            {#if descLong}<button class="more" aria-expanded={descOpen} aria-controls="desc" onclick={() => (descOpen = !descOpen)}>{descOpen ? 'Show less' : 'Show all'}<span class="visually-hidden">{' of the description'}</span></button>{/if}
          </div>
        {/if}
      </div>
      <div class="photo" class:none={!recipe.images[0]}><Plate hash={recipe.images[0]} title={recipe.title} eager sizes="(max-width: 900px) 112px, 42vw" /></div>
    </header>

    <div class="body">
      {#if tabbed}
        <div class="tabs-at" bind:this={tabsAt}></div>
        <div class="tabs" bind:this={tabs}>
          <div class="tablist" role="tablist" aria-label="Recipe">
          <button role="tab" id="tab-ingredients" aria-label="Ingredients, {recipe.ingredients.filter((i) => i.item).length} items" aria-selected={tab === 'ingredients'} aria-controls="panel-ingredients" tabindex={tab === 'ingredients' ? 0 : -1} onkeydown={tabKey} onclick={() => show('ingredients')}>
            Ingredients<span class="count fig" aria-hidden="true">{recipe.ingredients.filter((i) => i.item).length}</span>
          </button>
          <button role="tab" id="tab-method" aria-label="Method, {recipe.steps.length} {recipe.steps.length === 1 ? 'step' : 'steps'}" aria-selected={tab === 'method'} aria-controls="panel-method" tabindex={tab === 'method' ? 0 : -1} onkeydown={tabKey} onclick={() => show('method')}>
            Method<span class="count fig" aria-hidden="true">{recipe.steps.length}</span>
          </button>
          </div>
          <a class="btn primary tab-cook" class:shown={tabCookShown} href={cookFrom(readingStep)} use:link aria-label={cookLabel} aria-keyshortcuts="c" title="{cookLabel} (C)">{#if readingStep > 1}Cook<span class="cook-from">{`\u00a0from step ${readingStep}`}</span>{:else}{cookLabel}{/if}</a>
          {#if corner && tab === 'method'}<button class="btn strip-ing" aria-haspopup="dialog" onclick={openSheet}><ChevronUp size={18} aria-hidden="true" />Show ingredients</button>{/if}
        </div>
      {/if}
      <!-- Keys scroll the column from Show as written, or from its foot. -->
      <section id="panel-ingredients" class="ingredients sheet" class:cooking={colCookShown} role={tabbed ? 'tabpanel' : undefined} aria-labelledby={tabbed ? 'tab-ingredients' : 'ing-h'} hidden={tabbed && tab !== 'ingredients'} tabindex={!narrow && overflowing ? 0 : undefined} bind:this={ingPanel} onwheel={() => (colWant = null)} ontouchstart={() => (colWant = null)} onkeydown={() => (colWant = null)}>
        <div class="col-head">
          <h2 id="ing-h" class="label" class:visually-hidden={tabbed}>Ingredients{#if !tabbed}<span class="steps"><span class="visually-hidden">{', '}</span>{recipe.ingredients.filter((i) => i.item).length}<span class="visually-hidden">{' items'}</span></span>{/if}</h2>
          <button class="as-written" aria-keyshortcuts="a" title="Show as written or tidied (A)" onclick={() => (asWritten = !asWritten)}>{asWritten ? 'Show tidied' : 'Show as written'}</button>
        </div>
        {@render ingredientList()}
        {#if below || !narrow}
          <div class="below">
            {#if below}<button class="below-btn" class:raised={colCookShown} onclick={moreBelow} aria-label="{below} more {below === 1 ? 'ingredient' : 'ingredients'} below; show them">{below} more<ArrowDown size={15} aria-hidden="true" /></button>{/if}
            {#if !narrow}
              <div class="col-cook" class:shown={colCookShown} inert={!colCookShown}>
                <a class="btn primary" href={cookFrom(readingStep)} use:link aria-keyshortcuts="c" title="{cookLabel} (C)">{cookLabel}</a>
              </div>
            {/if}
          </div>
        {/if}
      </section>

      <section id="panel-method" class="method sheet" role={tabbed ? 'tabpanel' : undefined} aria-labelledby={tabbed ? 'tab-method' : 'method-h'} hidden={tabbed && tab !== 'method'} bind:this={methodPanel}>
        <!-- Notes come before the method: make-ahead and timing advice is
             read before you start, not found after the ingredients. -->
        {#if recipe.notes}
          <div class="col-head">
            <h2 class="label">Notes</h2>
            {#if notesLong}<button class="as-written" aria-expanded={notesOpen} aria-controls="notes" onclick={() => (notesOpen = !notesOpen)}>{notesOpen ? 'Show less' : 'Show all'}<span class="visually-hidden">{' of the notes'}</span></button>{/if}
          </div>
          <div class="notes-block" id="notes">
            {#if notesOpen}
              {#each notesInOrder as para}<p class="notes" class:credit={CREDIT.test(para)}><Markdown text={convertTemps(para, system)} /></p>{/each}
            {:else}
              <p class="notes clamped" class:fade-end={notesClipped} bind:this={notesEl}><Markdown text={convertTemps(notesLead, system)} /></p>
            {/if}
          </div>
        {/if}
        <div class="col-head" class:after-notes={recipe.notes}><h2 id="method-h" class="label">Method</h2>{#if !tabbed || !corner}<span class="label steps" class:phone-only={tabbed}>{recipe.steps.length} {recipe.steps.length === 1 ? 'step' : 'steps'}</span>{/if}</div>
        {#each groups(recipe.steps) as g}
          {#if g.section}<h3 class="sect" data-sect={sectKey(g.section)}>{g.section}</h3>{/if}
          <ol role="list">
            {#each g.rows as s}
              <li><span class="n fig"><span class="visually-hidden">{'Step '}</span>{recipe.steps.indexOf(s) + 1}</span><p><Markdown text={convertTemps(s.text, system)} /></p></li>
            {/each}
          </ol>
        {/each}

        <!-- Past step 1 it cooks from the step being read, as the strip,
             column and sheet do: at the end of the method you're mid-recipe,
             not starting over. -->
        <!-- While the header's Begin cooking is in view (a short recipe) this
             one would only repeat it, so it keeps its place unseen. -->
        <div class="method-end" class:repeat={headInView} bind:this={endCook}>
          <a class="btn cook" class:primary={!headInView} href={cookFrom(readingStep)} use:link>{cookLabel}</a>
          {#if readingStep > 1}<a class="more from-top" href={cookFrom(1)} use:link>Start from the top</a>{/if}
        </div>

        {#if recipe.nutrition_text}
          <h2 class="label aside-h">Nutrition</h2>
          {#if nutrition}
            <dl class="nutrition">
              {#each nutrition as n}
                <div><dt class="label">{n.label}</dt><dd><span class="fig">{figure(n.fig)}</span>{#if unitFor(n)}<span class="unit">{unitFor(n)}</span>{/if}</dd></div>
              {/each}
            </dl>
          {:else}
            <p class="notes"><Markdown text={recipe.nutrition_text} /></p>
          {/if}
        {/if}

        {#if graph}
          <a class="graph-line" href="/r/{recipe.id}/graph" use:link>Step graph · {graph.graph.status === 'verified' ? 'verified' : graph.graph.status === 'stale' ? 'the words have changed' : graph.review_count ? 'actions to check' : 'ready to accept'}</a>
        {:else if canDraft && !recipe.deleted_at}
          <button class="graph-line draft-graph" aria-haspopup="dialog" onclick={() => drafter?.show()}><Network size={16} aria-hidden="true" />Draft a step graph</button>
        {/if}
        {#if canDraft}<DraftGraph bind:this={drafter} {recipe} onsaved={(v) => (graph = v)} />{/if}
        <p class="colophon">
          {#if recipe.created_by === '_sous'}A sample recipe that came with Sous{:else}Added by {person(recipe.created_by)} {ago(recipe.created_at)}{/if}{#if recipe.updated_at !== recipe.created_at}, last edited by {person(recipe.updated_by)} {ago(recipe.updated_at)}{/if}.
        </p>
      </section>
    </div>

    {#if tabbed && !corner && tab === 'method'}
      <div class="peek" class:shown={peekShown} inert={!peekShown}>
        <button class="btn peek-btn" aria-haspopup="dialog" onclick={openSheet}><ChevronUp size={18} aria-hidden="true" />Ingredients<span class="count fig" aria-hidden="true">{recipe.ingredients.filter((i) => i.item).length}</span></button>
      </div>
    {/if}
    {#if tabbed}
      <dialog class="ing-sheet" bind:this={sheet} aria-labelledby="sheet-h" class:tall={sheetTall} class:dragging style:transform={drag > 0 ? `translateY(${drag}px)` : null} style:max-height={drag < 0 ? `min(85dvh, ${dragBase - drag}px)` : null} onpointerdown={(e) => (pressedBackdrop = e.target === sheet)} onclick={(e) => e.target === sheet && pressedBackdrop && closeSheet()} onclose={sheetClosed}>
        <!-- Pull the head up for more of the list or down to close, as with
             any sheet; the handle is also a button, and Escape and Back to the
             method close it from the keyboard. -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div class="sheet-head" onpointerdown={dragStart}>
          <button class="handle" aria-label={sheetTall ? 'Show less of the list' : 'Show more of the list'} aria-expanded={sheetTall} onclick={() => (sheetTall = !sheetTall)}><span aria-hidden="true"></span></button>
          <div class="sheet-title">
            <h2 id="sheet-h" class="label">Ingredients</h2>
            {#if above}<button class="as-written" aria-label="Back up to {above.name}" onclick={toAbove}>{above.name}<ArrowUp size={14} aria-hidden="true" /></button>{/if}
          </div>
        </div>
        <div class="sheet-in" bind:this={sheetList} onscroll={sheetScrolled}>
          {@render ingredientList()}
        </div>
        <!-- In thumb reach, and always in view, so focus lands on Back to the
             method without scrolling the list. Cook from the step you were
             reading hands over to cook mode. -->
        <div class="sheet-foot">
          {#if readingStep > 1}<p class="sheet-at" id="sheet-at"><span class="fig">Step {readingStep}</span> · {stepWords(readingStep)}</p>{/if}
          <!-- svelte-ignore a11y_autofocus -->
          <button class="btn sheet-close" autofocus onclick={closeSheet}>Back to the method</button>
          <a class="btn primary sheet-cook" href={cookFrom(readingStep)} use:link aria-describedby={readingStep > 1 ? 'sheet-at' : undefined}>{cookLabel}</a>
        </div>
      </dialog>
    {/if}
  </main>
{/if}

<dialog class="keys" bind:this={keysDialog} aria-labelledby="keys-h" onclick={(e) => e.target === keysDialog && keysDialog.close()}>
  <h2 id="keys-h" class="label">Keys on a recipe</h2>
  <dl>
    {#each KEYS as [key, what]}<div><dt><kbd>{key}</kbd></dt><dd>{what}</dd></div>{/each}
  </dl>
  <form method="dialog"><button class="btn">Done</button></form>
</dialog>

{#snippet ingredientList()}
  <Scale servings={recipe.servings} bind:factor bind:system />
  {#if scaled || system !== 'written'}<p class="scale-note">{asWritten ? `As written shows the recipe’s own amounts; Show tidied shows them ${scaled ? 'scaled' : 'converted'}.` : 'Amounts in the method are as written.'}</p>{/if}
  {#each groups(recipe.ingredients) as g}
    <!-- A group in a block of its own, so its heading sticks only while its
         rows are passing under it. -->
    <div class="group">
    {#if g.section}<h3 class="sect" data-sect={sectKey(g.section)}>{g.section}</h3>{/if}
    <ul role="list">
      {#each g.rows as i}
        {#if asWritten}
          <li class="raw">{i.raw}</li>
        {:else}
          {@const s = scaleRow(i, factor, system)}
          <li>
            <span class="amt fig">{amount(s)}</span>
            <span class="item">{i.item}{#if s.note}<span class="note">, {s.note}</span>{/if}{#if flag(i, factor, system)}<span class="unscaled">, {flag(i, factor, system)}</span>{/if}</span>
          </li>
        {/if}
      {/each}
    </ul>
    </div>
  {/each}
{/snippet}

<style>
  .page {
    max-width: 80rem;
    margin: 0 auto;
    padding: var(--space-3) var(--gutter) var(--space-8);
  }
  .loading {
    min-height: 60vh;
  }
  .crumbs {
    display: flex;
    justify-content: space-between;
    margin-bottom: var(--space-3);
  }
  .crumbs-end {
    display: flex;
    gap: var(--space-5);
  }
  .back kbd {
    min-width: 1.5rem;
    font-size: var(--small);
    line-height: 1.3;
  }
  .back {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: var(--control);
    font-size: var(--ui);
    font-weight: 600;
    text-decoration: none;
    color: var(--ink-2);
  }
  .back:hover {
    color: var(--red);
  }
  button.back {
    padding: 0;
    border: 0;
    background: none;
    font-family: inherit;
    cursor: pointer;
  }

  .page > .rail {
    position: relative;
    z-index: 1;
  }
  .clip {
    position: absolute;
    top: 0;
    left: 50%;
    width: 44px;
    height: 10px;
    margin-left: -22px;
    border-radius: 0 0 var(--radius) var(--radius);
    background: linear-gradient(var(--steel), var(--steel-lo));
  }
  .top {
    position: relative;
    margin: -4px var(--space-4) 0;
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    gap: var(--space-6);
    padding: var(--space-6) var(--space-6) calc(var(--space-5) + var(--tear));
  }
  h1 {
    font-size: var(--title-xl);
    font-weight: var(--weight-head);
    line-height: 1.04;
    letter-spacing: -0.025em;
  }
  .src {
    margin-top: var(--space-2);
    font-size: var(--ui);
    color: var(--ink-2);
  }
  .src {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    align-self: start;
    gap: 0 var(--space-3);
  }
  .dot {
    color: var(--ink-3);
  }
  /* 44px targets on a text line: the extra height is taken back from the
     margins, so the line keeps its height. */
  .src a {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: var(--control);
    margin: -10px 0;
  }
  .src.bare {
    display: none;
  }
  .src-line {
    display: inline-flex;
    align-items: center;
    gap: var(--space-4);
  }
  .src .edit-here {
    display: none;
    font-weight: 600;
    color: var(--ink-2);
    text-decoration: none;
  }
  .src .edit-here:hover {
    color: var(--red);
  }
  .facts {
    margin-top: var(--space-5);
  }
  /* Without a photo the header is the full width, but the facts' rule spans
     only the figures, not a band of empty paper. */
  @media (min-width: 761px) {
    .top:not(.has-photo) .facts {
      width: fit-content;
      min-width: min(100%, 32rem);
    }
  }
  .desc-wrap {
    margin-top: var(--space-4);
    max-width: 65ch;
  }
  /* Held to a few lines. The last one fades out rather than ending in an
     ellipsis, which landed after a full stop or a hyphen (".…", "co-…"). */
  .desc {
    --lines: 3;
    color: var(--ink-2);
    max-height: calc(var(--lines) * 1lh);
    overflow: hidden;
  }
  .desc.open {
    max-height: none;
  }
  /* Open, Show less sits at the right, as the notes' does. */
  .desc.open + .more {
    display: block;
    margin-left: auto;
    margin-right: calc(var(--space-3) * -1);
  }
  /* Collapsed, Show all sits at the end of the last line, where the text has
     faded out, rather than on a line of its own. */
  .desc-wrap.clipped {
    position: relative;
  }
  .desc-wrap.clipped .more {
    position: absolute;
    right: 0;
    bottom: calc((1lh - var(--control)) / 2);
    margin: 0;
    padding: 0 0 0 var(--space-4);
    background: var(--ticket);
  }
  .fade-end {
    mask-image: linear-gradient(#000, #000), linear-gradient(to right, #000 55%, transparent 92%);
    mask-size:
      100% calc(100% - 1lh),
      100% 1lh;
    mask-position: top, bottom;
    mask-repeat: no-repeat;
  }
  /* A 44px target around a text-sized link: the extra height is taken back
     from the margins so the line sits where it did. */
  .more {
    min-height: var(--control);
    margin: calc(var(--space-1) - 10px) 0 -10px calc(var(--space-3) * -1);
    padding: 0 var(--space-3);
    border: 0;
    background: none;
    font-size: var(--ui);
    font-weight: 600;
    color: var(--ink);
    text-decoration: underline;
    text-decoration-color: var(--ink-3);
    text-decoration-thickness: 1.5px;
    text-underline-offset: 0.2em;
  }
  .more:hover {
    color: var(--red);
    text-decoration-color: var(--red);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: var(--space-5);
  }
  .cook {
    min-height: calc(var(--control) * 52 / 44);
    padding: 0 var(--space-6);
    font-size: var(--read);
  }
  .acts .btn:not(.cook) {
    min-height: calc(var(--control) * 52 / 44);
  }
  .photo {
    align-self: start;
  }
  /* No photo: the header text takes the width, not a grey slot. */
  .top:not(.has-photo) {
    grid-template-columns: minmax(0, 1fr);
  }
  .photo.none {
    display: none;
  }
  /* Held short so the recipe starts in the first screen on a laptop or an
     iPad in landscape. */
  .photo :global(.plate) {
    max-height: min(22rem, 46vh);
  }

  .body {
    display: grid;
    grid-template-columns: minmax(17rem, 25rem) minmax(0, 1fr);
    gap: var(--space-4);
    margin-top: var(--space-4);
    align-items: start;
  }
  .tabs {
    position: sticky;
    top: var(--bar-shown, 0px);
    z-index: 4;
    display: flex;
    margin: 0 calc(var(--gutter) * -1) calc(var(--space-4) * -1);
    padding: 0 var(--gutter);
    background: var(--pass);
    border-bottom: var(--line) solid var(--perf);
    transition: top var(--op-duration, 240ms) var(--ease-out);
  }
  /* The tabs take their own width, a tab bar's, with Cook at the far end;
     halves would be uneven once Cook claims its space. */
  .tablist {
    display: flex;
    gap: var(--space-6);
  }
  /* Shifted down past the grid gap, so it marks the strip's own top. */
  .tabs-at {
    position: relative;
    top: var(--space-4);
  }
  .tab-cook {
    gap: 0;
    align-self: center;
    min-height: var(--control);
    margin-block: var(--space-1);
    margin-left: auto;
    visibility: hidden;
  }
  .tab-cook.shown {
    visibility: visible;
  }
  .tabs [role='tab'] {
    display: inline-flex;
    justify-content: center;
    align-items: baseline;
    gap: var(--space-2);
    min-height: calc(var(--control) * 52 / 44);
    padding: var(--space-3) var(--space-1) 0;
    border: 0;
    border-bottom: calc(var(--line) * 3) solid transparent;
    background: none;
    font-size: var(--ui);
    font-weight: 700;
    color: var(--ink-2);
  }
  .tabs [role='tab'][aria-selected='true'] {
    color: var(--ink);
    border-bottom-color: var(--ink);
  }
  .count {
    color: var(--ink-3);
  }
  .sheet {
    background: var(--ticket);
    padding: var(--space-4) var(--space-5) var(--space-6);
  }
  /* Room under the tab strip, so a tab's label doesn't sit against it. */
  .sheet[role='tabpanel'] {
    padding-top: var(--space-5);
  }
  h2 .steps {
    margin-left: var(--space-2);
  }
  @media (min-width: 901px) {
    /* In the column too, a group's heading stays at the top while its rows
       scroll under it (the edge sits inside the panel's padding). */
    .ingredients .sect {
      position: sticky;
      top: calc(var(--col-head, 0px) - var(--space-4) - 3px);
      z-index: 1;
      background: var(--ticket);
    }
    .ingredients .col-head + .group > .sect {
      top: calc(var(--col-head, 0px) - var(--space-4));
    }
    /* The column's head stays too, so Show as written is in reach however
       far the list has scrolled; a group's rule tucks under its own. */
    .ingredients .col-head {
      position: sticky;
      top: calc(var(--space-4) * -1);
      z-index: 2;
      margin-top: calc(var(--space-4) * -1);
      padding-top: var(--space-4);
      background: var(--ticket);
    }
    /* Under a heading once it has stuck, a fade, so a row passing under it
       goes rather than being cut; shallow, so it doesn't read as an empty
       row. */
    .ingredients .sect:global(.stuck)::after {
      content: '';
      position: absolute;
      inset: 100% 0 auto;
      height: var(--space-4);
      background: linear-gradient(var(--ticket) 45%, transparent);
      pointer-events: none;
    }
    /* Stuck, a heading keeps the room under the column's rule it has at
       rest: the padding it gains, its margin gives back, so the rows under
       it don't move. */
    .ingredients .col-head + .group > .sect:global(.stuck) {
      padding-top: var(--space-3);
      margin-top: var(--space-1);
    }
    .ingredients .group:not(.col-head + .group) > .sect:global(.stuck) {
      padding-top: calc(var(--space-3) + 3px);
      margin-top: calc(var(--space-6) + var(--space-2) - var(--space-3) - 3px);
    }
    /* Without a photo the ticket is as wide as what's on it, not a band of
       empty paper; it starts where the panels under it do. */
    .top:not(.has-photo) {
      max-width: 52rem;
    }
  }
  /* A laptop or an iPad in landscape: a shorter header so the recipe starts
     in the first screen. */
  @media (max-width: 1180px) and (min-width: 901px) {
    .top {
      padding-top: var(--space-5);
    }
    .desc {
      --lines: 2;
    }
    .method .col-head.after-notes {
      margin-top: var(--space-5);
    }
  }
  @media (min-width: 1280px) {
    .body {
      grid-template-columns: minmax(17rem, 27rem) minmax(0, 1fr);
    }
  }
  /* Side by side, the ingredients stay on screen the whole way down the
     method: sticky, and scrolling inside themselves when the list is longer
     than the window. Show as written, their one control, is at the top. */
  .ingredients {
    position: sticky;
    top: calc(var(--bar) + var(--space-4));
    max-height: min(calc(100dvh - var(--bar) - var(--space-6)), var(--col-room, 100dvh));
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--ink-3) transparent;
  }
  /* The column's foot when the list runs on below it: a fade, and how many
     rows are under it. It takes no room, so the list doesn't move. */
  .below {
    z-index: 2;
    position: sticky;
    /* Sticky edges sit inside the panel's padding; this takes it back. */
    bottom: calc(var(--space-6) * -1);
    height: 0;
  }
  .below-btn {
    position: absolute;
    bottom: 0;
    left: calc(var(--space-5) * -1);
    right: calc(var(--space-5) * -1);
    display: flex;
    justify-content: center;
    align-items: center;
    gap: var(--space-1);
    min-height: var(--control);
    padding: var(--space-6) 0 var(--space-2);
    border: 0;
    border-bottom: var(--line) solid var(--perf);
    background: linear-gradient(to bottom, transparent, var(--ticket) 55%);
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--ink-2);
  }
  .below-btn:hover {
    color: var(--red);
  }
  /* Side by side, mid-method, the foot offers the hand-off to cook mode on a
     band of its own; the list makes room for it, and "N more" sits above. */
  .ingredients {
    --cook-band: 4.5rem;
  }
  /* The room is the foot's own margin, not the panel's padding: a sticky
     foot can't sink into padding, so at the list's end the band would float
     above the panel's edge. */
  .ingredients.cooking {
    padding-bottom: 0;
  }
  .ingredients.cooking .below {
    margin-top: calc(var(--space-6) + var(--cook-band));
    bottom: 0;
  }
  .below-btn.raised {
    bottom: var(--cook-band);
    border-bottom: 0;
  }
  .col-cook {
    position: absolute;
    bottom: 0;
    left: calc(var(--space-5) * -1);
    right: calc(var(--space-5) * -1);
    height: var(--cook-band);
    display: flex;
    align-items: center;
    padding: 0 var(--space-5);
    border-top: var(--line) solid var(--perf);
    background: var(--ticket);
    visibility: hidden;
    transition: visibility 0s var(--op-duration, 160ms);
  }
  /* The band's paper is there at once, so no row shows through it; only
     the button fades. */
  .col-cook.shown {
    visibility: visible;
    transition: none;
  }
  .col-cook .btn {
    flex: 1;
    min-height: calc(var(--control) * 48 / 44);
    opacity: 0;
    transition: opacity var(--op-duration, 160ms) var(--ease-out);
  }
  .col-cook.shown .btn {
    opacity: 1;
  }
  .col-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 2.25rem;
    padding-bottom: var(--space-2);
    border-bottom: calc(var(--line) * 3) solid var(--ink);
  }
  .steps {
    color: var(--ink-3);
  }
  .as-written {
    margin-left: auto;
    min-height: var(--control);
    margin: calc(var(--space-2) * -1) 0;
    border: 0;
    background: none;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--ink-2);
    text-decoration: underline;
    text-decoration-color: var(--ink-3);
    text-decoration-thickness: 1.5px;
    text-underline-offset: 0.2em;
    padding: 0;
  }
  .scale-note {
    margin: var(--space-2) 0 0;
    font-size: var(--text-sm);
    color: var(--ink-3);
  }
  .unscaled {
    color: var(--ink-3);
    font-style: italic;
  }
  .as-written:hover {
    color: var(--red);
    text-decoration-color: var(--red);
  }
  /* A section opens on the heavy rule, at reading size. The first one sits
     straight under the panel's own rule, so it doesn't draw a second. */
  .sect {
    font-size: var(--read);
    font-weight: var(--weight-head);
    margin: var(--space-6) 0 0;
    padding: var(--space-2) 0 var(--space-1);
    border-top: calc(var(--line) * 3) solid var(--ink);
  }
  .col-head + .sect,
  .col-head + .group > .sect {
    margin-top: var(--space-4);
    padding-top: 0;
    border-top: 0;
  }
  .ingredients li,
  .ing-sheet li {
    display: grid;
    grid-template-columns: 5.25rem 1fr;
    gap: var(--space-3);
    padding: var(--space-2) 0;
    border-bottom: calc(var(--line) * 1.5) dashed var(--ticket-press);
    line-height: 1.4;
  }
  .ingredients li.raw,
  .ing-sheet li.raw {
    display: block;
  }
  /* Short of a desktop's width, or under a finger, the quantities take the
     room their condensed figures need ("1½ cups" is about 53px at the
     touch size) and give the rest to the item. */
  @media (max-width: 1180px), (pointer: coarse) {
    .ingredients li,
    .ing-sheet li {
      grid-template-columns: 4rem 1fr;
    }
  }
  /* In tab mode the tab names the panel, so its head is just Show as
     written, set on the first group heading's row rather than over an
     empty rule of its own. */
  .ingredients[role='tabpanel'] .col-head:has(+ .group > .sect) {
    position: relative;
    z-index: 1;
    min-height: 0;
    height: 0;
    padding: 0;
    border: 0;
  }
  .ingredients[role='tabpanel'] .col-head:has(+ .group > .sect) .as-written {
    position: absolute;
    top: 3px;
    right: 0;
    margin: 0;
  }
  .ingredients[role='tabpanel'] .col-head + .group > .sect {
    display: flex;
    align-items: center;
    min-height: calc(var(--control) + 3px + var(--space-1));
    margin-top: 0;
    padding-block: 3px 0;
    padding-right: 8rem;
    border-top: calc(var(--line) * 3) solid var(--ink);
  }
  .amt {
    font-size: calc(var(--rem) * 1.1875);
    padding-top: 1px;
  }
  .note {
    color: var(--ink-3);
  }

  .method li {
    display: grid;
    /* 58ch of Archivo is about 78 characters: ch is the width of a zero,
       wider than the average letter. */
    grid-template-columns: 3rem minmax(0, 58ch);
    gap: var(--space-3);
    padding: var(--space-4) 0;
    border-bottom: calc(var(--line) * 1.5) dashed var(--ticket-press);
  }
  .n {
    font-size: calc(var(--rem) * 2);
  }
  .aside-h {
    margin-top: var(--space-7);
    padding-bottom: var(--space-2);
    border-bottom: calc(var(--line) * 3) solid var(--ink);
  }
  .notes {
    margin-top: var(--space-3);
    max-width: 58ch;
    white-space: pre-line;
  }
  .notes-block {
    color: var(--ink-2);
  }
  .notes.credit {
    color: var(--ink-3);
    font-size: var(--ui);
  }
  .notes.clamped {
    max-height: 2lh;
    overflow: hidden;
  }
  .col-head.after-notes {
    margin-top: var(--space-6);
  }
  .method-end {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3) var(--space-5);
    margin-top: var(--space-6);
  }
  .method-end.repeat {
    visibility: hidden;
  }
  /* Read through to the end at a desk, the cook may want step 1, not the
     step at the reading line: a quiet link, not a second red button. */
  .from-top {
    display: inline-flex;
    align-items: center;
    margin: 0;
  }
  .nutrition {
    display: flex;
    flex-wrap: wrap;
    margin: var(--space-3) 0 0;
  }
  .nutrition > div {
    min-width: 6rem;
    padding: var(--space-2) var(--space-5) var(--space-3) 0;
  }
  .nutrition dt {
    color: var(--ink-3);
    margin-bottom: var(--space-1);
  }
  .nutrition dd {
    margin: 0;
  }
  .nutrition .fig {
    font-size: calc(var(--rem) * 1.625);
  }
  .nutrition .unit {
    margin-left: 3px;
    font-size: var(--ui);
    font-weight: 700;
  }

  /* The ingredients peek: a bar at the foot of the phone screen in the
     Method tab, and the sheet it opens. */
  .edit-here,
  .peek {
    display: none;
  }
  .peek {
    position: fixed;
    inset: auto 0 0;
    z-index: 5;
    padding: var(--space-2) var(--gutter) calc(var(--space-2) + env(safe-area-inset-bottom));
    background: var(--ticket);
    border-top: var(--line) solid var(--perf);
    transform: translateY(100%);
    transition: transform var(--op-duration, 200ms) var(--ease-out);
  }
  .peek.shown {
    transform: none;
  }
  .peek-btn {
    width: 100%;
    min-height: calc(var(--control) * 52 / 44);
    gap: var(--space-2);
  }
  .ing-sheet {
    position: fixed;
    inset: auto 0 0;
    width: 100%;
    max-width: none;
    max-height: min(58dvh, 100dvh - 6rem);
    transition:
      transform var(--op-duration, 160ms) var(--ease-out),
      max-height var(--op-duration, 200ms) var(--ease-out);
    margin: 0;
    padding: 0;
    border: 0;
    border-top: calc(var(--line) * 3) solid var(--ink);
    background: var(--ticket);
    color: var(--ink);
    box-shadow: var(--layer-shadow);
    flex-direction: column;
  }
  .ing-sheet.tall {
    max-height: 85dvh;
  }
  .ing-sheet[open] {
    display: flex;
  }
  .keys {
    width: min(26rem, calc(100% - 2 * var(--gutter)));
    padding: var(--space-5);
    border: var(--themed-layer-edge, 0);
    border-top: calc(var(--line) * 3) solid var(--ink);
    background: var(--ticket);
    color: var(--ink);
    box-shadow: var(--layer-shadow);
  }
  /* The fallback is the token's own value, for a browser whose ::backdrop
     doesn't inherit custom properties. */
  .keys::backdrop {
    background: var(--scrim, rgb(20 24 28 / 0.4));
  }
  .keys h2 {
    padding-bottom: var(--space-2);
    border-bottom: calc(var(--line) * 3) solid var(--ink);
  }
  .keys dl {
    margin: var(--space-2) 0 var(--space-4);
  }
  .keys dl > div {
    display: grid;
    grid-template-columns: 2.5rem 1fr;
    gap: var(--space-3);
    align-items: baseline;
    padding: var(--space-2) 0;
    border-bottom: calc(var(--line) * 1.5) dashed var(--ticket-press);
  }
  .keys dd {
    margin: 0;
  }
  kbd {
    display: inline-block;
    min-width: 1.75rem;
    padding: 1px var(--space-1);
    border: max(var(--line) * 1.5, 1px) solid var(--ink-3);
    border-radius: min(var(--radius), 4px); /* a keycap, even where the theme rounds */
    font-family: inherit;
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1.4;
    text-align: center;
  }
  .keys form {
    display: flex;
    justify-content: flex-end;
  }
  /* The head is the grab: a handle, and the label under it. The handle is
     a button too, a 44px strip, for more or less of the list. */
  .sheet-head {
    flex: none;
    padding: 0 var(--gutter);
    touch-action: none;
    user-select: none;
    cursor: grab;
  }
  .handle {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    min-height: var(--control);
    padding: 0;
    border: 0;
    background: none;
    cursor: inherit;
  }
  .handle span {
    width: 40px;
    height: 4px;
    border-radius: calc(var(--radius) * 2 / 3);
    background: var(--perf);
  }
  .handle:hover span {
    background: var(--ink-3);
  }
  .sheet-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 2.25rem;
    padding-bottom: var(--space-2);
    border-bottom: calc(var(--line) * 3) solid var(--ink);
  }
  .sheet-title .as-written {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
  }
  .ing-sheet.dragging {
    transition: none;
  }
  .sheet-in {
    position: relative;
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 0 var(--gutter) var(--space-4);
  }
  .sheet-in > .group:first-child > .sect {
    margin-top: var(--space-4);
    padding-top: 0;
    border-top: 0;
  }
  /* A group's heading stays at the top while its rows scroll under it; its
     rule tucks under the sheet's, so only one shows. */
  .sheet-in .sect {
    position: sticky;
    top: -3px;
    z-index: 1;
    background: var(--ticket);
  }
  .sheet-in .sect:global(.stuck)::after {
    content: '';
    position: absolute;
    inset: 100% 0 auto;
    height: var(--space-4);
    background: linear-gradient(var(--ticket) 45%, transparent);
    pointer-events: none;
  }
  .sheet-in > .group:first-child > .sect {
    top: 0;
  }
  /* Stuck, a heading keeps 12px under the sheet's rule, as in the side
     column; the padding it gains, its margin gives back. */
  .sheet-in > .group:first-child > .sect:global(.stuck) {
    padding-top: var(--space-3);
    margin-top: var(--space-1);
  }
  .sheet-in > .group:not(:first-child) > .sect:global(.stuck) {
    padding-top: var(--space-3);
    margin-top: calc(var(--space-6) - var(--space-3) + var(--space-2));
  }
  .sheet-foot {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-2);
    flex: none;
    padding: var(--space-3) var(--gutter) calc(var(--space-3) + env(safe-area-inset-bottom));
    border-top: var(--line) solid var(--perf);
  }
  .ing-sheet::backdrop {
    background: var(--scrim, rgb(20 24 28 / 0.4));
  }
  .ing-sheet[open] {
    animation: rise var(--op-duration, 200ms) var(--ease-out);
  }
  @keyframes rise {
    from {
      transform: translateY(24px);
      opacity: 0;
    }
  }
  .sheet-close,
  .sheet-cook {
    width: 100%;
    min-height: calc(var(--control) * 52 / 44);
  }
  /* Which step Cook from means, by its first words: the step itself may be
     under the sheet's top edge. */
  .sheet-at {
    grid-column: 1 / -1;
    margin: 0 0 var(--space-1);
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: var(--ui);
    color: var(--ink-2);
  }
  .sheet-at .fig {
    font-weight: 700;
    color: var(--ink);
  }
  @media (prefers-reduced-motion: reduce) {
    .peek,
    .ing-sheet[open] {
      transition: none;
      animation: none;
    }
  }
  .graph-line {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    min-height: var(--control);
    margin-top: var(--space-4);
    color: var(--ink-2);
    font-size: var(--ui);
  }
  .draft-graph {
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    font-size: var(--ui);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .draft-graph:hover {
    color: var(--ink);
  }
  .colophon {
    margin-top: var(--space-7);
    font-size: var(--text-sm);
    color: var(--ink-3);
  }
  .trashed {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3) var(--space-5);
    margin-bottom: var(--space-4);
    padding: var(--space-3) var(--space-4);
    background: var(--ticket);
    border-top: calc(var(--line) * 3) solid var(--ink);
    font-weight: 600;
  }
  .missing {
    max-width: 36rem;
    margin: var(--space-8) auto;
    padding: 0 var(--gutter);
    display: grid;
    gap: var(--space-4);
    justify-items: start;
  }
  .missing h1 {
    font-size: var(--title-l);
  }

  @media (max-width: 900px) {
    .top {
      grid-template-columns: 1fr;
      margin: -4px var(--space-2) 0;
      padding: var(--space-5) var(--space-4) calc(var(--space-5) + var(--tear));
    }
    /* The photo is a thumbnail beside the title, so the first screen reaches
       the ingredients instead of a band of photo: on a phone, and on an iPad
       held upright. */
    .top.has-photo {
      grid-template-columns: minmax(0, 1fr) 112px;
      grid-template-rows: auto 1fr; /* the photo's extra height goes under the source line */
      column-gap: var(--space-5);
      row-gap: 0;
    }
    .has-photo .head {
      display: contents;
    }
    .has-photo .head > :global(*) {
      grid-column: 1 / -1;
    }
    .has-photo .head h1 {
      grid-column: 1;
      grid-row: 1;
    }
    .has-photo .head .src {
      grid-column: 1;
      grid-row: 2;
    }
    .has-photo .photo {
      grid-column: 2;
      grid-row: 1 / 3;
    }
    .photo :global(.plate) {
      aspect-ratio: 1 !important;
      max-height: none;
    }
    /* Show as written is the panel's only visible head here (the tab names
       it), so it sits at the right like a tool, not alone at the start. */
    .as-written,
    .steps {
      margin-left: auto;
    }
    .body {
      grid-template-columns: 1fr;
    }
    .ingredients {
      position: static;
      max-height: none;
      overflow: visible;
    }
    .peek {
      display: block;
    }
    /* Clear of the peek bar at the foot of the screen. */
    .method[role='tabpanel'] {
      padding-bottom: calc(var(--space-6) + 68px);
    }
    .ingredients,
    .method {
      padding-left: var(--space-4);
      padding-right: var(--space-4);
    }
    .method li {
      grid-template-columns: 2.25rem minmax(0, 58ch);
    }
  }
  @media (max-width: 760px) {
    /* Tags and source each take a line, so no separator is left hanging at
       the end of the tags when the source wraps. With no source, Edit ends
       the tags' line instead. */
    .src.sourced {
      flex-direction: column;
      align-items: flex-start;
    }
    .dot {
      display: none;
    }
    .method-end .cook {
      width: 100%;
    }
    /* The masthead already leads back to the library, so the crumb row goes
       and Edit recipe moves into the header, under the title. */
    .crumbs {
      display: none;
    }
    .page {
      padding-top: var(--space-4);
    }
    .src .edit-here {
      display: inline-flex;
    }
    .src.bare {
      display: flex;
    }
    .desc {
      --lines: 2;
    }
    /* Begin cooking and the two marks share one row: the marks as 52px icon
       buttons, named for screen readers. */
    /* A thumb's width between Begin cooking and the marks. */
    .acts {
      flex-wrap: nowrap;
      gap: var(--space-3);
    }
    .acts .cook {
      flex: 1;
      width: auto;
    }
    .acts .mark {
      flex: none;
      width: calc(var(--control) * 52 / 44);
      padding: 0;
    }
    .mark-name {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .top.has-photo {
      grid-template-columns: minmax(0, 1fr) 88px;
      column-gap: var(--space-4);
    }
    /* With no photo and no source line, Edit sits at the end of the title's
       row rather than alone on a line of its own. */
    .top:not(.has-photo) .head:has(.src.bare) {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      column-gap: var(--space-4);
    }
    .top:not(.has-photo) .head > :global(*) {
      grid-column: 1 / -1;
    }
    .top:not(.has-photo) .head:has(.src.bare) h1 {
      grid-column: 1;
      grid-row: 1;
    }
    .top:not(.has-photo) .head .src.bare {
      grid-column: 2;
      grid-row: 1;
      margin-top: 0;
      align-self: start;
    }
  }
  /* A phone: the strip holds both tabs and "Cook from step 12", so the tabs
     drop their counts (the Ingredients bar and the tab's name still give
     them) and sit a little closer. */
  .phone-only {
    display: none;
  }
  @media (max-width: 480px) {
    .tabs .count {
      display: none;
    }
    .phone-only {
      display: inline;
    }
    .tablist {
      gap: var(--space-5);
    }
    .tab-cook {
      padding-inline: var(--space-4);
    }
  }
  @media (max-width: 389px) {
    .tablist {
      gap: var(--space-4);
    }
    .tabs [role='tab'] {
      padding-inline: 0;
    }
    .tab-cook {
      padding-inline: var(--space-3);
      font-size: var(--ui);
    }
  }
  /* The narrowest phones: Begin cooking and the marks close up to fit the
     row, and the title takes the width (a thumbnail would leave "Bourguignon"
     136px); a word longer than the line still breaks rather than overflow. */
  @media (max-width: 359px) {
    .acts {
      gap: var(--space-2);
    }
    .acts .mark {
      width: var(--control);
    }
    .acts .cook {
      min-width: 0;
      padding-inline: var(--space-2);
    }
    .top.has-photo {
      grid-template-columns: minmax(0, 1fr);
    }
    .has-photo .photo {
      display: none;
    }
    h1 {
      overflow-wrap: break-word;
    }
  }
  /* The narrowest phones have room for Cook alone; the step is still in its
     name for a screen reader, and on the sheet. */
  @media (max-width: 359px) {
    .cook-from {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  }
  /* Wherever the pointer is a finger, the steps and the ingredients are set
     larger, for reading at arm's length from the counter: a phone, an iPad
     either way up. Set on the row, so a step's 58ch measure grows with it. */
  @media (pointer: coarse) {
    .method li {
      font-size: calc(var(--rem) * 1.1875);
    }
    .method li p {
      line-height: 1.5;
    }
    .ingredients li,
    .ing-sheet li {
      font-size: calc(var(--rem) * 1.1875);
      line-height: 1.45;
    }
  }
  /* The step returned to from cook mode takes focus, for a screen reader to
     start there; it is not a control, so it shows no ring. */
  .method :global(li[tabindex='-1']:focus) {
    outline: none;
  }
  /* Back from cook mode, the step you left carries an ink rule in the
     margin beside it for a few seconds, then lets it go. */
  .method :global(li[data-back]) {
    position: relative;
  }
  .method :global(li[data-back])::before {
    content: '';
    position: absolute;
    inset: var(--space-4) auto var(--space-4) calc(var(--space-3) * -1);
    width: 3px;
    background: var(--ink);
    animation: back-mark 4s var(--ease-out) forwards;
  }
  @keyframes back-mark {
    0%,
    70% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .method :global(li[data-back])::before {
      animation-timing-function: steps(1, end);
    }
  }
  /* An iPad held upright opens the sheet from the tab strip, so nothing
     sits over the steps and they keep their full measure. Show ingredients
     takes the strip's far end and Cook keeps one width before it, whether
     it reads Begin cooking or Cook from step 12, or is hidden: neither
     moves, and before Cook arrives its slot reads as the strip's own room. */
  .strip-ing {
    align-self: center;
    margin-block: var(--space-1);
    margin-left: var(--space-3);
    padding-inline: var(--space-3) var(--space-4);
  }
  .tab-cook:has(+ .strip-ing) {
    min-width: 11.5rem;
  }
</style>
