# 提示工程资料库（Principles / Patterns）

> 由公开资料整理而成；每条原则与技巧卡都在 `knowledge/patterns.json` 里带有来源 id，来源、许可证据与授权范围见 [SOURCES.md](SOURCES.md)。
> 本资料库为原创整理与改写（摘要 + 可复用的写法），不复制第三方文档正文。

共 12 条原则、8 个模式（含自动）、27 张技巧卡。

## 一、核心原则

| # | 原则 | 一句话 | 来源 |
|---|---|---|---|
| 1 | **清楚、直接、具体**（Be clear and specific） | 把目标、交付物、受众、格式与限制写明确；把“更好/简短/专业”换成可检验的标准。 | s-anthropic-best、s-openai-pe、s-google-gemini、s-dair-tips |
| 2 | **提供背景与动机**（Give context and motivation） | 解释“为什么”和“给谁用”，模型才能做出更有针对性的判断。 | s-anthropic-best、s-google-gemini |
| 3 | **用清晰的结构分隔内容**（Structure the prompt） | 用 Markdown 小节、分隔符或一致的 XML 标签区分指令、背景、示例与输入数据。 | s-openai-pe、s-anthropic-best、s-google-gemini、s-ms-learn |
| 4 | **用少量高质量示例示范**（Use a few good examples） | 3–5 个相关、有多样性且格式一致的输入→输出示例，往往比长篇解释更能稳定格式与语气。 | s-anthropic-best、s-openai-pe、s-google-gemini、s-dair-fewshot |
| 5 | **复杂任务给足思考空间**（Give room to think on hard tasks） | 拆解步骤、先列依据再作答；但具备内部思考的推理模型通常不需要被强行要求展示思维链。 | s-openai-cookbook-reliability、s-dair-cot、s-ms-learn、s-google-gemini |
| 6 | **有依据、可核对**（Ground and make verifiable） | 引用来源、标注不确定、给模型“不知道”的出口，减少编造。 | s-ms-learn、s-google-gemini、s-anthropic-best |
| 7 | **把输出格式说死**（Specify the output） | 明确格式、长度、顺序与语气；用正向描述代替大量“不要”。 | s-anthropic-best、s-google-gemini、s-ms-learn |
| 8 | **定义成功标准并迭代**（Define success and iterate） | 先定义可检查的成功标准，用代表性样例对比每次改动；提示工程是迭代过程。 | s-anthropic-overview、s-openai-gpt63、s-google-gemini |
| 9 | **把好用的写法沉淀为可复用的模式**（Turn good prompts into reusable patterns） | 好提示词往往是「模式」：明确角色、任务、约束与输出格式。把有效的写法保存下来、按场景复用并迭代，比每次从零写起更稳定。 | s-fabric、s-prompts-chat、s-anthropic-overview |
| 10 | **给模型合适的角色或视角**（Give the model a role or perspective） | 需要特定专业视角或表达口吻时，用清晰的角色设定帮助模型聚焦；角色是提示词的一部分，不能替代具体任务、事实与约束。 | s-gemini-cookbook-prompting、s-openai-cookbook-practical、s-ms-genai-fundamentals |
| 11 | **复杂问题拆小，再由易到难求解**（Break hard problems into easier steps） | 把多步任务拆成可检查的子问题或子步骤；需要时从更简单的先导问题开始，再把每一步的结果带入下一步，最后综合出答案。 | s-ms-genai-advanced、s-openai-cookbook-reliability、s-dair-chaining |
| 12 | **先出初稿，再按标准自评修订**（Draft, critique, then revise） | 对质量要求较高的产出，先按标准审查初稿或给出反馈，再根据不足修订；把检查标准写清楚，避免只做没有依据的空泛夸奖。 | s-ms-genai-advanced、s-gemini-cookbook-prompting |

## 二、模式（Modes）

「优化提示词」按模式改写草稿；「自动」会先对草稿做意图路由，再套用对应模式的规则与技巧卡。

### auto · 自动

