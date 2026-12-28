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
  <img src="https://img.shields.io/badge/dsh-%5E0.3.0--rc.2_%7C%7C_%5E0.4.0--rc.1-blue?style=flat-square" alt="DSH version">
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

- DeepSeek Harness `^0.3.0-rc.2 || ^0.4.0-rc.1` (supports 0.3.x and 0.4.x; verified on `0.4.0-rc.1`).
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
| **Light** | Fix grammar, ambiguity, typos and obvious repetition only; keep wording, tone and length, and return clear drafts unchanged. | 0 | target ≤ 1.4× original |
| **Standard** (default) | Conservative editing: remove filler and tighten wording; clarify at most one essential limitation already implied by the draft. No new templates or sections. | 0 | target ≤ 1.8× original |
| **Thorough** | Add only essential details directly supported by the original intent; no invented facts or padding. | All | target ≤ 3× original |

For an N-character draft, the target is `max(16 chars — 24 for Thorough, N + 12, round(N × level ratio))`. The prompt and the panel use the same number; the old 40-character allowance for short drafts is gone.

Light applies only the general editing rules. Standard adds just one sentence of domain focus. Only Thorough injects full mode rules, templates and technique cards. If the first draft still exceeds the target, the Host makes one automatic tighten pass with the same model — only when over the limit, costing one extra model call — and returns the shorter result. Standard is the everyday default; choose Thorough when you explicitly want to work out delivery requirements. Intensity preference is saved in `localStorage`.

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

Rewriting preserves the original intent and concrete details, changes only what is ambiguous or redundant, avoids templates, and keeps the same language as the draft.

## Examples

Three real runs from the current session model (`deepseek-account / deepseek-flash`), all at **Standard** intensity with **Auto** mode (routed to Writing, Coding and Learning). The outputs are verbatim Chinese, not hand-edited.

**Writing mode** (auto-routed; 9 → 230 characters; target ≤ 49 characters)

- Draft: `帮我写一封请假邮件` (write a leave-request email)
- Improved:

```text
请帮我写一封请假邮件。

收件人：直属上级（必要时抄送人事）
目的：事先说明请假安排并请对方批准，让上级知道工作不会受影响
语气：简洁、礼貌、克制
篇幅：150–250 字，正文分段

必须包含：请假的起止时间、请假原因（可概括说明）、工作交接或紧急联系方式、返岗时间。若草稿未提供具体信息，用 [日期]、[事由] 等占位符标出，不要编造。

不要包含：与请假无关的个人细节或内部未公开信息。

输出格式：主题 + 正文（称呼、请假说明、交接安排、结尾致意）。
```

**Coding mode** (auto-routed; 16 → 292 characters; target ≤ 56 characters)

- Draft: `写个函数把数组里重复的元素找出来` (write a function that finds the duplicate elements in an array)
- Improved:

```text
你是一名熟悉算法实现的工程师，请写一个函数，找出数组中的重复元素。

定义：重复元素指在数组中出现次数 ≥ 2 的元素；每个重复元素在结果中只出现一次。输入空数组或无重复元素时，返回空列表。

要求：
1. 用 Python 实现，函数名为 `find_duplicates`，并且不修改传入的数组。
2. 用一趟遍历加哈希表（Python 中可用 dict 或 set）实现，并在说明中标注时间复杂度与空间复杂度。
3. 给出 3 组示例输入与输出，覆盖空数组、无重复、含多个重复元素的情况。

输出：完整代码（Markdown 代码块，标注语言）与简短说明；代码需与示例输出一致。
```

**Learning mode** (auto-routed; 11 → 294 characters; target ≤ 51 characters)

- Draft: `解释一下什么是事件循环` (explain what an event loop is)
- Improved:

```text
请向一位没有并发编程经验的初学者解释什么是事件循环。

我的背景：刚开始接触异步编程，知道什么是回调函数，但不清楚事件循环在其中起什么作用。

学完后我希望能够：用自己的话解释事件循环在做什么，并说明一段异步代码为什么会按某种顺序执行。

请在回答中包括：
1. 先用一句话给出事件循环的核心定义，再逐层展开。
2. 给出一个贴近生活的例子或类比，配合一小段具体代码，说明事件循环的执行顺序。
3. 分点讲清关键概念，并标注哪些前置概念需要先掌握。
4. 列出 2–3 个初学者常见的误解。
5. 给出 2–3 个自检问题，先不给答案。

语言尽量通俗，避免堆砌术语，篇幅控制在中等长度。
```

These three are historical runs under the old rules: the former 40-character allowance for short drafts put the Standard target at only 49–56 characters, and all three results were flagged as over target (25.56×, 18.25× and 26.73× the original). The current version tightens the rules and automatically compacts over-limit results.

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
