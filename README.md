# 优化提示词

<p align="center">
  <a href="README.en.md">English</a> ·
  <a href="#目录">文档索引</a> ·
  <a href="https://github.com/Flame-creator01/dsh-prompt-improver/issues">问题反馈</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@flame-creator01/dsh-prompt-improver"><img src="https://img.shields.io/npm/v/@flame-creator01/dsh-prompt-improver?style=flat-square&label=npm&color=cb3837" alt="npm version"></a>
  <a href="https://github.com/Flame-creator01/dsh-prompt-improver/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="license"></a>
  <a href="https://github.com/Flame-creator01/dsh-prompt-improver/stargazers"><img src="https://img.shields.io/github/stars/Flame-creator01/dsh-prompt-improver?style=flat-square" alt="GitHub stars"></a>
  <img src="https://img.shields.io/badge/dsh-%5E0.3.0--rc.2_%7C%7C_%5E0.4.0--rc.1-blue?style=flat-square" alt="DSH version">
</p>

在 DeepSeek Harness 的输入框里加一枚 **✨ 优化提示词** 按钮：写好草稿，点一下，用当前会话的模型把草稿改写成更清晰、更具体、更可执行的提示词。结果先在对比面板里给你看，确认后才替换输入框；不会自动发送，也不会改动已发送的消息。

![优化提示词对比面板](docs/preview-panel.png)

## 目录