- **一句话**：按草稿意图自动选择最合适的模式
- **适用**：不确定选哪个时用它。
- **路由**：优先匹配明确的编辑指令与任务动作，再按中英文关键词信号评分；信号弱或并列时回退通用模式，用户手动选择始终优先。

### general · 通用

- **一句话**：日常请求：让任务更清楚、更完整
- **适用**：没有明显领域特征的请求；想把要求说清楚。
- **改写规则**：
  - 先写清任务目标与交付物：要产出什么、给谁看、用来做什么。
  - 把隐含要求写成明确约束：范围、长度、语言、格式、必须包含与不必包含的内容。
  - 用标题或小节组织：任务、背景、要求、输出格式；只保留真正有用的部分，不堆砌模板。
  - 把模糊的词换成可检验的标准（例如“简短”写成“不超过 200 字”）。
  - 缺少关键信息时用 `[请补充：…]` 占位，不要编造事实。
- **骨架示例**（不是照抄，按草稿意图选用）：

  ```text
  请完成：…
  
  背景：…
  
  要求：
  1. …
  2. …
  
  输出格式：…
  ```
- **相关技巧卡**：`clarity`、`context`、`structure`、`output-format`、`constraints`、`do-instead`、`give-an-out`、`iterative-eval`、`role-prompting`、`structured-input`、`self-refine`

### coding · 编码

- **一句话**：写代码、改 bug、加功能、重构、测试
- **适用**：涉及编写或修改代码、排查程序问题、运行测试等。
- **改写规则**：
  - 明确角色与任务边界：做什么、在哪个项目/技术栈里做、哪些地方不要动。
  - 给出环境与约束：语言或框架版本、运行命令、依赖限制、兼容性要求。
  - 说明验收方式：完成后要跑哪些测试或命令、如何确认完成；若失败需要报告什么。
  - 要求先定位原因再改，改动尽量小且可解释，列出改动点。
  - 指定输出：补丁或完整代码加简短说明；代码用 Markdown 围栏并标注语言，路径、函数名用反引号。
- **骨架示例**（不是照抄，按草稿意图选用）：

  ```text
  你是一名…工程师。
  
  任务：…
  
  环境：…
  
  要求：
  1. …
  2. …
  
  验收：…
  
  输出：…
  ```
- **相关技巧卡**：`role-prompting`、`context`、`constraints`、`tests-validation`、`output-format`、`examples`、`clarity`、`structured-input`、`self-refine`、`machine-readable-output`

### writing · 写作

- **一句话**：邮件、周报、文案、文章、润色改写
- **适用**：写给人看的文字：邮件、报告、文章、文案，或对已有文字润色、改写、总结。
- **改写规则**：
  - 明确受众、目的、发布渠道，以及读者读完后的反应或行动。
  - 指定语气与风格（正式、口语、克制、有温度…）与篇幅（字数或段数）。
  - 列出必须包含的信息，以及不应写进对外文本的内容（内部推理、未公开细节）。
  - 若为润色或改写：明确要保留的意思，以及要改的层面（结构、措辞、语气、长度）。
  - 指定输出格式（如主题/正文/结尾，或分段），避免不必要的 Markdown 格式。
- **骨架示例**（不是照抄，按草稿意图选用）：

  ```text
  请写…（文体）。
  
  读者：…
  目的：…
  语气：…
  篇幅：…
  
  必须包含：…
  不要包含：…
  
  输出格式：…
  ```
- **相关技巧卡**：`audience`、`context`、`output-format`、`do-instead`、`verbosity`、`clarity`、`examples`、`self-refine`

### analysis · 分析

- **一句话**：比较方案、推理决策、拆解原因
- **适用**：需要比较、评估、找原因、论证观点或做决策。
- **改写规则**：
  - 明确要回答的问题与交付物：结论、依据、建议，或方案对比表。
  - 列出已知条件、假设与约束；区分事实、推断和未知。
  - 要求给出关键判断依据；证据不足或无法确定时明确说明，而不是猜。
  - 重要事实结论就近标注来源；不确定时给出置信程度或还需补充的信息。
  - 对具备内部思考的推理模型，不必强行要求“一步一步思考”或展示思维链；需要可核查时，要求列出论证要点与前提即可。
