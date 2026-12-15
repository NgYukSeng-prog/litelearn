import type { LocalizedText } from '@/i18n/types';

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type AccessTier = 'free' | 'account' | 'paid';

export interface RoadmapUnit {
  code: string;
  slug: string;
  moduleSlug: string;
  order: number;
  title: LocalizedText;
  summary: LocalizedText;
  estimatedMinutes: number;
  access: AccessTier;
  simulatorId: string;
  xpReward: number;
}

export interface RoadmapModule {
  slug: string;
  level: DifficultyLevel;
  levelBadge: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  estimatedMinutes: number;
  accentTone: 'indigo' | 'emerald' | 'amber';
  units: RoadmapUnit[];
}

export const CURRICULUM_ROADMAP: RoadmapModule[] = [
  {
    slug: 'llms-101',
    level: 1,
    levelBadge: { en: 'Level 1 · Beginner', zh: '第 1 关 · 零基础入门' },
    title: {
      en: 'How LLMs Think & Fail',
      zh: '大模型如何思考与“翻车”',
    },
    subtitle: {
      en: 'Build an accurate mental model of tokens, randomness, and system rules before touching prompts or code.',
      zh: '在写任何提示词或代码前，先看懂 Token、随机性温度与系统指令护栏。',
    },
    estimatedMinutes: 18,
    accentTone: 'indigo',
    units: [
      {
        code: '1.1',
        slug: 'tokenizer-context',
        moduleSlug: 'llms-101',
        order: 1,
        title: {
          en: 'EN/ZH Tokenizer & Context Window',
          zh: '中英文 Token 拆分与上下文窗口',
        },
        summary: {
          en: 'See why models read sub-word tokens instead of words, and how context limits affect memory & cost.',
          zh: '亲眼看模型如何切分中英文 Token，理解上下文窗口容量与成本估算。',
        },
        estimatedMinutes: 6,
        access: 'free',
        simulatorId: 'tokenizer-budgeter',
        xpReward: 40,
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
        summary: {
          en: 'Dial Temperature from 0.0 to 1.4 and watch deterministic JSON turn into creative fabrication.',
          zh: '拖动 Temperature 从 0.0 到 1.4，观察严谨 JSON 如何变成天马行空的幻觉。',
        },
        estimatedMinutes: 6,
        access: 'account',
        simulatorId: 'temperature-lab',
        xpReward: 40,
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
        summary: {
          en: 'Test prompt injection attacks against weak prompts, then lock down behavior with clear boundaries.',
          zh: '对弱提示词发起注入攻击，再通过清晰的系统边界与校验守住防线。',
        },
        estimatedMinutes: 6,
        access: 'account',
        simulatorId: 'prompt-guardrail',
        xpReward: 50,
      },
    ],
  },
  {
    slug: 'servers-apis',
    level: 2,
    levelBadge: { en: 'Level 2 · Foundation', zh: '第 2 关 · 基础架构' },
    title: {
      en: 'Servers, Clients & APIs',
      zh: '服务器、客户端与 API 通信',
    },
    subtitle: {
      en: 'Understand what actually runs in the browser vs. on your server, and why you never trust the frontend.',
      zh: '分清浏览器与服务器的职责边界，理解为什么核心逻辑绝不能只放在前端。',
    },
    estimatedMinutes: 20,
    accentTone: 'emerald',
    units: [
      {
        code: '2.1',
        slug: 'http-status-codes',
        moduleSlug: 'servers-apis',
        order: 1,
        title: {
          en: 'What Is a Server / HTTP Status Codes',
          zh: '服务器是什么与 HTTP 状态码',
        },
        summary: {
          en: 'Send live GET and POST requests across the wire and decode 200 OK, 404, and 500 responses.',
          zh: '亲手发出 GET/POST 网络请求，读懂 200 OK、404 与 500 背后的真实含义。',
        },
        estimatedMinutes: 6,
        access: 'account',
        simulatorId: 'http-inspector',
        xpReward: 40,
      },
      {
        code: '2.2',
        slug: 'checkout-price-hack',
        moduleSlug: 'servers-apis',
        order: 2,
        title: {
          en: 'Frontend vs Backend Checkout Price Hack',
          zh: '前端改价漏洞与后端防篡改',
        },
        summary: {
          en: 'Edit a product price to $1 in browser DevTools and watch a proper server reject it with 400.',
          zh: '在浏览器开发工具把商品改成 $1，看严谨的后端如何用 400 错误拦截篡改。',
        },
        estimatedMinutes: 7,
        access: 'account',
        simulatorId: 'price-tamper',
        xpReward: 50,
      },
      {
        code: '2.3',
        slug: 'json-api-contracts',
        moduleSlug: 'servers-apis',
        order: 3,
        title: {
          en: 'JSON Payloads & API Contracts',
          zh: 'JSON 数据契约与接口校验',
        },
        summary: {
          en: 'Repair broken JSON syntax and missing schema fields to turn a 422 error into a clean 201 Created.',
          zh: '修复残缺 JSON 与缺失字段，将 422 校验失败变成标准的 201 Created。',
        },
        estimatedMinutes: 7,
        access: 'paid',
        simulatorId: 'json-contract',
        xpReward: 50,
      },
    ],
  },
  {
    slug: 'databases-rag',
    level: 3,
    levelBadge: { en: 'Level 3 · Intermediate', zh: '第 3 关 · 核心进阶' },
    title: {
      en: 'Databases, Vectors & RAG',
      zh: '数据库、向量检索与 RAG',
    },
    subtitle: {
      en: 'Give AI real memory—from structured SQL tables to semantic vector search and cited answers.',
      zh: '让 AI 拥有可靠记忆：从关系型 SQL 表到语义向量搜索与带引用回答。',
    },
    estimatedMinutes: 22,
    accentTone: 'amber',
    units: [
      {
        code: '3.1',
        slug: 'sql-tables-keys',
        moduleSlug: 'databases-rag',
        order: 1,
        title: {
          en: 'Visual SQL Tables & Foreign Keys',
          zh: '可视化 SQL 数据表与外键关联',
        },
        summary: {
          en: 'Query users and orders interactively, trace foreign-key links, and see why relational integrity matters.',
          zh: '交互式查询用户与订单表，追踪外键关系，看懂关系型数据库为何稳如磐石。',
        },
        estimatedMinutes: 7,
        access: 'account',
        simulatorId: 'sql-explorer',
        xpReward: 50,
      },
      {
        code: '3.2',
        slug: 'vectors-semantic-search',
        moduleSlug: 'databases-rag',
        order: 2,
        title: {
          en: '2D Semantic Space & Vector Search',
          zh: '二维语义空间与向量相似度',
        },
        summary: {
          en: 'Compare brittle keyword search against vector embeddings that match meaning across EN and 中文.',
          zh: '对比死板的关键词匹配与跨语言向量嵌入，直观看到“意思相近”如何被算出来。',
        },
        estimatedMinutes: 7,
        access: 'paid',
        simulatorId: 'vector-space',
        xpReward: 50,
      },
      {
        code: '3.3',
        slug: 'chunking-rag-pipeline',
        moduleSlug: 'databases-rag',
        order: 3,
        title: {
          en: 'Chunking, Top-K & Full RAG Pipeline',
          zh: '文档切块、Top-K 与完整 RAG 流水线',
        },
        summary: {
          en: 'Tune chunk sizes, inspect retrieved Top-K snippets, and toggle grounding to eliminate made-up facts.',
          zh: '调节文档切块大小与 Top-K 数量，开启上下文引用彻底消除胡编乱造。',
        },
        estimatedMinutes: 8,
        access: 'paid',
        simulatorId: 'rag-pipeline',
        xpReward: 60,
      },
    ],
  },
  {
    slug: 'mcp-agents',
    level: 4,
    levelBadge: { en: 'Level 4 · Intermediate', zh: '第 4 关 · 工具与智能体' },
    title: {
      en: 'MCP & AI Agents',
      zh: 'MCP 协议与 AI 智能体',
    },
    subtitle: {
      en: 'See how AI models discover external tools via Model Context Protocol, ask permission, and run safe loops.',
      zh: '拆解 Model Context Protocol 如何让 AI 安全连接工具、请求人类确认并执行多步推理。',
    },
    estimatedMinutes: 22,
    accentTone: 'indigo',
    units: [
      {
        code: '4.1',
        slug: 'mcp-handshake',
        moduleSlug: 'mcp-agents',
        order: 1,
        title: {
          en: 'MCP Architecture & tools/list Handshake',
          zh: 'MCP 架构与 tools/list 握手协议',
        },
        summary: {
          en: 'Inspect the live JSON-RPC initialize handshake and see how an AI Host discovers tools from an MCP Server.',
          zh: '观察真实的 JSON-RPC 初始化握手，看懂 AI 宿主如何向 MCP 服务器动态获取工具列表。',
        },
        estimatedMinutes: 7,
        access: 'account',
        simulatorId: 'mcp-handshake',
        xpReward: 50,
      },
      {
        code: '4.2',
        slug: 'mcp-tools-call-approval',
        moduleSlug: 'mcp-agents',
        order: 2,
        title: {
          en: 'MCP tools/call & Human Approval Gate',
          zh: 'MCP tools/call 调用与人工审批门',
        },
        summary: {
          en: 'Distinguish safe read-only calls from destructive writes, and enforce a human-in-the-loop approval prompt.',
          zh: '区分安全读取与高危写入操作，在真实执行前加装人工确认开关。',
        },
        estimatedMinutes: 7,
        access: 'paid',
        simulatorId: 'mcp-approval',
        xpReward: 60,
      },
      {
        code: '4.3',
        slug: 'agent-react-loop',
        moduleSlug: 'mcp-agents',
        order: 3,
        title: {
          en: 'Multi-Step Agent ReAct Loop & maxSteps',
          zh: '多步 Agent 循环与 maxSteps 熔断',
        },
        summary: {
          en: 'Trace Thought → Tool → Observation cycles and add a maxSteps circuit breaker to stop runaway loops.',
          zh: '追踪 思考 → 调工具 → 观察 结果闭环，并用 maxSteps 熔断器防止无限烧钱死循环。',
        },
        estimatedMinutes: 8,
        access: 'paid',
        simulatorId: 'agent-loop',
        xpReward: 60,
      },
    ],
  },
  {
    slug: 'security-ops',
    level: 5,
    levelBadge: { en: 'Level 5 · Advanced', zh: '第 5 关 · 安全与运维' },
    title: {
      en: 'Security, Auth & Ops',
      zh: '身份鉴权、安全防线与运维',
    },
    subtitle: {
      en: 'Protect real apps from leaked keys, cross-user data leaks, traffic spikes, and forged webhooks.',
      zh: '堵住真实上线最常踩的坑：密钥泄露、越权读库、接口刷爆与伪造回调。',
    },
    estimatedMinutes: 24,
    accentTone: 'emerald',
    units: [
      {
        code: '5.1',
        slug: 'auth-jwt-rls',
        moduleSlug: 'security-ops',
        order: 1,
        title: {
          en: 'Auth, JWT Decoder & RLS Inspector',
          zh: '身份认证、JWT 解码与 RLS 行级隔离',
        },
        summary: {
          en: 'Decode a JWT token, switch user sessions, and verify how Row-Level Security blocks cross-tenant reads.',
          zh: '实时解码 JWT 令牌、切换用户身份，测试行级安全策略如何拦住跨账号偷窥。',
        },
        estimatedMinutes: 8,
        access: 'paid',
        simulatorId: 'jwt-rls',
        xpReward: 60,
      },
      {
        code: '5.2',
        slug: 'rate-limits-caching-webhooks',
        moduleSlug: 'security-ops',
        order: 2,
        title: {
          en: 'Rate Limits 429, Caching & Webhook HMAC',
          zh: '限流 429、缓存命中与 Webhook 验签',
        },
        summary: {
          en: 'Simulate burst traffic triggering 429, slash latency with caching, and verify signed payment webhooks.',
          zh: '模拟突发流量触发 429 限流、开启缓存降延迟，并校验支付 Webhook 的 HMAC 签名。',
        },
        estimatedMinutes: 8,
        access: 'paid',
        simulatorId: 'ops-traffic',
        xpReward: 60,
      },
      {
        code: '5.3',
        slug: 'threat-modeling-secrets',
        moduleSlug: 'security-ops',
        order: 3,
        title: {
          en: 'Threat Modeling & .env / NEXT_PUBLIC_ Hygiene',
          zh: '威胁建模与 .env / NEXT_PUBLIC_ 密钥安全',
        },
        summary: {
          en: 'Audit a sample codebase to catch browser-exposed NEXT_PUBLIC_ secrets before attackers scrape them.',
          zh: '审计模拟项目配置，揪出误加 NEXT_PUBLIC_ 前缀而暴露在浏览器里的致命密钥。',
        },
        estimatedMinutes: 8,
        access: 'paid',
        simulatorId: 'secret-audit',
        xpReward: 70,
      },
    ],
  },
  {
    slug: 'capstone-architecture',
    level: 6,
    levelBadge: { en: 'Level 6 · Capstone', zh: '第 6 关 · 综合毕业实战' },
    title: {
      en: 'AI Economics & Full Architecture',
      zh: 'AI 成本经济学与全栈架构实战',
    },
    subtitle: {
      en: 'Design fast, profitable, production-ready AI + MCP systems and earn your LiteLearn Capstone Certificate.',
      zh: '掌握模型路由、SaaS 账本限额与全栈 AI + MCP 系统编排，赢取毕业认证证书。',
    },
    estimatedMinutes: 26,
    accentTone: 'amber',
    units: [
      {
        code: '6.1',
        slug: 'latency-cost-routing',
        moduleSlug: 'capstone-architecture',
        order: 1,
        title: {
          en: 'Latency, Cost & Model Routing Optimizer',
          zh: '延迟、成本与智能模型路由优化',
        },
        summary: {
          en: 'Route simple classification to fast lite models and reserve frontier models for hard reasoning.',
          zh: '把简单分流交给轻量高速模型，把复杂推理留给旗舰模型，兼顾体验与预算。',
        },
        estimatedMinutes: 8,
        access: 'paid',
        simulatorId: 'model-routing',
        xpReward: 70,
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
        summary: {
          en: 'Model margin per subscriber, spot heavy-user margin bleed, and configure atomic daily quota caps.',
          zh: '推演订阅用户毛利曲线，揪出高频重度用户亏损风险并配置原子级每日配额上限。',
        },
        estimatedMinutes: 8,
        access: 'paid',
        simulatorId: 'unit-economics',
        xpReward: 70,
      },
      {
        code: '6.3',
        slug: 'capstone-ai-mcp-composer',
        moduleSlug: 'capstone-architecture',
        order: 3,
        title: {
          en: 'Capstone Full-Stack AI + MCP Composer',
          zh: '毕业实战：全栈 AI + MCP 架构拼装',
        },
        summary: {
          en: 'Wire Frontend, Auth, API, RAG, MCP, and Model Gateway, survive live chaos tests, and unlock your certificate.',
          zh: '亲手连接前端、鉴权、API、RAG、MCP 与模型网关，通过压测与攻防演练领取证书。',
        },
        estimatedMinutes: 10,
        access: 'paid',
        simulatorId: 'capstone-composer',
        xpReward: 100,
      },
    ],
  },
];

export const GUEST_FREE_CODES = new Set(['1.1']);

export const ACCOUNT_STARTER_CODES = new Set([
  '1.1',
  '1.2',
  '1.3',
  '2.1',
  '2.2',
  '3.1',
  '4.1',
]);

export const FREE_PREVIEW_CODES = GUEST_FREE_CODES;

export function getAllRoadmapUnits(): RoadmapUnit[] {
  return CURRICULUM_ROADMAP.flatMap((mod) => mod.units);
}