<script>
  // A recipe's figures in fixed columns: the times, the yield and the
  // ingredient count, read across the top of a ticket.
  import { ticketTime } from '../lib/format.js';

  let { recipe, size = 'm', count = true } = $props();

  const cells = $derived.by(() => {
    const r = recipe;
    const out = [];
    const total = r.total_minutes ?? (r.prep_minutes || r.cook_minutes ? (r.prep_minutes ?? 0) + (r.cook_minutes ?? 0) : null);
    const t = ticketTime(total, r.time_text);
    if (t) out.push({ label: 'Total', ...t });
    for (const [label, min] of [['Prep', r.prep_minutes], ['Cook', r.cook_minutes]]) {
      if (min && min !== total) out.push({ label, ...ticketTime(min) });
    }
    const yieldText = r.yield_text?.replace(/^(yield|serves|makes):?\s*/i, '');
    if (r.servings && yieldText && /^\d+\s*(servings?|people)?$/i.test(yieldText)) out.push({ label: 'Serves', fig: String(r.servings) });
    else if (yieldText) out.push({ label: 'Yield', text: yieldText });
    if (count && r.ingredients?.length) out.push({ label: 'Ingredients', fig: String(r.ingredients.filter((i) => i.item).length) });
    return out;
  });
</script>

{#if cells.length}
  <dl class="facts {size}">
    {#each cells as c}
      <div class:wordy={!c.fig}>
        <dt class="label">{c.label}</dt>
        <dd>
          {#if c.said}
            <!-- 4:10 HR reads as letters; a screen reader gets the words. -->
            <span class="fig" aria-hidden="true">{c.fig}</span><span class="unit" aria-hidden="true">{c.unit}</span><span class="visually-hidden">{c.said}</span>
          {:else if c.fig}<span class="fig">{c.fig}</span>{:else}{c.text}{/if}
        </dd>
      </div>
    {/each}
  </dl>
{/if}

<style>
  .facts {
    display: flex;
    flex-wrap: wrap;
    margin: 0;
    border-top: calc(var(--line) * 3) solid var(--ink);
    border-bottom: calc(var(--line) * 1.5) dashed var(--perf);
  }
  .facts > div {
    display: flex;
    flex-direction: column;
    flex: 0 1 auto;
    min-width: 4.5rem;
    padding: var(--space-2) var(--space-5) var(--space-3) 0;
  }
  .facts > div.wordy {
    max-width: 14rem;
  }
  dt {
    color: var(--ink-3);
    margin-bottom: var(--space-1);
  }
  dd {
    margin: auto 0 0;
    font-weight: 600;
    line-height: 1.25;
  }
  .fig {
    font-size: calc(var(--rem) * 2.25);
  }
  .l .fig {
    font-size: calc(var(--rem) * 3);
  }
  /* Narrower header column: smaller figures keep the facts on one row. */
  @media (max-width: 1180px) {
    .l .fig {
      font-size: calc(var(--rem) * 2.25);
    }
    .l > div {
      padding-right: var(--space-4);
    }
  }
  /* A phone: one row for times and servings. */
  @media (max-width: 760px) {
    .l .fig {
      /* A theme's face is wider than condensed Archivo, so its figures
         drop a size and close up to keep the row. */
      font-size: calc(var(--rem) * 1.875 - var(--themed) * 5);
    }
    .l > div {
      min-width: 0;
      padding-right: calc(var(--space-3) - var(--themed) * 4);
    }
  }
  .unit {
    margin-left: 3px;
    font-size: var(--small);
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
</style>
