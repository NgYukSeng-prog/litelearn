'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, Database, Filter, Link2 } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

const USERS_TABLE = [
  { id: 1, name: 'Alice', plan: 'pro' },
  { id: 2, name: 'Bob', plan: 'free' },
  { id: 3, name: 'Chen', plan: 'pro' },
];

const ORDERS_TABLE = [
  { orderId: 'ord_101', userId: 1, item: 'Pro Monthly', amount: '$12' },
  { orderId: 'ord_102', userId: 3, item: 'Lifetime', amount: '$49' },
];

export function SqlExplorerSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [filterPro, setFilterPro] = useState(false);
  const [joined, setJoined] = useState(false);
  const [fkError, setFkError] = useState(false);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setFilterPro(false);
    setJoined(false);
    setFkError(false);
  }, [resetSignal]);

  useEffect(() => {
    onStateSummaryChange(
      `Unit 3.1: filterPro=${filterPro}, joined=${joined}, fkError=${fkError}`
    );
  }, [filterPro, joined, fkError, onStateSummaryChange]);

  const toggleProFilter = () => {
    const next = !filterPro;
    setFilterPro(next);
    setFkError(false);
    if (next) {
      onMissionComplete('m3-1-filter');
      onLogChange?.({
        status: 'WHERE plan = pro',
        tone: 'indigo',
        message: {
          en: 'SQL WHERE filtered 3 users down to the 2 active Pro subscribers.',
          zh: 'SQL WHERE 条件精准筛出了 2 位 Pro 付费用户。',
        },
      });
    }
  };

  const runJoin = () => {
    setJoined(true);
    setFkError(false);
    onMissionComplete('m3-1-join');
    onLogChange?.({
      status: 'JOIN Complete',
      tone: 'emerald',
      message: {
        en: 'Joined users.id = orders.user_id to combine buyer names with order amounts.',
        zh: '通过 users.id = orders.user_id 外键关联，成功拼合买家姓名与订单金额。',
      },
    });
  };

  const testOrphanInsert = () => {
    setFkError(true);
    onMissionComplete('m3-1-orphan');
    onLogChange?.({
      status: '23503 FK Violation',
      tone: 'danger',
      message: {
        en: 'PostgreSQL blocked user_id=999: Foreign Key constraint prevents orphan rows.',
        zh: 'PostgreSQL 拒绝写入 user_id=999：外键约束成功拦住了“无主孤儿订单”。',
      },
    });
  };

  const visibleUsers = filterPro
    ? USERS_TABLE.filter((u) => u.plan === 'pro')
    : USERS_TABLE;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 flex flex-wrap gap-2.5">
        <SpotlightTarget active={activeMissionId === 'm3-1-filter'} locale={locale}>
          <button
            type="button"
            onClick={toggleProFilter}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-mono font-semibold cursor-pointer transition-colors ${
              filterPro
                ? 'border-accent bg-accent text-white'
                : 'border-border/80 bg-surface text-ink hover:border-accent'
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            <span>WHERE plan = &apos;pro&apos;</span>
          </button>
        </SpotlightTarget>

        {stage >= 1 && (
          <SpotlightTarget active={activeMissionId === 'm3-1-join'} locale={locale}>
            <button
              type="button"
              onClick={runJoin}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                joined
                  ? 'border-success/50 bg-success/15 text-success-ink'
                  : 'border-border/80 bg-surface text-ink hover:border-accent'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '运行 JOIN 关联查询' : 'Run JOIN users + orders'}</span>
            </button>
          </SpotlightTarget>
        )}

        {stage >= 2 && (
          <SpotlightTarget active={activeMissionId === 'm3-1-orphan'} locale={locale}>
            <button
              type="button"
              onClick={testOrphanInsert}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2 text-xs font-semibold text-danger-ink hover:bg-danger/20 cursor-pointer"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>
                {locale === 'zh' ? '尝试插入无效订单 (user_id: 999)' : 'Insert Order (user_id: 999)'}
              </span>
            </button>
          </SpotlightTarget>
        )}
      </div>

      <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-border/70 bg-surface p-3 space-y-2 overflow-x-auto">
            <p className="font-mono font-bold text-ink flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-accent" />
              <span>users</span>
            </p>
            <table className="w-full text-left font-mono text-[11px]">
              <thead>
                <tr className="text-ink-secondary border-b border-border/60">
                  <th className="py-1 pr-2">id (PK)</th>
                  <th className="py-1 pr-2">name</th>
                  <th className="py-1">plan</th>
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map((u) => (
                  <tr key={u.id} className="border-b border-border/40 last:border-0">
                    <td className="py-1.5 pr-2 font-bold text-accent">{u.id}</td>
                    <td className="py-1.5 pr-2 text-ink">{u.name}</td>
                    <td className="py-1.5 text-ink-secondary">{u.plan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {stage >= 1 && (
            <div className="rounded-xl border border-border/70 bg-surface p-3 space-y-2 overflow-x-auto">
              <p className="font-mono font-bold text-ink flex items-center gap-1.5">
                <Link2 className="h-3.5 w-3.5 text-success-ink" />
                <span>orders</span>
              </p>
              <table className="w-full text-left font-mono text-[11px]">
                <thead>
                  <tr className="text-ink-secondary border-b border-border/60">
                    <th className="py-1 pr-2">order</th>
                    <th className="py-1 pr-2">user_id (FK)</th>
                    <th className="py-1">amount</th>
                  </tr>
                </thead>
                <tbody>
                  {ORDERS_TABLE.map((o) => (
                    <tr key={o.orderId} className="border-b border-border/40 last:border-0">
                      <td className="py-1.5 pr-2 text-ink">{o.orderId}</td>
                      <td className="py-1.5 pr-2 font-bold text-accent">{o.userId}</td>
                      <td className="py-1.5 text-success-ink">{o.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {joined && stage >= 1 && (
          <div className="rounded-xl border border-success/35 bg-success/10 p-3 text-xs font-mono space-y-1">
            <p className="font-bold text-success-ink">
              SELECT users.name, orders.item, orders.amount FROM orders JOIN users ON users.id = orders.user_id
            </p>
            <p className="text-ink">→ Alice · Pro Monthly ($12) | Chen · Lifetime ($49)</p>
          </div>
        )}

        {fkError && (
          <div className="rounded-xl border border-danger/35 bg-danger/10 p-3 text-xs text-danger-ink font-mono">
            ERROR 23503: insert on table &quot;orders&quot; violates foreign key constraint — user_id=999 does not exist in users!
          </div>
        )}
      </div>
    </div>
  );
}