- **骨架示例**（不是照抄，按草稿意图选用）：

  ```text
  请分析以下问题：…
  
  已知：…
  约束：…
  
  请给出：
  1. 明确结论
  2. 关键依据（逐条对应证据或假设）
  3. 风险、不确定性与另一种可能
  4. 建议的下一步
  ```
- **相关技巧卡**：`clarity`、`decomposition`、`assumptions`、`give-an-out`、`citations`、`self-consistency`、`chain-of-thought`、`least-to-most`、`structured-input`、`machine-readable-output`

### learning · 学习

- **一句话**：解释概念、入门、教学式讲解
- **适用**：想弄懂一个概念或原理，需要通俗讲解、例子或学习路径。
- **改写规则**：
  - 说明学习者当前水平（初学者/有基础）与目标：学完后能解释什么、能做什么。
  - 先用一句话给出核心定义，再逐层展开；配一个具体例子或生活化类比。
  - 控制篇幅与用词；列出常见误解与自检问题。
  - 可按“先直觉、后形式化”的顺序组织；标明必须先掌握的前置概念。
- **骨架示例**（不是照抄，按草稿意图选用）：

  ```text
  请用面向…的方式解释…。
  
  我的背景：…
  学完后我希望能够：…
  
  请包括：
  1. 一句话核心定义
  2. 一个贴近生活的例子或类比
  3. 分点展开的关键概念
  4. 常见误解
  5. 2–3 个自检问题（先不给答案）
  ```
- **相关技巧卡**：`audience`、`clarity`、`examples`、`output-format`、`decomposition`、`assumptions`、`generated-knowledge`、`least-to-most`、`self-refine`

### research · 调研

- **一句话**：查资料、要来源、做事实核查
- **适用**：需要调研、查最新信息、找来源或核实事实。
- **改写规则**：
  - 明确研究问题、范围、时间范围、地域与可信来源类型（官方、一手、权威媒体等）。
  - 区分来源事实与推断；关键事实就近标注来源（机构/标题/链接），不要把引用只堆在末尾。
  - 信息不足或来源互相冲突时明确说明；不要编造来源、数字或引文。
  - 给出建议的检索词或下一步查询，方便核对。
  - 若需要最新外部信息：写明可用的检索工具及其用法；没有联网工具时说明信息截止时间。
- **骨架示例**（不是照抄，按草稿意图选用）：

  ```text
  请就…做一次资料调研。
  
  范围：…
  时间范围：…
  可信来源：…
  
  请输出：
  1. 关键发现（每条就近注明来源）
  2. 有争议或不确定之处
  3. 还缺什么信息 / 建议检索词
  ```
- **相关技巧卡**：`citations`、`grounding`、`give-an-out`、`long-context`、`assumptions`、`output-format`、`iterative-eval`、`generated-knowledge`、`structured-input`、`machine-readable-output`

### creative · 创意

- **一句话**：起名、头脑风暴、文案创意、故事
- **适用**：想要点子、名字、标语、故事或设计方案。
- **改写规则**：
  - 说明用途、受众、品牌或语气调性，以及必须遵循或规避的元素。
  - 明确产出数量、各候选的方向差异（避免同义反复）以及评选标准。
  - 每个候选给出简短说明与可延展方向；避免陈词滥调。
  - 如需筛选：先给候选，再推荐 top N 并说明理由。
- **骨架示例**（不是照抄，按草稿意图选用）：

  ```text
  请为…提供 N 个…。
  
  用途：…
  受众：…
  调性：…
  避免：…
  
  每个候选包括：名称或点子 + 一句话说明 + 为什么适合。最后推荐 1 个并说明理由。
  ```
- **相关技巧卡**：`constraints`、`audience`、`context`、`examples`、`output-format`、`verbosity`、`generated-knowledge`、`self-refine`

## 三、技巧卡（Cards）

