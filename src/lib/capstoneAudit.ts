import type { LocalizedText } from '@/i18n/types';

export interface CapstoneArchitectureConfig {
  frontend: 'public_ui_only' | 'exposed_next_public_key';
  auth: 'auth_jwt_rls' | 'none';
  serverApi: 'atomic_quota_proxy' | 'unbounded_client_fetch';
  knowledge: 'chunked_rag_vectors' | 'none';
  tools: 'mcp_approval_max_steps' | 'unguarded_loop';
  gateway: 'smart_router_fallback' | 'single_frontier_no_cap';
}

export const DEFAULT_BROKEN_CAPSTONE: CapstoneArchitectureConfig = {
  frontend: 'exposed_next_public_key',
  auth: 'none',
  serverApi: 'unbounded_client_fetch',
  knowledge: 'none',
  tools: 'unguarded_loop',
  gateway: 'single_frontier_no_cap',
};

export const RECOMMENDED_CAPSTONE: CapstoneArchitectureConfig = {
  frontend: 'public_ui_only',
  auth: 'auth_jwt_rls',
  serverApi: 'atomic_quota_proxy',
  knowledge: 'chunked_rag_vectors',
  tools: 'mcp_approval_max_steps',
  gateway: 'smart_router_fallback',
};

export interface CapstoneAuditCheck {
  id: string;
  label: LocalizedText;
  passed: boolean;
  remediation: LocalizedText;
}

export interface CapstoneAuditReport {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  checks: CapstoneAuditCheck[];
}

export function runCapstoneProductionAudit(
  config: CapstoneArchitectureConfig
): CapstoneAuditReport {
  const checks: CapstoneAuditCheck[] = [
    {
      id: 'secret-hygiene',
      label: {
        en: '1. Secret Hygiene (Zero NEXT_PUBLIC_ keys)',
        zh: '1. 密钥安全规范（严禁 NEXT_PUBLIC_ 暴露）',
      },
      passed:
        config.frontend === 'public_ui_only' &&
        config.serverApi === 'atomic_quota_proxy',
      remediation: {
        en: 'Keep Frontend UI key-free and route AI calls through the Server API Proxy.',
        zh: '确保前端不存密钥，并将 AI 请求改走服务端 API 代理。',
      },
    },
    {
      id: 'auth-rls',
      label: {
        en: '2. Auth & Row-Level Security (RLS)',
        zh: '2. 身份鉴权与数据库 RLS 行级隔离',
      },
      passed: config.auth === 'auth_jwt_rls',
      remediation: {
        en: 'Enable Auth.js JWT + PostgreSQL RLS to isolate user rows.',
        zh: '启用 Auth.js JWT 与 PostgreSQL RLS 防止跨账号越权读取。',
      },
    },
    {
      id: 'cost-quota',
      label: {
        en: '3. Cost & Atomic Daily Quota Caps',
        zh: '3. 成本路由与原子级每日配额上限',
      },
      passed:
        config.serverApi === 'atomic_quota_proxy' &&
        config.gateway === 'smart_router_fallback',
      remediation: {
        en: 'Combine Atomic Daily Quota Proxy with Smart Model Routing + Fallback.',
        zh: '结合服务端原子每日配额与智能模型路由/备用切换。',
      },
    },
    {
      id: 'grounded-rag',
      label: {
        en: '4. Grounded RAG Knowledge Retrieval',
        zh: '4. 可溯源 RAG 向量检索增强',
      },
      passed: config.knowledge === 'chunked_rag_vectors',
      remediation: {
        en: 'Attach Chunked RAG + Vector Search so answers cite trusted docs.',
        zh: '接入切片 RAG + 向量检索，杜绝凭空编造幻觉。',
      },
    },
    {
      id: 'safe-mcp',
      label: {
        en: '5. Safe MCP Approvals & maxSteps Cap',
        zh: '5. MCP 人工审批门与 maxSteps 步数熔断',
      },
      passed: config.tools === 'mcp_approval_max_steps',
      remediation: {
        en: 'Require Human Approval on writes and enforce maxSteps circuit breaker.',
        zh: '为写入操作配置人工审批门并开启 maxSteps 步数上限。',
      },
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  return {
    allPassed: passedCount === checks.length,
    passedCount,
    totalCount: checks.length,
    checks,
  };
}