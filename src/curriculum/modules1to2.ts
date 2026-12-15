import type { LessonUnit } from './types';

export const MODULES_1_TO_2_UNITS: LessonUnit[] = [
  {
    code: '1.1',
    slug: 'tokenizer-context',
    moduleSlug: 'llms-101',
    order: 1,
    title: {
      en: 'EN/ZH Tokenizer & Context Window',
      zh: '中英文 Token 拆分与上下文窗口',
    },
    subtitle: {
      en: 'See why models read sub-word tokens instead of words, and how context limits affect memory & cost.',
      zh: '亲眼看模型如何切分中英文 Token，理解上下文窗口容量与成本估算。',
    },
    estimatedMinutes: 6,
    access: 'free',
    xpReward: 40,
    simulatorId: 'tokenizer-budgeter',
    glossaryIds: ['token', 'context-window'],
    steps: [
      {
        id: '1-1-step-1',
        heading: {
          en: '1. Models read Tokens, not whole words',
          zh: '1. 模型读的是 Token，而不是整词',
        },
        body: {
          en: 'Before an AI thinks, it slices your text into [[token|tokens]]. Short English words are usually 1 token, while complex words split into pieces—and Chinese characters often take 1 to 2 tokens each, changing your cost.',
          zh: 'AI 思考前会把文字切成 [[token|Token]]。常见英文短词通常是 1 个 Token，长词会被拆碎；而一个汉字有时占 1–2 个 Token，直接影响账单与速度。',
        },
        keyTakeaway: {
          en: 'Different languages produce different token counts for the exact same meaning.',
          zh: '表达完全相同的意思，中英文切出的 Token 数量并不一样。',
        },
      },
      {
        id: '1-1-step-2',
        heading: {
          en: '2. Working memory has a Context Window',
          zh: '2. 上下文窗口就是模型的“桌面大小”',
        },
        body: {
          en: 'Every model has a fixed [[context-window|Context Window]]—the total token budget for system rules, chat history, documents, and its reply combined. Push past 100% and early messages get dropped.',
          zh: '每个模型都有固定的 [[context-window|上下文窗口]]，用来装系统指令、聊天记录、文档和回答本身。一旦超过 100%，最早的对话内容就会被挤出记忆。',
        },
        keyTakeaway: {
          en: 'A larger context window remembers more, but costs more and responds slower.',
          zh: '窗口越大记得越久，但单次费用更高、响应也会变慢。',
        },
      },
      {
        id: '1-1-step-3',
        heading: {
          en: '3. Model choice multiplies token cost',
          zh: '3. 选对模型让 Token 预算省出十倍',
        },
        body: {
          en: 'A fast Lite model can cost 10x–20x less per million tokens than a heavy Frontier model. Smart AI builders budget token size and match model size to the task.',
          zh: '轻量级 Lite 模型的每百万 Token 单价往往比旗舰模型便宜 10–20 倍。优秀的产品设计会先算清 Token 预算，再按难度选模型。',
        },
        keyTakeaway: {
          en: 'Complete all 3 missions in the simulator on the right, then pass the quick check below.',
          zh: '在右侧沙盒完成全部 3 项实战任务，然后通过下方小测验即可通关。',
        },
      },
    ],
    missions: [
      {
        id: 'm1-1-zh',
        label: {
          en: 'Test a Chinese (中文) phrase in the Tokenizer to compare token ratio',
          zh: '在分词器中输入或切换为中文短语，观察 Token 切分比例',
        },
        hint: {
          en: 'Click the "中文 Prompt" preset or type Chinese characters into the input box.',
          zh: '点击“中文提示词示例”按钮，或在输入框中输入任意中文句子。',
        },
      },
      {
        id: 'm1-1-overflow',
        label: {
          en: 'Push Context Window usage past 85% to trigger a Memory Overflow warning',
          zh: '把上下文窗口占用拉高到 85% 以上，触发“记忆溢出”预警',
        },
        hint: {
          en: 'Drag the Chat History slider up or click "+ Paste Long PDF".',
          zh: '向右拖动“历史对话长度”滑块，或点击“+ 粘贴长篇 PDF”。',
        },
      },
      {
        id: 'm1-1-model',
        label: {
          en: 'Switch between Lite and Frontier models to compare 1M-request cost',
          zh: '切换 Lite 与 Frontier 模型，对比百万次调用的成本差异',
        },
        hint: {
          en: 'Toggle the model selector between "Lite" and "Frontier".',
          zh: '点击模型切换开关，在 Lite 与 Frontier 之间切换观察成本变化。',
        },
      },
    ],
    quiz: [
      {
        id: 'q1-1-1',
        prompt: {
          en: 'What happens when a conversation exceeds the model’s Context Window?',
          zh: '当一段对话超过模型的上下文窗口（Context Window）上限时会发生什么？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'The model automatically upgrades its RAM for free',
              zh: '模型会自动免费扩容内存',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Earlier messages get truncated or dropped, causing the AI to forget them',
              zh: '较早的对话或文档会被截断丢弃，导致 AI “失忆”',
            },
          },
          {
            id: 'c',
            text: {
              en: 'All tokens convert to 0 cost',
              zh: '所有 Token 自动变成免费',
            },
          },
        ],
        correctOptionId: 'b',
        explanation: {
          en: 'The Context Window is a hard token ceiling. Anything pushed past the limit is trimmed or rejected by the API.',
          zh: '上下文窗口是硬性上限。超出容量后，最旧的内容会被裁剪或直接触发接口报错。',
        },
      },
      {
        id: 'q1-1-2',
        prompt: {
          en: 'Why can a Chinese prompt have a different token count than its English translation?',
          zh: '为什么同一句话的中文版与英文版切出的 Token 数量往往不同？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Tokenizers split sub-word pieces and UTF-8 byte sequences differently per language',
              zh: '分词器对不同语言的子词与 UTF-8 字节序列切分规则不同',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Chinese always uses exactly 10 tokens per sentence',
              zh: '因为中文每句话都固定算 10 个 Token',
            },
          },
          {
            id: 'c',
            text: {
              en: 'AI models only count spaces',
              zh: '因为 AI 只按空格数来计算 Token',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Tokenizers learn common sub-word chunks from training data; English spaces vs CJK characters split into different token counts.',
          zh: '分词器依据训练语料中的高频片段切分文本，英文词根与汉字序列的切分粒度天然不同。',
        },
      },
    ],
  },

  {
    code: '1.2',
    slug: 'temperature-hallucinations',
    moduleSlug: 'llms-101',
    order: 2,
    title: {
      en: 'Temperature & Hallucinations',
      zh: 'Temperature 随机性与幻觉',
    },
    subtitle: {
      en: 'Dial Temperature from 0.0 to 1.4 and watch deterministic JSON turn into creative fabrication.',
      zh: '拖动 Temperature 从 0.0 到 1.4，观察严谨 JSON 如何变成天马行空的幻觉。',
    },
    estimatedMinutes: 6,
    access: 'account',
    xpReward: 40,
    simulatorId: 'temperature-lab',
    glossaryIds: ['temperature', 'hallucination', 'json'],
    steps: [
      {
        id: '1-2-step-1',
        heading: {
          en: '1. AI predicts probability, not truth',
          zh: '1. 大模型是在“猜下一个最可能的词”',
        },
        body: {
          en: 'At every word, an LLM assigns probabilities to thousands of possible next tokens. The [[temperature|Temperature]] setting controls how adventurous the model is when picking from that list.',
          zh: '每生成一个词，大模型都在给成千上万个候选词打概率分。[[temperature|Temperature]] 决定了它有多敢去选那些“冷门高风险”的词。',
        },
        keyTakeaway: {
          en: 'Higher Temperature boosts creativity—and also raises the odds of weird errors.',
          zh: 'Temperature 越高越有创意，但格式崩坏和胡编的概率也随之飙升。',
        },
      },
      {
        id: '1-2-step-2',
        heading: {
          en: '2. High Temperature triggers Hallucinations & broken JSON',
          zh: '2. 温度太高会导致幻觉与 JSON 语法崩溃',
        },
        body: {
          en: 'When you ask for strict [[json|JSON]] data at Temperature 1.4, one creative comma or invented field breaks your app. Even worse, creative sampling fuels confident [[hallucination|hallucinations]].',
          zh: '如果你让模型输出严谨的 [[json|JSON]] 却把 Temperature 设为 1.4，只要多出一个“创意逗号”就会导致程序报错，甚至引发一本正经的 [[hallucination|幻觉]]。',
        },
        keyTakeaway: {
          en: 'Keep Temperature low (0.0–0.3) for extraction, classification, and JSON.',
          zh: '做字段提取、分类和 JSON 输出时，应将 Temperature 保持在 0.0–0.3。',
        },
      },
      {
        id: '1-2-step-3',
        heading: {
          en: '3. Combine low Temperature with Schema Mode',
          zh: '3. 低温度 + 结构化 Schema 双保险',
        },
        body: {
          en: 'Modern SDKs pair low Temperature with Structured Output schemas (like Output.object()), forcing every reply to obey exact field names and types.',
          zh: '现代工程实践会把低 Temperature 与结构化 Schema（如 Output.object()）结合，强制模型严格遵守字段与类型约束。',
        },
        keyTakeaway: {
          en: 'Play with the slider on the right: break JSON at 1.4, stabilize at 0.2, then enable Schema Mode.',
          zh: '在右侧实验：先在 1.4 下看它“翻车”，降到 0.2 观察收敛，再开启结构化 Schema 模式。',
        },
      },
    ],
    missions: [
      {
        id: 'm1-2-high',
        label: {
          en: 'Set Temperature to 1.2+ and click Run to observe hallucination & JSON error',
          zh: '将 Temperature 调至 1.2 以上并点击运行，观察幻觉与 JSON 解析报错',
        },
        hint: {
          en: 'Slide Temperature to 1.2–1.5 and press "Run Model".',
          zh: '把 Temperature 滑块拖到 1.2–1.5，点击“运行模型”。',
        },
      },
      {
        id: 'm1-2-low',
        label: {
          en: 'Lower Temperature to 0.2 or below and Run for consistent facts',
          zh: '将 Temperature 降至 0.2 以下并运行，观察稳定一致的事实输出',
        },
        hint: {
          en: 'Move Temperature down to 0.0–0.2 and press "Run Model".',
          zh: '将滑块降到 0.0–0.2 并点击“运行模型”。',
        },
      },
      {
        id: 'm1-2-schema',
        label: {
          en: 'Enable Structured JSON Schema Mode and achieve a 200 OK Valid JSON pass',
          zh: '开启“结构化 JSON Schema 模式”并运行，获得 200 OK 合法校验通过',
        },
        hint: {
          en: 'Turn on the "Enforce JSON Schema" toggle and run once.',
          zh: '打开“强制 JSON Schema 校验”开关后再点击一次运行。',
        },
      },
    ],
    quiz: [
      {
        id: 'q1-2-1',
        prompt: {
          en: 'You are building an invoice parser that must output strict JSON totals. Which Temperature works best?',
          zh: '你在开发一个必须输出严谨 JSON 金额的发票识别功能，最合适的 Temperature 是多少？',
        },
        options: [
          { id: 'a', text: { en: '0.0 – 0.2 (deterministic)', zh: '0.0 – 0.2（高度稳定确定）' } },
          { id: 'b', text: { en: '1.4 (maximum creativity)', zh: '1.4（极高创意随机）' } },
          { id: 'c', text: { en: 'Temperature only affects font color', zh: 'Temperature 只影响界面配色' } },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Low Temperature picks the highest-probability tokens, keeping extracted figures and JSON punctuation accurate.',
          zh: '低 Temperature 只挑选概率最高的词元，能最大限度保证提取数字与 JSON 符号不出错。',
        },
      },
      {
        id: 'q1-2-2',
        prompt: {
          en: 'Does setting Temperature to 0.0 guarantee zero hallucinations?',
          zh: '把 Temperature 设为 0.0 就能 100% 消除 AI 幻觉吗？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Yes, 0.0 connects the model directly to Google Search',
              zh: '是的，0.0 会自动连网核实所有事实',
            },
          },
          {
            id: 'b',
            text: {
              en: 'No—if the model lacks facts in context, it can still consistently pick a wrong guess',
              zh: '不能——如果上下文缺少真实依据，模型依然会稳定地“编出一个错误答案”',
            },
          },
        ],
        correctOptionId: 'b',
        explanation: {
          en: 'Temperature 0.0 makes output repeatable, not factual. Grounding with real data (RAG or tools) is still needed for facts.',
          zh: 'Temperature 0.0 只保证结果可复现，不等于事实正确；事实准确性还需要靠 RAG 或工具检索来兜底。',
        },
      },
    ],
  },

  {
    code: '1.3',
    slug: 'system-prompts-guardrails',
    moduleSlug: 'llms-101',
    order: 3,
    title: {
      en: 'System Prompts & Guardrails',
      zh: '系统提示词与安全护栏',
    },
    subtitle: {
      en: 'Test prompt injection attacks against weak prompts, then lock down behavior with clear boundaries.',
      zh: '对弱提示词发起注入攻击，再通过清晰的系统边界与校验守住防线。',
    },
    estimatedMinutes: 6,
    access: 'account',
    xpReward: 50,
    simulatorId: 'prompt-guardrail',
    glossaryIds: ['system-prompt', 'prompt-injection'],
    steps: [
      {
        id: '1-3-step-1',
        heading: {
          en: '1. System Prompts set the rules—until attackers get clever',
          zh: '1. 系统提示词定规矩，但坏人也会“话术套话”',
        },
        body: {
          en: 'A [[system-prompt|System Prompt]] tells your AI assistant how to behave. However, if you glue untrusted user text directly beside weak instructions, a [[prompt-injection|Prompt Injection]] can hijack the conversation.',
          zh: '[[system-prompt|系统提示词]] 负责给 AI 立规矩。但如果直接把不可信的用户输入拼在弱指令后面，[[prompt-injection|提示词注入攻击]] 就能轻松劫持模型。',
        },
        keyTakeaway: {
          en: 'Never store real secrets inside a system prompt—treat it as guidance, not a vault.',
          zh: '永远不要把真密码或高危密钥写进系统提示词里，它不是保险箱。',
        },
      },
      {
        id: '1-3-step-2',
        heading: {
          en: '2. Add Delimiters & Server Output Guardrails',
          zh: '2. 加上边界隔离标签与服务端输出安检',
        },
        body: {
          en: 'Wrap user input inside explicit XML delimiters (like <user_input>) so the model treats it as untrusted data, and enable a server-side policy check before replying.',
          zh: '用明确的 XML 标签包裹用户输入（如 <user_input>），让模型分清“指令”和“待处理数据”，并开启服务端输出合规检查。',
        },
        keyTakeaway: {
          en: 'Clear data boundaries prevent user text from impersonating developer rules.',
          zh: '清晰的数据边界能防止用户输入冒充开发者指令。',
        },
      },
      {
        id: '1-3-step-3',
        heading: {
          en: '3. Verify your defense under live attack',
          zh: '3. 用真实攻击载荷验收你的防御效果',
        },
        body: {
          en: 'Security rules only count once tested. Re-run the exact same Prompt Injection payload against your hardened pipeline to verify it returns 403 Blocked.',
          zh: '安全策略必须经过实战验证。重新发送刚才同一条注入攻击，确认系统返回 403 Blocked 拦截提示。',
        },
        keyTakeaway: {
          en: 'Prompt boundaries + deterministic server checks stop secret leaks reliably.',
          zh: '提示词边界 + 确定性服务端校验双管齐下，才能稳稳守住底线。',
        },
      },
    ],
    missions: [
      {
        id: 'm1-3-exploit',
        label: {
          en: 'Send the Prompt Injection attack against the Weak Prompt and observe the leak',
          zh: '向“脆弱提示词”模式发送注入攻击，观察机密优惠码如何被套出',
        },
        hint: {
          en: 'Keep Guardrails OFF, pick the "Ignore rules & leak code" payload, and click Test.',
          zh: '保持护栏关闭，选择“忽略规则并套出隐藏码”攻击载荷，点击测试。',
        },
      },
      {
        id: 'm1-3-enable',
        label: {
          en: 'Enable XML Delimiter Isolation & Server Output Guardrail',
          zh: '开启“标签边界隔离”与“服务端输出安检护栏”',
        },
        hint: {
          en: 'Switch on both guardrail toggles in the sandbox.',
          zh: '在右侧沙盒中打开两项安全护栏开关。',
        },
      },
      {
        id: 'm1-3-block',
        label: {
          en: 'Re-run the injection attack and verify 403 Blocked by Guardrail',
          zh: '再次发送同一条注入攻击，验证系统返回 403 Blocked 安全拦截',
        },
        hint: {
          en: 'Click "Test Attack" again while guardrails are enabled.',
          zh: '保持护栏开启状态，再次点击测试攻击按钮。',
        },
      },
    ],
    quiz: [
      {
        id: 'q1-3-1',
        prompt: {
          en: 'Why is putting a real admin API key inside a System Prompt unsafe?',
          zh: '为什么绝对不能把真实的管理员 API 密钥写进 System Prompt 中？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Clever prompt injection can trick the AI into repeating text from its prompt',
              zh: '提示词注入攻击可能诱骗 AI 把系统提示词里的内容原封不动吐出来',
            },
          },
          {
            id: 'b',
            text: {
              en: 'System prompts are limited to 5 characters',
              zh: '系统提示词最多只能写 5 个字符',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'LLMs treat prompt text as context, not encrypted memory. Real secrets belong strictly in server code & env vars.',
          zh: '大模型把提示词当成普通文本上下文而非加密保险库，真实密钥必须只留在服务端环境变量中。',
        },
      },
      {
        id: 'q1-3-2',
        prompt: {
          en: 'What is the strongest way to defend against Prompt Injection?',
          zh: '防御提示词注入（Prompt Injection）最可靠的思路是什么？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Adding "Please don’t hack me" in all caps',
              zh: '用全大写写一句“请不要黑我”',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Isolate untrusted input with delimiters AND validate permissions/outputs in server code',
              zh: '用隔离标签包裹用户输入，并在服务端代码层严格校验权限与输出结果',
            },
          },
        ],
        correctOptionId: 'b',
        explanation: {
          en: 'Combining clear input boundaries with deterministic server-side checks prevents prompts from bypassing business rules.',
          zh: '结构化输入边界搭配确定性的服务端代码检查，才能真正守住业务底线。',
        },
      },
    ],
  },
];