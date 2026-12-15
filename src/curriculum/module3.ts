import type { LessonUnit } from './types';

export const MODULE_3_UNITS: LessonUnit[] = [
  {
    code: '3.1',
    slug: 'sql-tables-keys',
    moduleSlug: 'databases-rag',
    order: 1,
    title: {
      en: 'Visual SQL Tables & Foreign Keys',
      zh: '可视化 SQL 数据表与外键关联',
    },
    subtitle: {
      en: 'Query users and orders interactively, trace foreign-key links, and see why relational integrity matters.',
      zh: '交互式查询用户与订单表，追踪外键关系，看懂关系型数据库为何稳如磐石。',
    },
    estimatedMinutes: 7,
    access: 'account',
    xpReward: 50,
    simulatorId: 'sql-explorer',
    glossaryIds: ['sql', 'server'],
    steps: [
      {
        id: '3-1-step-1',
        heading: {
          en: '1. Structured rows live in SQL Tables',
          zh: '1. 结构化数据按行存储在 SQL 数据表中',
        },
        body: {
          en: 'A [[sql|SQL]] database stores users, orders, and progress in clean tables where every row has a unique Primary Key (id). Try filtering the users table by plan tier.',
          zh: '[[sql|SQL]] 数据库把用户、订单和进度存放在结构清晰的数据表里，每行都有唯一主键（id）。试着按套餐筛选用户表。',
        },
        keyTakeaway: {
          en: 'SQL WHERE filters find exact rows in milliseconds.',
          zh: 'SQL 的 WHERE 条件可以在毫秒内精准筛出目标行。',
        },
      },
      {
        id: '3-1-step-2',
        heading: {
          en: '2. Foreign Keys link tables with JOIN',
          zh: '2. 外键与 JOIN 把两张表安全连接起来',
        },
        body: {
          en: 'Instead of copying a user’s name and email onto every order row, the orders table stores user_id as a Foreign Key. A JOIN combines both tables cleanly.',
          zh: 'orders 订单表不需要重复保存用户姓名和邮箱，只需记录 user_id 外键即可，需要汇总时通过 JOIN 瞬间拼合。',
        },
        keyTakeaway: {
          en: 'Storing user_id once avoids out-of-sync duplicate data.',
          zh: '通过外键关联而非重复抄录，能彻底避免数据改了一处漏另一处。',
        },
      },
      {
        id: '3-1-step-3',
        heading: {
          en: '3. Relational Integrity blocks orphan records',
          zh: '3. 关系完整性规则拦截“无主孤儿订单”',
        },
        body: {
          en: 'If a buggy script tries to insert an order for user_id = 999 (who does not exist), SQL rejects it immediately with a Foreign Key Constraint error.',
          zh: '如果有 Bug 试图给不存在的 user_id = 999 插入订单，数据库会直接抛出外键约束错误并拒绝写入。',
        },
        keyTakeaway: {
          en: 'Database constraints protect your data even if application code has a bug.',
          zh: '数据库约束是数据准确性的最后一道硬防线。',
        },
      },
    ],
    missions: [
      {
        id: 'm3-1-filter',
        label: {
          en: 'Filter the users table to show only "pro" plan learners',
          zh: '筛选 users 表，仅显示 "pro" 套餐的用户记录',
        },
        hint: {
          en: 'Click the "WHERE plan = \'pro\'" filter button.',
          zh: '点击“WHERE plan = \'pro\'”筛选按钮。',
        },
      },
      {
        id: 'm3-1-join',
        label: {
          en: 'Run the JOIN query linking users.id to orders.user_id',
          zh: '运行 JOIN 查询，通过 users.id 与 orders.user_id 关联两张表',
        },
        hint: {
          en: 'Click "Run JOIN users + orders".',
          zh: '点击“运行 JOIN 关联查询”按钮。',
        },
      },
      {
        id: 'm3-1-orphan',
        label: {
          en: 'Test inserting an orphan order for nonexistent user_id = 999',
          zh: '尝试向不存在的 user_id = 999 插入一条孤儿订单，观察数据库拦截',
        },
        hint: {
          en: 'Click "Insert Order (user_id: 999)".',
          zh: '点击“尝试插入无效订单 (user_id: 999)”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q3-1-1',
        prompt: {
          en: 'Why does the orders table store user_id instead of copying the user’s full profile every time?',
          zh: '为什么 orders 订单表只存 user_id，而不是每次都把用户完整资料再抄一遍？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Foreign keys keep a single source of truth so updating the user updates all linked views',
              zh: '外键保证了单一数据源，用户信息更新时所有关联查询都会自动保持一致',
            },
          },
          {
            id: 'b',
            text: {
              en: 'SQL cannot store text strings like email addresses',
              zh: '因为 SQL 不能保存邮箱字符串',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Foreign keys prevent duplicate, conflicting copies and enforce valid user references.',
          zh: '外键避免了重复冗余与数据打架，还能确保每笔订单都指向真实存在的用户。',
        },
      },
      {
        id: 'q3-1-2',
        prompt: {
          en: 'What happens when you try to insert a row referencing a deleted or missing parent ID?',
          zh: '当试图插入一条引用了不存在父 ID 的记录时，Foreign Key 约束会怎么做？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'PostgreSQL rejects the insert to prevent orphan data',
              zh: 'PostgreSQL 会直接拒绝插入，防止产生无主孤儿数据',
            },
          },
          {
            id: 'b',
            text: {
              en: 'It silently deletes the whole database',
              zh: '它会悄悄清空整个数据库',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Referential integrity rejects invalid foreign keys before corrupt data enters the table.',
          zh: '参照完整性约束会在脏数据入库前第一时间拦截报错。',
        },
      },
    ],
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
    subtitle: {
      en: 'Compare brittle keyword search against vector embeddings that match meaning across EN and 中文.',
      zh: '对比死板的关键词匹配与跨语言向量嵌入，直观看到“意思相近”如何被算出来。',
    },
    estimatedMinutes: 7,
    access: 'paid',
    xpReward: 50,
    simulatorId: 'vector-space',
    glossaryIds: ['vector', 'rag'],
    steps: [
      {
        id: '3-2-step-1',
        heading: {
          en: '1. Why plain Keyword Search misses meaning',
          zh: '1. 为什么传统关键词搜索经常“搜不到”',
        },
        body: {
          en: 'Traditional text search only finds exact spelling matches. Searching "cancel subscription" or "退款规则" returns 0 results if your doc says "14-day refund policy".',
          zh: '传统关键词匹配只认字面完全一致。如果文档写的是“14-day refund policy”，用户搜“cancel subscription”或“退款规则”就会搜出 0 条结果。',
        },
        keyTakeaway: {
          en: 'Keywords match letters; users search by intent and meaning.',
          zh: '关键词只看字符拼写，但用户搜索的是背后意思。',
        },
      },
      {
        id: '3-2-step-2',
        heading: {
          en: '2. Vector Embeddings map meaning into coordinates',
          zh: '2. 向量嵌入把“语义”变成空间坐标',
        },
        body: {
          en: 'An embedding model turns each paragraph into a [[vector|Vector]]—a coordinate in meaning-space. Similar ideas land close together even across English and 中文!',
          zh: '嵌入模型会把每段话转换成 [[vector|向量]] 坐标。意思相近的句子即使中英文不同，在坐标图上也会紧紧挨在一起！',
        },
        keyTakeaway: {
          en: 'Cosine similarity scores close meanings near 0.90+ and unrelated topics near 0.15.',
          zh: '余弦相似度越高（如 0.90+）代表意思越近，无关主题则接近 0.15。',
        },
      },
      {
        id: '3-2-step-3',
        heading: {
          en: '3. Inspect Top-K semantic neighbors',
          zh: '3. 测试不同提问在语义地图中的最近邻',
        },
        body: {
          en: 'Try switching queries to watch the query dot jump across the 2D semantic map and retrieve the closest matching knowledge chunks automatically.',
          zh: '切换不同问题，观察查询点如何在二维语义地图上移动，并自动抓出距离最近的相关知识块。',
        },
        keyTakeaway: {
          en: 'Vector search is the retrieval engine powering modern RAG systems.',
          zh: '向量语义检索正是现代 RAG 知识库的底层核心引擎。',
        },
      },
    ],
    missions: [
      {
        id: 'm3-2-keyword',
        label: {
          en: 'Run Keyword Search on "cancel subscription" to see 0 exact matches',
          zh: '用“关键词模式”搜索 "cancel subscription"，观察 0 命中的尴尬',
        },
        hint: {
          en: 'Keep Search Mode on "Keyword" and click Search.',
          zh: '保持检索模式为“关键词匹配”，点击搜索。',
        },
      },
      {
        id: 'm3-2-vector',
        label: {
          en: 'Switch to Vector Search and observe the semantic match (0.91 score)',
          zh: '切换至“向量语义检索”，观察跨表述匹配（0.91 高分命中）',
        },
        hint: {
          en: 'Switch Mode to "Vector Cosine" and click Search.',
          zh: '切换到“向量余弦检索”模式并点击搜索。',
        },
      },
      {
        id: 'm3-2-query',
        label: {
          en: 'Test the cross-language query "如何连接日历工具 (MCP)" on the 2D map',
          zh: '测试跨语言查询“如何连接日历工具 (MCP)”，观察语义坐标定位',
        },
        hint: {
          en: 'Select the "MCP tools (中文)" query chip.',
          zh: '点击“MCP 工具（中文）”预设查询按钮。',
        },
      },
    ],
    quiz: [
      {
        id: 'q3-2-1',
        prompt: {
          en: 'How can Vector Search match a Chinese user question to an English help document?',
          zh: '为什么向量检索能用中文问题搜出英文帮助文档里的答案？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Multilingual embeddings place equivalent meanings near the same vector coordinates',
              zh: '多语言嵌入模型会把相同语义的中英文映射到相近的向量坐标区域',
            },
          },
          {
            id: 'b',
            text: {
              en: 'It only checks the first letter of each sentence',
              zh: '因为它只对比每句话的第一个字母',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Embeddings encode semantic intent rather than exact spelling, enabling cross-lingual retrieval.',
          zh: '向量编码的是语义意图而非字面拼写，因此天然支持跨语言语义匹配。',
        },
      },
      {
        id: 'q3-2-2',
        prompt: {
          en: 'Which cosine similarity score indicates the strongest semantic match?',
          zh: '以下哪个余弦相似度分数代表两段文本的语义最接近？',
        },
        options: [
          { id: 'a', text: { en: '0.12', zh: '0.12' } },
          { id: 'b', text: { en: '0.92', zh: '0.92' } },
        ],
        correctOptionId: 'b',
        explanation: {
          en: 'Cosine similarity closer to 1.0 means the two vectors point in nearly the same semantic direction.',
          zh: '余弦相似度越接近 1.0，表示两个向量在语义空间里的方向越一致。',
        },
      },
    ],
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
    subtitle: {
      en: 'Tune chunk sizes, inspect retrieved Top-K snippets, and toggle grounding to eliminate made-up facts.',
      zh: '调节文档切块大小与 Top-K 数量，开启上下文引用彻底消除胡编乱造。',
    },
    estimatedMinutes: 8,
    access: 'paid',
    xpReward: 60,
    simulatorId: 'rag-pipeline',
    glossaryIds: ['rag', 'vector', 'hallucination'],
    steps: [
      {
        id: '3-3-step-1',
        heading: {
          en: '1. Without RAG, models guess private policies',
          zh: '1. 没有 RAG 时，大模型只能靠“猜”',
        },
        body: {
          en: 'An LLM trained months ago has never seen your company handbook. Ask about your refund window with [[rag|RAG]] OFF and watch it trigger a confident [[hallucination|hallucination]].',
          zh: '几个月前训练好的大模型没读过你公司的最新手册。如果在关闭 [[rag|RAG]] 时提问，它会自信地产生 [[hallucination|幻觉]] 并编造天数。',
        },
        keyTakeaway: {
          en: 'Never rely on model memory for private, changing, or contractual facts.',
          zh: '凡是涉及私有文档、实时规则或合同条款，绝不能让模型凭空盲猜。',
        },
      },
      {
        id: '3-3-step-2',
        heading: {
          en: '2. Chunking & Top-K shape retrieval quality',
          zh: '2. 切块大小与 Top-K 决定找不找得到关键句',
        },
        body: {
          en: 'Docs are split into chunks before indexing. Too tiny cuts sentences in half; too huge wastes tokens. Tune Chunk Size and Top-K to pull the exact refund paragraph.',
          zh: '文档入库前需要切块：切太碎会丢失上下文，切太大又浪费 Token。把切片大小与 Top-K 调到合适区间，才能完整捞出政策原文。',
        },
        keyTakeaway: {
          en: 'Balanced chunks (~250–500 tokens) + Top-K = 3–5 cover most Q&A apps cleanly.',
          zh: '适中的切片粒度搭配 Top-K = 3–5 往往能兼顾准确度与上下文成本。',
        },
      },
      {
        id: '3-3-step-3',
        heading: {
          en: '3. Grounded answers cite exact retrieved chunks',
          zh: '3. 开启引用溯源，让每句回答都有据可查',
        },
        body: {
          en: 'Pass the retrieved Top-K chunks into the prompt and instruct the model to cite [Chunk #2]. Run the pipeline now to verify the grounded 14-day policy answer.',
          zh: '把检索出的 Top-K 段落放进提示词并要求标注出处 [Chunk #2]，现在运行流水线验证基于真实原文的回答。',
        },
        keyTakeaway: {
          en: 'RAG = Search your trusted data first + Generate with citations.',
          zh: 'RAG 的本质就是“先检索可信原文，再附带出处作答”。',
        },
      },
    ],
    missions: [
      {
        id: 'm3-3-no-rag',
        label: {
          en: 'Ask the refund question with RAG OFF to observe an ungrounded hallucination',
          zh: '在 RAG 关闭状态下提问退款期限，观察模型如何胡编幻觉',
        },
        hint: {
          en: 'Keep RAG OFF and click "Ask Assistant".',
          zh: '保持 RAG 开关关闭，点击“向助手提问”。',
        },
      },
      {
        id: 'm3-3-tune',
        label: {
          en: 'Enable RAG and set Top-K to 3 so the policy snippet is retrieved',
          zh: '开启 RAG 并将 Top-K 调至 3，确保成功捞出退款政策原文切片',
        },
        hint: {
          en: 'Toggle RAG ON and set Top-K >= 3.',
          zh: '打开 RAG 开关，并把 Top-K 滑块设到 3 或以上。',
        },
      },
      {
        id: 'm3-3-verify',
        label: {
          en: 'Run the RAG pipeline and verify the cited "14 days" answer',
          zh: '再次点击提问，验证模型基于 [Chunk #2] 给出的真实 “14 天” 回答',
        },
        hint: {
          en: 'Click "Ask Assistant" with RAG ON and Top-K >= 3.',
          zh: '保持 RAG 开启且 Top-K >= 3，再次点击“向助手提问”。',
        },
      },
    ],
    quiz: [
      {
        id: 'q3-3-1',
        prompt: {
          en: 'What happens if your document chunks are cut too small (e.g., 20 characters each)?',
          zh: '如果把文档切块切得太碎（例如每块只有十几个字），会导致什么问题？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'Sentences lose surrounding context, so the AI receives incomplete fragments',
              zh: '句子被拦腰斩断、缺少前后文语境，导致模型拿到碎片信息而答非所问',
            },
          },
          {
            id: 'b',
            text: {
              en: 'It makes the database store infinite money',
              zh: '会让数据库自动变快一万倍',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Tiny chunks split facts from their qualifiers (like "14 days" separated from "refund window").',
          zh: '过碎的切块会把条件和结论拆散，模型看不到完整语义。',
        },
      },
      {
        id: 'q3-3-2',
        prompt: {
          en: 'Why does RAG reduce hallucinations better than raising or lowering Temperature alone?',
          zh: '为什么 RAG 比单纯调低 Temperature 更能消除业务事实错误？',
        },
        options: [
          {
            id: 'a',
            text: {
              en: 'RAG supplies the actual ground-truth text in the prompt before the model answers',
              zh: '因为 RAG 在作答前直接把真实的权威原文放进了提示词里作为依据',
            },
          },
          {
            id: 'b',
            text: {
              en: 'RAG disables all HTTP requests',
              zh: '因为 RAG 会禁用所有 HTTP 请求',
            },
          },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Low Temperature cannot invent facts the model never saw; RAG injects those facts into context.',
          zh: '调低温度无法无中生有变出私有事实；RAG 则把真实依据直接摆在模型面前。',
        },
      },
    ],
  },
];