# 来源与引用（Sources）

本资料库整理自以下公开资料。每条摘要为原创改写，原文档及代码的版权归各自作者所有；本库不复制来源的大段正文或代码。

**许可核验日期：2026-12-28。** 新增来源只收录能明确核实的开放许可（MIT、Apache-2.0 或 CC0），并在每条中写明许可名称、证据链接与授权范围。按照“原有资料不删”的要求，既有条目全部保留；其中未能核实开放许可的官方文档只在原条目中如实标注，仅保留既有链接与概括要点，不作为新增摘录来源。

## 一、既有条目：已明确开放许可

### s-openai-cookbook-reliability
- **OpenAI Cookbook** — [Techniques to improve reliability](https://cookbook.openai.com/articles/techniques_to_improve_reliability)
- **许可**：MIT
- **授权范围**：版权声明：Copyright (c) 2025 OpenAI。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/openai/openai-cookbook/blob/main/LICENSE
- **核验/整理要点**：仓库许可 MIT（openai/openai-cookbook）。要点：拆分复杂任务、先推理再作答、自洽性多次采样。

### s-anthropic-metaprompt
- **Anthropic Cookbook** — [Metaprompt](https://github.com/anthropics/claude-cookbooks/blob/main/misc/metaprompt.ipynb)
- **许可**：MIT
- **授权范围**：版权声明：Copyright (c) 2023 Anthropic。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/anthropics/claude-cookbooks/blob/main/LICENSE
- **核验/整理要点**：要点：先明确任务与输入变量再写提示词；示例展示了带规则、角色、输出结构与引用的提示词写法。仓库许可见 claude-cookbooks/LICENSE。

### s-dair-tips
- **DAIR.AI · Prompt Engineering Guide** — [General Tips for Designing Prompts](https://www.promptingguide.ai/introduction/tips)
- **许可**：MIT
- **授权范围**：版权声明：Copyright (c) 2022 DAIR.AI。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/dair-ai/Prompt-Engineering-Guide/blob/main/LICENSE.md
- **核验/整理要点**：要点：从简开始迭代、指令明确具体、避免含糊、说“要做什么”而非“不要做什么”。仓库许可 MIT。

### s-dair-zeroshot
- **DAIR.AI · Prompt Engineering Guide** — [Zero-Shot Prompting](https://www.promptingguide.ai/techniques/zeroshot)
- **许可**：MIT
- **授权范围**：版权声明：Copyright (c) 2022 DAIR.AI。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/dair-ai/Prompt-Engineering-Guide/blob/main/LICENSE.md
- **核验/整理要点**：不给示例、直接下指令；零样本不够时改用少样本。

### s-dair-fewshot
- **DAIR.AI · Prompt Engineering Guide** — [Few-Shot Prompting](https://www.promptingguide.ai/techniques/fewshot)
- **许可**：MIT
- **授权范围**：版权声明：Copyright (c) 2022 DAIR.AI。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/dair-ai/Prompt-Engineering-Guide/blob/main/LICENSE.md
- **核验/整理要点**：要点：用示例让模型在上下文中学习；标签空间、输入分布与示例格式都重要。

### s-dair-cot
- **DAIR.AI · Prompt Engineering Guide** — [Chain-of-Thought Prompting](https://www.promptingguide.ai/techniques/cot)
- **许可**：MIT
- **授权范围**：版权声明：Copyright (c) 2022 DAIR.AI。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/dair-ai/Prompt-Engineering-Guide/blob/main/LICENSE.md
- **核验/整理要点**：要点：Wei et al. 2022 的少样本思维链；Kojima et al. 2022 的零样本 CoT（Let's think step by step）。

### s-dair-selfconsistency
- **DAIR.AI · Prompt Engineering Guide** — [Self-Consistency](https://www.promptingguide.ai/techniques/consistency)
- **许可**：MIT
- **授权范围**：版权声明：Copyright (c) 2022 DAIR.AI。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/dair-ai/Prompt-Engineering-Guide/blob/main/LICENSE.md
- **核验/整理要点**：要点：采样多条推理路径再取最一致的答案（Wang et al. 2022）。

### s-dair-chaining
- **DAIR.AI · Prompt Engineering Guide** — [Prompt Chaining](https://www.promptingguide.ai/techniques/prompt_chaining)
- **许可**：MIT
- **授权范围**：版权声明：Copyright (c) 2022 DAIR.AI。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/dair-ai/Prompt-Engineering-Guide/blob/main/LICENSE.md
- **核验/整理要点**：要点：把复杂任务拆成子任务，上一步输出作为下一步输入，提高可控性与可调试性。

### s-dair-react
- **DAIR.AI · Prompt Engineering Guide** — [ReAct Prompting](https://www.promptingguide.ai/techniques/react)
- **许可**：MIT
- **授权范围**：版权声明：Copyright (c) 2022 DAIR.AI。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/dair-ai/Prompt-Engineering-Guide/blob/main/LICENSE.md
- **核验/整理要点**：Yao et al. 2022：推理与行动交错，借助外部工具获取信息。

### s-fabric
- **Daniel Miessler · Fabric** — [Fabric — Patterns for AI (README)](https://github.com/danielmiessler/fabric)
- **许可**：MIT
- **授权范围**：版权声明：Copyright (c) 2012-2024 Scott Chacon and others。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/danielmiessler/fabric/blob/main/LICENSE
- **核验/整理要点**：理念：把问题拆成小份，用可复用的「Patterns」逐个处理；把好用的提示词沉淀为可管理、可复用的模式。仓库许可 MIT。

### s-prompts-chat
- **prompts.chat (Awesome ChatGPT Prompts)** — [prompts.chat — open-source prompt library](https://github.com/f/prompts.chat)
- **许可**：CC0-1.0（提示词内容）；MIT（源码与站点原创内容）
- **授权范围**：双重许可：源码、配置与站点原创内容（包括 src/content/book/）为 MIT；prompts.csv、PROMPTS.md 及用户提交的提示词文本为 CC0 1.0 公有领域贡献。本库仅参考公开的常见模板形态，未复制其提示词正文。
- **许可证据**：https://github.com/f/prompts.chat/blob/main/LICENSE
- **核验/整理要点**：社区提示词库，展示了「角色 + 任务 + 约束 + 输出格式」的常见模板形态，用来印证本库的模式化做法；未直接复制其提示词正文。

## 二、新增条目：已逐条核验开放许可

### s-openai-cookbook-practical
- **OpenAI Cookbook** — [ChatGPT Enterprise: Practical prompt engineering for everyday work](https://github.com/openai/openai-cookbook/blob/main/examples/chatgpt/chatgpt_prompt_guide/chatgpt_prompt_guide.md)
- **许可**：MIT
- **授权范围**：版权声明：Copyright (c) 2025 OpenAI。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/openai/openai-cookbook/blob/main/LICENSE
- **核验/整理要点**：核验时仓库根许可证为 MIT（openai/openai-cookbook）。要点：把任务写成 Context、Instructions、Additional info / Constraints 三部分；先界定问题范围再写指令；解释清楚、给示例与明确输出要求；可用元提示让模型帮忙打磨提示词，并通过验证提高准确性。

### s-brex-guide
- **Brex · Prompt Engineering Guide** — [Brex's Prompt Engineering Guide](https://github.com/brexhq/prompt-engineering)
- **许可**：MIT
- **授权范围**：许可证（保留原版权与许可声明）；允许使用、复制、修改、合并、发布、分发、再许可及销售。本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/brexhq/prompt-engineering/blob/main/LICENSE
- **核验/整理要点**：核验时仓库根许可证为 MIT（brexhq/prompt-engineering）。要点：把资料嵌入提示词可用简单列表、Markdown 表格、JSON、自由文本或嵌套结构；要求引用来源；为程序消费约束输出；用思维链与分隔符让最终答案便于提取。

### s-ms-genai-fundamentals
- **Microsoft · Generative AI for Beginners** — [Prompt Engineering Fundamentals](https://github.com/microsoft/generative-ai-for-beginners/blob/main/04-prompt-engineering-fundamentals/README.md)
- **许可**：MIT
- **授权范围**：Copyright (c) Microsoft Corporation。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/microsoft/generative-ai-for-beginners/blob/main/LICENSE
- **核验/整理要点**：核验时仓库根许可证为 MIT（Microsoft）。要点：提示词由指令、主要内容和辅助内容构成；用示例、开头提示与可复用模板；系统消息提供上下文；把指令与资料分开，具体说明上下文、长度、格式和风格，必要时给模型“不知道”的出口，反复实验并按模型验证。

### s-ms-genai-advanced
- **Microsoft · Generative AI for Beginners** — [Creating Advanced prompts](https://github.com/microsoft/generative-ai-for-beginners/blob/main/05-advanced-prompts/README.md)
- **许可**：MIT
- **授权范围**：Copyright (c) Microsoft Corporation。MIT 许可证（保留原版权与许可声明）。允许使用、复制、修改、合并、发布、分发、再许可及销售；本库仅提炼方法并原创改写，不复制原文。
- **许可证据**：https://github.com/microsoft/generative-ai-for-beginners/blob/main/LICENSE
- **核验/整理要点**：核验时仓库根许可证为 MIT（Microsoft）。要点：零样本与少样本、思维链、生成相关知识、由易到难（least-to-most）、自评修订（self-refine）、苏格拉底式追问（maieutic）、用温度调节输出多样性；好做法包括清晰指令、提供参考、拆解任务、控制温度、检查结果。

### s-gemini-cookbook-prompting
- **Google · Gemini Cookbook** — [Prompting Examples（提示词技巧示例）](https://github.com/google-gemini/cookbook/tree/main/examples/prompting)
- **许可**：Apache-2.0
- **授权范围**：Apache License 2.0；允许为任何目的使用、复制、修改和分发，须保留版权、许可及 NOTICE（如有），修改需标注，并包含专利授权条款。本库仅提炼方法并原创改写，不复制原文或代码。
- **许可证据**：https://github.com/google-gemini/cookbook/blob/main/LICENSE
- **核验/整理要点**：核验时仓库根许可证为 Apache-2.0（google-gemini/cookbook）。带标题的提示词示例集合，涵盖：用前缀组织输出、补充上下文、角色提示、自问自答、思维链、少样本与零样本、提供基础案例、基础评估、代码生成与审查；通用建议是持续实验和迭代。

## 三、既有官方文档：未核实到开放许可（仅按原样保留，不作新增摘录来源）

### s-openai-pe
- **OpenAI** — [Prompt engineering — OpenAI API Docs](https://platform.openai.com/docs/guides/prompt-engineering)
- **许可**：未核实到开放许可（版权归 OpenAI 所有）
- **授权范围**：官方文档页未见到 MIT、CC 等开放复用许可声明；遵照“原有资料不删”保留既有条目，仅保留链接与高度概括的原创要点，不复制正文，不作为新增摘录来源。
- **许可证据**：https://openai.com/policies/terms-of-use/
- **核验/整理要点**：Markdown 版抓自同路径 .md；要点：消息角色、# Identity/# Instructions/# Examples 结构、范例与上下文。文档版权归 OpenAI，此处仅作摘要引用。

### s-openai-gpt63
- **OpenAI** — [Using GPT-6.3 — Prompting best practices](https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra.md#prompting-best-practices)
- **许可**：未核实到开放许可（版权归 OpenAI 所有）
- **授权范围**：官方文档页未见到 MIT、CC 等开放复用许可声明；遵照“原有资料不删”保留既有条目，仅保留链接与高度概括的原创要点，不复制正文，不作为新增摘录来源。
- **许可证据**：https://openai.com/policies/terms-of-use/
- **核验/整理要点**：要点：编码的任务定义/测试验证/Markdown 规范；为他人写作时交代受众与目的；定义可判定的完成标准；迭代评测。原文为 Codex 场景下的系统提示词片段，这里只提炼其中可迁移的通用写法。

### s-anthropic-best
- **Anthropic** — [Prompting best practices — Claude Platform Docs](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- **许可**：未核实到开放许可（版权归 Anthropic 所有）
- **授权范围**：官方文档页未见到 MIT、CC 等开放复用许可声明；遵照“原有资料不删”保留既有条目，仅保留链接与高度概括的原创要点，不复制正文，不作为新增摘录来源。
- **许可证据**：https://www.anthropic.com/legal/commercial-terms
- **核验/整理要点**：Markdown 版抓自同路径 .md。要点：清楚直接、补充动机、3–5 个相关多样示例、XML 标签、角色、长文放前问题放后、正向格式指示、迭代与评测。

### s-anthropic-overview
- **Anthropic** — [Prompt engineering overview — Claude Platform Docs](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)
- **许可**：未核实到开放许可（版权归 Anthropic 所有）
- **授权范围**：官方文档页未见到 MIT、CC 等开放复用许可声明；遵照“原有资料不删”保留既有条目，仅保留链接与高度概括的原创要点，不复制正文，不作为新增摘录来源。
- **许可证据**：https://www.anthropic.com/legal/commercial-terms
- **核验/整理要点**：要点：开始改写前应有成功标准与可测试的方法。

### s-google-gemini
- **Google AI for Developers** — [Prompt design strategies — Gemini API](https://ai.google.dev/gemini-api/docs/prompting-strategies)
- **许可**：未能核实到开放许可（版权归 Google 所有）
- **授权范围**：本次核验未能确认该官方页面提供可复用内容的开放许可证；遵照“原有资料不删”保留既有条目，仅保留链接与高度概括的原创要点，不复制正文，不作为新增摘录来源。
- **许可证据**：https://ai.google.dev/gemini-api/terms
- **核验/整理要点**：要点：清楚具体的指令、约束、输出格式、零样本/少样本、加背景、结构一致；推理模型通常自动内部思考。

### s-ms-learn
- **Microsoft Learn** — [Prompt engineering techniques — Microsoft Foundry](https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/prompt-engineering)
- **许可**：未声明开放许可（Microsoft Learn 使用条款，版权保留）
- **授权范围**：页面页脚只列出 Microsoft Learn 使用条款与版权声明，未见 CC 等开放复用许可；遵照“原有资料不删”保留既有条目，仅保留链接与高度概括的原创要点，不复制正文，不作为新增摘录来源。
- **许可证据**：https://learn.microsoft.com/en-us/legal/termsofuse
- **核验/整理要点**：要点：指令前置与首尾呼应、用语法/分隔符、拆解任务、给出结构、引用与依据、给模型“不知道”的出口、CoT 仅适用于非推理模型。

## 本库如何使用这些资料

- 对 MIT 与 Apache-2.0 来源：只阅读并提炼方法要点，用中文重新表述，不复制原文段落、代码或示例；Apache-2.0 的专利授权与通知义务对原始仓库适用，本库不重新分发其源码。
- 对 CC0/MIT 双许可的 prompts.chat：只参考公开模板的常见组成方式，不复制其提示词内容。
- 对未核实到开放许可的既有官方文档：保留原链接与既有概括，不改写为长摘录，不用作这次新增条目的来源；如后续收到权利人要求，可从分发版本移除该链接与对应引用。
- 若你计划再分发或修改本资料库，请同时保留本说明与对应来源的许可信息。
