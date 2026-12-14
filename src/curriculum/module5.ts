import type { LessonUnit } from './types';

export const MODULE_5_UNITS: LessonUnit[] = [
  {
    code: '5.1',
    slug: 'auth-jwt-rls',
    moduleSlug: 'security-ops',
    order: 1,
    title: {
      en: 'Auth, JWT Decoder & RLS Inspector',
      zh: '身份认证、JWT 解码与 RLS 行级隔离',
    },
    subtitle: {
      en: 'Decode a JWT token, test signature tampering, and verify how Row-Level Security blocks cross-tenant reads.',
      zh: '实时解码 JWT 令牌、测试伪造篡改，并验证行级安全策略如何拦住跨账号偷窥。',
    },
    estimatedMinutes: 8,
    access: 'paid',
    xpReward: 60,
    simulatorId: 'jwt-rls',
    glossaryIds: ['jwt', 'rls', 'sql'],
    steps: [
      {
        id: '5-1-step-1',
        heading: {
          en: '1. Anyone can decode a JWT—signing prevents forgery',
          zh: '1. JWT 载荷人人都能解码，真正防伪靠的是末尾签名',
        },
        body: {
          en: 'A [[jwt|JWT]] has three dot-separated parts: Header, Payload, and Signature. The payload is plain Base64 (never put passwords inside!). Click Decode to inspect Alice’s token.',
          zh: '[[jwt|JWT]] 由三段组成：头部、载荷与签名。载荷只是普通 Base64 编码（绝不能放密码！），点击解码查看 Alice 的身份令牌。',
        },
        keyTakeaway: {
          en: 'JWTs prove authenticity via signature—not secrecy of the payload.',
          zh: 'JWT 靠数字签名防伪，而不是靠加密隐藏内容。',
        },
      },
      {
        id: '5-1-step-2',
        heading: {
          en: '2. Tampering without the secret fails verification',
          zh: '2. 没有服务端密钥，篡改 user_id 立刻报 401',
        },
        body: {
          en: 'Try changing the decoded JWT payload from "alice" to "bob" and sending it to the server. Without the server’s signing secret, the signature no longer matches → 401 Invalid Signature.',
          zh: '试着把解码出来的用户名从 "alice" 改成 "bob" 再提交给服务器。由于没有服务端私钥重算签名，系统立刻识破并返回 401 签名无效。',
        },
        keyTakeaway: {
          en: 'Never decode JWTs with unverified base64 alone—always verify signature server-side.',
          zh: '服务端校验 JWT 时绝不能只做 Base64 解码，必须验证 HMAC/RSA 签名。',
        },
      },
      {
        id: '5-1-step-3',
        heading: {
          en: '3. Row-Level Security (RLS) isolates database rows',
          zh: '3. 行级安全策略（RLS）锁死跨账号越权读库',
        },
        body: {
          en: 'Even after login, a missing WHERE user_id = ... filter can leak other customers’ orders. Enable [[rls|RLS]] so PostgreSQL enforces user_id = auth.uid() on every query automatically.',
          zh: '就算登录成功，如果某条接口漏写 WHERE user_id = ... 也会把别人订单吐出来。开启 [[rls|RLS]] 后，数据库自动在每条查询强制加上用户隔离条件。',
        },
        keyTakeaway: {
          en: 'Auth proves who you are; RLS guarantees you only touch your own rows.',
          zh: 'Auth 证明“你是谁”，RLS 保证“你只能动自己的数据”。',
        },
      },
    ],
    missions: [
      {
        id: 'm5-1-decode',
        label: {
          en: 'Decode Alice’s JWT to inspect the readable Base64 payload',
          zh: '解码 Alice 的 JWT 令牌，查看可读的 Base64 载荷内容',
        },
        hint: {
          en: 'Click "Decode JWT Payload".',
          zh: '点击“解码 JWT 载荷”按钮。',
        },
      },
      {
        id: 'm5-1-tamper',
        label: {
          en: 'Tamper payload sub to "bob" and test → observe 401 Invalid Signature',
          zh: '将载荷 sub 篡改为 "bob" 并提交校验 → 观察 401 签名无效拦截',
        },
        hint: {
          en: 'Click "Tamper sub → bob" and then "Verify on Server".',
          zh: '点击“篡改 sub → bob”后再点击“服务端验签”。',
        },
      },
      {
        id: 'm5-1-rls',
        label: {
          en: 'Enable Row-Level Security (RLS) and query orders as Alice → Bob’s rows hidden',
          zh: '开启 RLS 行级隔离策略并查询订单 → 确认 Bob 的记录已被彻底隐藏',
        },
        hint: {
          en: 'Enable "Row-Level Security (RLS)" and click "Query Orders as Alice".',
          zh: '勾选“开启 RLS 行级安全策略”，然后点击“以 Alice 身份查询订单”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q5-1-1',
        prompt: {
          en: 'Should you ever store a user’s plaintext secret or database password inside a JWT payload?',
          zh: '可以把用户的明文秘密或数据库密码放进 JWT 的 Payload 载荷里吗？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'No—anyone holding the token can Base64-decode and read the payload',
              zh: '绝对不行——任何人拿到令牌都能直接用 Base64 解码看到载荷内容',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Yes, Base64 is military-grade encryption',
              zh: '可以，Base64 是军用级不可逆加密',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Base64 is encoding, not encryption. JWTs prevent tampering via signature, not reading.',
          zh: 'Base64 只是编码而不是加密。JWT 防篡改但不防偷看。',
        },
      },
      {
        id: 'q5-1-2',
        prompt: {
          en: 'What security gap does Row-Level Security (RLS) close even if an app route forgets a filter?',
          zh: '即使某条业务接口漏写了用户过滤条件，RLS 行级安全策略也能兜住什么风险？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Cross-tenant data leaks—the DB refuses to return rows owned by other users',
              zh: '跨账号越权泄露——数据库底层会拒绝返回属于其他用户的行记录',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Slow CSS font loading',
              zh: '网页字体加载变慢',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'RLS enforces ownership rules inside PostgreSQL itself, acting as an unbypassable safety net.',
          zh: 'RLS 将所有权规则下沉到 PostgreSQL 内核执行，成为绕不过去的安全兜底。',
        },
      },
    ],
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
    subtitle: {
      en: 'Simulate burst traffic triggering 429, slash latency with caching, and verify signed payment webhooks.',
      zh: '模拟突发流量触发 429 限流、开启缓存降延迟，并校验支付 Webhook 的 HMAC 签名。',
    },
    estimatedMinutes: 8,
    access: 'paid',
    xpReward: 60,
    simulatorId: 'ops-traffic',
    glossaryIds: ['rate-limit', 'webhook', 'http'],
    steps: [
      {
        id: '5-2-step-1',
        heading: {
          en: '1. Stop traffic floods with 429 Rate Limiting',
          zh: '1. 用 429 限流拦住恶意刷接口流量',
        },
        body: {
          en: 'Bots can hammer your AI or login route thousands of times a second. A [[rate-limit|Rate Limit]] caps requests per minute and returns [[http|429 Too Many Requests]] when abused.',
          zh: '脚本可能在一秒内狂刷你的 AI 或登录接口。配置 [[rate-limit|限流阈值]] 后，超出配额的突发流量会被 [[http|429 Too Many Requests]] 挡在门外。',
        },
        keyTakeaway: {
          en: 'Rate limiting protects both uptime and expensive downstream AI bills.',
          zh: '限流既保护服务稳定性，也守住下游大模型账单。',
        },
      },
      {
        id: '5-2-step-2',
        heading: {
          en: '2. Caching turns slow 420ms DB work into 12ms hits',
          zh: '2. 缓存把 420ms 慢查库变成 12ms 闪电命中',
        },
        body: {
          en: 'If 1,000 learners load the same curriculum JSON, hitting PostgreSQL every time wastes money. Enable Cache so repeat reads return from fast memory in 12ms.',
          zh: '上千名学习者读取同一份课程配置时，没必要每次都查数据库。开启缓存后，重复请求在 12ms 内从高速缓存直接返回。',
        },
        keyTakeaway: {
          en: 'Cache read-heavy, shared responses—never cache private user secrets.',
          zh: '公共高频读取适合加缓存；涉及个人隐私的数据绝不能混用公共缓存。',
        },
      },
      {
        id: '5-2-step-3',
        heading: {
          en: '3. Verify Payment Webhooks with HMAC Signatures',
          zh: '3. 用 HMAC 签名验证 Stripe / 支付 Webhook 真伪',
        },
        body: {
          en: 'When Stripe sends a [[webhook|Webhook]] saying "User Paid!", an attacker could fake that POST request unless you verify the cryptographic HMAC signature first.',
          zh: '当 Stripe 发来 [[webhook|Webhook]] 通知“用户已付款”时，如果不校验 HMAC 加密签名，攻击者就能自己伪造一条付款通知白嫖会员。',
        },
        keyTakeaway: {
          en: 'Always verify webhook signatures with timing-safe HMAC before upgrading a user plan.',
          zh: '在给用户开通付费权限前，务必用 HMAC 验真回调请求来源。',
        },
      },
    ],
    missions: [
      {
        id: 'm5-2-429',
        label: {
          en: 'Send a Burst of 10 requests with Rate Limiter ON → observe 429 Too Many Requests',
          zh: '在限流开启时发送 10 次突发连击请求 → 观察 429 限流拦截',
        },
        hint: {
          en: 'Click "Send Burst (10 reqs)".',
          zh: '点击“发送 10 次突发请求”按钮。',
        },
      },
      {
        id: 'm5-2-cache',
        label: {
          en: 'Enable Edge Cache and send a repeat read → observe 12ms CACHE HIT',
          zh: '开启边缘缓存并发送重复读取请求 → 观察 12ms 缓存命中',
        },
        hint: {
          en: 'Toggle "Enable Edge Cache" ON and click "Fetch Curriculum".',
          zh: '打开“开启边缘缓存”开关，然后点击“读取课程数据”。',
        },
      },
      {
        id: 'm5-2-hmac',
        label: {
          en: 'Test a Valid HMAC-Signed Webhook after rejecting a forged one → 200 OK',
          zh: '验证带合法 HMAC 签名的 Webhook 通知（先看伪造被拒，再测真签名放行）',
        },
        hint: {
          en: 'Click "Send Valid HMAC Webhook".',
          zh: '点击“发送合法 HMAC 签名 Webhook”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q5-2-1',
        prompt: {
          en: 'Why must your /api/webhooks/stripe route verify the stripe-signature header before granting Lifetime access?',
          zh: '为什么 /api/webhooks/stripe 路由在开通终身会员前必须校验 stripe-signature 请求头？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Otherwise anyone on the internet could POST a fake "payment succeeded" JSON and get free access',
              zh: '否则互联网上任何人都能自己 POST 一段假的“付款成功” JSON 来白嫖会员',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Because Stripe refuses to send JSON without CSS',
              zh: '因为不验签 Stripe 就不支持 JSON',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Webhook URLs are public endpoints; HMAC signatures prove the event genuinely came from Stripe or Lemon Squeezy.',
          zh: 'Webhook 接口是公网可访问的，唯有通过 HMAC 密钥验签才能确认消息真的来自支付平台。',
        },
      },
      {
        id: 'q5-2-2',
        prompt: {
          en: 'Which HTTP status code should your API return when a client exceeds its requests-per-minute limit?',
          zh: '当客户端超过每分钟允许的请求频率上限时，接口应该返回哪个状态码？',
        },
        options: [
          { id: 'a', text: { en: '200 OK', zh: '200 OK' } },
          { id: 'b', text: { en: '429 Too Many Requests', zh: '429 Too Many Requests' } },
        ],
        correctOptionId: 'b',
        explanation: {
          en: '429 tells callers to slow down and retry later.',
          zh: '429 明确告知调用方触发了频率限制，需要放慢重试。',
        },
      },
    ],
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
    subtitle: {
      en: 'Audit a sample codebase to catch browser-exposed NEXT_PUBLIC_ secrets before attackers scrape them.',
      zh: '审计模拟项目配置，揪出误加 NEXT_PUBLIC_ 前缀而暴露在浏览器里的致命密钥。',
    },
    estimatedMinutes: 8,
    access: 'paid',
    xpReward: 70,
    simulatorId: 'secret-audit',
    glossaryIds: ['api-key', 'client', 'server'],
    steps: [
      {
        id: '5-3-step-1',
        heading: {
          en: '1. Spot browser-leaked secrets in .env',
          zh: '1. 扫描出误加 NEXT_PUBLIC_ 前缀的泄露密钥',
        },
        body: {
          en: 'In Next.js, any env var starting with NEXT_PUBLIC_ is baked straight into public browser JavaScript. Run the Security Scanner to catch the exposed [[api-key|API Key]].',
          zh: '在 Next.js 中，任何以 NEXT_PUBLIC_ 开头的环境变量都会被直接打包进公开的前端 JS 代码。运行安全扫描器揪出暴露的 [[api-key|API 密钥]]。',
        },
        keyTakeaway: {
          en: 'Never prefix database URLs, AI keys, or webhook secrets with NEXT_PUBLIC_.',
          zh: '数据库地址、大模型密钥与 Webhook 私钥绝对不能加 NEXT_PUBLIC_ 前缀。',
        },
      },
      {
        id: '5-3-step-2',
        heading: {
          en: '2. Strip NEXT_PUBLIC_ so secrets stay server-only',
          zh: '2. 去掉 NEXT_PUBLIC_ 前缀，把密钥锁回服务端',
        },
        body: {
          en: 'Renaming NEXT_PUBLIC_GEMINI_API_KEY to GEMINI_API_KEY ensures Next.js never ships it to the browser bundle. Apply the env fix now.',
          zh: '将 NEXT_PUBLIC_GEMINI_API_KEY 改名为 GEMINI_API_KEY 后，Next.js 构建器绝不会再把它放进前端包。现在应用这项修复。',
        },
        keyTakeaway: {
          en: 'Server-only env vars are readable only inside Server Components & Route Handlers.',
          zh: '不带 NEXT_PUBLIC_ 的环境变量只能在服务端组件和 API 路由中读取。',
        },
      },
      {
        id: '5-3-step-3',
        heading: {
          en: '3. Route browser AI calls through /api/tutor',
          zh: '3. 让浏览器改走服务端 /api/tutor 代理路由',
        },
        body: {
          en: 'Client components should call your own /api/tutor endpoint (which checks Auth + Quota and calls Gemini server-side). Switch the client fetch path and re-scan for 100% Clean!',
          zh: '前端组件应当只调用自己的 /api/tutor 路由（由服务端先校验登录与配额，再去调用 Gemini）。切换路径并重新扫描拿满分！',
        },
        keyTakeaway: {
          en: 'Clean env hygiene + server proxy route = zero leaked credentials.',
          zh: '干净的环境变量规范 + 服务端代理路由 = 零密钥泄露风险。',
        },
      },
    ],
    missions: [
      {
        id: 'm5-3-scan',
        label: {
          en: 'Run the Security Scanner to detect the exposed NEXT_PUBLIC_GEMINI_API_KEY',
          zh: '运行安全扫描器，揪出暴露在前端包里的 NEXT_PUBLIC_GEMINI_API_KEY',
        },
        hint: {
          en: 'Click "Run Security Scan".',
          zh: '点击“运行安全扫描”。',
        },
      },
      {
        id: 'm5-3-fix-env',
        label: {
          en: 'Fix .env naming by moving GEMINI_API_KEY to server-only (no NEXT_PUBLIC_)',
          zh: '修复环境变量命名，将 GEMINI_API_KEY 转为仅服务端可见',
        },
        hint: {
          en: 'Click "Move Key to Server-Only Env".',
          zh: '点击“移至仅服务端环境变量”。',
        },
      },
      {
        id: 'm5-3-fix-route',
        label: {
          en: 'Route client calls via /api/tutor and pass a Clean 100% Audit',
          zh: '将前端请求改为走 /api/tutor 代理，并通过 100% 安全审计',
        },
        hint: {
          en: 'Click "Route via /api/tutor" then "Run Security Scan".',
          zh: '点击“改走 /api/tutor 服务端代理”，再点击“运行安全扫描”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q5-3-1',
        prompt: {
          en: 'If you put DATABASE_URL in NEXT_PUBLIC_DATABASE_URL, who can read your database password?',
          zh: '如果你把数据库连接串写成 NEXT_PUBLIC_DATABASE_URL，谁能看到你的数据库密码？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Any visitor opening DevTools or viewing the compiled JS bundle',
              zh: '任何打开浏览器开发者工具或查看前端 JS 文件的访客都能直接看到',
            },
          },
          {
            id: 'b',
            text: {
              en: 'Only the server CPU',
              zh: '只有服务器 CPU 看得到',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Next.js inlines NEXT_PUBLIC_* values directly into client-side JavaScript files.',
          zh: 'Next.js 会把 NEXT_PUBLIC_* 的值直接内联写死在公开的前端 JS 文件里。',
        },
      },
      {
        id: 'q5-3-2',
        prompt: {
          en: 'Which files must NEVER be committed to GitHub?',
          zh: '以下哪些文件绝对不能提交（commit）到 GitHub 仓库中？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: '.env and .env.local containing real API keys and database URLs',
              zh: '包含真实 API 密钥与数据库连接串的 .env 和 .env.local 文件',
            },
          },
          {
            id: 'b',
            text: {
              en: '.env.example with empty placeholder variable names',
              zh: '只写变量名、不含真实密钥的 .env.example 模板文件',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Keep .env* in .gitignore and only commit empty templates like .env.example.',
          zh: '务必在 .gitignore 忽略 .env* 文件，仓库里只保留不含值的 .env.example。',
        },
      },
    ],
  },
];