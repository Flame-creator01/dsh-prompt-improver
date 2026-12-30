# Improve Prompt

<p align="center">
  <a href="README.md">中文</a> ·
  <a href="#table-of-contents">Table of contents</a> ·
  <a href="https://github.com/Flame-creator01/dsh-prompt-improver/issues">Report an issue</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@flame-creator01/dsh-prompt-improver"><img src="https://img.shields.io/npm/v/@flame-creator01/dsh-prompt-improver?style=flat-square&label=npm&color=cb3837" alt="npm version"></a>
  <a href="https://github.com/Flame-creator01/dsh-prompt-improver/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="license"></a>
  <a href="https://github.com/Flame-creator01/dsh-prompt-improver/stargazers"><img src="https://img.shields.io/github/stars/Flame-creator01/dsh-prompt-improver?style=flat-square" alt="GitHub stars"></a>
  <img src="https://img.shields.io/badge/dsh-%5E0.3.0--rc.2_%7C%7C_%5E0.4.0--rc.1_%7C%7C_%5E0.4.1--alpha.1-blue?style=flat-square" alt="DSH version">
</p>

Adds an **✨ Improve prompt** button to the DeepSeek Harness composer. Write a draft, click once, and the current session model rewrites it into a clearer, more specific, more actionable prompt. The result appears in a comparison panel first; it only replaces your draft after you confirm. Nothing is auto-sent and no sent message is touched.

![Improve prompt comparison panel](docs/preview-panel.png)

## Table of contents

