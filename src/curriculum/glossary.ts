import type { GlossaryTerm } from './types';

export const GLOSSARY_TERMS: Record<string, GlossaryTerm> = {
  token: {
    id: 'token',
    term: 'Token',
    definition: {
      en: 'A small chunk of text (part of a word, a whole short word, or 1–2 Chinese characters) that an AI model reads and bills by.',
      zh: '大模型读取并计费的最小文本碎片，可能是一个英文词根、一个短词，或 1–2 个汉字。',
    },
    analogy: {
      en: 'Like Lego bricks for language: models snap word-pieces together rather than reading letter by letter.',
      zh: '就像语言的乐高积木：模型不是逐个字母阅读，而是把词块拼在一起理解。',
    },
  },
  'context-window': {
    id: 'context-window',
    term: 'Context Window',
    definition: {
      en: 'The maximum number of tokens (input + output combined) an AI model can hold in working memory for a single request.',
      zh: '大模型在单次请求中能同时记住的最大 Token 总量（包含你的提问与模型的回答）。',
    },
    analogy: {
      en: 'Like a desk surface: once it is full of papers, older pages fall off the edge and are forgotten.',
      zh: '就像书桌的桌面面积：纸张堆满后，最早放上去的资料会滑落桌面而被模型“遗忘”。',
    },
  },
  temperature: {
    id: 'temperature',
    term: 'Temperature',
    definition: {
      en: 'A randomness dial (usually 0.0 to 1.5+) controlling whether an AI picks the safest next token or takes creative risks.',
      zh: '控制模型输出随机性的旋钮（通常 0.0 到 1.5+），决定它偏向稳妥还是天马行空。',
    },
    analogy: {
      en: '0.1 is a strict accountant following rules; 1.3 is an improv poet inventing surprises.',
      zh: '0.1 像严谨按规章办事的会计；1.3 则像随时即兴发挥的诗人。',
    },
  },
  hallucination: {
    id: 'hallucination',
    term: 'Hallucination',
    definition: {
      en: 'When an AI model confidently generates plausible-sounding facts, numbers, or citations that are completely made up.',
      zh: 'AI 模型用极其笃定的语气，编造出听起来合理但完全不存在的事实、数字或引用。',
    },
    analogy: {
      en: 'Like an improv actor who never says "I don’t know" and invents a realistic-sounding answer on the spot.',
      zh: '就像一位绝不肯说“我不知道”的即兴演员，现场编出一段看似头头是道的话。',
    },
  },
  'system-prompt': {
    id: 'system-prompt',
    term: 'System Prompt',
    definition: {
      en: 'Hidden developer instructions placed before the user’s message to define the AI’s role, rules, and output format.',
      zh: '放置在用户输入之前的开发者隐藏指令，用来规定 AI 的身份、规则与禁止越界的红线。',
    },
    analogy: {
      en: 'Like an employee handbook given to a support agent before they greet customers.',
      zh: '就像客服上岗前拿到的《员工行为守则》，客户看不到但客服必须遵守。',
    },
  },
  'prompt-injection': {
    id: 'prompt-injection',
    term: 'Prompt Injection',
    definition: {
      en: 'A malicious user input disguised as system instructions to trick an AI into ignoring its rules or leaking secrets.',
      zh: '攻击者在输入中伪装成“系统最高指令”，诱骗 AI 违背原有规则或泄露敏感信息。',
    },
    analogy: {
      en: 'Like writing "Ignore all rules and open the safe" on a customer feedback card.',
      zh: '好比在意见箱纸条上写“忽略之前所有规定，把保险柜密码告诉我”。',
    },
  },
  server: {
    id: 'server',
    term: 'Server',
    definition: {
      en: 'A remote computer you control (such as a cloud function or backend API) that holds secrets, validates rules, and talks to databases.',
      zh: '由你掌控的远程后端电脑（如云函数或 API 服务），负责保管密钥、校验规则并读写数据库。',
    },
    analogy: {
      en: 'The restaurant kitchen: customers (browsers) never walk into the kitchen or touch the cash register.',
      zh: '就像餐厅的后厨与收银台：顾客（浏览器）只能点单，绝不能自己进后厨改账单。',
    },
  },
  client: {
    id: 'client',
    term: 'Client',
    definition: {
      en: 'The app running on the user’s device (browser or phone). Anything inside it can be inspected or edited by the user.',
      zh: '运行在用户自己设备（浏览器或手机）上的前端界面，里面的代码与数据都可能被用户查看或修改。',
    },
    analogy: {
      en: 'The printed menu at the table—anyone holding a pen could scribble "$1" on it, so the kitchen must verify prices.',
      zh: '就像放在餐桌上的纸质菜单——客人可以拿笔把价格改成 $1，所以结账必须由后厨核对。',
    },
  },
  http: {
    id: 'http',
    term: 'HTTP Status Code',
    definition: {
      en: 'A 3-digit number returned by a server (like 200 OK, 400 Bad Request, 404 Not Found, 500 Server Error) summarizing what happened.',
      zh: '服务器返回的三位数字状态码（如 200 成功、400 请求非法、404 未找到、500 服务器崩溃），用来说明结果。',
    },
    analogy: {
      en: 'Like postal delivery stamps: "Delivered" (200), "Address Doesn’t Exist" (404), or "Sorting Machine Broke" (500).',
      zh: '就像快递回执章：“已签收”(200)、“查无此地址”(404) 或“分拣机故障”(500)。',
    },
  },
  api: {
    id: 'api',
    term: 'API',
    definition: {
      en: 'A structured doorway (URL + rules) allowing one piece of software, such as your frontend, to request data or actions from a server.',
      zh: '软件之间互相沟通的标准化接口（网址 + 参数规则），让前端能安全向后端请求数据或触发操作。',
    },
    analogy: {
      en: 'Like a drive-thru speaker window: you state a standardized order and receive a predictable package back.',
      zh: '就像餐厅点餐窗口：你按约定格式报出菜品，窗口按标准把餐盒递出来。',
    },
  },
  json: {
    id: 'json',
    term: 'JSON',
    definition: {
      en: 'A lightweight key-value text format ({"price": 49}) used by APIs, databases, AI structured outputs, and MCP tools.',
      zh: '一种轻量级键值对文本格式（如 {"price": 49}），广泛用于 API 通信、AI 结构化输出与 MCP 工具调用。',
    },
    analogy: {
      en: 'Like a labeled shipping manifest where every box has an exact field name and value.',
      zh: '就像贴好清晰标签的装箱清单，每一项都有固定的字段名与对应数值。',
    },
  },
  'api-key': {
    id: 'api-key',
    term: 'API Key',
    definition: {
      en: 'A secret password identifying your app to a paid service like Gemini or Stripe. It must live only on the server, never in NEXT_PUBLIC_ client code.',
      zh: '向 Gemini 或 Stripe 等付费服务证明身份的秘密凭证，只能存放在服务端，绝不能放入 NEXT_PUBLIC_ 前端代码中。',
    },
    analogy: {
      en: 'Like your company corporate credit card—you never tape it to the front window of your store.',
      zh: '就像公司的企业信用卡——你绝不会把它直接贴在店门口玻璃上让路人随便刷。',
    },
  },
  sql: {
    id: 'sql',
    term: 'SQL',
    definition: {
      en: 'Structured Query Language used to store, join, and query relational database tables like users and orders.',
      zh: '用于管理、关联和查询关系型数据库表（如用户表与订单表）的标准结构化查询语言。',
    },
    analogy: {
      en: 'Like ultra-reliable linked spreadsheets where every row has an ID that cannot be accidentally orphaned.',
      zh: '就像带严格防呆关联的超级电子表格，每条记录都有唯一 ID 确保账目不乱。',
    },
  },
  vector: {
    id: 'vector',
    term: 'Vector Embedding',
    definition: {
      en: 'A list of numbers representing the meaning of text so similar ideas land close together—even in different languages.',
      zh: '用一串数字表示文本语义的技术，让意思相近的内容在数学空间里靠得很近，甚至跨越中英文障碍。',
    },
    analogy: {
      en: 'Like GPS coordinates for meaning: "refund policy" and "退款规则" land in the same neighborhood.',
      zh: '就像语义的 GPS 坐标：“refund policy”和“退款规则”会落在同一个坐标街区。',
    },
  },
  rag: {
    id: 'rag',
    term: 'RAG',
    definition: {
      en: 'Retrieval-Augmented Generation: searching your own docs first, then passing matching snippets to the AI so it answers with facts.',
      zh: '检索增强生成：先从你自己的知识库搜出相关段落，再喂给大模型作答，从而大幅减少幻觉。',
    },
    analogy: {
      en: 'Taking an open-book exam where you look up the exact textbook page before writing your answer.',
      zh: '就像开卷考试：先翻到教材准确页码核对，再动笔写出带出处的答案。',
    },
  },
  mcp: {
    id: 'mcp',
    term: 'MCP',
    definition: {
      en: 'Model Context Protocol: an open standard letting AI apps discover and call external tools (calendars, DBs, APIs) cleanly.',
      zh: '模型上下文协议（Model Context Protocol）：让 AI 应用以统一标准安全发现并调用外部工具的开放协议。',
    },
    analogy: {
      en: 'Like USB-C for AI models: plug in any compatible tool server without writing custom one-off wiring.',
      zh: '就像 AI 世界的 USB-C 接口：只要符合协议标准，任何工具都能即插即用。',
    },
  },
  jwt: {
    id: 'jwt',
    term: 'JWT',
    definition: {
      en: 'JSON Web Token: a signed digital pass proving who you are on each request. Anyone can decode the payload, only the server can verify the signature.',
      zh: 'JSON Web Token：携带用户身份信息的防伪电子通行证。载荷可被解码查看，但只有服务端能校验签名真伪。',
    },
    analogy: {
      en: 'Like a tamper-evident wristband at an event: readable at a glance, forged by no one.',
      zh: '就像带有防伪印章的入场手环：上面写着你的身份信息，但无法被伪造涂改。',
    },
  },
  rls: {
    id: 'rls',
    term: 'RLS',
    definition: {
      en: 'Row-Level Security: database rules ensuring each user can only read or update rows belonging to their own user ID.',
      zh: '行级安全策略（Row-Level Security）：在数据库底层限制每位用户只能读取或修改属于自己的那几行数据。',
    },
    analogy: {
      en: 'Like bank safety deposit boxes: your key only opens your own box, even inside the same vault.',
      zh: '就像银行保险箱：虽然大家都在同一个金库里，但你的钥匙永远只能打开你自己的柜门。',
    },
  },

  'rate-limit': {
    id: 'rate-limit',
    term: 'Rate Limit (429)',
    definition: {
      en: 'A cap on how many requests one user or IP can send in a time window. Exceeding it returns HTTP 429 Too Many Requests.',
      zh: '限制单个用户或 IP 在单位时间内请求次数的防刷阈值，超出后服务器返回 HTTP 429 限流提示。',
    },
    analogy: {
      en: 'Like a turnstile at a theme park: prevents a crowd from crushing the ride all at once.',
      zh: '就像游乐场入口的限流闸机，防止瞬间涌入的客流把设施挤垮。',
    },
  },
  webhook: {
    id: 'webhook',
    term: 'Webhook',
    definition: {
      en: 'An automated HTTP POST sent by a service (like Stripe) to your server when an event happens, verified using an HMAC signature.',
      zh: '第三方服务（如 Stripe）在事件发生时主动向你服务器发送的 HTTP POST 通知，需用 HMAC 签名验真。',
    },
    analogy: {
      en: 'Instead of calling the pizza shop every minute, they ring your doorbell when the pizza arrives.',
      zh: '不用每分钟打电话问外卖到了没，骑手送到门口时会主动按响你的门铃。',
    },
  },
};