<script>
  // Scale a recipe's ingredients: by servings when the recipe says how many
  // it serves, by multiples (×½ to ×4) when it doesn't. The figure is the
  // servings, or the multiple; − and + step it, and As written puts it back.
  // Under it, the units the amounts read in: the recipe's own, metric or US.
  import { Minus, Plus } from '@lucide/svelte';
  import { steps, stepAt, times, SYSTEMS } from '../lib/scale.js';

  let { servings = null, factor = $bindable(1), system = $bindable('written') } = $props();
  const NAMES = { written: 'As written', metric: 'Metric', us: 'US' };

  const list = $derived(steps(servings));
  const at = $derived(stepAt(list, factor));
  const here = $derived(list[at]);
  const label = $derived(here.serves != null ? 'Serves' : 'Amounts');
  const fig = $derived(here.serves != null ? String(here.serves) : times(here.factor));
  const said = $derived(here.serves != null ? `${here.serves} ${here.serves === 1 ? 'serving' : 'servings'}` : factor === 1 ? 'as written' : `${times(here.factor).slice(1)} times`);
  const scaled = $derived(Math.abs(factor - 1) > 1e-9);

  const move = (by) => (factor = list[Math.min(list.length - 1, Math.max(0, at + by))].factor);
</script>

<div class="scale" role="group" aria-label="Scale the ingredients">
  <span class="label" aria-hidden="true">{label}</span>
  <button class="btn step" aria-label="Fewer" title="Fewer (-)" aria-keyshortcuts="-" disabled={at === 0} onclick={() => move(-1)}><Minus size={18} strokeWidth={2.5} aria-hidden="true" /></button>
  <output class="fig" class:scaled aria-live="polite"><span aria-hidden="true">{fig}</span><span class="visually-hidden">{label === 'Serves' ? 'Serves ' : 'Amounts '}{said}</span></output>
  <button class="btn step" aria-label="More" title="More (+)" aria-keyshortcuts="+" disabled={at === list.length - 1} onclick={() => move(1)}><Plus size={18} strokeWidth={2.5} aria-hidden="true" /></button>
  {#if scaled}<button class="reset" onclick={() => (factor = 1)}>As written<span class="visually-hidden">{servings ? `, serves ${servings}` : ''}</span></button>{/if}
</div>
<div class="scale units" role="group" aria-label="Units" title="Units (U)">
  <span class="label" aria-hidden="true">Units</span>
  {#each SYSTEMS as s}
    <button class="sys" aria-pressed={system === s} onclick={() => (system = s)}>{NAMES[s]}</button>
  {/each}
</div>

<style>
  .scale {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) 0;
    border-bottom: calc(var(--line) * 1.5) dashed var(--ticket-press);
  }
  .label {
    color: var(--ink-3);
    margin-right: var(--space-1);
  }
  .step {
    min-width: var(--control);
    padding: 0;
  }
  .step:disabled {
    opacity: 0.35;
    cursor: default;
  }
  output {
    min-width: 2.75rem;
    text-align: center;
    font-size: calc(var(--rem) * 1.625);
  }
  /* Scaled, the figure is live: the amounts below aren't the recipe's. */
  output.scaled {
    color: var(--red);
  }
  .sys {
    min-height: var(--control);
    padding: 0 var(--space-2);
    border: 0;
    border-bottom: calc(var(--line) * 3) solid transparent;
    background: none;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--ink-2);
  }
  /* The chosen system is selected, so it takes the second ink. */
  .sys[aria-pressed='true'] {
    color: var(--red);
    border-bottom-color: var(--red);
  }
  @media (hover: hover) {
    .sys:hover {
      color: var(--red);
    }
  }
  .reset {
    margin-left: auto;
    min-height: var(--control);
    border: 0;
    background: none;
    padding: 0;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--ink-2);
    text-decoration: underline;
    text-decoration-color: var(--ink-3);
    text-decoration-thickness: 1.5px;
    text-underline-offset: 0.2em;
  }
  @media (hover: hover) {
    .reset:hover {
      color: var(--red);
      text-decoration-color: var(--red);
    }
  }
</style>
