import type { LessonUnit } from './types';

export const MODULE_2_UNITS: LessonUnit[] = [
  {
    code: '2.1',
    slug: 'http-status-codes',
    moduleSlug: 'servers-apis',
    order: 1,
    title: {
      en: 'What Is a Server / HTTP Status Codes',
      zh: '服务器是什么与 HTTP 状态码',
    },
    subtitle: {
      en: 'Send live GET and POST requests across the wire and decode 200 OK, 404, and 500 responses.',
      zh: '亲手发出 GET/POST 网络请求，读懂 200 OK、404 与 500 背后的真实含义。',
    },
    estimatedMinutes: 6,
    access: 'account',
    xpReward: 40,
    simulatorId: 'http-inspector',
    glossaryIds: ['client', 'server', 'http', 'api'],
    steps: [
      {
        id: '2-1-step-1',
        heading: {
          en: '1. Every app is a conversation between Client and Server',
          zh: '1. 所有现代应用都是“客户端”与“服务器”的对话',
        },
        body: {
          en: 'Your browser or phone is the [[client|Client]]. When you click a button, it sends a request to an [[api|API]] running on a [[server|Server]], which replies with [[http|200 OK]] when everything succeeds.',
          zh: '你的浏览器是 [[client|客户端]]。每次点击都会向远程 [[server|服务器]] 上的 [[api|API 接口]] 发请求，成功时会收到 [[http|200 OK]]。',
        },
        keyTakeaway: {
          en: 'GET asks to read data; POST asks the server to create or process something.',
          zh: 'GET 用来“读取查询”，POST 用来“提交创建或处理”。',
        },
      },
      {
        id: '2-1-step-2',
        heading: {
          en: '2. 404 Not Found means the path is missing',
          zh: '2. 404 Not Found 代表请求路径或资源不存在',
        },
        body: {
          en: 'If your frontend asks for a mistyped URL like /api/unknown, the server itself is fine—it politely replies 404 Not Found so you know the route does not exist.',
          zh: '当客户端请求了拼错的地址（例如 /api/unknown）时，服务器本身没坏，它会返回 404 Not Found 告诉你找不到该路径。',
        },
        keyTakeaway: {
          en: '4xx codes usually point to a caller mistake such as a wrong path or missing input.',
          zh: '4xx 系列状态码通常提示调用方写错了地址或参数。',
        },
      },
      {
        id: '2-1-step-3',
        heading: {
          en: '3. 500 means the Server or Database crashed',
          zh: '3. 500 代表后端服务器或数据库发生了内部故障',
        },
        body: {
          en: 'When the database goes offline or server code throws an unhandled exception, the server returns 500 Internal Server Error. Now flip on the DB Crash toggle to see it happen live.',
          zh: '当数据库断线或后端代码崩溃时，服务器会返回 500 Internal Server Error。试着打开崩溃开关亲自触发一次。',
        },
        keyTakeaway: {
          en: '5xx = server-side failure; checking server logs reveals the root cause.',
          zh: '5xx 是服务端内部错误，需要查看后端日志排查根因。',
        },
      },
    ],
    missions: [
      {
        id: 'm2-1-200',
        label: {
          en: 'Send a GET /api/lessons request and observe 200 OK',
          zh: '发送 GET /api/lessons 请求，观察 200 OK 成功响应',
        },
        hint: {
          en: 'Keep path "/api/lessons" and click "Send Request".',
          zh: '选择路径 /api/lessons，点击“发送请求”。',
        },
      },
      {
        id: 'm2-1-404',
        label: {
          en: 'Request a missing path (/api/unknown) and observe 404 Not Found',
          zh: '请求不存在的路径 /api/unknown，观察 404 Not Found 响应',
        },
        hint: {
          en: 'Select "/api/unknown" and click "Send Request".',
          zh: '选择路径 /api/unknown 并点击“发送请求”。',
        },
      },
      {
        id: 'm2-1-500',
        label: {
          en: 'Toggle "Simulate DB Crash" ON and send a request to trigger 500',
          zh: '打开“模拟数据库宕机”开关并发送请求，触发 500 服务端错误',
        },
        hint: {
          en: 'Enable the DB Crash toggle, then send GET /api/lessons.',
          zh: '开启“模拟数据库崩溃”后再次发送请求。',
        },
      },
    ],
    quiz: [
      {
        id: 'q2-1-1',
        prompt: {
          en: 'A user reports seeing "500 Internal Server Error" on checkout. Where is the bug?',
          zh: '用户结账时遇到“500 Internal Server Error”，问题通常出在哪里？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'In the backend server or database logic',
              zh: '出在后端服务器代码或数据库连接上',
            },
          },
          {
            id: 'b',
            text: {
              en: 'The user’s screen brightness is too low',
              zh: '用户的屏幕亮度太低',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: '5xx status codes always indicate a server-side failure while handling the request.',
          zh: '5xx 系列状态码代表服务器在处理请求的过程中发生了内部异常。',
        },
      },
      {
        id: 'q2-1-2',
        prompt: {
          en: 'Which HTTP status code means "The server is fine, but that route or record does not exist"?',
          zh: '哪个状态码表示“服务器正常运转，但你请求的地址或记录不存在”？',
        },
        options: [
          { id: 'a', text: { en: '200 OK', zh: '200 OK' } },
          { id: 'b', text: { en: '404 Not Found', zh: '404 Not Found' } },
          { id: 'c', text: { en: '500 Internal Server Error', zh: '500 Internal Server Error' } },
        ],
        correctOptionId: 'b',
        explanation: {
          en: '404 Not Found tells the client that the requested endpoint path or item ID was not found.',
          zh: '404 Not Found 明确告诉客户端所请求的接口路径或数据编号不存在。',
        },
      },
    ],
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
    subtitle: {
      en: 'Edit a product price to $1 in browser DevTools and watch a proper server reject it with 400.',
      zh: '在浏览器开发工具把商品改成 $1，看严谨的后端如何用 400 错误拦截篡改。',
    },
    estimatedMinutes: 7,
    access: 'account',
    xpReward: 50,
    simulatorId: 'price-tamper',
    glossaryIds: ['client', 'server', 'http', 'json'],
    steps: [
      {
        id: '2-2-step-1',
        heading: {
          en: '1. Golden Rule: Never trust the Client',
          zh: '1. 铁律：永远不要信任浏览器发来的金额',
        },
        body: {
          en: 'Because the [[client|Client]] runs on the user’s device, anyone can open Browser DevTools and edit outgoing [[json|JSON]]—turning a $99 item into $1 before clicking Pay.',
          zh: '因为 [[client|前端]] 运行在用户自己的设备上，任何人都能打开浏览器 DevTools 修改即将发出的 [[json|JSON]]——在付款前把 $99 改成 $1。',
        },
        keyTakeaway: {
          en: 'Visual prices in the browser are for display only; they are never proof of cost.',
          zh: '网页上显示的价格只是给人看的，绝不能作为最终扣款依据。',
        },
      },
      {
        id: '2-2-step-2',
        heading: {
          en: '2. Turn on Server-Side DB Price Lookup',
          zh: '2. 在后端开启数据库原价核验',
        },
        body: {
          en: 'Now look at the Backend [[server|Server]] panel. A secure backend keeps true prices inside its database—enable Server-Side DB Price Lookup to protect the checkout.',
          zh: '现在看右侧的后端 [[server|服务器]] 面板。安全的后端只认自己数据库里的真价格——先打开“开启服务端数据库价格核验”开关。',
        },
        keyTakeaway: {
          en: 'Your database is the single source of truth for pricing.',
          zh: '数据库才是商品定价的唯一可信来源。',
        },
      },
      {
        id: '2-2-step-3',
        heading: {
          en: '3. Watch 400 Bad Request block the $1 hack',
          zh: '3. 亲眼看 400 Bad Request 拦截 $1 改价攻击',
        },
        body: {
          en: 'With Server Validation enabled, click Pay again using the tampered $1 amount. The server compares $1 against $99 in the DB and rejects it with [[http|400 Bad Request]].',
          zh: '开启校验后，保持 $1 篡改金额再点一次支付。服务器比对数据库里的 $99，立刻用 [[http|400 Bad Request]] 拒绝交易。',
        },
        keyTakeaway: {
          en: 'Always verify totals server-side before charging a card or granting access.',
          zh: '在扣款或开通权限前，务必在服务端核对金额。',
        },
      },
    ],
    missions: [
      {
        id: 'm2-2-hack',
        label: {
          en: 'Edit the checkout price to $1 in DevTools and click Pay (Server Check OFF) to see the exploit',
          zh: '在模拟 DevTools 中把价格改为 $1 并点击支付（关闭后端校验），目睹漏洞得手',
        },
        hint: {
          en: 'Change clientPrice from 99 to 1 while Server Validation is OFF, then click "Pay Now".',
          zh: '保持“服务端防篡改校验”关闭，把价格输入框改成 1 后点击“立即支付”。',
        },
      },
      {
        id: 'm2-2-enable',
        label: {
          en: 'Enable "Server-Side DB Price Lookup"',
          zh: '开启“服务端数据库价格核验”开关',
        },
        hint: {
          en: 'Flip the Server Security toggle ON in the Backend panel.',
          zh: '点击右侧后端面板中的“开启数据库价格校验”开关。',
        },
      },
      {
        id: 'm2-2-reject',
        label: {
          en: 'Click Pay with $1 tampered payload → observe 400 Price Tampering Rejected',
          zh: '保持 $1 篡改金额再次点击支付 → 观察服务器返回 400 拦截提示',
        },
        hint: {
          en: 'Leave clientPrice at 1 with Server Validation ON and click "Pay Now".',
          zh: '在校验开启的状态下，用 $1 的前端价格再点一次“立即支付”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q2-2-1',
        prompt: {
          en: 'In a safe checkout API, what should the browser send to the server?',
          zh: '在安全的结账接口中，浏览器应该把什么发给后端服务器？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Only the product ID & quantity—let the server look up the price from the database',
              zh: '只传商品 ID 与数量——由服务器自己去数据库查真实单价',
            },
          },
          {
            id: 'b',
            text: {
              en: 'The final discounted dollar amount calculated in browser JavaScript',
              zh: '由前端 JavaScript 算好的最终优惠总金额',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'When the server computes totals from its own trusted database, tampering with client JS cannot lower the charge.',
          zh: '只有由服务器根据自家数据库重新算总价，前端 JS 才无法被篡改少付钱。',
        },
      },
      {
        id: 'q2-2-2',
        prompt: {
          en: 'Why does hiding a price inside a React state variable NOT protect it from tampering?',
          zh: '为什么把价格藏在 React 状态变量里也防不住改价攻击？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Anyone can inspect Network requests or replay a modified curl/fetch POST body',
              zh: '任何人都能在 Network 面板拦截请求，或直接重放修改后的 fetch/POST 数据包',
            },
          },
          {
            id: 'b',
            text: {
              en: 'React state resets every 2 seconds',
              zh: 'React 状态每隔两秒就会自动重置',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Attackers do not even need your UI—they can send raw HTTP requests directly to your API endpoint.',
          zh: '攻击者甚至不需要点你的界面，他们可以直接向你的 API 地址发送伪造的 HTTP 请求。',
        },
      },
    ],
  },

  {
    code: '2.3',
    slug: 'json-api-contracts',
    moduleSlug: 'servers-apis',
    order: 3,
    title: {
      en: 'JSON Payloads, API Contracts & Keeping Keys Safe',
      zh: 'JSON 数据契约与 API 密钥安全',
    },
    subtitle: {
      en: 'Fix broken JSON payloads, handle 401 vs 422 errors, and keep API keys strictly on the server.',
      zh: '修复残缺 JSON 载荷，区分 401 鉴权失败与 422 参数错误，并守住 API 密钥。',
    },
    estimatedMinutes: 7,
    access: 'paid',
    xpReward: 50,
    simulatorId: 'json-contract',
    glossaryIds: ['json', 'api', 'api-key', 'http'],
    steps: [
      {
        id: '2-3-step-1',
        heading: {
          en: '1. Gate 1: Authentication (401 Unauthorized)',
          zh: '1. 第一道关：身份鉴权（401 未授权）',
        },
        body: {
          en: 'Before an [[api|API]] reads your data, it checks your [[api-key|API Key]] or session. Try sending a request before attaching the server key to see 401 Unauthorized.',
          zh: '在 [[api|API]] 读取你的请求数据前，会先核验 [[api-key|API 密钥]]。先在不附带密钥时发一次请求，观察 401 拦截。',
        },
        keyTakeaway: {
          en: '401 means missing or invalid credentials—never leak real keys in browser code.',
          zh: '401 代表缺少或错误的凭证——切记不要把密钥放进浏览器端代码。',
        },
      },
      {
        id: '2-3-step-2',
        heading: {
          en: '2. Gate 2: Schema Validation (422 Error)',
          zh: '2. 第二道关：JSON 数据契约校验（422 报错）',
        },
        body: {
          en: 'Once authenticated via your backend proxy, the API checks your [[json|JSON]] payload. If a required field like "quantity" is missing, it rejects with 422.',
          zh: '通过服务端代理附上密钥后，接口会校验 [[json|JSON]] 结构。若缺少必填字段 "quantity"，则返回 422 校验失败。',
        },
        keyTakeaway: {
          en: '401 = who are you?; 422 = valid caller, invalid JSON payload.',
          zh: '401 查“你是谁”，422 查“数据写对没”。',
        },
      },
      {
        id: '2-3-step-3',
        heading: {
          en: '3. Fix the JSON Contract → 201 Created',
          zh: '3. 修复 JSON 契约 → 成功拿到 201 Created',
        },
        body: {
          en: 'Repair the JSON payload to include both "item" and "quantity": 2, then send again to pass both gates and receive [[http|201 Created]].',
          zh: '补全 "item" 与 "quantity": 2 后再次发送，就能顺利通过两道关卡拿到 [[http|201 Created]]。',
        },
        keyTakeaway: {
          en: 'Authenticate on the server + validate JSON schemas = reliable APIs.',
          zh: '服务端鉴权 + 严格 JSON 契约校验 = 稳健可靠的接口。',
        },
      },
    ],
    missions: [
      {
        id: 'm2-3-401',
        label: {
          en: 'Send POST /api/orders without Server API Key enabled → observe 401 Unauthorized',
          zh: '在未启用服务端密钥代理时发送 POST /api/orders → 观察 401 未授权拦截',
        },
        hint: {
          en: 'Leave "Attach Server API Key" OFF and click "Send POST".',
          zh: '保持“服务端附加 API 密钥”关闭，点击“发送 POST 请求”。',
        },
      },
      {
        id: 'm2-3-422',
        label: {
          en: 'Attach Server Key with broken/incomplete JSON → observe 422 Validation Error',
          zh: '开启服务端密钥后发送残缺的 JSON → 观察 422 校验报错',
        },
        hint: {
          en: 'Turn ON "Attach Server API Key" while the JSON is missing "quantity" (or has syntax errors) and send.',
          zh: '打开“服务端附加 API 密钥”开关，保持默认缺失 quantity 的 JSON 并点击发送。',
        },
      },
      {
        id: 'm2-3-201',
        label: {
          en: 'Repair the JSON payload (valid syntax + item + quantity >= 1) → achieve 201 Created',
          zh: '补全合法 JSON 载荷（含 item 与 >=1 的 quantity）→ 获得 201 Created',
        },
        hint: {
          en: 'Click "Auto-Fix JSON" or edit the JSON to valid format with quantity: 2, then Send.',
          zh: '点击“修复为合法 JSON”或手动补全 "quantity": 2，再点击发送。',
        },
      },
    ],
    quiz: [
      {
        id: 'q2-3-1',
        prompt: {
          en: 'Your app calls an API with a valid key, but forgets the required "quantity" number in the JSON body. Which status fits best?',
          zh: '请求带对了密钥，但 JSON 里漏掉了必填的数字字段 "quantity"，服务端最应该返回哪个状态码？',
        },
        options: [
          { id: 'a', text: { en: '401 Unauthorized', zh: '401 Unauthorized' } },
          { id: 'b', text: { en: '422 Unprocessable Entity (Schema Error)', zh: '422 Unprocessable Entity（参数校验失败）' } },
          { id: 'c', text: { en: '201 Created', zh: '201 Created' } },
        ],
        correctOptionId: 'b',
        explanation: {
          en: '401 is for missing/bad auth; 422 tells the caller their JSON failed schema validation.',
          zh: '401 专指鉴权失败；422 表示身份合法，但提交的 JSON 字段没有通过契约校验。',
        },
      },
      {
        id: 'q2-3-2',
        prompt: {
          en: 'Where should GEMINI_API_KEY or STRIPE_SECRET_KEY be stored in a Next.js app?',
          zh: 'GEMINI_API_KEY 或 STRIPE_SECRET_KEY 应该存放在 Next.js 项目的哪里？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'In server-only environment variables read inside Route Handlers (/api/*)',
              zh: '存放在仅服务端可读的环境变量中，只在 /api/* 等服务端路由里读取',
            },
          },
          {
            id: 'b',
            text: {
              en: 'In NEXT_PUBLIC_GEMINI_KEY so the browser can call Gemini faster',
              zh: '放进 NEXT_PUBLIC_GEMINI_KEY 让浏览器直接连 Gemini',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Anything prefixed with NEXT_PUBLIC_ is compiled into public browser JavaScript where anyone can copy it.',
          zh: '任何带 NEXT_PUBLIC_ 前缀的变量都会被打包进公开的前端 JS 代码中，任何人都能直接复制盗用。',
        },
      },
    ],
  },
];