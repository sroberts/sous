# Running Sous

The [README](../README.md#getting-started) covers installing Sous and
starting it, with Outpost or on its own. This page is what comes after.

## Under Outpost

Day to day:

```sh
outpost status sous
outpost logs sous -f
outpost backup sous          # the whole library: database and photos
outpost update sous          # newer release; rolls back if it won't start
```

**With the login gateway on**, Sous takes who you are from your Outpost
sign-in. There's no "who's cooking?" prompt and no switching people; your
name in the top bar links back to Outpost for your account, signing out, and
your other apps. If your sign-in ends while a page is open, Sous says so and
offers to sign you in again. A person's username in Outpost is their identity
in Sous, so use the same one if you move a library over.

Assistants and scripts come through the gateway too, with an Outpost access
token (`outpost token create`); see [agents](agents.md). Requests that skip
the gateway are refused unless you set `SOUS_REQUIRE_GATEWAY=false`.

**Without the gateway**, Sous behaves as it does on its own: each device
picks who's cooking.

## On its own

- **Who's cooking.** Anyone who can reach Sous can pick any name; it records
  who did what, it doesn't keep anyone out. Passwords are planned in
  [#6](https://github.com/sroberts/sous/issues/6).
- **Other devices.** Sous only listens on `127.0.0.1`, so only this machine
  can reach it. Put something in front that you trust to decide who gets in,
  such as `tailscale serve --bg 8080` for your tailnet, or a reverse proxy
  with its own login.
- **Keeping it running.** Sous runs in the foreground and stops cleanly on
  Ctrl-C or SIGTERM, so any supervisor works: a launchd agent, a systemd
  unit, or `tmux`.
- **Backups.** Stop Sous and copy the `--data` directory. While it runs,
  `sqlite3 sous.db ".backup sous-backup.db"` copies the database safely; copy
  the `images` folder alongside it. The `thumbs` folder (smaller copies of
  the photos) can be left out: Sous makes them again as they're needed.
- **Updating.** Replace the binary and restart. Sous upgrades its database
  on start.

## On your phone or tablet

Sous is an installable app. Once installed, it opens from your home screen
like any other app, and the library, recipes and Cook mode keep working
without a connection.

- **Android (Chrome).** Open Sous, then menu, then Install app.
- **iPhone and iPad (Safari).** Open Sous, tap Share, then Add to Home Screen.

Installing needs HTTPS. Under Outpost, `tailscale serve` gives you that. A
plain `http://` tailnet address opens Sous fine but gets no offline support,
because browsers only allow it on HTTPS and on `127.0.0.1`.

**What works offline.** The first time Sous opens with a connection, it saves
the whole library's text to the device, and tops it up in the background
whenever you're online. Photos are saved as you look at them, up to about
200 MB. Offline you can search, read recipes, and cook with timers and
check-offs. You can't save, favorite, import or add a person until you're
back online; Sous says so where it matters.

**Under the Outpost gateway.** If your sign-in lapses while you're away, Sous
still opens the saved library, read-only, with a "Sign in again" banner.
Anything you change needs you to sign in first.

**Clearing it.** Clear the site's data in the browser (or remove the app) and
the saved library goes with it. Sous saves it again next time it opens with a
connection.

## The starter recipes

A new Sous comes with twelve recipes, credited to "Sous", with Outpost or on
its own. Seven are historic, from Hannah Glasse's 1751 curry to Escoffier's
1907 Peach Melba, each with a modern adaptation, the original text and a
period illustration, and tagged Historic. Five are classics written for Sous
and tagged Classic: boeuf bourguignon, poulet au vinaigre, steak frites and a
French omelette, inspired by Julia Child, Paul Bocuse, Anthony Bourdain and
Jacques Pépin, and a flourless chocolate torte.

Delete them and they stay deleted. Sous only adds them to a library that has
never been used, so a restore that brings recipes or history never gets them
(restoring a never-used library can), and `SOUS_SAMPLES=false` skips them on
that start.

## Step graphs with local models

Sous labels step graphs (see [Connecting an assistant](agents.md#step-graphs))
with Laya, a small decision model on [Ollama](https://ollama.com) on the same
machine, which classifies each action and says how sure it is; an assistant
writes the structure. Optionally a local graph model writes the structure
too, so Sous can upgrade recipes by itself in the background, though the
small models tried so far didn't do it well. The graph model has to answer
in JSON to a schema (Ollama's structured outputs): check it with a quick
`format` request first, as some models hang on it (`gemma4` under Ollama's
MLX runner never answered, where `qwen3:4b-instruct-2507` did). A model
that doesn't answer within 10 minutes fails that recipe.

| Setting | Default | |
|---|---|---|
| `SOUS_OLLAMA_URL` | `http://127.0.0.1:11434` | `off` turns upgrades off |
| `SOUS_GRAPH_MODEL` | unset | a local model to write structure too; unset leaves it to assistants |
| `SOUS_DECISION_MODEL` | `laya` | |
| `SOUS_AUTO_VERIFY` | `false` | `true` saves an upgrade that's sure of everything as verified, without review |

With a graph model, a recipe without a step graph shows **Draft a step
graph** at the foot of its method. It drafts that one recipe while you wait
(a minute or two; you can close it and Sous says when it's done), then
**Review it** opens the graph to confirm or correct what Sous wasn't sure
of. A draft with mistakes isn't saved; the dialog lists them, and trying
again, or a stronger model, often does better.

**Under Outpost** none of this is needed: Sous uses the models you've chosen
for the whole installation (`outpost ai`), the System 1 model to label and,
if Outpost gives Sous the LLM, the LLM to draft graphs by itself in the
background. Choose them with `outpost ai set llm …` and
`outpost ai set system1 laya`, and limit the LLM to Sous with
`outpost ai apps llm sous` if it's a hosted one. Setting `SOUS_OLLAMA_URL`
points Sous at an Ollama of its own instead. Sous starts
whether or not Ollama is there; upgrades say the models can't be reached
until they can, and a background upgrade waits for them rather than giving
up.

