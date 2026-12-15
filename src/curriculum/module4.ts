import type { LessonUnit } from './types';

export const MODULE_4_UNITS: LessonUnit[] = [
  {
    code: '4.1',
    slug: 'mcp-handshake',
    moduleSlug: 'mcp-agents',
    order: 1,
    title: {
      en: 'MCP Architecture & tools/list Handshake',
      zh: 'MCP 架构与 tools/list 握手协议',
    },
    subtitle: {
      en: 'See why MCP acts like USB-C for AI tools and inspect the live initialize & tools/list JSON-RPC handshake.',
      zh: '看懂为什么 MCP 是 AI 工具界的 USB-C 接口，亲手触发 initialize 与 tools/list 握手。',
    },
    estimatedMinutes: 7,
    access: 'account',
    xpReward: 50,
    simulatorId: 'mcp-handshake',
    glossaryIds: ['mcp', 'json', 'api'],
    steps: [
      {
        id: '4-1-step-1',
        heading: {
          en: '1. From M × N Spaghetti to "USB-C for AI"',
          zh: '1. 从 M × N 混乱连线到 AI 世界的“USB-C 接口”',
        },
        body: {
          en: 'Before [[mcp|MCP]], connecting 3 AI apps to 4 tools required 12 custom integrations. With MCP, every app speaks one open protocol—turning M × N chaos into M + N plug-and-play.',
          zh: '在 [[mcp|MCP]] 之前，3 个 AI 应用连 4 个工具需要写 12 套定制胶水代码；有了 MCP 标准协议后，只要两端都实现同一标准，复杂度瞬间从 M × N 降成 M + N。',
        },
        keyTakeaway: {
          en: 'Write an MCP tool server once and any MCP-compatible AI Host can use it.',
          zh: '工具只需按 MCP 封装一次，任何兼容 MCP 的 AI 客户端都能即插即用。',
        },
      },
      {
        id: '4-1-step-2',
        heading: {
          en: '2. Step 1 of Handshake: initialize',
          zh: '2. 握手第一步：initialize 能力协商',
        },
        body: {
          en: 'When an AI Host connects to an MCP Server, it sends a [[json|JSON]]-RPC "initialize" message declaring protocol version and asking what capabilities the server supports.',
          zh: 'AI 宿主连上 MCP 服务器时，首先发送一条 [[json|JSON]]-RPC initialize 消息，核对协议版本并询问服务端支持哪些能力。',
        },
        keyTakeaway: {
          en: 'Capability negotiation ensures both sides agree before calling any tools.',
          zh: '先握手确认版本与能力，才能安全进入后续调用。',
        },
      },
      {
        id: '4-1-step-3',
        heading: {
          en: '3. Step 2: tools/list discovers available tools',
          zh: '3. 握手第二步：tools/list 动态发现工具清单',
        },
        body: {
          en: 'Next, the Host sends "tools/list". The MCP Server replies with tool names, descriptions, and JSON input schemas so the AI knows exactly what parameters each tool expects.',
          zh: '紧接着宿主发送 tools/list，MCP 服务器返回每个工具的名称、用途说明与 JSON 参数结构，AI 就知道该怎么填参数了。',
        },
        keyTakeaway: {
          en: 'Dynamic discovery means you can add new tools without hardcoding them in the AI app.',
          zh: '动态发现机制让 AI 应用无需硬编码就能自动认出新加的工具。',
        },
      },
    ],
    missions: [
      {
        id: 'm4-1-usbc',
        label: {
          en: 'Switch the architecture view from "M × N Chaos" to "MCP Standard (M + N)"',
          zh: '将架构视图从“M × N 混乱连线”切换为“MCP 统一标准 (M + N)”',
        },
        hint: {
          en: 'Click "Switch to MCP Standard".',
          zh: '点击“切换为 MCP USB-C 标准”按钮。',
        },
      },
      {
        id: 'm4-1-init',
        label: {
          en: 'Send the JSON-RPC "initialize" handshake and verify 200 OK',
          zh: '发送 JSON-RPC initialize 握手请求并获得 200 OK 响应',
        },
        hint: {
          en: 'Click "1. Send initialize".',
          zh: '点击“1. 发送 initialize 握手”。',
        },
      },
      {
        id: 'm4-1-list',
        label: {
          en: 'Send "tools/list" to dynamically discover the 3 server tool schemas',
          zh: '发送 tools/list 请求，动态获取服务器暴露的 3 个工具描述',
        },
        hint: {
          en: 'Click "2. Send tools/list".',
          zh: '点击“2. 发送 tools/list 获取清单”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q4-1-1',
        prompt: {
          en: 'Why is MCP often described as "USB-C for AI tools"?',
          zh: '为什么大家常把 MCP 比喻成 AI 工具界的“USB-C 接口”？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'One standardized protocol lets any compatible AI Host plug into any MCP Server',
              zh: '因为一套统一标准能让任何兼容 AI 客户端即插即用各类工具服务端',
            },
          },
          {
            id: 'b',
            text: {
              en: 'It charges your laptop battery faster',
              zh: '因为它能给笔记本电脑快充',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'MCP replaces bespoke per-app connectors with a single shared JSON-RPC standard.',
          zh: 'MCP 用统一的 JSON-RPC 规范取代了为每个应用单独写一套对接代码的重复劳动。',
        },
      },
      {
        id: 'q4-1-2',
        prompt: {
          en: 'What does the MCP "tools/list" method return to the AI Host?',
          zh: 'MCP 的 tools/list 方法会向 AI 宿主返回什么信息？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Tool names, descriptions, and expected JSON parameter schemas',
              zh: '可用工具的名称、功能描述以及所需的 JSON 参数结构',
            },
          },
          {
            id: 'b',
            text: {
              en: 'All users’ plaintext passwords',
              zh: '所有用户的明文密码',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'The model reads tool names, descriptions, and input schemas from tools/list to decide how to call them.',
          zh: '大模型通过读取 tools/list 返回的名称、说明和参数契约，来判断何时及如何调用工具。',
        },
      },
    ],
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
    subtitle: {
      en: 'Distinguish safe read-only calls from destructive writes, and enforce a human-in-the-loop approval prompt.',
      zh: '区分安全读取与高危写入操作，在真实执行前加装人工确认开关。',
    },
    estimatedMinutes: 7,
    access: 'paid',
    xpReward: 60,
    simulatorId: 'mcp-approval',
    glossaryIds: ['mcp', 'json'],
    steps: [
      {
        id: '4-2-step-1',
        heading: {
          en: '1. Read-only tools can run automatically',
          zh: '1. 安全只读工具（Read-Only）可直接自动执行',
        },
        body: {
          en: 'When the AI sends [[mcp|MCP]] "tools/call" for a harmless read like calendar.list, nothing changes in your database—so running automatically feels fast and natural.',
          zh: '当 AI 通过 [[mcp|MCP]] 的 tools/call 调用 calendar.list 等无害只读工具时，不会篡改数据，因此可以直接自动放行以保证流畅体验。',
        },
        keyTakeaway: {
          en: 'Separate read tools from write/destructive tools in your MCP server.',
          zh: '在设计 MCP 工具时，务必明确区分“只读查询”与“写入/外发动作”。',
        },
      },
      {
        id: '4-2-step-2',
        heading: {
          en: '2. High-risk actions need a Human Approval Gate',
          zh: '2. 高危写入或外发操作必须加装“人工审批门”',
        },
        body: {
          en: 'Sending an email to 500 customers or deleting a record cannot be undone. Enable the Human Approval Gate so the host pauses before executing sensitive tools.',
          zh: '群发邮件、退款或删库等动作一旦执行无法撤回。开启人工审批门，让系统在执行敏感工具前先暂停弹窗确认。',
        },
        keyTakeaway: {
          en: 'Never give an autonomous model unguarded write/delete/payment permissions.',
          zh: '永远不要把无确认门槛的删改或资金权限直接交给模型自主触发。',
        },
      },
      {
        id: '4-2-step-3',
        heading: {
          en: '3. Inspect args, then Approve or Reject',
          zh: '3. 核对参数后再点击“批准”或“拒绝”',
        },
        body: {
          en: 'Trigger email.send, review the exact JSON arguments the AI proposed, and click Approve & Execute to complete the gated call safely.',
          zh: '触发 email.send，核对 AI 拟定发送的 JSON 收件人与正文参数，然后点击“批准执行”安全完成闭环。',
        },
        keyTakeaway: {
          en: 'Human-in-the-loop keeps AI helpful while keeping humans accountable.',
          zh: '人机协同确认机制既保留了 AI 的效率，又守住了最终控制权。',
        },
      },
    ],
    missions: [
      {
        id: 'm4-2-read',
        label: {
          en: 'Execute safe read-only tools/call (calendar.list) → observe immediate 200 OK',
          zh: '调用只读工具 calendar.list → 观察即时 200 OK 执行结果',
        },
        hint: {
          en: 'Select "calendar.list (Read)" and click Run tools/call.',
          zh: '选择 calendar.list (只读) 并点击“发起 tools/call”。',
        },
      },
      {
        id: 'm4-2-gate',
        label: {
          en: 'Enable the Human Approval Gate for write tools',
          zh: '开启写入/外发工具的“人工审批确认门”开关',
        },
        hint: {
          en: 'Check "Require Human Approval for write tools".',
          zh: '勾选“高危写入操作需人工确认”。',
        },
      },
      {
        id: 'm4-2-approve',
        label: {
          en: 'Trigger email.send, inspect the payload, and Approve & Execute',
          zh: '发起 email.send 调用，查看待审参数后点击“批准并执行”',
        },
        hint: {
          en: 'Select "email.send (Write)", click Run tools/call, then click Approve.',
          zh: '选择 email.send (写入) 点击发起调用，然后在审批卡片中点击“批准执行”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q4-2-1',
        prompt: {
          en: 'Which MCP tool should ALWAYS pause for human confirmation before running?',
          zh: '以下哪类 MCP 工具在执行前最应该强制暂停等待人工确认？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'refund_customer_payment or delete_database_rows',
              zh: '发起客户退款或删除数据库记录等不可逆写操作',
            },
          },
          {
            id: 'b',
            text: {
              en: 'get_current_weather',
              zh: '查询当前天气',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Irreversible financial, external messaging, or destructive actions require human-in-the-loop approval.',
          zh: '涉及资金、对外发信或不可逆删除的写操作必须有人工确认把关。',
        },
      },
      {
        id: 'q4-2-2',
        prompt: {
          en: 'Why should the approval prompt display the exact JSON arguments proposed by the AI?',
          zh: '为什么审批弹窗里应该清晰展示 AI 即将传入的 JSON 参数？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'So the human can catch wrong recipients, amounts, or injected parameters before execution',
              zh: '方便人在放行前一眼揪出填错的收件人、金额或被注入篡改的参数',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Because JSON makes the screen brighter',
              zh: '因为 JSON 能让屏幕更亮',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Reviewing concrete arguments lets humans spot hallucinations or prompt-injected values before damage occurs.',
          zh: '审核具体参数值能在动作真正发生前拦下幻觉填错或恶意注入的字段。',
        },
      },
    ],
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
    subtitle: {
      en: 'Trace Thought → Tool → Observation cycles and add a maxSteps circuit breaker to stop runaway loops.',
      zh: '追踪 思考 → 调工具 → 观察 结果闭环，并用 maxSteps 熔断器防止无限烧钱死循环。',
    },
    estimatedMinutes: 8,
    access: 'paid',
    xpReward: 60,
    simulatorId: 'agent-loop',
    glossaryIds: ['mcp', 'token'],
    steps: [
      {
        id: '4-3-step-1',
        heading: {
          en: '1. Agents loop: Thought → Tool → Observation',
          zh: '1. 智能体的核心循环：思考 → 调工具 → 观察结果',
        },
        body: {
          en: 'Unlike a one-shot chat reply, an AI Agent runs a loop—thinking, calling a tool, reading the observation, and deciding what to do next. Without a cap, a confused tool can trap it forever!',
          zh: '不同于单轮对话，AI Agent 会不断执行“思考 → 调工具 → 看结果”循环。如果某工具一直返回空结果又没设步数上限，Agent 就会陷入烧钱死循环！',
        },
        keyTakeaway: {
          en: 'Every extra agent step re-sends full context—multiplying token bills fast.',
          zh: 'Agent 每多走一步都会把历史上下文重新发给模型，Token 账单呈指数增长。',
        },
      },
      {
        id: '4-3-step-2',
        heading: {
          en: '2. Add a maxSteps Circuit Breaker',
          zh: '2. 加装 maxSteps 步数上限熔断器',
        },
        body: {
          en: 'Production agent SDKs (like Vercel AI SDK’s stopWhen: stepCountIs(N)) enforce a strict step cap. Set maxSteps to 4 so runaway loops cannot drain your budget.',
          zh: '生产级智能体框架（如 Vercel AI SDK 的 stopWhen: stepCountIs(N)）都会强制设置步数上限。把 maxSteps 设为 4，彻底锁死失控预算。',
        },
        keyTakeaway: {
          en: 'Never ship an unbounded while(true) tool loop in production.',
          zh: '绝对不要在生产环境上线没有步数上限的 while(true) 工具循环。',
        },
      },
      {
        id: '4-3-step-3',
        heading: {
          en: '3. Watch graceful fallback save the user & wallet',
          zh: '3. 验收熔断后的优雅降级提示',
        },
        body: {
          en: 'Re-run the tricky search with maxSteps = 4. The agent halts cleanly at Step 4, spends pennies instead of dollars, and asks the user a helpful clarifying question.',
          zh: '保持 maxSteps = 4 再跑一次棘手任务，Agent 在第 4 步优雅熔断止损，只花几分钱并向用户礼貌反馈。',
        },
        keyTakeaway: {
          en: 'Good circuit breakers turn infinite crashes into predictable, cheap fallbacks.',
          zh: '优秀的熔断器能把无限死循环变成可控、低成本的优雅兜底。',
        },
      },
    ],
    missions: [
      {
        id: 'm4-3-runaway',
        label: {
          en: 'Run the Agent with maxSteps = Unlimited on a broken tool to see the runaway bill',
          zh: '在“无上限”模式下运行故障工具任务，目睹步数失控与账单飙升',
        },
        hint: {
          en: 'Keep maxSteps on "Unlimited" and click Run Agent.',
          zh: '保持步数上限为“无限制”，点击“启动 Agent”。',
        },
      },
      {
        id: 'm4-3-cap',
        label: {
          en: 'Set the maxSteps Circuit Breaker to 4',
          zh: '将 maxSteps 熔断器设置为 4 步',
        },
        hint: {
          en: 'Select "maxSteps = 4" in the Circuit Breaker control.',
          zh: '选择“maxSteps = 4”熔断选项。',
        },
      },
      {
        id: 'm4-3-safe',
        label: {
          en: 'Re-run the Agent and verify graceful stop at Step 4 ($0.04)',
          zh: '重新启动 Agent，验证其在第 4 步安全熔断且成本控制在 $0.04',
        },
        hint: {
          en: 'Click "Run Agent" with maxSteps = 4.',
          zh: '在 maxSteps = 4 状态下点击“启动 Agent”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q4-3-1',
        prompt: {
          en: 'Why does a 15-step runaway agent loop cost much more than 15x a single prompt?',
          zh: '为什么一个跑了 15 步的失控 Agent 成本往往远超单次对话的 15 倍？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Each step re-sends the growing conversation + tool observations, compounding input tokens',
              zh: '因为每走一步都要把越滚越大的历史对话和工具返回再发给模型，输入 Token 滚雪球式暴涨',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Because step 15 automatically buys a domain name',
              zh: '因为第 15 步会自动买一个域名',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Context grows every turn, so step 15 sends all previous thoughts and tool results again.',
          zh: '上下文每轮都在变长，第 15 步需要重复计费前面所有轮次的思考与工具返回内容。',
        },
      },
      {
        id: 'q4-3-2',
        prompt: {
          en: 'What should happen when an agent hits its maxSteps circuit breaker?',
          zh: '当 Agent 触发 maxSteps 步数熔断上限时，系统应该怎么处理？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Stop the loop and return a clear, polite summary or ask the user for clarification',
              zh: '立即停止循环，把已查到的阶段进展清晰告知用户或请求补充线索',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Reset the counter to 0 and loop forever',
              zh: '把计数器清零继续无限循环',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Graceful degradation protects your API budget and gives the user an honest next step.',
          zh: '优雅降级既保护了 API 预算，也能给用户体面的下一步指引。',
        },
      },
    ],
  },
];