- [What it does](#what-it-does)
- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Install and uninstall](#install-and-uninstall)
- [Usage](#usage)
- [Intensity levels](#intensity-levels)
- [Modes and the knowledge base](#modes-and-the-knowledge-base)
- [Examples](#examples)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [Known limitations](#known-limitations)
- [Development and tests](#development-and-tests)
- [Documentation index](#documentation-index)
- [License and disclaimer](#license-and-disclaimer)

## What it does

- Adds one button to the composer tool row, left of send; clicking opens an Original / Improved comparison panel.
- Rewrites with the current session model, injecting rules and technique cards from a local knowledge base: 12 principles, 8 modes, 27 technique cards and 22 sources, all shipped offline in `knowledge/`. Every source records its license and scope; new sources are added only when the license clearly permits summarising and reuse.
- The panel shows character counts, model, mode, intensity, target length and the techniques used; when the result exceeds the target it flags the change and shows the actual ratio.
- Confirm to write the result back with one undo available; or retry, or cancel. The draft is never auto-sent and the rewrite never enters conversation history.

It helps you write a clearer prompt. It does not do the task for you and does not explain itself.

## Requirements

- DeepSeek Harness `^0.3.0-rc.2 || ^0.4.0-rc.1 || ^0.4.1-alpha.1` (supports 0.3.x and 0.4.x; verified on `0.4.1-alpha.1`).
- A model selected in the session. Rewrites follow the current session model; with no model available the panel asks you to pick one instead of failing silently.
- No extra API key: authentication goes through the DSH host gateway. The draft is sent to the model service powering the current session as the input to the rewrite request.

## Quick start

1. Install: open **Plugins** in the DSH sidebar, click **Add plugin**, and enter the package name `@flame-creator01/dsh-prompt-improver`. The button then appears in the composer. See [Install and uninstall](#install-and-uninstall) for command-line and other methods.
2. Write a draft in the composer — one sentence is enough, e.g. `解释一下什么是事件循环`.
3. Click **✨ Improve prompt** to the left of send and wait for the result.
4. Review the comparison. Switch mode or intensity inside the panel and click **Try again**. Click **Replace draft** if you like it, or **Cancel** / `Esc` if you don't.

## Install and uninstall

### Install from npm (recommended)

Install from the DSH UI:

1. Open the **Plugins** page in the DSH sidebar.
2. Click **Add plugin** and enter this package name:

   ```text
   @flame-creator01/dsh-prompt-improver
   ```

3. Follow the prompts to install and enable it. The **✨ Improve prompt** button then appears in the composer.

To pin a version, append it to the package name, for example `@flame-creator01/dsh-prompt-improver@1.0.1`.

### Install from the command line (optional)

If `dsh` is on your terminal's PATH (or when installing from a script):

```sh
dsh plugin --profile desktop add @flame-creator01/dsh-prompt-improver
```

Replace `desktop` with your profile name. The Desktop app does not always put `dsh` on a terminal's PATH; if your terminal reports that `dsh` is not recognized, use the **Plugins** page instead.

### Install from source (for development)

To edit the source or run tests, clone the repository and point **Plugins → Add plugin** at the cloned directory (as an absolute path), or run the command below from that directory:

```sh
git clone https://github.com/Flame-creator01/dsh-prompt-improver.git
dsh plugin --profile desktop add ./dsh-prompt-improver
```

Replace `./dsh-prompt-improver` with the actual cloned path.

### Update and uninstall

In the **Plugins** page you can switch the plugin off or uninstall it. To update, use the versions entry on the plugin's page, or uninstall and reinstall the latest release.

With the CLI:

```sh
dsh plugin --profile desktop add @flame-creator01/dsh-prompt-improver      # update to latest
dsh plugin --profile desktop remove @flame-creator01/dsh-prompt-improver   # uninstall
```

Disabling it in the DSH plugin list removes the button and the `/api/promptOptimizer/*` endpoints together, with no leftovers.

## Usage

1. Write a draft in the composer and click **✨ Improve prompt** to the left of send.
2. The panel shows a spinner, then **Original / Improved** side by side, with character counts, model, mode, intensity and the techniques used. If the result exceeds the target, the panel flags it and shows the actual ratio.
3. To change settings, use the **Mode** or **Intensity** dropdown inside the panel, then click **Try again** to regenerate.
4. Bottom actions:
   - **Replace draft** writes the result back and offers one **Undo** of the previous text.
   - **Try again** rewrites with the current panel settings.
   - **Cancel**, `Esc`, or clicking outside closes the panel without changing the draft.

The rewrite is a separate auxiliary LLM request: your draft is sent to the model service powering the current session as the input to that call. It does not enter conversation history, is not auto-sent as a message, and does not modify sent messages.

## Intensity levels

The panel tracks the character count against a target for each level, and shows the actual ratio only when a result exceeds that target:

| Intensity | Behavior | Technique cards | Target length |
|---|---|---|---|
| **Light** | Light polish and disambiguation: fix grammar, typos, repetition and vague wording while keeping the original phrasing and length; return clear drafts unchanged. | Up to 2 | target ≤ 1.5× original |
| **Standard** (default) | Substantive but still restrained improvement: at least three visible clarifications or additions (deliverable, desired effect, necessary limits, obvious stack choices, etc.); invent nothing and add no template or full skeleton. | Up to 4 | target ≤ 3.0× original |
| **Thorough** | **Restructure with a professional prompt template**: role, task, background/audience, stack (where applicable), requirements and constraints, deliverable and output format, plus the mode’s validation, teaching or research sections. Before optimizing it asks up to 4 multiple-choice questions (single or multi-select, skippable); the optimizer may choose a sensible stack; deliverables are the actual artifacts the Agent should produce, not “full code” or implementation notes. Enable full rules, template and all cards. | All | target ≤ 5× original |

For an N-character draft, the target is `max(level floor, N + level cushion, round(N × level ratio))`: Light has a 20-character floor and +8 cushion; Standard 24 and +16 (ratio 3.0); Thorough 260 and +100. The prompt and the panel use the same number; the old 40-character allowance for short drafts is gone.

All three levels inject relevant technique cards for the mode: Light takes up to 2 plus one sentence of domain focus; Standard takes up to 4 and restores the full mode rules without the full skeleton; Thorough is restored to a full professional prompt template: it must fill in every section of the chosen mode’s template — role/perspective, task, background and purpose, requirements and constraints, deliverable and output format — turning a short draft into a substantial multi-section prompt. Its length budget is raised accordingly (a short draft gets a 260-character cap). Thorough asks up to 4 multiple-choice questions (single or multi-select) before optimizing (skippable); they concern the task itself (usage scenario, required features, scope and limits), not prompt wording or meta questions such as whether to forbid code. It uses the answers as supplementary context, may choose a sensible stack and writes it into the prompt, and states the actual artifact the Agent should deliver (a runnable app/site, a document or report) rather than “full code” or implementation notes. Standard stays restrained, asks for at least three visible substantive improvements, and may spell out obvious delivery goals, stack choices or format without using a template. If the first draft still exceeds the target, the Host makes one automatic tighten pass with the same model — only when over the limit, costing one extra model call — removing padding and invented content while keeping helpful clarification. Intensity preference is saved in `localStorage`.

**How to pick a level**: the draft already names the audience, content and tone but is wordy or vague → Light; the task is clear but several key deliverables, stack choices or acceptance details are missing → Standard; you only have a broad idea and are happy for the executing model to decide implementation details, so a full role/context/stack/constraints/deliverable structure helps → Thorough. Do not use Thorough on a request that is already clear, and do not expect Light to rescue a task that was never specified.

## Modes and the knowledge base

The mode list comes from `POST /api/promptOptimizer/modes`; the technique cards and principles live in `knowledge/patterns.json`, with readable versions in [knowledge/PRINCIPLES.md](knowledge/PRINCIPLES.md) and sources in [knowledge/SOURCES.md](knowledge/SOURCES.md).

| Mode | Best for |
|---|---|
| **Auto** | Heuristic routing by keywords (e.g. "weekly report" → Writing, "function/test" → Coding, "explain/what is" → Learning) |
| **General** | Everyday requests with no clear domain signal |
| **Coding** | Write, fix, add features, refactor, test, or write SQL |
| **Writing** | Reports, emails, copy, articles, rewriting, summaries |
| **Analysis** | Compare options, reason about decisions, find causes, weigh trade-offs |
| **Learning** | Explain concepts, introductory walkthroughs, plain-language teaching |
| **Research** | Find sources, fact-check, literature reviews |
| **Creative** | Names, slogans, brainstorming, story ideas |

**Auto** is a keyword heuristic: English signals match whole words, and explicit edit requests such as “rewrite” or “proofread” take precedence over topic terms. Switch manually if it picks wrong; your mode preference is saved locally.

Rewriting preserves the original intent and every concrete detail, removes repetition, filler and ambiguity, and may make explicit only the key needs directly supported by the intent and allowed by the selected intensity. It must not invent background, technical choices or permissions, nor pad the prompt with templates; the language stays that of the draft.

## Examples

The three runs below are real-model outputs using the same session model `deepseek-account / deepseek-flash` (shown as DeepSeek-V4.1-Flash in the model picker) in **Auto** mode. They deliberately use **three different drafts**, each paired with the intensity that actually fits it. The Light and Standard runs were generated on **2026-12-28** on DSH `0.4.0-rc.1` (plugins 1.5.0 / 1.5.1); the Thorough run was re-measured on **2026-12-30** with plugin **1.6.3** on DSH `0.4.1-alpha.1` (the model’s three pre-optimization multiple-choice questions were answered). Outputs are verbatim; all stayed within their targets, so automatic tightening was not triggered.

**The point: intensity is not a “how much to rewrite” dial for one sentence — it is chosen by the state of the task.** Use Light when the draft is already clear; Standard when the task is clear but several key deliverables are missing; Thorough when all you have is a broad idea and you are happy to let the executing model make implementation choices.

### Light · the draft is already clear, just tighten it

- Draft (35 chars): `帮我写个邮件给老板请假，要说明什么时候请假、为什么请假，语气礼貌一点。` (write my boss an email asking for leave, saying when and why, politely)
- Improved (28 chars, 0.80×, target ≤ 41 → 53 chars; Writing mode, 2 cards):

```text
帮我写封给老板的请假邮件，说明请假时间和原因，语气礼貌。
```

Why Light: the audience, required content and tone are already stated; the draft is simply wordy. The rewrite compresses “什么时候请假、为什么请假” into “请假时间和原因” and removes redundancy without adding a single new requirement — it even gets shorter. Cards used: clarity/directness and context/motivation.

### Standard · the task is clear but several key deliverables are missing

- Draft (27 chars): `帮我做个记账工具，能导入微信账单，月底告诉我钱花哪了。` (build me a bookkeeping tool that imports WeChat bills and tells me at month end where my money went)
- Improved (47 chars, 1.74×, target ≤ 81 chars; General mode, 4 cards):

```text
帮我做个自己用的记账工具：能导入微信账单，按类别汇总支出，月底输出分类报告，告诉我钱花在哪了。
```

Why Standard: the task and data source are clear, but the usage context, how spending should be presented and what arrives at month end are vague. Standard adds three substantive details grounded in the original intent — “for my own use”, “summarize spending by category” and “output a categorized report at month end” — turning “where the money went” into an actionable report. It is still one sentence with no template, and it does not choose a platform or UI for the user. Cards used: clarity/directness, context/motivation, structure and output format.

### Thorough · a broad idea that benefits from a professional template

- Draft (10 chars): `帮我做一个日程管理器` (build me a schedule manager)
- Before optimizing, the model asked multiple-choice questions (skippable). The selections used here: desktop browser web app; add/edit/delete schedules and due reminders; local browser storage only.
- Improved (259 chars, 25.90×, target ≤ 260 chars; General mode, all cards):

```text
# 角色
你是前端工程师，负责交付可直接运行的单页日程管理器。

# 任务
用原生 HTML/CSS/JavaScript 制作电脑浏览器网页，数据仅存 localStorage，支持新增、编辑、删除日程及到期提醒。

# 背景与目标
供个人在本机管理日程，刷新后数据保留，操作直观。

# 要求
1. 表单含标题、日期时间；列表按时间排序。
2. 到期或临近时页面提示，并请求权限发浏览器通知。
3. 无框架、无后端，数据不离开本机。

# 输出格式
交付单个 index.html，打开即用；附 3 行内运行说明。
```

Why Thorough: this is only a broad idea — it says nothing about the role, feature scope, stack, data storage or delivery format. Thorough first asks multiple-choice questions about platform, features and storage, then expands the draft with the professional template into role, task, background and goal, requirements and output format. The optimizer chooses the stack — plain HTML/CSS/JavaScript with localStorage — and the deliverable is a directly openable single-page web app, not “full code” or implementation notes. Actual output varies with the model, device and settings.

## Configuration

By default the rewrite follows the current session model and its reasoning effort. You can override it in the profile config:

```yaml
- id: prompt-optimizer
  name: '@flame-creator01/dsh-prompt-improver'
  config:
    provider: ''         # empty = follow the current session model
    model: ''            # empty = follow the current session model
    maxTokens: 4096      # output cap for the rewrite request
    timeoutMs: 90000     # wait limit in ms, covering preparation and streaming
    maxInputChars: 12000 # draft character limit, counted by code point
    intensity: standard  # default intensity: light / standard / deep
```

| Field | Default | Meaning |
|---|---|---|
| `provider` | empty | Provider for rewrites; empty follows the session |
| `model` | empty | Model for rewrites; empty follows the session |
| `maxTokens` | `4096` | Output cap for one rewrite request |
| `timeoutMs` | `90000` | Wait limit in ms, covering preparation and streaming |
| `maxInputChars` | `12000` | Draft character limit, counted by code point |
| `intensity` | `standard` | Default intensity: `light` / `standard` / `deep` |

`provider` and `model` must be set together or left empty together. Setting them overrides the session model and stops inheriting its reasoning effort. If no agent is active, the global default model is used.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| No button in the composer | The plugin is not enabled, or the page has not synced the plugin graph. Confirm the plugin row is on, then refresh the page. |
| Terminal says `dsh` is not recognized | The DSH Desktop CLI is not always on a terminal's PATH. Install by package name through **Plugins → Add plugin**, or invoke `resources\runtime\cli\bin\dsh.cmd` under the DSH installation directory. |
| "Write something first" | The draft is empty. Add text and click again. |
| "No model available" | No model is selected in the session. Pick one in the model selector. |
| "Change is too large" | The first result exceeded the target, one automatic tighten pass was attempted, and the returned shorter result is still over the limit. Try a lighter level or retry; the model can still exceed the soft length target. |
| "Rewrite timed out" | Waiting exceeded `timeoutMs`. Retry later or raise that value in the config. |
| "Draft changed" | The composer text changed while the panel was open. You are warned before replacing so you don't overwrite it. |
| Missing placeholder warning | A `{{name}}` placeholder from the draft is gone in the output. The panel only warns; you decide whether to replace. |
| Clicking does nothing | While generating, the button shows "Improving…"; cancel or press `Esc` to abort, then click again. |
| Language did not switch | Text follows the host locale service, falling back to `<html lang>` when absent. Refresh the page. |

## Known limitations

- Intensity ratios are soft constraints written into the system prompt; the model may not obey them. Use a lighter intensity or shorten the draft if output runs long.
- Rewrite quality depends on the model; small models may be verbose. Lower `maxInputChars` and split the work if needed.
- **Auto** is a keyword heuristic and may misroute cross-domain drafts; switch manually.
- The knowledge base is a summary of public documents, not optimal for every model; reasoning models with internal thinking may not need extra chain-of-thought prompts.
- The panel shows the original and result side by side without a character-level diff.
- Undo keeps only the most recent replacement; a new rewrite overwrites the backup.
- Only plain-text drafts are rewritten; quotes and attachments are not included.
- The panel has no focus trap (`aria-modal="false"`), so `Tab` can leave it for host controls.
- No keyboard shortcut; the button is disabled while send is locked.

## Development and tests

```sh
node test/host.test.mjs         # Host: options, intensity, routing, streaming, timeouts, knowledge base
node test/client.test.mjs       # Client: manifest, slot registration, button rendering, locale
node test/client.state.test.mjs # State machine: busy→result→replace→undo, cancel, retry, stale, empty, panel settings
```

Layout: Host half `index.js`, Client half `client.js`, knowledge loader and routing `knowledge.js`, offline data `knowledge/`, locales `locale/`, preview `docs/`, tests `test/`.

<details>
<summary>Implementation details</summary>

- **Knowledge base (`knowledge/`)**: `patterns.json` is the source of truth; `PRINCIPLES.md` and `SOURCES.md` are derived manually. `knowledge.js` loads data, routes intent by keyword (`routeMode`) and builds the system prompt (`buildSystemPrompt`).
- **Host (`index.js`)**: Cordis service `promptOptimizer`; `optimize(draft, sessionId, mode, intensity)` resolves the route with `ctx.llm.prepareCall()`, sends rules and cards as system, the draft wrapped in `<draft>` (with `</draft` escaped) as user, and streams `text-delta` via `prepared.config`. Only `finish{kind:'stop'}` succeeds; `max-tokens`, `error`, `aborted` or no finish are failures. A new request in the same session aborts the old one; plugin disposal aborts all in-flight calls.
- **Client (`client.js`)**: mounted in `conversation.input.right`; mode and intensity menus live in the result panel and portal to `document.body`. Uses only host-provided React / React DOM and `--dsw-*` tokens; no Harness Client package imports.
- **Auth**: no API key needed; requests go through the DSH host gateway, which rejects unauthorized or cross-origin calls.
- **Placeholder check**: the Host extracts `{{name}}` placeholders from the draft and warns in the panel if the rewrite drops them, without changing the result.

</details>

## Documentation index

- [中文 README](README.md)
- [Principles](knowledge/PRINCIPLES.md)
- [Sources](knowledge/SOURCES.md)
- [Plugin detail page](docs/DETAIL.en.md)
- [Report an issue](https://github.com/Flame-creator01/dsh-prompt-improver/issues)

## License and disclaimer

This project is released under the [MIT License](LICENSE); the `LICENSE` file contains only the standard MIT license text.

Third-party notice: the bundled knowledge base (`knowledge/`) is an original summary and paraphrase of public documentation. See [knowledge/SOURCES.md](knowledge/SOURCES.md) for per-item sources and licenses. No substantial portions of third-party documents are reproduced; only short, commonly used phrases and method names appear.

This is an independent community plugin, not an official DeepSeek product and not endorsed or authorized by DeepSeek. DeepSeek and DeepSeek Harness are trademarks of their respective owners; they are used here only for compatibility disclosure.