每张卡是「何时用 / 怎么改 / 骨架」，被选中的卡会被注入到改写请求的系统提示中。

### clarity · 清楚直接（Clear and direct）

- **何时用**：草稿含糊、太长、需要读者猜，或充满“更好/专业/简短”这类不可检验的词。
- **怎么做**：用直接祈使句写清目标、交付物、数量、长度与验收标准；把模糊形容词换成可检查的数字或示例；可自问：不了解背景的同事能否照做？
- **骨架**：

  ```text
  请完成…。
  - 输出：…
  - 长度：…
  - 必须包含：…
  ```
- **来源**：s-anthropic-best、s-openai-pe、s-google-gemini、s-dair-tips

### context · 补充背景与动机（Add context and motivation）

- **何时用**：任务依赖背景、受众或某种格式的理由；或者模型容易给出泛泛答案。
- **怎么做**：在任务后补 1–3 句背景：为什么做、给谁用、后续怎么用。解释限制的原因往往比只写“禁止”更有效。
- **骨架**：

  ```text
  背景：这份…将用于…，读者是…。因此需要…
  ```
- **来源**：s-anthropic-best、s-google-gemini、s-anthropic-metaprompt

### structure · 结构化分隔（Structure with headings or tags）

- **何时用**：提示词混合了指令、背景、示例与输入数据，容易让模型混淆层次。
- **怎么做**：用 Markdown 小节（如 # 任务 # 背景 # 输出格式）或一致的 XML 标签把各类内容分开；标签名简洁一致，同一提示词里只用一种风格。
- **骨架**：

  ```text
  # 任务
  …
  
  # 背景
  …
  
  # 输出格式
  …
  ```
- **来源**：s-openai-pe、s-anthropic-best、s-google-gemini、s-ms-learn

### output-format · 指定输出格式（Specify the output format）

- **何时用**：需要结构化结果（表格、列表、JSON、分段）、固定长度，或少见的排序。
- **怎么做**：写清格式、长度或字数、顺序与字段；可用示例或几十字的开头提示引导格式（“输出格式：- ”）。复杂 JSON 结构可直接给出 schema 或在提示里给一个例子。
- **骨架**：

  ```text
  输出格式：…（例如：3 条要点，每条不超过 30 字）
  ```
- **来源**：s-anthropic-best、s-google-gemini、s-ms-learn、s-dair-tips、s-openai-pe

### constraints · 明确约束与参数（Define constraints and parameters）

- **何时用**：结果容易被过度发挥，或对范围、风格、技术栈、禁止项有硬要求。
- **怎么做**：写出范围、边界、必须项与禁止项、环境限制；定义含糊术语与变量。约束要少而关键，互相不冲突。
- **骨架**：

  ```text
  约束：
  - 仅使用…
  - 不超过…
  - 必须…
  ```
- **来源**：s-google-gemini、s-ms-learn、s-anthropic-metaprompt

### examples · 给少量示例（Few-shot examples）

- **何时用**：格式、语气或分类标准用文字难以描述清楚，或历史输出格式不稳定。
- **怎么做**：给 3–5 个相关、有多样性且格式完全一致的输入→输出示例，用标签包起来让模型分清示例与真实输入。
- **骨架**：

  ```text
  <examples>
  <example>输入：…
  输出：…</example>
  …
  </examples>
  ```
- **来源**：s-anthropic-best、s-openai-pe、s-google-gemini、s-dair-fewshot

### role-prompting · 设定角色与视角（Assign a role）

- **何时用**：希望模型以某个专业身份、口吻或关注点来完成任务。
- **怎么做**：用一句话设定专业角色与职责，必要时补充它应该关注的评审标准或交付物；不必堆砌头衔。
- **骨架**：

  ```text
  你是一名…，负责…。请以…的视角完成…。
  ```
- **来源**：s-anthropic-best、s-openai-gpt63

### do-instead · 说“要做什么”而非“不要做什么”（Say what to do, not what not to do）

