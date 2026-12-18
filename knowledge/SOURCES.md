# 来源与引用（Sources）

本资料库整理自以下公开文档与社区资源。每条摘要为原创改写，原文档的版权归各自作者所有。

## 官方文档

### s-openai-pe
- **OpenAI** — [Prompt engineering — OpenAI API Docs](https://platform.openai.com/docs/guides/prompt-engineering)
- 整理要点：Markdown 版抓自同路径 .md；要点：消息角色、# Identity/# Instructions/# Examples 结构、范例与上下文。文档版权归 OpenAI，此处仅作摘要引用。

### s-openai-cookbook-reliability
- **OpenAI Cookbook** — [Techniques to improve reliability](https://cookbook.openai.com/articles/techniques_to_improve_reliability)
- 整理要点：仓库许可 MIT（openai/openai-cookbook）。要点：拆分复杂任务、先推理再作答、自洽性多次采样。

### s-openai-gpt63
- **OpenAI** — [Using GPT-6.3 — Prompting best practices](https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra.md#prompting-best-practices)
- 整理要点：要点：编码的任务定义/测试验证/Markdown 规范；为他人写作时交代受众与目的；定义可判定的完成标准；迭代评测。原文为 Codex 场景下的系统提示词片段，这里只提炼其中可迁移的通用写法。

### s-anthropic-best
- **Anthropic** — [Prompting best practices — Claude Platform Docs](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- 整理要点：Markdown 版抓自同路径 .md。要点：清楚直接、补充动机、3–5 个相关多样示例、XML 标签、角色、长文放前问题放后、正向格式指示、迭代与评测。

### s-anthropic-overview
- **Anthropic** — [Prompt engineering overview — Claude Platform Docs](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)
- 整理要点：要点：开始改写前应有成功标准与可测试的方法。

### s-anthropic-metaprompt
- **Anthropic Cookbook** — [Metaprompt](https://github.com/anthropics/claude-cookbooks/blob/main/misc/metaprompt.ipynb)
- 整理要点：要点：先明确任务与输入变量再写提示词；示例展示了带规则、角色、输出结构与引用的提示词写法。仓库许可见 claude-cookbooks/LICENSE。

### s-google-gemini
- **Google AI for Developers** — [Prompt design strategies — Gemini API](https://ai.google.dev/gemini-api/docs/prompting-strategies)
- 整理要点：要点：清楚具体的指令、约束、输出格式、零样本/少样本、加背景、结构一致；推理模型通常自动内部思考。

### s-ms-learn
- **Microsoft Learn** — [Prompt engineering techniques — Microsoft Foundry](https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/prompt-engineering)
- 整理要点：要点：指令前置与首尾呼应、用语法/分隔符、拆解任务、给出结构、引用与依据、给模型“不知道”的出口、CoT 仅适用于非推理模型。

## 社区资源

### s-dair-tips
- **DAIR.AI · Prompt Engineering Guide** — [General Tips for Designing Prompts](https://www.promptingguide.ai/introduction/tips)
- 整理要点：要点：从简开始迭代、指令明确具体、避免含糊、说“要做什么”而非“不要做什么”。仓库许可 MIT。

### s-dair-zeroshot
- **DAIR.AI · Prompt Engineering Guide** — [Zero-Shot Prompting](https://www.promptingguide.ai/techniques/zeroshot)
- 整理要点：不给示例、直接下指令；零样本不够时改用少样本。

### s-dair-fewshot
- **DAIR.AI · Prompt Engineering Guide** — [Few-Shot Prompting](https://www.promptingguide.ai/techniques/fewshot)
- 整理要点：要点：用示例让模型在上下文中学习；标签空间、输入分布与示例格式都重要。

### s-dair-cot
- **DAIR.AI · Prompt Engineering Guide** — [Chain-of-Thought Prompting](https://www.promptingguide.ai/techniques/cot)
- 整理要点：要点：Wei et al. 2022 的少样本思维链；Kojima et al. 2022 的零样本 CoT（Let's think step by step）。

### s-dair-selfconsistency
- **DAIR.AI · Prompt Engineering Guide** — [Self-Consistency](https://www.promptingguide.ai/techniques/consistency)
- 整理要点：要点：采样多条推理路径再取最一致的答案（Wang et al. 2022）。

### s-dair-chaining
- **DAIR.AI · Prompt Engineering Guide** — [Prompt Chaining](https://www.promptingguide.ai/techniques/prompt_chaining)
- 整理要点：要点：把复杂任务拆成子任务，上一步输出作为下一步输入，提高可控性与可调试性。

### s-dair-react
- **DAIR.AI · Prompt Engineering Guide** — [ReAct Prompting](https://www.promptingguide.ai/techniques/react)
- 整理要点：Yao et al. 2022：推理与行动交错，借助外部工具获取信息。

### s-fabric
- **Daniel Miessler · Fabric** — [Fabric — Patterns for AI (README)](https://github.com/danielmiessler/fabric)
- 整理要点：理念：把问题拆成小份，用可复用的「Patterns」逐个处理；把好用的提示词沉淀为可管理、可复用的模式。仓库许可 MIT。

### s-prompts-chat
- **prompts.chat (Awesome ChatGPT Prompts)** — [prompts.chat — open-source prompt library](https://github.com/f/prompts.chat)
- 整理要点：社区提示词库，展示了「角色 + 任务 + 约束 + 输出格式」的常见模板形态，用来印证本库的模式化做法；未直接复制其提示词正文。

## 许可说明

| 来源 | 许可 | 备注 |
|---|---|---|
| OpenAI Cookbook（`openai/openai-cookbook`） | MIT | 仅用于提炼方法要点；本库未复制其大段正文 |
| Anthropic Cookbook（`anthropics/claude-cookbooks`） | MIT | metaprompt 方法要点；未复制其提示词示例 |
| DAIR.AI Prompt Engineering Guide（`dair-ai/Prompt-Engineering-Guide`） | MIT | 技巧概念与要点；未复制正文 |
| Fabric（`danielmiessler/fabric`） | MIT | 仅引用「Patterns」理念 |
| OpenAI / Anthropic / Google / Microsoft 官方文档 | 各站条款，仅引用与摘要 | 作为方法来源；未复制大段正文 |
| prompts.chat（`f/prompts.chat`） | 源码 MIT；提示词内容为 CC0 1.0 | 仅参考常见模板形态；未复制提示词正文 |
