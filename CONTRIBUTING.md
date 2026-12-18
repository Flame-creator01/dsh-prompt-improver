# Contributing

## Project structure

This is a DeepSeek Harness (DSH) bundle: a Cordis Host plugin (`index.js`), a browser client module (`client.js`), and an offline prompt-engineering knowledge base (`knowledge/`). Keep changes compatible with a real DSH profile—don't turn it into a standalone web app or add a build step that bundles Harness packages.

## Rules

- **No Harness Client imports.** Stick to host-provided React, `--dsw-*` theme tokens, and standard slot props. Importing `@deepseek-ai/dsh-client-*` will break across versions.
- **Keep Host and Client in sync.** Any new Remote method needs to be declared in `REMOTE_METHODS` in `index.js` and matched in the client's RPC calls.
- **Don't touch session history.** Rewrites are auxiliary calls. Never append session events, auto-submit, or alter sent messages.
- **Keep the toolbar to one button.** Mode and intensity controls belong in the result panel, not the composer toolbar.
- **Source the knowledge base.** `knowledge/patterns.json` is the source of truth; the human-readable `PRINCIPLES.md` and `SOURCES.md` are derived from it and kept in sync manually. Keep `id`s consistent, include a real public URL for new entries, and paraphrase instead of copying third-party text.
- **License.** New files must be MIT-compatible. Record any external references in `knowledge/SOURCES.md`.

## Local setup

No build step required. You just need a DSH instance with HMR or profile reload enabled.

Install this directory as a local bundle via **Plugins → Add plugin**. After making edits, toggle the plugin off and on to reload, or let HMR pick up the changes.

## Tests

```sh
node test/host.test.mjs
node test/client.test.mjs
node test/client.state.test.mjs
```

`client.state.test.mjs` runs on a minimal hooks runtime and DOM mock, so no browser is needed. If you touch the panel or menu DOM, preserve both the `data-prompt-optimizer-*` and `data-opt-*` attributes—the tests and click-outside handlers depend on them.

## Reporting a bad rewrite

Please open an issue with:
1. Original draft
2. Rewritten output
3. Mode and intensity used
4. Model/provider shown in the panel
5. What felt off or overdone (include the character counts/ratio from the panel if you have them)

## Pull requests

- Keep PRs focused on a single change.
- Update tests and both READMEs when behavior changes.
- If you modify the knowledge base, update the derived Markdown docs and run all three test suites before opening the PR.