- **何时用**：草稿里全是“不要啰嗦”“别用 Markdown”“不要胡说”等否定指令。
- **怎么做**：把否定要求改写成对理想输出的正向描述，或直接给一个正例；例如用“请用连贯段落，每段 2–4 句”替代“不要用列表”。
- **骨架**：

  ```text
  请用连贯的段落作答，每段 2–4 句。
  ```
- **来源**：s-anthropic-best、s-dair-tips

### decomposition · 拆分子任务与步骤（Break the task into steps）

- **何时用**：任务复杂、多步骤或容易顾此失彼；一次直接给最终答案容易出错。
- **怎么做**：把任务拆成有序子步骤，写清每一步的输入、动作和产出；对复杂流程可先出大纲或计划再展开。
- **骨架**：

  ```text
  请按以下步骤完成：
  1. …
  2. …
  3. …
  每步给出简要结果。
  ```
- **来源**：s-openai-cookbook-reliability、s-ms-learn、s-dair-chaining

### chain-of-thought · 逐步推理（看模型类型）（Step-by-step reasoning (mind the model)）

- **何时用**：在非推理型模型上做算术、逻辑或常识推理；或希望看到推理过程便于检查。
- **怎么做**：可要求“逐步推理后给出最终答案”，或少样本示例里展示中间步骤。注意：具备内部思考的推理模型通常自动推理，强行要求展示思维链可能多余；此时改为要求列出关键前提与可核查的论证要点。
- **骨架**：

  ```text
  请先列出关键前提与论证步骤，再给出最终答案。
  ```
- **来源**：s-dair-cot、s-openai-cookbook-reliability、s-ms-learn、s-google-gemini

### self-consistency · 多次独立尝试取一致（Multiple attempts, consistent answer）

- **何时用**：答案唯一但容易算错或判断偏差的任务（数值、逻辑、分类）。
- **怎么做**：让模型用不同方法独立求解 2–3 次，再比较结果并采用最一致的答案；或分多次采样调用后投票。
- **骨架**：

  ```text
  请用两种不同方法独立求解本题，比较两者结果；若不一致，指出分歧并给出你认为正确的答案与依据。
  ```
- **来源**：s-dair-selfconsistency、s-openai-cookbook-reliability

### give-an-out · 给模型“不知道”的出口（Give the model an out）

- **何时用**：希望减少猜测或编造，特别是在资料问答、事实核查、检索类任务中。
- **怎么做**：明确当答案不在材料中或信息不足时该怎么回答（如“未找到”或“资料未提及”），并禁止杜撰。
- **骨架**：

  ```text
  如果资料中没有明确答案，请直接回答“未找到”，不要猜测。
  ```
- **来源**：s-ms-learn、s-google-gemini

### citations · 就近标注来源与证据（Inline sources and evidence）

- **何时用**：事实性回答、调研、需要让读者核对依据的场合。
- **怎么做**：要求在每个关键结论后就近给出引用（文档名、原文片段或链接），并让模型先摘录资料中的相关原句再回答；引用越靠近结论越能减少幻觉。
- **骨架**：

  ```text
  先在 <quote> 中摘录支持结论的原文，再写结论，并在每条事实后就近注明来源。
  ```
- **来源**：s-ms-learn、s-google-gemini、s-anthropic-best

### long-context · 长文档：资料在前，问题在后（Long context first, question last）

- **何时用**：需要把多份长文档、代码或数据交给模型再提问。
- **怎么做**：把长资料放在提示词前部，用标签分隔并附上标题或来源；把具体指令、问题放在最后，并用一句过渡句衔接（“基于以上资料…”）。
- **骨架**：

  ```text
  <documents>
  <document title="…">…</document>
  </documents>
  
  基于以上资料，请回答：…
  ```
- **来源**：s-anthropic-best、s-google-gemini

### prompt-chaining · 生成→审查→改进（Draft, review, refine）

