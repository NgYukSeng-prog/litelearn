import type { LessonUnit } from './types';

export const MODULE_6_UNITS: LessonUnit[] = [
  {
    code: '6.1',
    slug: 'latency-cost-routing',
    moduleSlug: 'capstone-architecture',
    order: 1,
    title: {
      en: 'Latency, Cost & Model Routing Optimizer',
      zh: '延迟、成本与智能模型路由优化',
    },
    subtitle: {
      en: 'Route simple classification to fast lite models and reserve frontier models for hard reasoning.',
      zh: '把简单分流交给轻量高速模型，把复杂推理留给旗舰模型，兼顾体验与预算。',
    },
    estimatedMinutes: 8,
    access: 'paid',
    xpReward: 70,
    simulatorId: 'model-routing',
    glossaryIds: ['token', 'api'],
    steps: [
      {
        id: '6-1-step-1',
        heading: {
          en: '1. Sending every task to a Frontier model hurts speed & budget',
          zh: '1. 不分轻重全都调最贵模型，既慢又烧钱',
        },
        body: {
          en: '80% of real app traffic is simple tagging, translation, or routing. Sending all 1,000 requests to a heavy Frontier model wastes money and slows down every click.',
          zh: '真实应用里 80% 的请求只是简单打标签、分类或提取字段。如果把 1,000 次请求全都交给昂贵的旗舰模型，不仅账单翻倍，用户还要干等好几秒。',
        },
        keyTakeaway: {
          en: 'Baseline first: measure cost & latency before optimizing.',
          zh: '先测出基准成本与延迟，再动手做路由优化。',
        },
      },
      {
        id: '6-1-step-2',
        heading: {
          en: '2. Turn on a Smart Model Router',
          zh: '2. 开启智能模型路由器（Lite + Reasoning 分流）',
        },
        body: {
          en: 'A Model Router sends simple tasks to a fast Lite model (180ms, pennies per million tokens) and escalates only complex 20% reasoning tasks to Frontier.',
          zh: '模型路由器把 80% 简单任务分给高速 Lite 模型（180ms 响应、极低单价），只把 20% 复杂推理交给旗舰模型。',
        },
        keyTakeaway: {
          en: 'Use the smallest, fastest model that passes your accuracy evals.',
          zh: '在准确率达标的前提下，优先选用更小、更快的模型。',
        },
      },
      {
        id: '6-1-step-3',
        heading: {
          en: '3. Verify 70%+ savings & sub-second speed',
          zh: '3. 验收成本暴降 70%+ 与亚秒级响应',
        },
        body: {
          en: 'Re-run the 1,000-request simulation with Model Routing enabled and watch average latency plummet below 700ms while keeping quality high.',
          zh: '开启模型路由后再跑一次 1,000 次模拟流量，直观看到平均延迟跌破 700ms 且成本大降 70% 以上。',
        },
        keyTakeaway: {
          en: 'Smart routing lets you offer generous free tiers sustainably.',
          zh: '智能模型路由是让 AI 产品兼顾体验与毛利的关键杠杆。',
        },
      },
    ],
    missions: [
      {
        id: 'm6-1-baseline',
        label: {
          en: 'Run 1,000 requests with "All Frontier" to measure baseline cost ($30.00)',
          zh: '用“全量旗舰模型”跑完 1,000 次请求，测出基准成本 ($30.00)',
        },
        hint: {
          en: 'Keep Routing OFF and click "Simulate 1,000 Requests".',
          zh: '保持路由开关关闭，点击“模拟 1,000 次请求”。',
        },
      },
      {
        id: 'm6-1-router',
        label: {
          en: 'Enable Smart Model Router (80% Lite / 20% Reasoning)',
          zh: '开启“智能模型路由”（80% Lite + 20% Reasoning）',
        },
        hint: {
          en: 'Turn ON "Enable Smart Model Router".',
          zh: '打开“开启智能模型路由”开关。',
        },
      },
      {
        id: 'm6-1-optimize',
        label: {
          en: 'Re-run simulation and cut cost by >70% with sub-700ms avg latency',
          zh: '再次运行模拟，验证成本降低 70% 以上且平均延迟低于 700ms',
        },
        hint: {
          en: 'Click "Simulate 1,000 Requests" with Smart Router ON.',
          zh: '保持智能路由开启，再次点击“模拟 1,000 次请求”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q6-1-1',
        prompt: {
          en: 'Which tasks belong on a fast Lite model instead of an expensive Reasoning model?',
          zh: '以下哪类任务最适合交给轻量高速的 Lite 模型处理，而不必动用昂贵的深度推理模型？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Language detection, intent routing, and short FAQ classification',
              zh: '语言识别、意图分流以及简单的常见问答归类',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Everything must always use the slowest model',
              zh: '所有任务都必须用最慢的模型',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Classification and routing are ideal for Lite models, saving latency and budget.',
          zh: '分类、提取和分流任务由轻量模型处理既快又省钱。',
        },
      },
      {
        id: 'q6-1-2',
        prompt: {
          en: 'Why do production apps configure fallback models behind an AI Gateway?',
          zh: '为什么生产级应用常在 AI 网关层配置备用模型（Fallback）？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'To fail over automatically if the primary provider experiences an outage or 429 spike',
              zh: '当主模型服务商临时宕机或触发 429 限流高峰时，自动无缝切换保障可用性',
            },
          },
          {
            id: 'b',
            text: {
              en: 'To double every user’s wait time',
              zh: '为了让每位用户等待时间翻倍',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Multi-provider failover prevents single-vendor outages from taking your app offline.',
          zh: '多供应商自动故障转移能防止单一模型厂商故障拖垮整个产品。',
        },
      },
    ],
  },

  {
    code: '6.2',
    slug: 'saas-unit-economics',
    moduleSlug: 'capstone-architecture',
    order: 2,
    title: {
      en: 'SaaS AI Unit Economics & Quota Caps',
      zh: 'SaaS AI 单用户成本模型与配额熔断',
    },
    subtitle: {
      en: 'Model margin per subscriber, spot heavy-user margin bleed, and configure atomic daily quota caps.',
      zh: '推演订阅用户毛利曲线，揪出高频重度用户亏损风险并配置原子级每日配额上限。',
    },
    estimatedMinutes: 8,
    access: 'paid',
    xpReward: 70,
    simulatorId: 'unit-economics',
    glossaryIds: ['token', 'rate-limit'],
    steps: [
      {
        id: '6-2-step-1',
        heading: {
          en: '1. The "Unlimited AI" trap on a $12/mo plan',
          zh: '1. $12/月订阅制里的“无限次 AI”亏损陷阱',
        },
        body: {
          en: 'Unlike fixed CSS hosting, every AI question costs real money. Simulate a heavy user sending 300 un-capped requests/day on a $12/mo Pro plan and watch profit turn negative!',
          zh: '与静态网页托管不同，每一次 AI 对话都在消耗真实算力账单。模拟一位重度用户每天无限制提问 300 次，看 $12/月套餐如何瞬间亏穿毛利！',
        },
        keyTakeaway: {
          en: 'Uncapped "unlimited" AI plans let 2% of power users wipe out profit from everyone else.',
          zh: '不设上限的“无限畅用”会让 2% 的重度用户吃光全部利润。',
        },
      },
      {
        id: '6-2-step-2',
        heading: {
          en: '2. Atomic Daily Quotas + maxOutputTokens cap',
          zh: '2. 原子级每日配额 + maxOutputTokens 输出封顶',
        },
        body: {
          en: 'Combine an atomic PostgreSQL daily quota (e.g., 100/day for Pro) with maxOutputTokens = 350. Enable both protections now to bound worst-case monthly cost.',
          zh: '将 PostgreSQL 原子级每日配额（如 Pro 每日 100 次）与 maxOutputTokens = 350 结合，现在开启这两道成本锁。',
        },
        keyTakeaway: {
          en: 'Atomic DB increments prevent parallel tab clicks from racing past the daily cap.',
          zh: '数据库原子加一检查能防止并发连点绕过每日额度上限。',
        },
      },
      {
        id: '6-2-step-3',
        heading: {
          en: '3. Verify healthy Gross Margin at worst-case load',
          zh: '3. 在极限负载下验收健康的 SaaS 毛利率',
        },
        body: {
          en: 'Re-run the heavy-user stress test with Quota Cap + Output Cap active and confirm Gross Margin stays strongly positive (>70%).',
          zh: '开启两道锁后重跑重度用户压力测试，确认即使单人打满配额，平台毛利率依然稳稳守在 70% 以上。',
        },
        keyTakeaway: {
          en: 'Healthy unit economics keep your AI product alive and sustainable.',
          zh: '算清单位经济模型，AI 产品才能长久健康地运营下去。',
        },
      },
    ],
    missions: [
      {
        id: 'm6-2-bleed',
        label: {
          en: 'Simulate a Heavy User (300/day) with Unlimited Quota → observe negative margin',
          zh: '在“无配额上限”下模拟重度用户（300 次/天）→ 目睹单用户亏损',
        },
        hint: {
          en: 'Keep Caps OFF, choose "Heavy User (300/day)", and click Run Forecast.',
          zh: '保持保护开关关闭，选择“重度用户 (300 次/天)”并点击“运行测算”。',
        },
      },
      {
        id: 'm6-2-cap',
        label: {
          en: 'Enable Atomic Daily Quota Cap (100/day) & maxOutputTokens (350)',
          zh: '开启“原子级每日配额 (100/天)”与“maxOutputTokens (350)”限制',
        },
        hint: {
          en: 'Toggle both cost-cap switches ON.',
          zh: '打开两项成本上限保护开关。',
        },
      },
      {
        id: 'm6-2-margin',
        label: {
          en: 'Re-run stress test and achieve >70% protected Gross Margin',
          zh: '重新运行压力测算，验证毛利率恢复至 70% 以上',
        },
        hint: {
          en: 'Click "Run Forecast" with both caps enabled.',
          zh: '在两项保护开关均开启的状态下再次点击“运行测算”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q6-2-1',
        prompt: {
          en: 'Why must a daily AI Tutor quota increment atomically in NeonDB BEFORE calling Gemini?',
          zh: '为什么必须在调用 Gemini 之前，就在 NeonDB 中以原子操作扣减当日 AI 导师额度？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'So concurrent requests cannot race past the limit, and you only pay Gemini when allowed (refunding on error)',
              zh: '防止并发请求竞争绕过上限，确保只有拿到额度才放行调用（上游报错再回滚）',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Because SQL requires 100 tables to send text',
              zh: '因为发文本必须先建 100 张表',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Atomic INSERT ... ON CONFLICT ... WHERE count < limit stops race conditions cold.',
          zh: '原子级条件自增 SQL 能彻底堵死并发连刷漏洞，同时在模型报错时可安全回滚次数。',
        },
      },
      {
        id: 'q6-2-2',
        prompt: {
          en: 'How does capping maxOutputTokens (e.g., 350) improve both UX and SaaS margin?',
          zh: '限制 maxOutputTokens（例如 350）为什么既提升体验又保护利润？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Answers stay concise and fast, while worst-case output token spend is strictly bounded',
              zh: '回答更精炼迅速，同时彻底封死了单次超长输出造成的成本失控',
            },
          },
          {
            id: 'b',
            text: {
              en: 'It deletes all CSS styles',
              zh: '它会删掉所有页面样式',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Output tokens usually cost 3x–5x more than input tokens, so capping them directly protects margin.',
          zh: '输出 Token 单价通常是输入的 3–5 倍，限制输出上限能直接稳住成本。',
        },
      },
    ],
  },

  {
    code: '6.3',
    slug: 'capstone-ai-mcp-composer',
    moduleSlug: 'capstone-architecture',
    order: 3,
    title: {
      en: 'Capstone: Full-Stack AI + MCP Architecture Composer',
      zh: '毕业实战：全栈 AI + MCP 架构拼装与认证',
    },
    subtitle: {
      en: 'Wire all 6 stack layers, pass the 5-point Production Audit, and unlock your LiteLearn Capstone Certificate.',
      zh: '亲手配置 6 大全栈架构模块，通过 5 项生产级安全审计并领取专属毕业认证证书。',
    },
    estimatedMinutes: 10,
    access: 'paid',
    xpReward: 100,
    simulatorId: 'capstone-composer',
    glossaryIds: ['server', 'rag', 'mcp', 'rls', 'api-key'],
    steps: [
      {
        id: '6-3-step-1',
        heading: {
          en: '1. Configure all 6 Full-Stack Architecture Slots',
          zh: '1. 拼装现代 AI + MCP 全栈系统的 6 大核心槽位',
        },
        body: {
          en: 'Every real AI product connects 6 layers: Frontend, Auth + [[rls|RLS]], [[server|Server]] API + Quota, [[rag|RAG]] Knowledge, [[mcp|MCP]] Tools, and Model Gateway. Choose production-safe options for all 6 slots.',
          zh: '每个成熟的 AI 产品都由 6 层组成：前端、鉴权 + [[rls|RLS]]、[[server|服务端]] API + 配额、[[rag|RAG]] 知识库、[[mcp|MCP]] 工具与模型网关。为 6 个槽位选择生产级安全配置。',
        },
        keyTakeaway: {
          en: 'One weak link (like a browser-exposed key or unguarded tool) compromises the whole stack.',
          zh: '任何一层的短板（如前端暴露密钥或无门禁工具）都会拖垮整个系统安全。',
        },
      },
      {
        id: '6-3-step-2',
        heading: {
          en: '2. Pass the 5-Point Production Audit',
          zh: '2. 运行并全票通过 5 项生产级安全与成本审计',
        },
        body: {
          en: 'Run the deterministic 5-Point Production Audit checking Secret Hygiene, Auth & RLS, Cost/Quota Caps, Grounded RAG, and Safe MCP Approvals until all 5 turn green!',
          zh: '运行 5 项生产级审计，逐项核验密钥卫生、鉴权与隔离、配额保护、RAG 真实性以及 MCP 审批门，直到 5/5 全部亮绿灯！',
        },
        keyTakeaway: {
          en: 'Auditing architecture before launch catches costly mistakes early.',
          zh: '上线前做全栈架构审计，能把最昂贵的事故消灭在萌芽中。',
        },
      },
      {
        id: '6-3-step-3',
        heading: {
          en: '3. Launch & Claim Your LiteLearn Certificate',
          zh: '3. 正式发布并领取你的 LiteLearn 毕业认证证书',
        },
        body: {
          en: 'Once all 5 checks pass, click Launch & Issue Certificate to generate your verifiable LiteWork Group Capstone Certificate code!',
          zh: '5 项审计全部通过后，点击“正式上线并颁发证书”，立即生成可核验的 LiteWork Group 毕业认证编码！',
        },
        keyTakeaway: {
          en: 'You now possess the end-to-end mental model to design, inspect, and ship AI products.',
          zh: '至此，你已经掌握了设计、审查并交付现代 AI 产品的全栈底层心智模型。',
        },
      },
    ],
    missions: [
      {
        id: 'm6-3-wire',
        label: {
          en: 'Select production-ready configurations across all 6 architecture slots',
          zh: '为 6 个全栈架构槽位全部选配生产级安全方案',
        },
        hint: {
          en: 'Pick the secure option in each of the 6 slot selectors.',
          zh: '依次在 6 个槽位下拉框中选择安全合规的架构方案。',
        },
      },
      {
        id: 'm6-3-audit',
        label: {
          en: 'Run the 5-Point Production Audit and achieve 5 / 5 Passed',
          zh: '运行 5 项生产级审计并达到 5 / 5 全部通过',
        },
        hint: {
          en: 'Click "Run 5-Point Production Audit" once all 6 layers are configured safely.',
          zh: '配齐 6 层安全方案后点击“运行 5 项生产级审计”。',
        },
      },
      {
        id: 'm6-3-launch',
        label: {
          en: 'Click "Launch & Issue Certificate" to generate your verification code',
          zh: '点击“正式发布并领取证书”，生成专属核验编码',
        },
        hint: {
          en: 'Click "Launch & Issue Certificate" after passing 5 / 5.',
          zh: '审计 5 / 5 通过后点击“正式发布并领取证书”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q6-3-1',
        prompt: {
          en: 'In a secure AI + MCP web app, which layer holds GEMINI_API_KEY and enforces daily user quotas?',
          zh: '在安全的 AI + MCP 全栈应用中，哪一层负责保管 GEMINI_API_KEY 并执行每日配额限流？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'The Server API route (backed by NeonDB atomic quota checks)',
              zh: '服务端 API 路由（配合 NeonDB 原子配额扣减）',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Browser localStorage',
              zh: '浏览器前端 localStorage',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Secrets and quotas must always live on the server where users cannot inspect or bypass them.',
          zh: '密钥与配额必须由受控的服务端执行，防止前端被篡改或盗用。',
        },
      },
      {
        id: 'q6-3-2',
        prompt: {
          en: 'Which combination prevents both hallucinations AND runaway tool actions in an AI agent?',
          zh: '哪种组合能同时防住“事实幻觉”和“工具失控”？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Grounded RAG + MCP Human Approval Gate + maxSteps circuit breaker',
              zh: '有出处的 RAG 检索 + MCP 人工审批门 + maxSteps 步数熔断器',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Temperature 1.5 with unlimited loops',
              zh: '把 Temperature 拉到 1.5 并取消步数限制',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'RAG grounds knowledge, Approval Gates guard writes, and maxSteps caps execution.',
          zh: 'RAG 提供可信知识依据，审批门守住高危写入，maxSteps 限制运行上限。',
        },
      },
    ],
  },
];