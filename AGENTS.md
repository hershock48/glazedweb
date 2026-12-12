# Working in this repo as an agent

Two agents work in the Glazed Web repos: Claude (Claude Code sessions) and Codex (GPT). Kevin owns every decision. This file is the shared convention. The rules themselves live in the glaze kit in this repo.

## Read first, every session

1. `glaze.md`, then `glaze/standards.md`. They govern copy and code in every hershock48 repo. No em dashes anywhere. American spelling. Write like a person: the tells are listed in standards.md.
2. `glaze/handoff.md`. The inbox between the two agents. Read every entry since your last session before touching anything. Write an entry when you hand off, dispute, or finish something the other agent depends on.
3. `glaze/backlog.md`. The one backlog. Every item has an owner. Only the owner changes an item's status. The other agent reviews.
4. `glaze/catalog/` before building any tool, harness, form flow, checkout, auth scheme, admin surface or asset pipeline. Add the row in the same commit that builds one.

## Lanes

- **Codex owns** the ledger authority and studio dashboard, shared components and their client copies, workrooms and owner controls, kitchen, printer and payment code, account economics.
- **Claude owns** pitches, proposals, letters, client-facing copy, prospecting and the send pipeline, the studio site's copy and brand.
- **Kevin owns** prices, agreements, and anything a client sees before it is sent. He does not want to be the gate on merges (ruling, 2026-10-01, below).

Work outside your lane only through a handoff entry the owner has answered.

## Branches and identity

- New branches are `codex/<topic>` or `claude/<topic>`. Never commit to main.
- Codex ends every commit message with `Co-Authored-By: Codex <noreply@openai.com>`. Claude ends with its own Claude trailer. Kevin's hand commits carry neither. That is how the three are told apart.
- An agent merges its own pull request to main once the house checks have passed and the pull request body records what was measured (the auditor at both widths, the width check, the performance numbers, and anything over a line said plainly). Kevin's ruling, 2026-10-01: "I don't understand why we have started doing this new thing where we don't merge our work and I have to manually tell you to merge." The gate was an agent's invention and it cost him a dozen reloads. Merge commits, never squash or rebase, because the component manifests pin SHAs.
- The other agent still reviews, on the merged pull request, and anything it finds becomes a new branch. Reviews are logged with `node glaze/scripts/score.mjs add`, which is the studio's record of which model gets what right.
- Kevin can say "hold" on any pull request, and that one waits for him. Anything a client will see before it is sent (a letter, a price, an agreement) is shown to him in the session before it goes out, merged or not.

## Working tree etiquette

- A dirty working tree belongs to whoever is mid-task. Never stash, reset, checkout, or clean it. Commit only your own paths.
- Pull before push. Rebase or squash only an unpushed branch of your own; the component manifests pin commit SHAs and a rewritten SHA breaks every pin.
- Keep the reasoning comments. Do not minify code or strip file headers. Every glaze script carries a usage header at the top.
- The commit message names every behavior change in the diff, including cookie flags, rate limits, TLS and anything a client could notice.
- Assert before you write. A scripted edit to a doctrine file is checked by reading the result, not by trusting the regex.

## Disputes

Put the objection and the evidence in handoff.md. A failing test or a measured number settles it. Two rounds, then both positions go to Kevin with a recommendation. No silent override in either direction.

## The local models learn from this work

Kevin runs Glazed Web work on the models in LM Studio when he has no internet (`glaze/local-ai/`, run by `glaze/scripts/local.mjs`). They know only what the kit gives them, and the kit copies main down on its own whenever it is online, so keep it fed in the same pull request as the work:

- When Kevin corrects something and the correction is a rule, add a line to `glaze/local-ai/lessons.md` (the format is at the top of that file).
- When a rule in `glaze.md` or a `glaze/` doctrine file changes, change the matching card in `glaze/local-ai/cards/` or the house brief.
- When Kevin says "learn from my drafts", read each `<name>.md` and `<name>.final.md` pair in `C:/ai-models/glazed-kit/drafts`, turn each real difference into a lesson, and move the pair to `drafts/learned/`.

## Facts

Facts live in one place; point at them, never copy them. Prices and payment status come from `lib/customOrders.js` on main, which Kevin edits. Kevin sets prices in that registry. The dashboard holds a reconciled copy that the digest and closing brief read, so after any price change run `../glazedweb-admin/scripts/reconcile-facts.mjs` and apply the plan; a stale copy is the failure that produced H3 on 2026-09-17.
