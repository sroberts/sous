<script>
  // Drafting a recipe's step graph with Sous's own models, from the recipe
  // page: a dialog says what will happen, runs it (a minute or two), and
  // hands over to the review page, where the labels are checked or fixed.
  // Closing it while it runs doesn't stop the draft; a toast says when it's
  // done. The recipe page keeps it mounted after the draft lands, so the
  // result still shows.
  import { go } from '../lib/router.svelte.js';
  import { api } from '../lib/api.js';
  import { asPerson, toast } from '../lib/session.svelte.js';
  import { isOffline } from '../lib/net.svelte.js';

  let { recipe, onsaved } = $props();

  let dialog = $state(null);
  let phase = $state('ask'); // ask, drafting, done, failed
  let result = $state(null);
  let problem = $state('');
  let elapsed = $state(0);
  let open = $state(false);

  export function show() {
    if (phase !== 'drafting') {
      phase = result ? 'done' : 'ask';
      problem = '';
    }
    open = true;
    dialog?.showModal();
  }

  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const review = () => go(`/r/${recipe.id}/graph`);

  async function draft() {
    phase = 'drafting';
    problem = '';
    elapsed = 0;
    const timer = setInterval(() => elapsed++, 1000);
    try {
      const res = await asPerson(() => api.upgradeRecipe(recipe.id, { mode: 'apply' }));
      if (!res) {
        phase = 'ask';
        return;
      }
      result = res.graph;
      phase = 'done';
      onsaved?.(res.graph);
      if (!open) toast(`${recipe.title}’s step graph is drafted.`, { label: 'Review it', run: review });
    } catch (err) {
      problem = err.status ? err.message : 'Sous couldn’t be reached. Try again in a moment.';
      phase = 'failed';
      // Someone else drafted it meanwhile: show theirs.
      if (err.status === 409) api.recipeGraph(recipe.id).then((v) => onsaved?.(v), () => {});
      if (!open) toast(`${recipe.title}’s step graph couldn’t be drafted.`, { label: 'Why', run: show });
    } finally {
      clearInterval(timer);
    }
  }
</script>

<dialog class="draft" bind:this={dialog} aria-labelledby="draft-h" onclick={(e) => e.target === dialog && dialog.close()} onclose={() => (open = false)}>
  <h2 id="draft-h" class="label">Draft a step graph</h2>
  {#if phase === 'ask'}
    <p>Sous asks its drafting model to split the method into single actions and join them by what they make and use, then labels each action: how long, how much attention, what equipment.</p>
    <p class="hint">It takes a minute or two. Afterwards you check anything Sous isn’t sure of.</p>
    <div class="actions">
      <button class="btn" onclick={() => dialog.close()}>Cancel</button>
      <button class="btn primary" onclick={draft} disabled={isOffline()}>Draft it</button>
    </div>
  {:else if phase === 'drafting'}
    <p role="status">Drafting… <span class="fig">{clock(elapsed)}</span></p>
    <p class="hint">You can close this; the draft carries on, and Sous says when it’s done.</p>
    <div class="actions">
      <button class="btn" onclick={() => dialog.close()}>Close</button>
    </div>
  {:else if phase === 'done'}
    <p role="status">
      {result.graph.nodes.length} actions.
      {#if result.graph.status === 'verified'}Sous was sure of every label, so it’s verified.{:else if result.review_count}<strong>{result.review_count} to check.</strong>{:else}Sous is sure of every label; read it through and accept it.{/if}
    </p>
    <div class="actions">
      <button class="btn" onclick={() => dialog.close()}>Later</button>
      <button class="btn primary" onclick={review}>Review it</button>
    </div>
  {:else}
    <p class="problem" role="alert">{problem}</p>
    <p class="hint">Drafts come out differently each time, so trying again can work. A stronger drafting model does better.</p>
    <div class="actions">
      <button class="btn" onclick={() => dialog.close()}>Close</button>
      <button class="btn primary" onclick={draft} disabled={isOffline()}>Try again</button>
    </div>
  {/if}
</dialog>

<style>
  .draft {
    width: min(30rem, calc(100% - 2 * var(--gutter)));
    padding: var(--space-5);
    border: var(--themed-layer-edge, 0);
    border-top: calc(var(--line) * 3) solid var(--ink);
    background: var(--ticket);
    color: var(--ink);
    box-shadow: var(--layer-shadow);
  }
  /* The fallback is the token's own value, for a browser whose ::backdrop
     doesn't inherit custom properties. */
  .draft::backdrop {
    background: var(--scrim, rgb(20 24 28 / 0.4));
  }
  h2 {
    padding-bottom: var(--space-2);
    margin-bottom: var(--space-3);
    border-bottom: calc(var(--line) * 3) solid var(--ink);
  }
  p {
    margin: 0 0 var(--space-3);
  }
  .hint {
    color: var(--ink-2);
    font-size: var(--ui);
  }
  .problem {
    white-space: pre-line;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-2);
    margin-top: var(--space-4);
  }
</style>
