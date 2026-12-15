import type { LocalizedText } from './types';

export const UI_COPY = {
  brand: {
    name: 'LiteLearn',
    studio: 'LiteWork Group',
    supportEmail: 'group.litework@gmail.com',
    tagline: {
      en: 'See how AI, Servers & MCP actually work—by playing with them.',
      zh: '动手玩懂 AI、服务器与 MCP——零基础也能看透底层逻辑。',
    } satisfies LocalizedText,
    footerSignature: {
      en: 'Crafted by LiteWork Group',
      zh: '由 LiteWork Group 倾心打造',
    } satisfies LocalizedText,
  },
  nav: {
    learningMap: { en: 'Learning Map', zh: '学习路线图' },
    pricing: { en: 'Pricing', zh: '方案定价' },
    about: { en: 'About Us', zh: '关于我们' },
    contact: { en: 'Contact Us', zh: '联系我们' },
    support: { en: 'Support', zh: '帮助与支持' },
    privacy: { en: 'Privacy', zh: '隐私政策' },
    terms: { en: 'Terms', zh: '服务条款' },
    startFree: { en: 'Start Free', zh: '免费试学' },
    themeLight: { en: 'Switch to Dark Mode', zh: '切换至深色模式' },
    themeDark: { en: 'Switch to Light Mode', zh: '切换至浅色模式' },
    menuOpen: { en: 'Open navigation menu', zh: '打开导航菜单' },
    menuClose: { en: 'Close navigation menu', zh: '关闭导航菜单' },
  },
  hero: {
    badge: {
      en: 'Free Interactive Previews · No Coding Required',
      zh: '免费互动试学 · 零代码基础',
    },
    headlinePrefix: {
      en: 'See how ',
      zh: '亲手玩透 ',
    },
    headlineAccent: {
      en: 'AI, Servers & MCP',
      zh: 'AI、服务器与 MCP',
    },
    headlineSuffix: {
      en: ' actually work—by playing with them.',
      zh: ' 的真实底层运转逻辑。',
    },
    subheadline: {
      en: 'Stop memorizing buzzwords from passive videos. Tweak live models, break a checkout API, and watch MCP tool calls travel across the wire—built for founders, PMs, students, and curious builders.',
      zh: '告别死记硬背与枯燥视频课。直接调参大模型、亲手测试改价漏洞、实时观察 MCP 工具调用流转——专为产品经理、创业者、学生与独立开发者打造。',
    },
    ctaPrimary: {
      en: 'Start Unit 1.1 Free →',
      zh: '免费试学第 1.1 单元 →',
    },
    ctaSecondary: {
      en: 'Explore the Tech Map',
      zh: '浏览技术路线图',
    },
    guestNote: {
      en: 'Unit 1.1 Free Trial · Sign in free to unlock 7 starter labs',
      zh: '第 1.1 单元免登录试学 · 免费登录后解锁 7 个入门实验',
    },
  },
  heroSandbox: {
    eyebrow: {
      en: 'LIVE HERO SANDBOX · TRY IN 3 SECONDS',
      zh: '实时互动沙盒 · 3 秒亲手体验',
    },
    title: {
      en: 'Ask AI via MCP',
      zh: '通过 MCP 向 AI 提问',
    },
    subtitle: {
      en: 'Click a prompt below and watch every packet cross the stack in real time.',
      zh: '点击下方指令，实时观察数据包如何穿过浏览器、服务器、大模型与 MCP 工具。',
    },
    reset: { en: 'Reset', zh: '重置' },
    idleStatus: { en: 'Ready', zh: '待命中' },
    runningStatus: { en: 'Tracing Packet…', zh: '数据包追踪中…' },
    doneStatus: { en: '200 OK · Complete', zh: '200 OK · 执行完成' },
    whatHappened: { en: 'What just happened?', zh: '刚才发生了什么？' },
    idleLog: {
      en: 'Pick a prompt above to trigger an end-to-end AI + MCP request.',
      zh: '点击上方任意按钮，触发一次完整的 AI + MCP 全链路请求。',
    },
    nodes: {
      browser: { en: 'Browser', zh: '浏览器前端' },
      api: { en: 'API Server', zh: 'API 服务器' },
      model: { en: 'AI Model', zh: 'AI 大模型' },
      mcp: { en: 'MCP Tool', zh: 'MCP 工具服务' },
      response: { en: 'Response', zh: '返回结果' },
    },
  },
  metrics: [
    {
      value: { en: '6 Levels', zh: '6 大进阶关卡' },
      label: { en: 'LLMs to Full Architecture', zh: '从大模型到全栈架构' },
    },
    {
      value: { en: '18 Demos', zh: '18 个互动实验' },
      label: { en: 'Unit 1.1 Trial + 7 Free Labs', zh: '1.1 免登录 + 7 个免费实验' },
    },
    {
      value: { en: 'EN / 中文', zh: '中英双语' },
      label: { en: 'Instant Zero-Reset Switching', zh: '随时切换不丢进度' },
    },
    {
      value: { en: 'AI Tutor', zh: '上下文导师' },
      label: { en: 'Reads Your Live Sandbox', zh: '实时看懂你的沙盒操作' },
    },
  ],
  map: {
    eyebrow: { en: 'INTERACTIVE TECH WORLD MAP', zh: '交互式技术世界地图' },
    title: {
      en: 'A clear path from your first token to production MCP.',
      zh: '从第一个 Token 到上线级 MCP 系统，一条清晰的进阶之路。',
    },
    subtitle: {
      en: 'Click any level node to inspect its 3 interactive labs. Try Unit 1.1 immediately—then sign in free to unlock 7 starter labs including MCP Handshake.',
      zh: '点击任意关卡节点即可预览内部 3 个互动实验。第 1.1 单元无需登录直接试玩，免费登录后解锁含 MCP 握手在内的 7 个入门实验。',
    },
    freeBadge: { en: 'Free Trial', zh: '免登录试学' },
    paidBadge: { en: 'Pro / Lifetime', zh: 'Pro / 终身版' },
    unitsLabel: { en: 'Units in this level', zh: '本关包含单元' },
    minUnit: { en: 'min', zh: '分钟' },
    xpLabel: { en: 'XP', zh: '经验值' },
    previewHint: {
      en: 'Unit 1.1 launches instantly without sign-in; sign in free to continue to Units 1.2–4.1.',
      zh: '第 1.1 单元支持免登录直接体验；免费登录后即可畅玩第 1.2–4.1 单元并保存 XP。',
    },
  },
  highlights: {
    eyebrow: { en: 'WHY LITELEARN CLICKS', zh: '为什么一玩就懂' },
    items: [
      {
        badge: { en: 'Active Manipulation', zh: '主动动手调参' },
        title: {
          en: 'Learn by tweaking, not passive watching.',
          zh: '靠亲手改参数学会，而不是盯着视频走神。',
        },
        body: {
          en: 'Every concept lives inside a miniature live system. Drag LLM Temperature until JSON breaks, intercept a $1 checkout hack on a simulated server, or inspect an MCP tools/call payload—and see cause and effect immediately.',
          zh: '每个知识点都封装在真实微缩系统里。亲自把 Temperature 拉高直到 JSON 报错、在模拟接口里抓出 $1 改价攻击、拆解 MCP 的 tools/call 请求体，所改即所得。',
        },
        chips: [
          { en: 'Live Event Log', zh: '实时底层日志' },
          { en: 'Auto-Checked Missions', zh: '任务自动判定' },
          { en: 'Zero Setup Needed', zh: '打开浏览器即玩' },
        ],
      },
      {
        badge: { en: 'Context-Aware Teaching', zh: '上下文感知教学' },
        title: {
          en: 'Built-in AI Tutor that sees your sandbox.',
          zh: '内置 AI 导师，实时看得见你沙盒里的每一步。',
        },
        body: {
          en: 'Never paste screenshots into another tab. When something fails—like a 422 JSON mismatch or runaway agent loop—LiteLearn’s Gemini tutor reads your active mission and live sandbox state and explains why in plain English or 简体中文.',
          zh: '不用再截图切窗口提问。当出现 422 校验失败或 Agent 死循环时，内置 Gemini 导师直接读取你的当前关卡与沙盒参数，用清晰的中英文指出问题根源。',
        },
        chips: [
          { en: 'Reads Active State', zh: '读取实时状态' },
          { en: 'Bilingual EN & 中文', zh: '支持双语追问' },
          { en: 'Guided Hints', zh: '启发式点拨' },
        ],
      },
    ],
  },
  outcomes: {
    eyebrow: { en: 'BUILT FOR REAL BUILDERS', zh: '专为真实角色打造' },
    title: {
      en: 'Mental models you can use in standups, specs, and launches.',
      zh: '学完立刻能用在需求评审、架构沟通与产品上线中。',
    },
    cards: [
      {
        role: { en: 'Product Manager', zh: '产品经理 / 项目负责人' },
        headline: {
          en: 'Scope AI features without guessing.',
          zh: '精准评估 AI 需求边界，不再盲目拍脑袋。',
        },
        points: [
          {
            en: 'Know when RAG beats fine-tuning—and why chunking affects answer quality.',
            zh: '分清何时该用 RAG 而不是微调，理解切片策略如何决定回答准确率。',
          },
          {
            en: 'Estimate token budgets, latency trade-offs, and daily quota costs accurately.',
            zh: '准确估算 Token 账单、响应延迟权衡与日配额成本上限。',
          },
        ],
      },
      {
        role: { en: 'Solo Builder / Vibe Coder', zh: '独立开发者 / AI 辅助编程者' },
        headline: {
          en: 'Ship safely beyond the first prototype.',
          zh: '让 AI 写出的原型真正具备上线级的安全与稳定性。',
        },
        points: [
          {
            en: 'Catch client-side price tampering, leaked NEXT_PUBLIC_ keys, and missing RLS.',
            zh: '一眼识破前端改价隐患、NEXT_PUBLIC_ 密钥泄露与缺失的 RLS 权限隔离。',
          },
          {
            en: 'Wire MCP tools with human approval gates and maxSteps loop protection.',
            zh: '为 MCP 工具接入人工确认门与 maxSteps 熔断保护，避免失控循环。',
          },
        ],
      },
      {
        role: { en: 'Curious Beginner', zh: '零基础跨界学习者' },
        headline: {
          en: 'Turn intimidating jargon into intuition.',
          zh: '把晦涩的技术黑话变成一看就懂的直觉画面。',
        },
        points: [
          {
            en: 'Touch HTTP, SQL, JWTs, Vectors, and MCP visually without writing syntax first.',
            zh: '无需先啃语法书，通过可视化沙盒直觉掌握 HTTP、SQL、JWT、向量与 MCP。',
          },
          {
            en: 'Switch seamlessly between English and 简体中文 at any step.',
            zh: '学习过程中随时一键切换中英文，在母语与国际术语间自由对照。',
          },
        ],
      },
    ],
  },
  pricing: {
    eyebrow: { en: 'SIMPLE, TRANSPARENT PRICING', zh: '清晰透明的定价方案' },
    title: {
      en: 'Try Unit 1.1 instantly. Free account unlocks 7 starter labs.',
      zh: '第 1.1 单元立即免登录试玩，免费账号解锁 7 个入门互动实验。',
    },
    subtitle: {
      en: 'No surprise auto-renewals on Lifetime. Global card, Apple Pay, and Google Pay ready.',
      zh: '终身版一次买断无续费套路，支持全球信用卡、Apple Pay 与 Google Pay。',
    },
    popularBadge: { en: 'Best Value', zh: '最划算推荐' },
    tiers: [
      {
        id: 'free',
        name: { en: 'Free Explorer', zh: '免费探索版' },
        price: { en: '$0', zh: '$0' },
        cadence: { en: 'forever', zh: '永久免费' },
        description: {
          en: 'Unit 1.1 Free Trial · 7 Free Units After Sign-In (including MCP Handshake).',
          zh: '第 1.1 单元免登录试学 · 免费登录后解锁 7 个入门实验（含 MCP 握手）。',
        },
        cta: { en: 'Start Unit 1.1 Free', zh: '试学第 1.1 单元' },
        features: [
          { en: 'Unit 1.1 without login + 7 free units after sign-in (1.1–4.1)', zh: '1.1 免登录试学 + 登录后畅玩 7 个入门实验（含 MCP）' },
          { en: 'Automatic local & cloud progress syncing', zh: '自动保存本地与云端学习进度' },
          { en: 'Full EN / 中文 instant switching & glossary tooltips', zh: '完整中英双语即时切换与术语卡片' },
          { en: '5 AI Tutor questions/day (with free account)', zh: '每日 5 次 AI 导师提问（需免费注册账号）' },
        ],
      },
      {
        id: 'lifetime',
        name: { en: 'Lifetime Builder', zh: '终身建造者版' },
        price: { en: '$49', zh: '$49' },
        cadence: { en: 'one-time', zh: '一次买断' },
        highlighted: true,
        description: {
          en: 'Unlock all 18 interactive labs across Levels 1–6 plus your Capstone Certificate.',
          zh: '永久解锁第 1–6 关全部 18 个互动实验室与毕业实战认证证书。',
        },
        cta: { en: 'Unlock Lifetime Access', zh: '解锁终身版权限' },
        features: [
          { en: 'All 18 interactive labs (Levels 1–6, zero locks)', zh: '第 1–6 关全部 18 个互动实验室无限畅玩' },
          { en: 'Module 6 Capstone Composer + Verified Certificate', zh: '第 6 关全栈架构实战 + 官方核验毕业证书' },
          { en: '40 context-aware AI Tutor questions/day', zh: '每日 40 次上下文感知 AI 导师问答' },
          { en: 'All future curriculum updates in Modules 1–6', zh: '免费获取后续课程内容与实验迭代更新' },
        ],
      },
      {
        id: 'pro',
        name: { en: 'Pro Monthly', zh: 'Pro 月度会员' },
        price: { en: '$12', zh: '$12' },
        cadence: { en: '/ month', zh: '/ 月' },
        description: {
          en: 'Flexible monthly access to all 18 labs and the highest daily AI Tutor allowance.',
          zh: '按月灵活订阅，解锁全部 18 个实验与最高每日 AI 导师配额。',
        },
        cta: { en: 'Choose Pro Monthly', zh: '选择月度会员' },
        features: [
          { en: 'All 18 interactive labs across Levels 1–6', zh: '解锁第 1–6 关全部 18 个互动实验室' },
          { en: '100 context-aware AI Tutor questions/day', zh: '每日高达 100 次上下文感知 AI 导师问答' },
          { en: 'Verified Capstone Certificate & JSON progress export', zh: '毕业认证证书与完整学习档案导出' },
          { en: 'Cancel anytime in one click from Settings', zh: '随时可在设置页一键取消，无捆绑合约' },
        ],
      },
    ],
    billingNote: {
      en: 'Billing supports Stripe & Lemon Squeezy (global tax/VAT compliant) for seamless worldwide checkout.',
      zh: '支付底层支持 Stripe 与 Lemon Squeezy（自动合规处理全球税费），安全可靠。',
    },
  },
  faq: {
    eyebrow: { en: 'FREQUENT QUESTIONS', zh: '常见问题解答' },
    title: {
      en: 'Everything you might wonder before starting.',
      zh: '开始学习前，你可能想了解的几个问题。',
    },
    items: [
      {
        q: {
          en: 'Do I need any programming or math background?',
          zh: '需要会写代码或懂高等数学吗？',
        },
        a: {
          en: 'No. LiteLearn is designed for non-coders, PMs, founders, students, and vibe coders. Every simulator uses visual sliders, clickable packets, and plain-language analogies first—while still showing real technical signals like 200 OK, JSON, SQL, and tools/call.',
          zh: '完全不需要。LiteLearn 专为零代码背景的产品经理、创业者、学生及 AI 辅助创作者设计。所有概念都先用直观滑块、动画数据包与白话类比讲透，同时保留 200 OK、JSON、SQL、tools/call 等真实工程信号。',
        },
      },
      {
        q: {
          en: 'How does switching between English and 简体中文 work?',
          zh: '中英文切换会重置我当前的实验或答题进度吗？',
        },
        a: {
          en: 'Click the EN | 中文 toggle in the top bar at any time. Every label, explanation, glossary tooltip, quiz, and simulator log updates immediately without resetting your sandbox state. Your AI Tutor also answers in your active language.',
          zh: '随时点击顶部栏的 EN | 中文 按钮即可瞬间切换。所有界面文案、术语解释、测试题与沙盒日志都会立即转换，完全不会丢失当前操作状态，内置 AI 导师也会自动切换对应语言回答。',
        },
      },
      {
        q: {
          en: 'Can I try LiteLearn without creating an account?',
          zh: '不注册账号可以直接试玩吗？',
        },
        a: {
          en: 'Unit 1.1 works immediately with no login required and saves your progress locally. Signing in with a free Google or email account unlocks all 7 starter labs (1.1–1.3, 2.1–2.2, 3.1, and 4.1 MCP Handshake), syncs XP across devices, and activates your daily AI Tutor quota.',
          zh: '第 1.1 单元无需登录即可立即试玩并在本地保存进度。免费登录 Google 或邮箱账号后，即可解锁 1.1–1.3、2.1–2.2、3.1 与 4.1（MCP 握手）共 7 个入门免费实验，跨设备同步进度并启用每日 AI 导师额度。',
        },
      },
      {
        q: {
          en: 'Who builds and maintains LiteLearn?',
          zh: 'LiteLearn 是由哪家团队研发与维护的？',
        },
        a: {
          en: 'LiteLearn is crafted by LiteWork Group—an independent product studio building lightweight, practical AI tools (including LiteSpend and LiteLearn) that remove friction from everyday work and learning. Reach us anytime at group.litework@gmail.com.',
          zh: 'LiteLearn 由独立产品工作室 LiteWork Group 研发与维护。我们专注于打造轻量化、实用的 AI 工具与学习产品（如 LiteSpend 与 LiteLearn），帮助人们消除日常工作与技术学习中的阻力。联系邮箱：group.litework@gmail.com。',
        },
      },
    ],
  },
  pages: {
    about: {
      eyebrow: { en: 'ABOUT LITELEARN & LITEWORK GROUP', zh: '关于 LITELEARN 与 LITEWORK GROUP' },
      title: {
        en: 'Learning modern AI by touching the moving parts.',
        zh: '用亲手触碰底层零件的方式，真正学懂现代 AI 系统。',
      },
      lead: {
        en: 'Most AI courses fall into two extremes: fluffy hype videos that leave you helpless when something breaks, or dense textbooks written only for senior engineers. LiteLearn bridges that gap with tactile, bilingual micro-labs.',
        zh: '市面上的 AI 课程往往走向两个极端：要么是只讲概念热词的空泛视频，遇到真实报错依然束手无策；要么是写给资深工程师的晦涩长篇文档。LiteLearn 用中英双语互动微实验填补了这道鸿沟。',
      },
      philosophyTitle: { en: 'Our Learning Philosophy', zh: '我们的教学理念' },
      philosophyCards: [
        {
          title: { en: '1. Cause & Effect Over Memorization', zh: '1. 因果实验胜过死记硬背' },
          body: {
            en: 'You remember what you broke and fixed yourself. Changing Temperature from 0.2 to 1.4 or testing a $1 checkout hack creates intuition that sticks.',
            zh: '自己亲手改坏又修好的机制最难忘。把 Temperature 从 0.2 拉到 1.4，或亲手测出 $1 改价拦截，能建立长久的直觉。',
          },
        },
        {
          title: { en: '2. Bite-Sized Steps, Real Signals', zh: '2. 短平快步骤，保留真实信号' },
          body: {
            en: 'No walls of prose. Each unit keeps explanations concise while keeping real protocols—HTTP 429, JWT claims, SQL joins, and MCP JSON-RPC—visible.',
            zh: '拒绝大段说教。每个单元只讲精炼要点，同时保留 HTTP 429、JWT 载荷、SQL 关联与 MCP JSON-RPC 等真实协议细节。',
          },
        },
        {
          title: { en: '3. Bilingual Fluency by Design', zh: '3. 原生双语，无缝对照' },
          body: {
            en: 'Tech teams operate globally. Learn comfortably in English or 简体中文—and toggle anytime to connect plain-language explanations with standard industry terms.',
            zh: '技术协作跨越国界。你可以用英文或简体中文安心学习，并在需要时一键切换对照国际通用工程术语。',
          },
        },
      ],
      studioTitle: { en: 'About LiteWork Group', zh: '关于 LiteWork Group 工作室' },
      studioBody: {
        en: 'LiteWork Group is an independent software studio crafting lightweight, practical AI products that strip away unnecessary complexity—from personal finance clarity with LiteSpend to interactive AI systems mastery with LiteLearn.',
        zh: 'LiteWork Group 是一家专注于打造轻量化、高实用性 AI 工具的独立软件工作室。从让个人账目一目了然的 LiteSpend，到带你亲手拆解底层架构的 LiteLearn，我们致力于消除工作与学习中的多余摩擦。',
      },
      studioProducts: [
        {
          name: 'LiteLearn',
          desc: {
            en: 'Bilingual interactive academy for LLMs, Servers, RAG, Security & MCP.',
            zh: '面向全球学习者的中英双语 AI、服务器、RAG、安全与 MCP 互动学院。',
          },
        },
        {
          name: 'LiteSpend',
          desc: {
            en: 'Lightweight expense & smart budget companion built for friction-free clarity.',
            zh: '轻量、直观、零负担的智能记账与个人财务管理助手。',
          },
        },
      ],
      contactLabel: { en: 'Studio Contact', zh: '工作室联系邮箱' },
    },
    privacy: {
      eyebrow: { en: 'PRIVACY POLICY', zh: '隐私政策' },
      title: { en: 'Your learning data stays transparent and under your control.', zh: '你的学习数据始终透明，并完全由你掌控。' },
      updated: { en: 'Effective Date: December 2026', zh: '生效日期：2026 年 12 月' },
      sections: [
        {
          heading: { en: '1. Data We Collect', zh: '1. 我们收集哪些数据' },
          body: {
            en: 'In Guest Mode, language preference (litelearn_locale), theme preference, and Free Preview progress stay strictly in your browser localStorage. When you create an account, we store your email, display name, hashed password (for email sign-in), preferred locale, lesson progress, XP, and daily AI Tutor usage counts in NeonDB PostgreSQL.',
            zh: '在免登录访客模式下，语言偏好（litelearn_locale）、主题设置与试学进度仅保存在你本地浏览器的 localStorage 中。注册登录后，我们会在 NeonDB PostgreSQL 中保存你的邮箱、昵称、加盐哈希密码（仅邮箱登录方式）、偏好语言、课程进度、经验值及每日 AI 导师使用次数。',
          },
        },
        {
          heading: { en: '2. AI Tutor & Server-Side Security', zh: '2. AI 导师与服务端安全' },
          body: {
            en: 'Questions sent to the built-in AI Tutor are transmitted solely through our server route to Gemini along with your active unit context and simulator state. We never expose API keys or database credentials in browser bundles, and we do not sell your personal data to third parties.',
            zh: '你向内置 AI 导师发起的提问仅通过我们的服务端路由转发至 Gemini，并附带当前单元与沙盒状态摘要。我们绝不在前端代码中暴露任何 API 密钥或数据库连接串，也绝不向第三方出售你的个人数据。',
          },
        },
        {
          heading: { en: '3. Account & Data Deletion', zh: '3. 账号与数据删除指引' },
          body: {
            en: 'You can clear Guest Mode local data anytime in your browser or from Settings. Signed-in learners can delete their account and associated cloud progress directly from Settings → Account & Data, or by emailing group.litework@gmail.com from your registered address—requests are fulfilled within 7 business days.',
            zh: '你可以随时在浏览器或设置页清除访客模式本地数据。已登录用户可通过「设置 → 账号与数据」直接删除账号及云端学习记录，或使用注册邮箱发送邮件至 group.litework@gmail.com 申请彻底注销，我们将在 7 个工作日内处理完毕。',
          },
        },
      ],
    },
    terms: {
      eyebrow: { en: 'TERMS OF SERVICE', zh: '服务条款' },
      title: { en: 'Fair, straightforward terms for using LiteLearn.', zh: '清晰、公平的 LiteLearn 使用条款。' },
      updated: { en: 'Effective Date: December 2026', zh: '生效日期：2026 年 12 月' },
      sections: [
        {
          heading: { en: '1. License & Educational Purpose', zh: '1. 授权与教学用途' },
          body: {
            en: 'LiteLearn is operated by LiteWork Group. Your account grants a personal, non-transferable license to access our interactive curriculum, simulators, and Capstone Certificate tools for individual learning.',
            zh: 'LiteLearn 由 LiteWork Group 运营。你的账号授予你个人、不可转让的许可，用于访问互动课程、沙盒模拟器与毕业证书功能以进行个人学习。',
          },
        },
        {
          heading: { en: '2. Acceptable Use & AI Tutor Fair Quotas', zh: '2. 合理使用与 AI 导师配额' },
          body: {
            en: 'Automated scraping, sharing paid credentials, attempting to bypass daily AI Tutor quotas, or submitting abusive prompts to /api/tutor is prohibited and may result in account suspension.',
            zh: '禁止使用自动化脚本抓取内容、共享付费账号凭证、绕过每日 AI 导师配额限制或向 /api/tutor 发送滥用指令，违规行为可能导致账号受限或封禁。',
          },
        },
        {
          heading: { en: '3. Purchases, Refunds & Contact', zh: '3. 购买、退款与联系我们' },
          body: {
            en: 'Lifetime Builder is a one-time payment for access to Modules 1–6. Pro Monthly renews monthly and may be canceled anytime. If something does not work as expected, contact group.litework@gmail.com within 14 days for assistance or a fair refund review.',
            zh: '终身建造者版为一次性买断第 1–6 关权限；Pro 月度会员按月自动续订且可随时取消。如遇任何体验异常，请在 14 天内联系 group.litework@gmail.com，我们将及时协助处理或评估退款。',
          },
        },
      ],
    },
    support: {
      eyebrow: { en: 'SUPPORT CENTER', zh: '帮助与支持中心' },
      title: { en: 'Need help with a lab, billing, or your account?', zh: '实验、账单或账号遇到问题？我们随时帮你解决。' },
      lead: {
        en: 'Reach the LiteWork Group team directly by email or review the quick answers below.',
        zh: '你可以直接通过邮件联系 LiteWork Group 团队，或先查看下方的快速排查指南。',
      },
      emailCardTitle: { en: 'Direct Email Support', zh: '官方邮件支持' },
      emailCardBody: {
        en: 'Typical response time: within 1–2 business days for learners worldwide (English & 中文).',
        zh: '支持英文与简体中文沟通，通常将在 1–2 个工作日内回复。',
      },
      topics: [
        {
          title: { en: 'Account & Progress Sync', zh: '账号与学习进度同步' },
          body: {
            en: 'Played Free Previews as a guest? Your local progress is preserved in your browser until you sign in or reset it.',
            zh: '在访客模式下完成了试学？本地浏览器会保留你的进度，登录或手动重置前均不会丢失。',
          },
        },
        {
          title: { en: 'Billing & Plan Upgrades', zh: '账单与套餐升级' },
          body: {
            en: 'Include your account email and order reference when emailing group.litework@gmail.com about Stripe or Lemon Squeezy receipts.',
            zh: '若需查询 Stripe 或 Lemon Squeezy 订单发票与权限问题，请在邮件中附上注册邮箱与订单号。',
          },
        },
        {
          title: { en: 'Data & Account Deletion', zh: '数据导出与账号注销' },
          body: {
            en: 'Email group.litework@gmail.com with subject "Delete LiteLearn Account" to permanently erase your cloud records.',
            zh: '发送主题为“Delete LiteLearn Account”的邮件至 group.litework@gmail.com，即可申请永久清除云端记录。',
          },
        },
      ],
    },
  },
} as const;