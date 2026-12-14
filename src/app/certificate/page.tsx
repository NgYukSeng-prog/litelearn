'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Award, Check, Copy, Printer, ShieldCheck } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { useAuthState } from '@/components/providers/AuthStateContext';
import { withBasePath } from '@/lib/assets';
import { CERTIFICATE_STORAGE_KEY } from '@/components/simulators/module6/CapstoneComposerSim';

function CertificateContent() {
  const { locale } = useLocale();
  const { user, isStaticPreview } = useAuthState();
  const searchParams = useSearchParams();
  const queryCode = searchParams.get('code')?.trim() || '';

  const [code, setCode] = useState(queryCode);
  const [recipientName, setRecipientName] = useState('LiteLearn Builder');
  const [issuedDate, setIssuedDate] = useState('2026-12-15');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user?.name) {
      setRecipientName(user.name);
    }
  }, [user?.name]);

  useEffect(() => {
    let activeCode = queryCode;
    if (!activeCode) {
      try {
        activeCode = window.localStorage.getItem(CERTIFICATE_STORAGE_KEY) || '';
      } catch {
        activeCode = '';
      }
    }
    if (activeCode) {
      setCode(activeCode);
      if (!isStaticPreview) {
        fetch(`/api/certificate?code=${encodeURIComponent(activeCode)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then(
            (
              data: {
                found?: boolean;
                recipientName?: string;
                issuedAt?: string;
              } | null
            ) => {
              if (data?.found) {
                if (data.recipientName) setRecipientName(data.recipientName);
                if (data.issuedAt) setIssuedDate(data.issuedAt.slice(0, 10));
              }
            }
          )
          .catch(() => {});
      }
    }
  }, [queryCode, isStaticPreview]);

  const handleCopy = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  if (!code) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:py-16 text-center space-y-5">
        <div className="rounded-3xl border border-border bg-surface p-8 shadow-sm space-y-4">
          <Award className="h-10 w-10 text-spark-ink mx-auto" />
          <h1 className="text-2xl font-extrabold text-ink">
            {locale === 'zh'
              ? '完成第 6.3 关毕业实战即可解锁证书'
              : 'Complete Capstone 6.3 to Unlock Your Certificate'}
          </h1>
          <p className="text-sm text-ink-secondary leading-relaxed">
            {locale === 'zh'
              ? '通过第 6.3 关的 5 项全栈架构审计并点击“正式发布并领取证书”后，你的专属核验证书就会显示在这里。'
              : 'Pass the 5-point Production Audit in Unit 6.3 and click Launch & Issue Certificate to generate your verifiable credential.'}
          </p>
          <div className="pt-2">
            <Link
              href="/learn/capstone-architecture/capstone-ai-mcp-composer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              {locale === 'zh' ? '前往第 6.3 关毕业实战 →' : 'Open Capstone 6.3 →'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/learn"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{locale === 'zh' ? '返回学习路线图' : 'Back to Learning Map'}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4 text-success-ink" /> : <Copy className="h-4 w-4" />}
            <span>
              {copied
                ? locale === 'zh'
                  ? '已复制链接'
                  : 'Link Copied'
                : locale === 'zh'
                ? '复制分享链接'
                : 'Copy Share Link'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>{locale === 'zh' ? '打印 / 存为 PDF' : 'Print / Save PDF'}</span>
          </button>
        </div>
      </div>

      {/* Recipient Name Editor (hidden on print) */}
      <div className="rounded-2xl border border-border bg-surface p-4 flex flex-col sm:flex-row sm:items-center gap-3 print:hidden">
        <label htmlFor="cert-name" className="text-xs font-semibold text-ink shrink-0">
          {locale === 'zh' ? '证书显示姓名：' : 'Name on Certificate:'}
        </label>
        <input
          id="cert-name"
          type="text"
          value={recipientName}
          onChange={(e) => setRecipientName(e.target.value)}
          className="min-h-[44px] flex-1 rounded-xl border border-border bg-canvas px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
        />
      </div>

      {/* Printable Certificate Card */}
      <div className="rounded-3xl border-2 border-accent/40 bg-surface p-6 sm:p-12 shadow-lg print:shadow-none space-y-8 text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-16 w-16 rounded-2xl overflow-hidden border border-border bg-[#FAF7F2] shadow-xs">
            <img
              src={withBasePath('/litelearn-logo.jpeg')}
              alt="LiteLearn AI Bot"
              className="h-full w-full object-cover"
            />
          </div>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
            LiteLearn · Crafted by LiteWork Group
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-ink-secondary">
            {locale === 'zh' ? '结业认证证书' : 'Certificate of Completion'}
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-ink">
            {recipientName || 'LiteLearn Builder'}
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary max-w-xl mx-auto leading-relaxed">
            {locale === 'zh'
              ? '已顺利完成 LiteLearn 全 6 关 18 个交互式实验室，并通过 AI、服务器、RAG、安全防御及 MCP 全栈架构毕业实战审计。'
              : 'Has successfully completed all 6 Progressive Levels and passed the Full-Stack AI, Servers, RAG, Security & MCP Capstone Production Audit.'}
          </p>
        </div>

        <div className="pt-6 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
          <div>
            <p className="text-ink-secondary">{locale === 'zh' ? '颁发日期' : 'Issued Date'}</p>
            <p className="mt-1 font-bold text-ink">{issuedDate}</p>
          </div>
          <div>
            <p className="text-ink-secondary">{locale === 'zh' ? '核验编码' : 'Verification Code'}</p>
            <p className="mt-1 font-bold text-accent">{code}</p>
          </div>
          <div>
            <p className="text-ink-secondary">{locale === 'zh' ? '认证状态' : 'Status'}</p>
            <p className="mt-1 font-bold text-success-ink inline-flex items-center justify-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              {locale === 'zh' ? '已核验通过' : 'Verified'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CertificatePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-ink-secondary">
          Loading certificate…
        </div>
      }
    >
      <CertificateContent />
    </Suspense>
  );
}