- **何时用**：需要较高质量或可检查的产出；或者模型一次生成容易遗漏要点。
- **怎么做**：把工作拆成阶段：先产出初稿，再按明确标准审查并列出问题，最后据此改进；在同一个提示里也可以要求模型先自评再修订。
- **骨架**：

  ```text
  先给出…的初稿；然后逐项对照以下标准检查并列出问题；最后给出改进后的版本。
  标准：…
  ```
- **来源**：s-anthropic-best、s-dair-chaining

### iterative-eval · 定义成功标准并迭代评测（Define success and iterate）

- **何时用**：准备反复调整提示词或用于生产，而不只是临时一问。
- **怎么做**：在提示词里写明“什么算成功”的可检查标准；准备几个有代表性的输入（含边界情况），每次只改一处并对比结果。
- **骨架**：

  ```text
  这次输出应满足：…（可逐项检查）。请对照这些标准检查你的答案后再给出最终结果。
  ```
- **来源**：s-anthropic-overview、s-openai-gpt63、s-google-gemini

### tests-validation · 验收与自测（Tests and validation）

- **何时用**：编码或可自动验证的任务。
- **怎么做**：指定要运行的测试或检查命令、期望看到的结果，以及失败时如何报告；要求完成前自测，验证补丁确实生效，不要只凭“看起来对了”。
- **骨架**：

  ```text
  完成后请运行 `…` 并贴出结果；如失败，请说明原因并继续修复，不要声称已完成。
  ```
- **来源**：s-openai-gpt63、s-openai-cookbook-reliability

### audience · 明确受众与目的（Name the audience and purpose）

- **何时用**：写给人看的文字：邮件、报告、科普、客户回复，或任何会因读者不同而改变写法的内容。
- **怎么做**：写明读者是谁、他们已知道什么、读完应理解什么或采取什么行动；以此决定深度、用词与语气。区分帮助写作的内部背景与真正应该写给受众的内容。
- **骨架**：

  ```text
  读者：…（他们的背景：…）。读完后他们需要：…
  ```
- **来源**：s-openai-gpt63、s-anthropic-best、s-anthropic-metaprompt

### assumptions · 显式写出假设与未知（State assumptions and unknowns）

- **何时用**：信息不完整、结论依赖前提，或需要防止模型擅自脑补。
- **怎么做**：让模型先列出所依据的假设，把缺少的信息用占位符标出，区分事实与推断；关键未知会影响结论时明确提醒。
- **骨架**：

  ```text
  已知：…
  假设：…
  未知（若影响结论请指出）：…
  ```
- **来源**：s-ms-learn、s-anthropic-best、s-google-gemini

### prefill-cue · 用开头提示引导格式（Prime the output）

- **何时用**：模型总是不按要求格式输出，或需要它直接续写某个结构。
- **怎么做**：在提示词末尾给出输出开头（如“要点：\n- ”或“一、引言”）或直接给一个期望输出的简短示例，让模型顺着格式续写；结合“只输出…”效果更稳。
- **骨架**：

  ```text
  请只输出以下格式：
  要点：
  - 
  ```
- **来源**：s-ms-learn、s-google-gemini

### verbosity · 控制详略（Control verbosity）

- **何时用**：输出太长、太短或风格不当；或不确定模型默认会写多长。
- **怎么做**：明确字数、要点数量、是否需要总结；若希望自然可读，说明使用连贯段落与适度格式，而不是简单写“简短一点”。
- **骨架**：

  ```text
  篇幅：正文不超过 300 字，用完整段落书写，不用列表与加粗。
  ```
- **来源**：s-anthropic-best、s-google-gemini

### grounding · 以资料为准，不凭记忆补（Ground answers in the provided material）

- **何时用**：用户给了资料、数据或文档，希望回答严格基于它们。
- **怎么做**：要求回答只依据提供的材料，材料里没有的就明确说没有，不要用常识或记忆补充。让回答和推理都以材料为唯一事实边界，并可要求先引用再作答。
- **骨架**：

  ```text
  只依据下方提供的材料回答；材料中没有写到的内容，请直接说明「材料未提及」，不要凭记忆或常识补充。
  ```
- **来源**：s-google-gemini、s-anthropic-best、s-ms-learn

