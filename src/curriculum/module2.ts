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
    access: 'free',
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
          en: 'Your browser or phone is the [[client|Client]]. When you click a button, it sends a request across the internet to an [[api|API]] endpoint running on a [[server|Server]]—like placing an order at a restaurant counter.',
          zh: '你的浏览器或手机 App 是 [[client|客户端]]。每次点击操作，都会向远程 [[server|服务器]] 上的 [[api|API 接口]] 发出一次请求——就像到柜台递交点单。',
        },
        keyTakeaway: {
          en: 'GET asks to read data; POST asks the server to create or process something.',
          zh: 'GET 用来“读取查询”，POST 用来“提交创建或处理”。',
        },
      },
      {
        id: '2-1-step-2',
        heading: {
          en: '2. Three HTTP Status Codes explain 90% of bugs',
          zh: '2. 看懂这三个 HTTP 状态码，秒懂 90% 线上报错',
        },
        body: {
          en: 'Every reply carries an [[http|HTTP Status Code]]: 200 OK means success, 404 Not Found means the URL or item does not exist, and 500 Internal Server Error means the server code or database crashed.',
          zh: '每次响应都自带三位 [[http|HTTP 状态码]]：200 代表成功，404 代表地址或资源不存在（多半路径写错），500 则说明后端代码或数据库出了故障。',
        },
        keyTakeaway: {
          en: '4xx = caller mistake (bad path/input); 5xx = server-side failure.',
          zh: '4xx 通常是调用方传错了地址或参数；5xx 则是服务端内部出错。',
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
    access: 'free',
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
          en: 'Because the [[client|Client]] runs on the user’s computer, anyone can open Browser DevTools and edit HTML or outgoing [[json|JSON]] requests—changing a $99 course into $1 before hitting Pay.',
          zh: '因为 [[client|前端]] 运行在用户自己的电脑上，任何人都能打开浏览器开发者工具修改页面或即将发出的 [[json|JSON]] 数据——在付款前把 $99 的课程改成 $1。',
        },
        keyTakeaway: {
          en: 'Visual prices in the browser are for display only; they are never proof of cost.',
          zh: '网页上显示的价格只是给人看的，绝不能作为最终扣款依据。',
        },
      },
      {
        id: '2-2-step-2',
        heading: {
          en: '2. Server-Side DB Price Lookup stops the hack',
          zh: '2. 让服务器亲自去数据库查原价',
        },
        body: {
          en: 'A safe [[server|Server]] ignores client-sent prices—or compares them against the true database price and immediately returns [[http|400 Bad Request]] (Price Tampering Rejected).',
          zh: '安全的 [[server|服务器]] 只接收商品 ID，自己去数据库查真实单价；如果发现前端传来的金额对不上，立刻返回 [[http|400 Bad Request]] 拒绝交易。',
        },
        keyTakeaway: {
          en: 'Play the attacker first in DevTools, then enable Server Validation to catch yourself!',
          zh: '先在右侧扮演黑客把价格改成 $1 体验漏洞，再开启后端查库防线亲手拦住自己。',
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
          en: '1. APIs enforce strict Contracts (401 vs 422)',
          zh: '1. 接口契约先查“你是谁”(401)，再查“写对没”(422)',
        },
        body: {
          en: 'Before accepting data, an [[api|API]] checks your [[api-key|API Key]] or session (returning 401 Unauthorized if missing). Next, it validates your [[json|JSON]] payload structure—returning 422 if fields are malformed or missing.',
          zh: '在接收数据前，[[api|API]] 会先核验 [[api-key|API 密钥]] 或登录态（缺失则报 401 未授权）；接着校验 [[json|JSON]] 结构（缺少必填字段则报 422 参数校验失败）。',
        },
        keyTakeaway: {
          en: '401 = missing/invalid credentials; 422 = valid caller, invalid JSON payload.',
          zh: '401 代表身份凭证没带或不对；422 代表身份对了但提交的数据格式不合规定。',
        },
      },
      {
        id: '2-3-step-2',
        heading: {
          en: '2. Route API Keys through your Backend Proxy',
          zh: '2. 永远通过服务端代理携带私密密钥',
        },
        body: {
          en: 'Never attach paid third-party keys inside browser fetch calls or NEXT_PUBLIC_ variables. Keep the key on your server route and let the browser call your own endpoint.',
          zh: '绝不能在前端 fetch 或 NEXT_PUBLIC_ 变量里放入付费第三方密钥。让浏览器先请求你自己的后端路由，再由后端悄悄带上密钥去调用下游服务。',
        },
        keyTakeaway: {
          en: 'Authenticate first, validate schema second, and achieve 201 Created.',
          zh: '先过 401 鉴权关、再过 422 格式关，最终稳稳拿到 201 Created。',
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