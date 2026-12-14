<script module>
  // Where the reader was in each library page of the session history: how far
  // down the grid was drawn, the selected ticket and the scroll. Back from a
  // recipe puts them back; the grid draws a page at a time, so without this
  // the page comes back too short to scroll to where they were. Keyed by the
  // history entry (the router numbers them) and its query.
  const places = new Map();
  const entry = (search) => `${history.state?.pos ?? 0} ${search}`;
</script>

<script>
  import { tick, untrack } from 'svelte';
  import { X, Heart, Bookmark, Plus } from '@lucide/svelte';
  import { route, go, link } from '../lib/router.svelte.js';
  import { session } from '../lib/session.svelte.js';
  import { ticketTime } from '../lib/format.js';
  import Plate from '../components/Plate.svelte';
  import Preview from '../components/Preview.svelte';

  const params = $derived(route.search);
  const q = $derived((params.get('q') ?? '').trim().toLowerCase());
  const using = $derived((params.get('using') ?? '').split(',').map((s) => s.trim()).filter(Boolean));
  const show = $derived(params.get('show'));
  const course = $derived(params.get('course'));

  const key = $derived(entry(params.toString()));

  let draft = $state('');
  let selectedId = $state(null);
  let grid = $state();
  let wide = $state(matchMedia('(min-width: 1180px)').matches);
  $effect(() => {
    const mq = matchMedia('(min-width: 1180px)');
    const on = () => (wide = mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  });

  function setParam(key, value) {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    go(`/${next.size ? `?${next}` : ''}`, { replace: true });
  }

  function addIngredient(e) {
    e.preventDefault();
    const term = draft.trim().toLowerCase();
    if (term && !using.includes(term)) setParam('using', [...using, term].join(','));
    draft = '';
  }

  // On a phone the Using field folds to a button until it's wanted, so the
  // first recipes sit higher on the screen.
  let usingOpen = $state(false);
  function openUsing() {
    usingOpen = true;
    tick().then(() => document.getElementById('using-input')?.focus());
  }

  const removeIngredient = (term) => setParam('using', using.filter((t) => t !== term).join(','));

  // Ingredient names across the library, most common first, for suggestions.
  const pantry = $derived.by(() => {
    const counts = new Map();
    for (const r of session.recipes) for (const item of new Set(r.ingredient_items)) counts.set(item, (counts.get(item) ?? 0) + 1);
    return [...counts].filter(([, n]) => n > 2).sort((a, b) => b[1] - a[1]).slice(0, 300).map(([i]) => i);
  });

  // The list holds every tag in the library, the fullest first. Tags that
  // differ only in case or a plural ("Side", "sides") are one entry, named as
  // most recipes spell it.
  const courseKey = (t) => {
    const k = t.trim().toLowerCase();
    return k.length > 3 && k.endsWith('s') && !k.endsWith('ss') ? k.slice(0, -1) : k;
  };
  // Favorites and Want to cook count their own recipes, so a course's number
  // is what clicking it shows.
  const mineOnly = (r) => (show === 'fav' ? r.mine.favorite : show === 'want' ? r.mine.want_to_cook : true);
  const shelf = $derived(session.recipes.filter(mineOnly));
  const courses = $derived.by(() => {
    const by = new Map();
    for (const r of shelf) {
      const seen = new Set();
      for (const c of r.tags) {
        const k = courseKey(c);
        if (!k || seen.has(k)) continue; // a recipe counts once per entry
        seen.add(k);
        const e = by.get(k) ?? { n: 0, names: new Map() };
        e.n++;
        e.names.set(c, (e.names.get(c) ?? 0) + 1);
        by.set(k, e);
      }
    }
    return [...by.values()]
      .map((e) => [[...e.names].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0], e.n])
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  });

  // A long list of tags gets a field to narrow it. The tag being shown stays
  // in the list whatever the field holds, so the reader never loses it.
  const FILTER_FROM = 12;
  let tagFilter = $state('');
  let tagNav = $state();
  const wanted = $derived(tagFilter.trim());
  // Tags that start with the words typed come first, then those with a word
  // that does, then the rest; the fuller tag breaks a tie. So "in" finds
  // Indian before Dinner.
  const rank = (name, w) => {
    const n = name.toLowerCase();
    return n.startsWith(w) ? 0 : n.split(/[\s-]+/).some((x) => x.startsWith(w)) ? 1 : 2;
  };
  const matches = $derived.by(() => {
    if (!wanted) return courses;
    const w = wanted.toLowerCase();
    return courses
      .filter(([name]) => name.toLowerCase().includes(w))
      .map((c) => [c, rank(c[0], w)])
      .sort((a, b) => a[1] - b[1])
      .map(([c]) => c);
  });
  const isOn = (name) => !!course && courseKey(course) === courseKey(name);
  // What Enter and Down reach: the matches, less the tag already shown.
  const others = $derived(matches.filter(([name]) => !isOn(name)));
  // While filtering, the tag being shown stays at the head of the list, apart
  // from the matches, so the first match is always what Enter and Down reach.
  const pinned = $derived(wanted && course ? courses.find(([name]) => isOn(name) && !matches.some(([m]) => m === name)) : null);
  const listed = $derived(pinned ? [pinned, ...matches] : matches);
  const tagHref = (name) => `/?${new URLSearchParams({ ...(show ? { show } : {}), course: name })}`;
  // Choosing a tag empties the field, so the next look is at the whole list.
  $effect(() => {
    course;
    untrack(() => (tagFilter = ''));
  });
  // Emptying the field brings the tag being shown back into view.
  let hadFilter = false;
  $effect(() => {
    const has = !!wanted;
    if (hadFilter && !has)
      tick().then(() => {
        const a = tagNav?.querySelector('a.on');
        if (a && !a.closest('.tag-head')) reveal(a, true);
      });
    hadFilter = has;
  });
  // In the field: Enter goes to the first match, Down steps into the list.
  // In the list, Up and Down move between tags. Escape, in either, empties
  // the field and puts focus back in it.
  // Enter with nothing matched searches the recipes instead.
  function tagKeys(e) {
    const stops = [...tagNav.querySelectorAll('a, .link-btn')];
    const at = stops.indexOf(document.activeElement);
    const inField = e.target === filterInput;
    const first = tagNav.querySelector('a[data-match], .link-btn');
    const focus = (el) => {
      if (!el) return;
      el.focus({ preventScroll: true });
      reveal(el, false);
    };
    if (e.key === 'Escape' && tagFilter) {
      e.preventDefault();
      tagFilter = '';
      filterInput?.focus();
    } else if (inField && e.key === 'Enter' && wanted) {
      e.preventDefault();
      others.length ? go(tagHref(others[0][0])) : searchRecipes();
    } else if (e.key === 'ArrowDown' && (inField || at >= 0)) {
      e.preventDefault();
      focus(inField ? (wanted ? first : stops[1]) : stops[Math.min(at + 1, stops.length - 1)]);
    } else if (e.key === 'ArrowUp' && at >= 0) {
      e.preventDefault();
      if (filterInput && (at <= 1 || stops[at] === first)) filterInput.focus();
      else focus(stops[Math.max(at - 1, 0)]);
    }
  }
  let filterInput = $state();
  let scrolled = $state(false);
  // Leaves the words in the masthead's search, with focus there to go on.
  function searchRecipes() {
    const q = wanted;
    tagFilter = '';
    go(`/?${new URLSearchParams({ ...(show ? { show } : {}), q })}`);
    tick().then(() => document.querySelector('header input[type="search"]')?.focus());
  }

  // Scrolls the column, never the page, until a row clears the pinned head:
  // centred when arriving on a tag, just enough when stepping with the keys.
  function reveal(a, centre) {
    const nav = tagNav;
    const box = nav.getBoundingClientRect();
    const headEl = nav.querySelector('.tag-head');
    const head = headEl?.getBoundingClientRect();
    // Below the head's fade too, once the column has scrolled to show one.
    const fade = headEl && nav.scrollTop > 0 ? parseFloat(getComputedStyle(headEl, '::after').height) || 0 : 0;
    const top = head && head.height < box.height ? head.bottom + fade : box.top;
    const r = a.getBoundingClientRect();
    const pad = 8;
    if (r.top < top || r.bottom > box.bottom) {
      nav.scrollTop += centre ? r.top + r.height / 2 - (top + box.bottom) / 2 : r.top < top ? r.top - top - pad : r.bottom - box.bottom + pad;
    }
    if (r.left < box.left || r.right > box.right) {
      nav.scrollLeft += centre ? r.left + r.width / 2 - (box.left + box.right) / 2 : r.left < box.left ? r.left - box.left - pad : r.right - box.right + pad;
    }
  }

  // Arriving on a tag (a link, Back, a reload) scrolls the list, not the
  // page, until that tag is in view: down the column on a desk, along the
  // strip on a phone.
  $effect(() => {
    course;
    courses;
    const nav = tagNav;
    if (!nav) return;
    tick().then(() => {
      const a = nav.querySelector('a.on');
      // Centred when it has to move, so the tags either side show too.
      if (a && !a.closest('.tag-head')) reveal(a, true);
    });
  });

  // A tag view lists the recipes carrying that tag, as the list counts them.
  const pool = $derived(shelf.filter((r) => !course || r.tags.some((t) => courseKey(t) === courseKey(course))));

  const words = $derived(q.split(/\s+/).filter(Boolean));

  // Each recipe's searchable text, lowercased once per library load rather
  // than once per recipe per keystroke. Ingredient items come lower-cased.
  const index = $derived.by(() => {
    const m = new Map();
    for (const r of session.recipes) {
      const title = r.title.toLowerCase();
      m.set(r.id, { title, hay: `${title} ${r.tags.join(' ')} ${r.source_host ?? ''} ${r.ingredient_items.join(' ')}`.toLowerCase() });
    }
    return m;
  });

  // localeCompare's ordering, without building a collator per comparison.
  const collator = new Intl.Collator();

  // Search words must all appear; ingredients on hand rank recipes by how
  // many of them they use. Tickets keep their identity as they rerank.
  const ranked = $derived.by(() => {
    if (!words.length && !using.length) return null;
    const out = [];
    for (const r of pool) {
      const { title, hay } = index.get(r.id);
      if (!words.every((w) => hay.includes(w))) continue;
      const matched = using.filter((t) => r.ingredient_items.some((i) => i.includes(t)) || title.includes(t)).length;
      if (using.length && !matched) continue;
      const titleHit = words.length && words.every((w) => title.includes(w));
      out.push({ r, matched, why: titleHit ? null : why(r, title), score: matched * 10 + (titleHit ? 5 : 0) });
    }
    return out.sort((a, b) => b.score - a.score || collator.compare(a.r.title, b.r.title));
  });

  // Why a recipe matched a search its title doesn't explain: the first word
  // found in an ingredient or a tag ("Uses chicken stock").
  function why(r, title) {
    for (const w of words) {
      if (title.includes(w)) continue;
      const item = r.ingredient_items.find((i) => i.includes(w));
      if (item) return `Uses ${item}`;
      const tag = r.tags.find((t) => t.toLowerCase().includes(w));
      if (tag) return `Tagged ${tag}`;
    }
    return null;
  }

  // The plain library, sorted once per change to the pool, not per keystroke.
  const sorted = $derived([...pool].sort((a, b) => collator.compare(a.title, b.title)).map((r) => ({ r, matched: null })));
  const rows = $derived(ranked ?? sorted);
  const visible = $derived(rows.map((x) => x.r));

  // The grid draws a page of tickets and adds more as the end scrolls into
  // view. Drawing every ticket at once (and animating each as a search
  // reranks them) is what froze phones on large libraries.
  const PAGE = 60;
  let more = $state();
  // A new search or view starts from the first page again; arriving by Back
  // or Forward draws as far as the grid had been drawn there.
  let shown = $derived.by(() => {
    const k = key;
    const back = route.back;
    return Math.max(PAGE, (back && untrack(() => places.get(k)?.shown)) || 0);
  });
  // Observed afresh after each page, so a sentinel still in view adds another.
  $effect(() => {
    if (!more || shown >= rows.length) return;
    const io = new IntersectionObserver((es) => es[0].isIntersecting && (shown += PAGE), { rootMargin: '800px 0px' });
    io.observe(more);
    return () => io.disconnect();
  });
  const drawn = $derived(rows.length > shown ? rows.slice(0, shown) : rows);

  // Arriving by Back or Forward puts back the reader's ticket and scroll, with
  // focus on that ticket so the next Tab or arrow carries on from there. A new
  // search or view starts the cursor on its first result, so Enter opens what
  // is at the top rather than a ticket left selected out of sight. (Declared
  // before remember(), which would otherwise overwrite the place first.)
  $effect(() => {
    key;
    untrack(() => {
      const p = route.back ? places.get(key) : null;
      selectedId = p?.selectedId ?? visible[0]?.id ?? null;
      if (p)
        tick().then(() => {
          scrollTo(0, p.y);
          document.querySelector(`#t-${p.selectedId} > a`)?.focus({ preventScroll: true });
        });
    });
  });

  function remember() {
    if (route.name !== 'library') return; // leaving: the next page's scroll isn't ours
    places.delete(key);
    places.set(key, { shown, selectedId, y: scrollY });
    if (places.size > 30) places.delete(places.keys().next().value);
  }
  $effect(remember);
  $effect(() => {
    let frame = 0;
    const onscroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(remember);
    };
    addEventListener('scroll', onscroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onscroll);
    };
  });

  // The rail holds what this person means to cook, on the plain library view.
  const rail = $derived(!show && !course && !ranked ? session.recipes.filter((r) => r.mine.want_to_cook) : []);

  $effect(() => {
    if (!visible.some((r) => r.id === selectedId)) selectedId = visible[0]?.id ?? null;
  });

  const heading = $derived(
    ranked && !using.length ? `“${params.get('q')}”` : show === 'fav' ? 'Favorites' : show === 'want' ? 'Want to cook' : (course ?? 'Library'),
  );

  const count = (k) => k.toLocaleString();
  const of = (k) => `${count(k)} ${k === 1 ? 'recipe' : 'recipes'}`;
  const subhead = $derived(
    (ranked && using.length ? `${of(visible.length)} use ${list(using)}` : of(visible.length)) + (ranked && course ? ` in ${course}` : ''),
  );

  // A search that finds nothing in a course may still find recipes in the
  // rest of the library: say how many, rather than a dead end.
  const elsewhere = $derived(
    course && words.length && !visible.length
      ? shelf.filter((r) => words.every((w) => index.get(r.id).hay.includes(w))).length
      : 0,
  );

  function list(xs) {
    return xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`;
  }

  // One cursor: the selected ticket is where keyboard focus lands (the only
  // ticket in the tab order, so Tab passes the grid in one step), arrows move
  // both, and Enter opens it. On a wide screen, where the preview shows the
  // selection, a click selects a ticket and a second click opens it; below
  // that a click opens the recipe.
  const tabId = $derived(drawn.some((x) => x.r.id === selectedId) ? selectedId : (drawn[0]?.r.id ?? null));

  function open(id) {
    selectedId = id;
    remember(); // now, before leaving, so Back returns to this ticket
    go(`/r/${id}`);
  }

  function choose(r, e) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab stays the browser's
    e.preventDefault();
    if (wide && e.detail === 1 && r.id !== selectedId) selectedId = r.id;
    else open(r.id);
  }

  // The grid's keys work from the page itself, the search box or a ticket.
  // Anywhere else (a course, the Using field, a button) a key keeps its own
  // meaning.
  function onkey(e) {
    if (session.asking || !visible.length || e.altKey || e.ctrlKey || e.metaKey) return;
    const el = e.target;
    const inSearch = el.tagName === 'INPUT' && el.type === 'search';
    const card = el.closest?.('.grid a.card');
    if (el !== document.body && !inSearch && !card) return;

    if (e.key === 'Enter') {
      if (card) {
        e.preventDefault();
        return open(card.dataset.id);
      }
      // Below the wide breakpoint the selection isn't shown, so Enter (a
      // phone's Go key) only puts the keyboard away to show the results.
      if (!wide) return inSearch && el.blur();
      if (inSearch && !q && !using.length) return; // nothing searched, nothing chosen
      e.preventDefault();
      if (inSearch) el.blur(); // so the recipe page takes focus on arrival
      return open(selectedId);
    }

    // End goes to the last ticket drawn, and the next page draws as it comes
    // into view, rather than drawing the whole library at once.
    const edge = { Home: 0, End: drawn.length - 1 }[e.key];
    const arrow = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key);
    if (!arrow && edge === undefined) return;
    // In the search box, left, right, Home and End move the caret, up is
    // left alone, and down steps into the grid at the selected ticket.
    if (inSearch && e.key !== 'ArrowDown') return;
    // Counting the columns reads the layout, so only for a key that moves:
    // a letter typed in the search box doesn't wait on it.
    const items = grid?.children ?? [];
    let cols = 1;
    if (arrow) while (cols < items.length && items[cols].offsetTop === items[0].offsetTop) cols++;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    e.preventDefault();
    if (inSearch) {
      const li = document.getElementById(`t-${tabId}`);
      li?.querySelector('a').focus({ preventScroll: true });
      return li?.scrollIntoView({ block: 'nearest' });
    }
    const i = Math.max(0, visible.findIndex((r) => r.id === selectedId));
    const j = edge ?? Math.max(0, Math.min(visible.length - 1, i + step));
    const next = visible[j];
    selectedId = next.id;
    if (j >= shown) shown = j + PAGE;
    tick().then(() => {
      const li = document.getElementById(`t-${next.id}`);
      if (card) li?.querySelector('a').focus({ preventScroll: true });
      if (e.key === 'Home') scrollTo({ top: 0 });
      else li?.scrollIntoView({ block: 'nearest' });
    });
  }

  const selected = $derived(session.recipes.find((r) => r.id === selectedId));
</script>

<svelte:window onkeydown={onkey} />

<div class="library" class:wide>
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <nav class="courses" class:scrolled aria-label="Tags" bind:this={tagNav} onkeydown={tagKeys} onscroll={() => (scrolled = tagNav.scrollTop > 0)}>
    <div class="tag-head">
      <a href="/{show ? `?show=${show}` : ''}" use:link class:on={!course} aria-current={!course ? 'true' : undefined}>
        <span>Everything</span><span class="fig n" class:none={!shelf.length}>{count(shelf.length)}<span class="visually-hidden"> {shelf.length === 1 ? 'recipe' : 'recipes'}</span></span>
      </a>
      {#if courses.length > FILTER_FROM}
        <label class="tag-filter">
          <span class="visually-hidden">Filter tags</span>
          <input type="text" bind:this={filterInput} bind:value={tagFilter} placeholder="Filter {courses.length} tags" autocomplete="off" spellcheck="false" />
        </label>
        <span class="visually-hidden" role="status">{wanted ? `${others.length} ${course ? 'other ' : ''}${others.length === 1 ? 'tag' : 'tags'}` : ''}</span>
      {/if}
    </div>
    {#each listed as [name, n] (name)}
      {@const on = isOn(name)}
      <a href={tagHref(name)} use:link class:on aria-current={on ? 'true' : undefined} data-match={wanted && !on ? '' : undefined}>
        <span>{name}</span><span class="fig n">{count(n)}<span class="visually-hidden"> {n === 1 ? 'recipe' : 'recipes'}</span></span>
      </a>
    {/each}
    {#if wanted && !others.length}
      <div class="no-tags">
        <p>No {course ? 'other ' : ''}tag has “{wanted}”.</p>
        <button type="button" class="link-btn" onclick={searchRecipes}>Search {course ? 'all ' : ''}recipes for “{wanted}”</button>
      </div>
    {/if}
  </nav>

  <main class="pass" aria-labelledby="lib-title">
    <header class="head">
      <h1 id="lib-title">{heading}</h1>
      <span class="sub" role="status">{session.loaded ? subhead : 'Loading the library…'}</span>
      {#if shelf.length}
      <button type="button" class="using-open" class:gone={usingOpen || using.length} onclick={openUsing}><Plus size={16} aria-hidden="true" />Using ingredients</button>
      <form class="using" class:shut={!usingOpen && !using.length} onsubmit={addIngredient}>
        <label for="using-input" class="label">Using</label>
        {#each using as term (term)}
          <span class="chip">
            {term}
            <button type="button" onclick={() => removeIngredient(term)} aria-label="Remove {term}"><X size={14} /></button>
          </span>
        {/each}
        <input id="using-input" list="pantry" bind:value={draft} placeholder={using.length ? 'and…' : 'ingredients you have'} autocomplete="off" />
        <datalist id="pantry">
          {#each pantry as item}<option value={item}></option>{/each}
        </datalist>
        {#if using.length}
          <button type="button" class="clear" onclick={() => setParam('using', '')}>Clear</button>
        {/if}
      </form>
      {/if}
    </header>

    <!-- The rail comes after the page heading for screen readers, and is
         shown above it. -->
    {#if rail.length}
      <section class="rail-wrap" aria-labelledby="rail-title">
        <h2 id="rail-title" class="label">Want to cook <span class="count">{rail.length} on the rail</span></h2>
        <div class="rail"></div>
        <ul class="hung">
          {#each rail as r (r.id)}
            {@const t = ticketTime(r.total_minutes, r.time_text)}
            <li>
              <a class="hang ticket" href="/r/{r.id}" use:link>
                <span class="clip" aria-hidden="true"></span>
                <span class="hang-head">
                  {#if t?.fig}<span class="fig big">{t.fig}<small>{t.unit}</small></span>{:else}<span class="fig big" title={t?.text}>—<small>{t?.text ? 'see recipe' : 'no time'}</small></span>{/if}
                  <span class="fig ing">{r.ingredient_items.length} ing</span>
                </span>
                <hr class="perf" />
                <span class="hang-title">{r.title}</span>
                <span class="host">{r.source_host ?? r.tags[0] ?? ''}</span>
              </a>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if !session.loaded}
      <ol class="grid" aria-hidden="true">
        {#each Array(12) as _}
          <li class="ticket ghost"><span></span></li>
        {/each}
      </ol>
    {:else if !visible.length}
      <div class="empty">
        {#if !session.recipes.length}
          <p>No recipes yet.</p>
          <a class="btn primary" href="/new" use:link>Add the first recipe</a>
        {:else if using.length}
          <p>Nothing here uses {list(using)}.</p>
          <button class="btn" onclick={() => setParam('using', '')}>Clear ingredients</button>
        {:else if q && elsewhere}
          <p>Nothing in {course} matches “{params.get('q')}”, but {of(elsewhere)} {elsewhere === 1 ? 'does' : 'do'} elsewhere.</p>
          <button class="btn" onclick={() => setParam('course', '')}>Search all recipes</button>
        {:else if q}
          <p>Nothing{course ? ` in ${course}` : ''} matches “{params.get('q')}”.</p>
          <button class="btn" onclick={() => setParam('q', '')}>Clear search</button>
        {:else if show && !session.person}
          <p>{show === 'fav' ? 'Favorites' : 'Want to cook'} is kept for each cook. Say who’s cooking to see yours.</p>
          <button class="btn" onclick={() => (session.asking = true)}>Who’s cooking?</button>
        {:else if show === 'fav'}
          <p>No favorites yet. Use the heart on a recipe to keep it here.</p>
        {:else}
          <p>Nothing on the rail yet. Use “Want to cook” on a recipe to plan it.</p>
        {/if}
      </div>
    {:else}
      {#if drawn.length < rows.length}
        <p class="visually-hidden">Showing the first {count(drawn.length)} of {count(rows.length)}; more appear as you scroll.</p>
      {/if}
      <ol class="grid" bind:this={grid}>
        {#each drawn as { r, matched, why: reason } (r.id)}
          {@const t = ticketTime(r.total_minutes, r.time_text)}
          {@const sel = wide && r.id === selectedId}
          <!-- Results take their places at once. Sliding tickets to their new
               places (animate:flip) made Safari repaint every ticket, photo
               and all, on each letter typed: 100ms on a Mac, more on a phone,
               long enough to hold up the next letter. -->
          <li id="t-{r.id}">
            <a
              class="ticket card"
              class:sel
              href="/r/{r.id}"
              data-id={r.id}
              tabindex={r.id === tabId ? 0 : -1}
              onclick={(e) => choose(r, e)}
              onfocus={(e) => e.currentTarget.matches(':focus-visible') && (selectedId = r.id)}
              aria-current={sel ? 'true' : undefined}
            >
              <Plate hash={r.cover} title={r.title} size="s" sizes="(max-width: 480px) 50vw, 260px" />
              <span class="body">
                <span class="title">
                  {r.title}
                  {#if r.mine.favorite}<Heart class="mark" size={14} aria-hidden="true" /><span class="visually-hidden">, a favorite</span>{/if}
                  {#if r.mine.want_to_cook}<Bookmark class="mark" size={14} aria-hidden="true" /><span class="visually-hidden">, want to cook</span>{/if}
                </span>
                {#if reason}<span class="host why">{reason}</span>{:else if r.source_host}<span class="host">{r.source_host}</span>{/if}
              </span>
              <hr class="perf" />
              <span class="foot">
                {#if t?.fig}
                  <span class="fig time">{t.fig}<small>{t.unit}</small></span>
                {:else}
                  <span class="notime">{t?.text ?? ''}</span>
                {/if}
                {#if matched != null && using.length}
                  <span class="fig match" class:all={matched === using.length}>{matched}/{using.length}</span>
                {/if}
                <span class="fig ing">{r.ingredient_items.length} ing</span>
              </span>
            </a>
          </li>
        {/each}
      </ol>
      {#if drawn.length < rows.length}<div class="more" bind:this={more} aria-hidden="true"></div>{/if}
    {/if}
  </main>

  {#if wide && selected}
    <aside class="preview" aria-label="Selected recipe">
      {#key selected.id}<Preview summary={selected} {using} />{/key}
    </aside>
  {/if}
</div>

<style>
  .library {
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr);
    min-height: calc(100dvh - var(--bar));
    align-content: start; /* a short result list mustn't stretch its rows */
  }
  .library.wide {
    grid-template-columns: 200px minmax(0, 1fr) minmax(360px, 26vw);
  }

  /* Courses */
  .courses {
    position: sticky;
    top: var(--bar);
    align-self: start;
    max-height: calc(100dvh - var(--bar));
    overflow-y: auto;
    scrollbar-width: thin;
    padding: var(--space-4) 0 var(--space-6);
    border-right: var(--line) solid var(--perf);
  }
  /* Tickets and courses show their own press (:active), not the browser's
     grey flash. */
  .courses a,
  .card,
  .hang {
    -webkit-tap-highlight-color: transparent;
  }
  .courses a {
    /* Holds the hidden "recipes" inside the link, so on the phone strip it
       scrolls with its chip rather than widening the page. */
    position: relative;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-2);
    /* Set in from the column's edges by the focus ring and its gap, which
       the scrolling column would otherwise cut off; the text stays put. */
    --ring: calc(var(--focus-w) + var(--focus-gap));
    margin-inline: var(--ring);
    padding: 6px calc(var(--space-4) - var(--ring)) 6px calc(var(--gutter) - var(--ring));
    font-size: var(--ui);
    font-weight: 500;
    color: var(--ink-2);
    text-decoration: none;
  }
  /* Everything and the field stay at the top while the column scrolls. */
  .tag-head {
    position: sticky;
    top: calc(-1 * var(--space-4));
    z-index: 1;
    margin-top: calc(-1 * var(--space-4));
    /* A focus ring's width clear of the first row, so its ring shows whole. */
    margin-bottom: calc(var(--focus-w) + var(--focus-gap));
    padding-top: var(--space-4);
    background: var(--pass);
  }
  /* Once the column scrolls, rows fade as they pass under the head instead
     of being cut mid-letter. At rest nothing is under it, so no fade. */
  .scrolled .tag-head::after {
    content: '';
    position: absolute;
    inset: 100% 0 auto;
    height: var(--space-4);
    background: linear-gradient(var(--pass), transparent);
    pointer-events: none;
  }
  .courses .tag-head a {
    font-weight: 700;
    color: var(--ink);
    margin-bottom: var(--space-2);
  }
  .courses a:hover,
  .courses a:active {
    background: var(--pass-deep);
    color: var(--ink);
  }
  .courses a:hover .n {
    color: var(--ink-2);
  }
  .courses a.on {
    background: var(--ticket);
    color: var(--ink);
    font-weight: 700;
  }
  .courses .n {
    font-size: var(--read);
    color: var(--ink-3);
  }
  /* Padding, not margin, under the field: the head's ground covers it, so
     rows scrolling up pass under a gap rather than butting the field. */
  .tag-filter {
    display: block;
    margin: 0 var(--space-4) 0 var(--gutter);
    padding-bottom: var(--space-3);
  }
  .tag-filter input {
    width: 100%;
    min-height: calc(var(--control) * 36 / 44);
    padding: 0 var(--space-2);
    font-size: var(--ui);
    background: var(--ticket);
    border: max(var(--line) * 2, 1px) solid var(--field);
    border-radius: var(--radius);
  }
  .no-tags {
    padding: 6px var(--space-4) 6px var(--gutter);
    font-size: var(--ui);
    color: var(--ink-2);
  }
  .link-btn {
    margin-top: var(--space-1);
    padding: var(--space-1) 0;
    border: 0;
    background: none;
    font-weight: 700;
    text-align: left;
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .link-btn:hover {
    text-decoration-color: var(--red);
  }
  .courses a.on .n {
    color: var(--red);
  }
  /* Nothing to choose from is nothing live: no red. */
  .courses a.on .n.none {
    color: var(--ink-3);
  }

  .pass {
    display: flex;
    flex-direction: column;
    padding: var(--space-5) var(--gutter) var(--space-8);
    min-width: 0;
  }

  /* The rail */
  .rail-wrap {
    order: -1;
    margin-bottom: var(--space-6);
  }
  .rail-wrap h2 {
    margin-bottom: var(--space-2);
  }
  .count {
    color: var(--ink-3);
    margin-left: var(--space-2);
  }
  .rail-wrap .rail {
    position: relative;
    z-index: 1;
  }
  .hung {
    display: flex;
    gap: var(--space-4);
    padding: 0 var(--space-4);
    margin-top: -4px;
    overflow-x: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--steel) transparent;
    padding-bottom: var(--space-2);
  }
  .hang {
    position: relative;
    display: grid;
    gap: var(--space-2);
    width: 15rem;
    padding: var(--space-4) var(--space-4) calc(var(--space-4) + var(--tear));
    text-decoration: none;
    transform-origin: top center;
    transition: transform var(--op-duration, 240ms) var(--ease-out);
  }
  .hang:hover,
  .hang:active {
    transform: rotate(-1deg);
  }
  .clip {
    position: absolute;
    top: 0;
    left: 50%;
    width: 36px;
    height: 9px;
    margin-left: -18px;
    border-radius: 0 0 var(--radius) var(--radius);
    background: linear-gradient(var(--steel), var(--steel-lo));
  }
  .hang-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    padding-top: var(--space-1);
  }
  .big {
    font-size: calc(var(--rem) * 2.75);
  }
  .big small,
  .time small {
    font-size: 0.4em;
    font-stretch: 100%;
    font-weight: 700;
    margin-left: 3px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .ing {
    font-size: var(--ui);
    color: var(--ink-2);
    text-transform: uppercase;
    letter-spacing: 0.02em;
  }
  .hang-title {
    font-size: var(--title-m);
    font-weight: var(--weight-title);
    line-height: 1.2;
    letter-spacing: -0.01em;
  }
  .host.why {
    color: var(--ink-2);
  }
  .host {
    font-size: var(--small);
    color: var(--ink-3);
    /* A long domain is one unbreakable word; it mustn't widen a narrow card. */
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* Head and the Using filter */
  .using-open {
    display: none;
    align-items: center;
    gap: var(--space-1);
    margin-left: auto;
    min-height: var(--control);
    padding: 0 var(--space-1);
    border: 0;
    background: none;
    font-size: var(--ui);
    font-weight: 700;
    color: var(--ink-2);
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--space-2) var(--space-3);
    margin-bottom: var(--space-4);
  }
  h1 {
    font-size: var(--title-l);
    font-weight: var(--weight-head);
  }
  .sub {
    color: var(--ink-2);
    font-weight: 500;
  }
  .using {
    margin-left: auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    min-height: calc(var(--control) * 40 / 44);
    padding: 0 var(--space-2) 0 var(--space-3);
    background: var(--ticket);
    border: max(var(--line) * 2, 1px) solid var(--field);
    border-radius: var(--radius);
    align-self: center;
  }
  .using:focus-within {
    border-color: var(--focus);
  }
  .using > label {
    color: var(--ink-3);
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding-left: var(--space-2);
    border: max(var(--line) * 2, 1px) solid var(--ink);
    border-radius: var(--radius);
    font-size: var(--text-sm);
    font-weight: 700;
  }
  .chip button {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border: 0;
    background: none;
  }
  .chip button:hover {
    color: var(--red);
  }
  .using input {
    width: 11rem;
    border: 0;
    background: none;
    outline: none;
    font-size: var(--ui);
    padding: var(--space-2) 0;
  }
  /* iOS zooms the page into any field set under 16px when it takes focus. */
  @media (pointer: coarse) {
    .using input,
    .tag-filter input {
      font-size: max(16px, var(--ui));
    }
  }
  .clear {
    border: 0;
    background: none;
    font-size: var(--small);
    font-weight: 700;
    color: var(--ink-2);
    padding: var(--space-2);
  }
  .clear:hover {
    color: var(--red);
  }

  /* The ticket grid */
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));
    gap: var(--space-4) var(--space-3);
  }
  .grid > li {
    scroll-margin: calc(var(--bar) + var(--space-4)) 0 var(--space-4);
  }
  .card {
    display: flex;
    flex-direction: column;
    height: 100%;
    text-decoration: none;
    border-top: calc(var(--line) * 3) solid var(--ticket);
    transition: background-color var(--op-duration-fast, 120ms) var(--op-ease, ease);
  }
  .card:hover,
  .card:active {
    background: var(--ticket-press);
    border-top-color: var(--ticket-press);
  }
  .card.sel {
    border-top-color: var(--red);
  }
  /* A ticket's torn-edge mask would clip its own focus ring, so the ring is
     drawn on the list item that holds it. */
  .grid > li:has(> .card:focus-visible),
  .hung > li:has(> .hang:focus-visible) {
    outline: var(--focus-w) solid var(--focus);
    outline-offset: var(--focus-gap);
  }
  .card:focus-visible,
  .hang:focus-visible {
    outline: none;
  }
  .card :global(.plate) {
    margin: 0 var(--space-2);
    width: auto;
  }
  .body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: var(--space-2) var(--space-3) var(--space-3);
  }
  .title {
    font-size: var(--ui);
    font-weight: var(--weight-title);
    line-height: 1.25;
    letter-spacing: -0.005em;
  }
  .title :global(.mark) {
    display: inline;
    vertical-align: -2px;
    margin-left: 3px;
    color: var(--ink-2);
    stroke-width: 2.25;
  }
  .card .perf {
    margin: 0 var(--space-3);
  }
  .foot {
    display: flex;
    align-items: baseline;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3) var(--space-1);
  }
  .time {
    font-size: calc(var(--rem) * 1.625);
  }
  .card.sel .time {
    color: var(--red);
  }
  .notime {
    font-size: var(--small);
    font-weight: 600;
    color: var(--ink-2);
    line-height: 1.2;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  .foot .ing {
    margin-left: auto;
    font-size: var(--text-sm);
    color: var(--ink-3);
  }
  .match {
    font-size: var(--text-sm);
    padding: 2px 4px;
    border: max(var(--line) * 1.5, 1px) solid var(--ink-3);
    border-radius: calc(var(--radius) * 2 / 3);
    color: var(--ink-2);
  }
  .match.all {
    border-color: var(--red);
    color: var(--red);
  }

  .more {
    height: 1px;
  }

  .ghost {
    height: 15rem;
    background: var(--pass-deep);
  }
  .empty {
    margin: var(--space-7) 0;
    display: grid;
    gap: var(--space-4);
    justify-items: start;
    color: var(--ink-2);
    font-size: var(--title-m);
  }

  .preview {
    position: sticky;
    top: var(--bar);
    align-self: start;
    max-height: calc(100dvh - var(--bar));
    overflow-y: auto;
    scrollbar-width: thin;
    background: var(--ticket);
    border-left: var(--line) solid var(--perf);
  }

  @media (max-width: 860px) {
    .library {
      grid-template-columns: minmax(0, 1fr);
    }
    .courses {
      position: static;
      display: flex;
      gap: var(--space-1);
      overflow-x: auto;
      max-height: none;
      /* Room under the chips for a focused chip's ring. */
      padding: var(--space-3) var(--gutter) calc(var(--focus-w) + var(--focus-gap));
      border-right: 0;
      scrollbar-width: none;
    }
    /* On the strip, Everything is simply the first chip. */
    .tag-head {
      display: contents;
    }
    .courses a,
    .courses .tag-head a {
      flex: none;
      margin: 0;
      padding: 6px 12px;
      border-radius: var(--radius);
      background: var(--ticket);
      gap: var(--space-2);
    }
    .courses a.on {
      box-shadow: inset 0 -3px 0 var(--red);
    }
    /* The strip scrolls sideways to the tag in view; a field would only
       push the first tickets down. */
    .tag-filter,
    .no-tags {
      display: none;
    }
    .courses a:active {
      background: var(--ticket-press);
    }
    .pass {
      padding-top: var(--space-4);
    }
    .using {
      margin-left: 0;
      width: 100%;
    }
    .using.shut {
      display: none;
    }
    .using-open:not(.gone) {
      display: inline-flex;
    }
    .using input {
      flex: 1;
    }
    .grid {
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: var(--space-3) var(--space-2);
    }
    .hang {
      width: 13rem;
    }
  }
</style>