### least-to-most · 由易到难拆解子问题（Least-to-most: easier subproblems first）

- **何时用**：问题较复杂，可以拆成前后依赖的小问题，或模型直接作答容易漏掉推理步骤。
- **怎么做**：先把大问题拆成由易到难的子问题，解决较容易的先导问题，再把前面得到的答案带入后续问题，逐步解决原问题。
- **骨架**：

  ```text
  请把下面的问题拆成由易到难的子问题：…
  先回答较简单的子问题，再基于前面的答案逐步回答后续问题，最后给出原问题的结论。
  ```
- **来源**：s-ms-genai-advanced

### generated-knowledge · 先列出相关知识再作答（Generate relevant knowledge first）

- **何时用**：回答依赖背景知识、专业概念或领域事实，直接作答容易空泛或遗漏要点。
- **怎么做**：先让模型列出回答问题所需的相关事实、概念和依据，再基于这些内容作答；不确定的信息明确标注，不要把生成的知识当作已验证事实。
- **骨架**：

  ```text
  先列出回答下面问题需要的关键知识与事实依据：…
  不确定之处请标注。
  然后仅基于上述内容回答问题：…
  ```
- **来源**：s-ms-genai-advanced

### self-refine · 自评再修订（Self-refine: critique then revise）

- **何时用**：产出需要较高的准确性、完整性或表达质量，值得按标准多检查一遍。
- **怎么做**：先给出初稿，再按明确的检查标准指出不足，最后依据点评修订；只修改有依据的问题，修订稿应完整可直接使用。
- **骨架**：

  ```text
  请先完成任务：…
  然后逐条对照以下标准检查初稿（可给初稿也可先产出初稿）：…
  指出不符合标准的地方，并在最后给出修订后的完整版本。
  ```
- **来源**：s-ms-genai-advanced、s-gemini-cookbook-prompting

### structured-input · 把资料排成模型好读的结构（Lay out reference data in a model-friendly structure）

- **何时用**：提示词里要附上清单、表格、记录或较长的参考资料。
- **怎么做**：根据资料特点选择简单列表、Markdown 表格、JSON 或分节文本；保持字段名与顺序一致，并把资料与任务指令明确分开，避免把多份材料糊成一段。
- **骨架**：

  ```text
  任务：…
  
  资料（字段：含义）：
  | 字段 | 含义 |
  |---|---|
  | … | … |
  
  只依据以上资料完成上述任务。
  ```
- **来源**：s-brex-guide、s-ms-genai-fundamentals

### machine-readable-output · 让输出便于程序读取（Make output machine-readable）

- **何时用**：结果要交给程序解析、入库或继续处理，而不只是给人看。
- **怎么做**：先确定字段名、类型、顺序、枚举和缺失值规则，再要求模型只按约定结构输出；尽量不夹杂解释性文字，并在提示词中说明输出会被程序直接消费。
- **骨架**：

  ```text
  只输出符合以下约定的 JSON，不要 Markdown 代码围栏或额外说明：
  {"field": "…", "items": [{"name": "string", "value": "number | null"}]}
  缺失的数值使用 null。
  ```
- **来源**：s-brex-guide、s-gemini-cookbook-prompting

## 四、内容边界与免责

- 本库只做「如何把提示词写清楚」的方法整理（结构、约束、示例、推理与核查等），不包含绕过安全限制、泄露系统提示、生成有害内容的技巧。
- 原则与技巧是通用起手式，不是对每个模型的最优结论。不同代际的模型（尤其具备内部思考的推理模型）需要不同的提示方式，请以自己的代表性样例验证效果。
- 模式与信号词是启发式的初稿助手；「自动」路由不保证最贴合，可随时手动改选。
- 资料库为原创摘要和改写；引用的事实与命名概念（如 Chain-of-Thought、Self-Consistency、ReAct、Prompt Chaining、Least-to-Most、Self-Refine）归原作者。完整来源、许可证据与授权范围见 [SOURCES.md](SOURCES.md)。
