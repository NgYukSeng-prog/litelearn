'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  LifeBuoy,
  Mail,
  Send,
} from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';

type ContactTopic =
  | 'general'
  | 'feedback'
  | 'billing'
  | 'team';

const TOPIC_OPTIONS: Array<{
  id: ContactTopic;
  label: { en: string; zh: string };
}> = [
  { id: 'general', label: { en: 'General Question', zh: '产品咨询与一般问题' } },
  { id: 'feedback', label: { en: 'Feedback / Bug Report', zh: '功能建议 / Bug 反馈' } },
  { id: 'billing', label: { en: 'Billing & Early Access', zh: '账单与抢先体验开通' } },
  { id: 'team', label: { en: 'Team / School Inquiry', zh: '团队与校园合作采购' } },
];

export default function ContactPage() {
  const { locale } = useLocale();
  const supportEmail = UI_COPY.brand.supportEmail;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<ContactTopic>('general');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [submittedDraft, setSubmittedDraft] = useState<{
    subject: string;
    body: string;
    mailtoHref: string;
  } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(supportEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMsg = message.trim();

    if (!cleanName || !cleanEmail.includes('@') || cleanMsg.length < 5) {
      setError(
        locale === 'zh'
          ? '请填写你的称呼、有效邮箱以及至少 5 个字的留言内容。'
          : 'Please enter your name, a valid email address, and a brief message (5+ characters).'
      );
      return;
    }

    setError('');
    const topicObj =
      TOPIC_OPTIONS.find((item) => item.id === topic) ?? TOPIC_OPTIONS[0];
    const subject = `[LiteLearn · ${topicObj.label[locale]}] from ${cleanName}`;
    const body = [
      `Name: ${cleanName}`,
      `Reply-To: ${cleanEmail}`,
      `Topic: ${topicObj.label.en} (${topicObj.label.zh})`,
      '',
      cleanMsg,
    ].join('\n');

    const mailtoHref = `mailto:${supportEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    setSubmittedDraft({ subject, body, mailtoHref });
  };

  const handleCopySummary = async () => {
    if (!submittedDraft) return;
    try {
      await navigator.clipboard.writeText(
        `To: ${supportEmail}\nSubject: ${submittedDraft.subject}\n\n${submittedDraft.body}`
      );
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] space-y-10">
      <header className="space-y-3 max-w-2xl">
        <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
          {locale === 'zh' ? '联系 LITEWORK GROUP' : 'CONTACT LITEWORK GROUP'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
          {locale === 'zh' ? '联系我们' : 'Contact Us'}
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
          {locale === 'zh'
            ? '无论是课程建议、学校或团队批量开通、商业合作还是账号协助，欢迎随时给 LiteWork Group 写信。'
            : 'Questions about LiteLearn labs, early billing access, school/team seats, or product feedback? Reach the LiteWork Group studio directly.'}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Direct Channels Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/12 text-accent shrink-0">
                <Mail className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-ink">
                  {locale === 'zh'
                    ? '通用咨询与商务合作'
                    : 'General & Partnership Inquiries'}
                </h2>
                <p className="text-xs font-mono text-ink-secondary truncate">
                  {supportEmail}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-canvas px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle cursor-pointer"
              >
                {copiedEmail ? (
                  <Check className="h-4 w-4 text-success-ink" />
                ) : (
                  <Copy className="h-4 w-4 text-accent" />
                )}
                <span>
                  {copiedEmail
                    ? locale === 'zh'
                      ? '已复制邮箱'
                      : 'Copied!'
                    : locale === 'zh'
                    ? '一键复制邮箱'
                    : 'Copy Email'}
                </span>
              </button>

              <a
                href={`mailto:${supportEmail}?subject=LiteLearn%20Inquiry`}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
              >
                <Mail className="h-4 w-4" />
                <span>{locale === 'zh' ? '发送邮件' : 'Send Email'}</span>
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-spark/15 text-spark-ink shrink-0">
                <LifeBuoy className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-ink">
                  {locale === 'zh' ? '使用帮助与故障反馈' : 'Support & Bug Reports'}
                </h2>
                <p className="text-xs text-ink-secondary">
                  {locale === 'zh'
                    ? '先查看常见问题与数据恢复指引'
                    : 'Quick answers & account help'}
                </p>
              </div>
            </div>
            <Link
              href="/support"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-canvas px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle transition-colors"
            >
              {locale === 'zh' ? '前往帮助中心 →' : 'Visit Support Center →'}
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-canvas p-5 flex items-center gap-3">
            <Clock className="h-5 w-5 text-success-ink shrink-0" />
            <div>
              <p className="text-xs font-mono font-bold uppercase text-ink-secondary">
                {locale === 'zh' ? '预计回复时效' : 'Typical Response Time'}
              </p>
              <p className="text-sm font-semibold text-ink">
                {locale === 'zh'
                  ? '1–2 个工作日内回复'
                  : 'Within 1–2 business days'}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Contact Form Column */}
        <div className="lg:col-span-7 rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-xs space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-ink">
              {locale === 'zh' ? '在线留言草稿生成' : 'Send Us a Message'}
            </h2>
            <p className="text-xs sm:text-sm text-ink-secondary">
              {locale === 'zh'
                ? '填写表单后可直接一键唤起邮箱发送，或复制完整格式内容。'
                : 'Fill out the form to generate a ready-to-send email draft or copyable inquiry summary.'}
            </p>
          </div>

          {submittedDraft ? (
            <div className="rounded-2xl border border-success/40 bg-success/8 p-5 space-y-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-success-ink shrink-0 mt-0.5" />
                <div className="space-y-1 min-w-0">
                  <h3 className="text-base font-bold text-ink">
                    {locale === 'zh' ? '留言内容已准备好！' : 'Your message draft is ready!'}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-secondary">
                    {locale === 'zh'
                      ? `点击下方按钮即可用你的邮件客户端发往 ${supportEmail}，或复制摘要发送。`
                      : `Open your mail app to send directly to ${supportEmail}, or copy the summary below.`}
                  </p>
                </div>
              </div>

              <pre className="rounded-xl border border-border bg-surface p-3.5 font-mono text-xs text-ink whitespace-pre-wrap break-words">
                {submittedDraft.subject}
                {'\n\n'}
                {submittedDraft.body}
              </pre>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href={submittedDraft.mailtoHref}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  <span>
                    {locale === 'zh' ? '打开邮件客户端发送' : 'Open Mail Draft'}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopySummary()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-subtle cursor-pointer"
                >
                  {copiedSummary ? (
                    <Check className="h-4 w-4 text-success-ink" />
                  ) : (
                    <Copy className="h-4 w-4 text-accent" />
                  )}
                  <span>
                    {copiedSummary
                      ? locale === 'zh'
                        ? '已复制内容'
                        : 'Copied!'
                      : locale === 'zh'
                      ? '复制留言摘要'
                      : 'Copy Summary'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedDraft(null);
                    setMessage('');
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-canvas px-4 py-2.5 text-sm font-semibold text-ink-secondary hover:text-ink cursor-pointer"
                >
                  {locale === 'zh' ? '再写一条' : 'Write Another'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="block text-xs sm:text-sm font-semibold text-ink"
                  >
                    {locale === 'zh' ? '你的称呼' : 'Your Name'}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={locale === 'zh' ? '例如：Alex / 陈同学' : 'Alex Rivera'}
                    className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2 text-[16px] text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="block text-xs sm:text-sm font-semibold text-ink"
                  >
                    {locale === 'zh' ? '回复邮箱' : 'Your Email'}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2 text-[16px] text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-topic"
                  className="block text-xs sm:text-sm font-semibold text-ink"
                >
                  {locale === 'zh' ? '咨询主题' : 'Topic'}
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as ContactTopic)}
                  className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2 text-[16px] text-ink focus:border-accent focus:outline-none"
                >
                  {TOPIC_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label[locale]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="block text-xs sm:text-sm font-semibold text-ink"
                >
                  {locale === 'zh' ? '详细说明' : 'Message'}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    locale === 'zh'
                      ? '告诉我们你遇到的问题、建议或合作想法…'
                      : 'Tell us how we can help, or share feedback on any simulator…'
                  }
                  className="min-h-[110px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-[16px] text-ink focus:border-accent focus:outline-none"
                />
              </div>

              {error && <p className="text-xs font-medium text-danger">{error}</p>}

              <button
                type="submit"
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>
                  {locale === 'zh' ? '生成发送邮件摘要' : 'Prepare Message'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}