<script>
  import { route } from './lib/router.svelte.js';
  import { session, boot } from './lib/session.svelte.js';
  import { registerWorker } from './lib/pwa.js';
  import Masthead from './components/Masthead.svelte';
  import WhoIsCooking from './components/WhoIsCooking.svelte';
  import Assistants from './routes/Assistants.svelte';
  import Toast from './components/Toast.svelte';
  import Library from './routes/Library.svelte';
  import Recipe from './routes/Recipe.svelte';
  import Cook from './routes/Cook.svelte';
  import Editor from './routes/Editor.svelte';
  import Import from './routes/Import.svelte';
  import Meals from './routes/Meals.svelte';
  import Meal from './routes/Meal.svelte';
  import MealCook from './routes/MealCook.svelte';
  import Kitchen from './routes/Kitchen.svelte';
  import Graphs from './routes/Graphs.svelte';
  import GraphReview from './routes/GraphReview.svelte';

  boot();
  registerWorker();

  // Past the masthead (and the course list) to the first recipe on the
  // library, or to the page's heading elsewhere.
  function skip(e) {
    e.preventDefault();
    const to = document.querySelector('.grid .card[tabindex="0"]') ?? document.querySelector('main h1, h1');
    if (!to) return;
    if (!to.matches('a, button, input') && !to.hasAttribute('tabindex')) to.setAttribute('tabindex', '-1');
    to.focus();
  }

  const titles = {
    library: 'Sous',
    new: 'New recipe · Sous',
    import: 'Import a recipe · Sous',
    assistants: 'Connect an AI assistant · Sous',
    meals: 'Meals · Sous',
    kitchen: 'Your kitchen · Sous',
    graphs: 'Step graphs · Sous',
    graph: 'Step graph · Sous',
  };
  $effect(() => {
    if (titles[route.name]) document.title = titles[route.name];
  });
</script>

{#if route.name !== 'cook' && route.name !== 'mealcook'}
  <a class="skip btn" href="#main" onclick={skip}>{route.name === 'library' ? 'Skip to recipes' : 'Skip to content'}</a>
  <Masthead />
{/if}

{#if session.error && !session.loaded}
  <main class="down">
    {#if session.error.code === 'offline'}
      <!-- Nothing stored yet: the library is kept once it has loaded online. -->
      <h1>{session.error.deviceOffline ? 'You’re offline.' : 'Sous isn’t answering.'}</h1>
      <p>Sous saves the library to this device the first time it opens with a connection.</p>
    {:else}
      <h1>Sous isn’t answering.</h1>
      <p>{session.error.message}</p>
    {/if}
    <button class="btn" onclick={boot}>Try again</button>
  </main>
{:else if route.name === 'library'}
  <Library />
{:else if route.name === 'recipe'}
  {#key route.id}<Recipe id={route.id} />{/key}
{:else if route.name === 'cook'}
  {#key route.id}<Cook id={route.id} />{/key}
{:else if route.name === 'edit'}
  {#key route.id}<Editor id={route.id} />{/key}
{:else if route.name === 'new'}
  <Editor id={null} />
{:else if route.name === 'import'}
  <!-- A new ?url= is a new import, so the page starts over. -->
  {#key route.search.toString()}<Import />{/key}
{:else if route.name === 'assistants'}
  <Assistants />
{:else if route.name === 'meals'}
  <Meals />
{:else if route.name === 'kitchen'}
  <Kitchen />
{:else if route.name === 'graphs'}
  <Graphs />
{:else if route.name === 'graph'}
  {#key route.id}<GraphReview id={route.id} />{/key}
{:else if route.name === 'meal'}
  {#key route.id}<Meal id={route.id} />{/key}
{:else if route.name === 'mealcook'}
  {#key route.id}<MealCook id={route.id} />{/key}
{/if}

{#if session.asking}
  <WhoIsCooking />
{/if}

{#if session.signedOut}
  <!-- Reloading this page takes the gateway's login, which returns here. -->
  <div class="signed-out" role="alert">
    <p>Your Outpost sign-in has ended, so changes aren’t being saved.</p>
    <a class="btn" href={location.href}>Sign in again</a>
  </div>
{:else}
  <Toast />
{/if}

<style>
  .signed-out {
    position: fixed;
    left: 50%;
    bottom: max(var(--space-5), env(safe-area-inset-bottom));
    transform: translateX(-50%);
    z-index: 30;
    width: min(34rem, calc(100vw - 32px));
    display: flex;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-3) var(--space-3) var(--space-3) var(--space-5);
    background: var(--ink);
    color: var(--ticket);
    border-top: calc(var(--line) * 4) solid var(--red);
    box-shadow: var(--layer-shadow);
  }
  .signed-out p {
    flex: 1;
    font-size: var(--ui);
    font-weight: 600;
  }
  .signed-out .btn {
    flex: none;
    background: var(--primary-on-ink);
    border-color: var(--primary-on-ink);
    color: var(--on-primary-on-ink);
  }
  .signed-out .btn:hover {
    background: var(--primary-on-ink-press);
  }
  .skip {
    position: fixed;
    top: var(--space-2);
    left: var(--space-2);
    z-index: 40;
    transform: translateY(-200%);
  }
  .skip:focus {
    transform: none;
  }
  .down {
    max-width: 36rem;
    margin: var(--space-8) auto;
    padding: 0 var(--gutter);
    display: grid;
    gap: var(--space-4);
    justify-items: start;
  }
  .down h1 {
    font-size: var(--title-l);
  }
  .down p {
    color: var(--ink-2);
  }
</style>