- [它能做什么](#它能做什么)
- [前置条件](#前置条件)
- [快速开始](#快速开始)
- [安装与卸载](#安装与卸载)
- [使用方法](#使用方法)
- [改写强度](#改写强度)
- [改写模式与资料库](#改写模式与资料库)
- [改写示例](#改写示例)
- [配置](#配置)
- [常见问题](#常见问题)
- [已知限制](#已知限制)
- [开发与测试](#开发与测试)
- [文档索引](#文档索引)
- [许可与声明](#许可与声明)

## 它能做什么

- 在输入框工具行（发送键左侧）加一枚按钮，点开后是一个「原文 / 优化后」对比面板。
- 改写由当前会话的模型完成，按所选模式与强度注入一份本地资料库里的规则和技巧卡。资料库包含 12 条原则、8 个模式、27 张技巧卡、22 个来源，全部离线存放在 `knowledge/`；每个来源都标明许可与授权范围，新增来源只收录许可明确、允许整理再使用的资料。
- 面板会显示字数变化、所用模型、模式、强度、目标字数和用到的技巧卡；超出目标时提示改动偏大并显示实际倍率。
- 确认后可一键把结果写回输入框，并支持一次撤销；也可重试、取消。草稿不会被自动发送，改写请求不进入对话历史。

它只帮你把提示词写清楚，不替你完成任务，也不解释它做了什么。

## 前置条件

- DeepSeek Harness `^0.3.0-rc.2 || ^0.4.0-rc.1`（兼容 0.3.x 与 0.4.x，已在 `0.4.0-rc.1` 上验证）。
- 会话里已选择可用模型。改写跟随会话当前模型；没有可选模型时面板会提示先选模型，不会静默失败。
- 无需额外 API key：鉴权走 DSH 宿主网关。草稿会作为改写请求发送给当前会话所用的模型服务。

## 快速开始

1. 安装插件：在 DSH 左侧栏打开 **Plugins** 页面，点 **Add plugin**，填入包名 `@flame-creator01/dsh-prompt-improver` 并安装，装好后输入框会出现按钮。命令行等其它方式见[安装与卸载](#安装与卸载)。
2. 在输入框写一段草稿，一句话也行，例如 `解释一下什么是事件循环`。
3. 点发送键左侧的 **✨ 优化提示词**，等待结果。
4. 在面板里看对比；想换模式或强度就在面板里切，再点 **重试**。满意就点 **替换草稿**，不满意点 **取消** 或按 `Esc`。

## 安装与卸载

### 通过 npm 安装（推荐）

在 DSH 界面里安装：

1. 打开 DSH 左侧栏的 **Plugins** 页面。
2. 点 **Add plugin**，在包名一栏填入：

   ```text
   @flame-creator01/dsh-prompt-improver
   ```

3. 按页面提示完成安装并启用。装好后输入框会出现 **✨ 优化提示词** 按钮。

需要指定版本时，在包名后加 `@版本号`，例如 `@flame-creator01/dsh-prompt-improver@1.0.1`。

### 通过命令行安装（可选）

已把 `dsh` 加入终端 PATH 的环境（或在脚本里）可以运行：

```sh
dsh plugin --profile desktop add @flame-creator01/dsh-prompt-improver
```

把 `desktop` 换成你实际用的 profile 名。DSH Desktop 用户的 `dsh` 不一定已加入终端 PATH；如果终端提示找不到 `dsh`，请直接用上面的界面方式安装。

### 从源码安装（开发时用）

想改源码或跑测试时，先克隆仓库，再在 **Plugins → Add plugin** 里填入克隆后的目录绝对路径（也可以在该目录运行下面的命令行）：

```sh
git clone https://github.com/Flame-creator01/dsh-prompt-improver.git
dsh plugin --profile desktop add ./dsh-prompt-improver
```

`./dsh-prompt-improver` 换成克隆后的实际路径。

### 更新与卸载

在 **Plugins** 页面里可以停用或卸载插件。更新时可在插件详情页的版本入口升级，或卸载后重新安装最新版。

使用命令行时：

```sh
dsh plugin --profile desktop add @flame-creator01/dsh-prompt-improver      # 更新到最新版
dsh plugin --profile desktop remove @flame-creator01/dsh-prompt-improver   # 卸载
```

在 DSH 的插件列表里停用它时，按钮与 `/api/promptOptimizer/*` 接口会一起移除，不留残留。

## 使用方法

1. 在输入框写好草稿，点发送键左侧的 **✨ 优化提示词**。
2. 面板顶部转圈，模型返回后在 **原文 / 优化后** 两栏并列对比，底部列出字数变化、所用模型、模式、强度和用到的技巧卡。如果超出当前强度的字数目标，面板会提示改动偏大并显示实际倍率。
3. 想换设置可以直接在面板里切 **模式** 或 **强度**，选完后点 **重试** 即可重新生成。
4. 底部操作：
   - **替换草稿**：把结果写回输入框；写回后支持点 **撤销**（仅保留最近一次）。
   - **重试**：按当前面板设置再改一次。
   - **取消** / `Esc` / 点击面板外部：关闭面板，不改动草稿。

改写是一次独立的辅助模型请求，草稿会作为这次请求的输入发送给当前会话所用的模型服务；请求不会自动发送为对话消息，不会进入对话历史，也不会修改已发送的消息。

## 改写强度

面板会直接对比 **原字数 → 新字数**，超出目标时还会显示倍率，方便判断是否改得太散：

| 强度 | 改写范围 | 注入技巧卡 | 字数目标 |
|---|---|---|---|
| **轻改** | 只修病句、歧义、错别字和明显重复；保留原句、语气与篇幅，原稿清楚时原样返回 | 0 | 目标 ≤ 原稿 1.4 倍 |
| **标准**（默认） | 保守编辑：去口头填充、理顺语序，最多澄清原句已隐含的一处关键限定；不新增结构模板 | 0 | 目标 ≤ 原稿 1.8 倍 |
| **深化** | 仅必要时补充由原意直接支持的关键细节；不杜撰、不凑模板 | 全部 | 目标 ≤ 原稿 3 倍 |

设原稿有 N 个字符，目标上限为 `max(16 字（深化为 24 字）, N + 12, round(N × 档位倍率))`。提示词和面板使用同一个数值，不再对短稿套用 40 字下限。

轻改只应用通用编辑规则；标准只附带一句领域方向；只有深化才注入完整模式规则、骨架和技巧卡。若模型首稿仍超过目标上限，Host 会自动用同一模型追加一次「只压缩、不新增」的精简校对（仅超限时触发，会多一次模型调用），并返回更短的版本。日常可以直接用标准；需要进一步梳理交付要求时再选深化。强度选择保存在浏览器的 `localStorage` 里。

## 改写模式与资料库

模式列表由 Host 的 `POST /api/promptOptimizer/modes` 返回；技巧卡和原则存放在 `knowledge/patterns.json`，阅读版见 [knowledge/PRINCIPLES.md](knowledge/PRINCIPLES.md)，来源、许可证据与授权范围见 [knowledge/SOURCES.md](knowledge/SOURCES.md)。

| 模式 | 适用场景 |
|---|---|
| **自动** | 按关键词启发式判断意图（如「周报」→ 写作、「函数/测试」→ 编码、「解释/什么是」→ 学习） |
| **通用** | 没有明显领域特征的日常请求 |
| **编码** | 写代码、修 bug、加功能、重构、写测试、写 SQL |
| **写作** | 周报、邮件、文案、文章、润色、总结 |
| **分析** | 方案对比、推理决策、排查原因、权衡利弊 |
| **学习** | 解释概念、入门梳理、通俗讲解 |
| **调研** | 查资料、要来源、事实核查、写综述 |
| **创意** | 起名、标语、头脑风暴、故事点子 |

「自动」模式是基于关键词的启发式判断：英文按整词匹配，并优先尊重明确的「润色 / 改写」指令；判断不准时随时可以手动切。模式偏好保存在本地存储里。

改写时遵循的原则：保留原意和所有具体信息（数字、人名、路径、代码片段、链接、格式要求），不编造内容；只改含糊、缺漏或啰嗦的地方，不强行套模板；去掉客套、重复和模糊表达；按所选模式补齐必要信息；语言与原稿保持一致。

## 改写示例

下面是三组用当前模型实际跑出的「草稿 → 优化后」。三组都走面板里的「模式：自动」，被路由到写作 / 编码 / 学习；强度为**标准**，模型为 `deepseek-account / deepseek-flash`。输出未手工润色。

**写作模式**（自动判断，字符 9 → 230，目标不超过 49 字）

- 草稿：`帮我写一封请假邮件`
- 优化后：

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

**编码模式**（自动判断，字符 16 → 292，目标不超过 56 字）

- 草稿：`写个函数把数组里重复的元素找出来`
- 优化后：

```text
你是一名熟悉算法实现的工程师，请写一个函数，找出数组中的重复元素。

定义：重复元素指在数组中出现次数 ≥ 2 的元素；每个重复元素在结果中只出现一次。输入空数组或无重复元素时，返回空列表。

要求：
1. 用 Python 实现，函数名为 `find_duplicates`，并且不修改传入的数组。
2. 用一趟遍历加哈希表（Python 中可用 dict 或 set）实现，并在说明中标注时间复杂度与空间复杂度。
3. 给出 3 组示例输入与输出，覆盖空数组、无重复、含多个重复元素的情况。

输出：完整代码（Markdown 代码块，标注语言）与简短说明；代码需与示例输出一致。
```

**学习模式**（自动判断，字符 11 → 294，目标不超过 51 字）

- 草稿：`解释一下什么是事件循环`
- 优化后：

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

这三组是旧版规则下的历史实跑：当时对短稿套用 40 字下限，三组输出都被标为「改动幅度偏大」（原稿的 25.56×、18.25×、26.73×）。当前版本收紧了规则，并在超限时自动精简。

## 配置

默认跟随当前会话的模型和推理强度（reasoning effort），也可以在 profile 配置里手动指定：

```yaml
- id: prompt-optimizer
  name: '@flame-creator01/dsh-prompt-improver'
  config:
    provider: ''         # 留空表示跟随会话当前模型
    model: ''            # 留空表示跟随会话当前模型
    maxTokens: 4096      # 输出上限
    timeoutMs: 90000     # 超时时间（毫秒），覆盖准备与流式接收全程
    maxInputChars: 12000 # 草稿字符数上限（按码点计数）
    intensity: standard  # 默认强度：light / standard / deep
```

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `provider` | 空 | 改写用的模型 provider；留空跟随会话 |
| `model` | 空 | 改写用的模型；留空跟随会话 |
| `maxTokens` | `4096` | 单次改写请求的输出上限 |
| `timeoutMs` | `90000` | 等待上限（毫秒），覆盖准备与流式接收全程 |
| `maxInputChars` | `12000` | 草稿字符数上限，按码点计数 |
| `intensity` | `standard` | 默认强度：`light` / `standard` / `deep` |

`provider` 和 `model` 需要同时填写或同时留空。手动指定后会优先使用该模型（不再继承会话的推理强度）。如果会话没有活跃 agent，会回退到全局默认模型。

## 常见问题

| 症状 | 原因与处理 |
|---|---|
| 输入框里看不到按钮 | 插件未启用，或当前页面还没同步到插件图。确认插件行已启用，刷新页面后再看。 |
| 终端提示找不到 `dsh` | DSH Desktop 的 CLI 不一定已加入终端 PATH。改用 **Plugins → Add plugin** 填包名安装，或调用安装目录下的 `resources\runtime\cli\bin\dsh.cmd`。 |
| 提示「先写点内容」 | 草稿为空，写点文字再点按钮。 |
| 提示「还没有可用的模型」 | 会话里没有可选模型，先在模型选择器里选一个。 |
| 提示「改动幅度偏大」 | 首稿超出目标后已自动尝试一次精简，返回的更短结果仍超过上限。可调轻强度或重试；模型不保证服从字数软约束。 |
| 提示「优化超时」 | 等待超过 `timeoutMs`。稍后重试，或在配置里调大该值。 |
| 面板显示「草稿已变化」 | 面板打开期间输入框内容被改动。替换前会提醒你确认，避免覆盖新输入。 |
| 改写后提示丢失占位符 | 草稿里的 `{{name}}` 在输出里不见了。面板只提示，不擅自改回，由你决定是否替换。 |
| 按钮点了没反应 | 正在生成时按钮显示「优化中…」；生成中可点取消或按 `Esc` 中止，然后再点一次。 |
| 界面语言没跟着切换 | 文案通过宿主 locale 服务订阅；没有该服务时回退监听 `<html lang>`，刷新页面后再看。 |

## 已知限制

- 强度倍率只是写进系统提示的软约束，模型不一定严格遵守；超长或超时可以调轻强度，或精简草稿后重试。
- 改写效果取决于当前模型，小模型容易改得啰嗦，可调小 `maxInputChars` 分段处理。
- 「自动」模式依赖关键词匹配，跨领域草稿可能分错模式，需要时手动切一下即可。
- 资料库整理自公开文档，并非对所有模型都最优（例如自带内部思考的推理模型通常不需要额外的思维链提示）。
- 面板只做原文与结果的并列展示，没有逐字 diff 高亮。
- 撤销只保留最近一次替换，再次优化会覆盖旧备份。
- 只处理纯文本草稿，引用块和附件不参与改写。
- 面板未做焦点陷阱（`aria-modal="false"`），按 `Tab` 仍可切到宿主控件。
- 暂不支持快捷键；发送锁定期间按钮禁用。

## 开发与测试

```sh
node test/host.test.mjs         # Host：参数与强度解析、输出清理、流终态、路由、超时/取消/并发、资料库与 metrics
node test/client.test.mjs       # Client：manifest、slot 注册、按钮渲染、locale 切换
node test/client.state.test.mjs # 状态机：busy→result→replace→undo、cancel、retry、stale、empty、面板设置与超目标提示
```

项目结构：Host 半 `index.js`、Client 半 `client.js`、资料库加载与路由 `knowledge.js`、离线资料 `knowledge/`、本地化 `locale/`、示例图 `docs/`、测试 `test/`。

<details>
<summary>实现细节</summary>

- **资料库（`knowledge/`）**：`patterns.json` 是唯一数据源，人类可读的 `PRINCIPLES.md` 与 `SOURCES.md` 由其派生、手动保持同步。`knowledge.js` 负责加载数据、关键词路由（`routeMode`）以及拼接系统提示（`buildSystemPrompt`）。
- **Host（`index.js`）**：Cordis Service `promptOptimizer`，`optimize(draft, sessionId, mode, intensity)` 通过 `ctx.llm.prepareCall()` 解析路由，将规则与技巧卡作为 system、`<draft>` 包裹的草稿（内部 `</draft` 已转义）作为 user，按 `prepared.config` 流式读取 `text-delta`。仅 `finish{kind:'stop'}` 算成功；`max-tokens`、`error`、`aborted` 或无 `finish` 结束均按失败处理。超时覆盖全流程；同会话新请求会中止旧请求，插件卸载时中止所有在途请求。
- **Client（`client.js`）**：挂载在 `conversation.input.right`，渲染按钮；模式与强度菜单在结果面板里，通过 `createPortal` 挂到 `document.body`。只依赖宿主提供的 React / React DOM 与 `--dsw-*` 主题 token，不导入 Harness Client 包。
- **鉴权与安全**：不需要额外配置 API key，请求走 DSH 宿主的网关；网关会拒绝未授权/跨域调用。
- **占位符检查**：Host 会提取草稿中的 `{{name}}` 占位符，若改写后缺失则在面板提示，但不自动改回。

</details>

## 文档索引

- [English README](README.en.md)
- [资料库原则](knowledge/PRINCIPLES.md)
- [资料库来源](knowledge/SOURCES.md)
- [插件详情页](docs/DETAIL.md)
- [问题反馈](https://github.com/Flame-creator01/dsh-prompt-improver/issues)

## 许可与声明

本项目采用 [MIT 许可](LICENSE)，`LICENSE` 只包含标准的 MIT 许可正文。

第三方资料说明：随包附带的资料库（`knowledge/`）是对公开文档的原创整理与转述，逐条来源及其许可列在 [knowledge/SOURCES.md](knowledge/SOURCES.md)。其中方法要点属于通用做法，以中文重新表述；只出现少量惯用短语与方法名称，未复制第三方文档的大段正文。

本项目是独立的社区插件，并非 DeepSeek 官方出品，也未获得 DeepSeek 的背书或授权。DeepSeek、DeepSeek Harness 及相关名称归各自权利人所有；此处仅作兼容性说明。
