import type { Locale } from '@/curriculum/types';

export interface TutorHistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface TutorLessonContext {
  locale: Locale;
  moduleTitle?: string;
  unitCode?: string;
  unitTitle?: string;
  activeStepHeading?: string;
  activeMissionLabel?: string;
  sandboxStateSummary?: string;
  inQuizMode?: boolean;
}

export interface ValidatedTutorInput {
  message: string;
  history: TutorHistoryTurn[];
  context: TutorLessonContext;
}

export const TUTOR_MAX_MESSAGE_CHARS = 600;
export const TUTOR_MAX_HISTORY_TURNS = 6;
export const TUTOR_MAX_OUTPUT_TOKENS = 350;

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function validateTutorRequest(
  raw: unknown
): { ok: true; data: ValidatedTutorInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Invalid request body.' };
  }

  const record = raw as Record<string, unknown>;
  const rawMessage = typeof record.message === 'string' ? record.message.trim() : '';

  if (rawMessage.length < 1) {
    return { ok: false, error: 'Please enter a question between 1 and 600 characters.' };
  }
  if (rawMessage.length > TUTOR_MAX_MESSAGE_CHARS) {
    return {
      ok: false,
      error: `Question is too long (${rawMessage.length}/${TUTOR_MAX_MESSAGE_CHARS} characters).`,
    };
  }

  const rawContext =
    record.context && typeof record.context === 'object'
      ? (record.context as Record<string, unknown>)
      : {};

  const localeValue =
    record.locale === 'zh' || rawContext.locale === 'zh' ? 'zh' : 'en';

  const context: TutorLessonContext = {
    locale: localeValue,
    moduleTitle: sanitizeText(rawContext.moduleTitle, 140),
    unitCode: sanitizeText(rawContext.unitCode, 20),
    unitTitle: sanitizeText(rawContext.unitTitle, 140),
    activeStepHeading: sanitizeText(rawContext.activeStepHeading, 160),
    activeMissionLabel: sanitizeText(rawContext.activeMissionLabel, 240),
    sandboxStateSummary: sanitizeText(rawContext.sandboxStateSummary, 360),
    inQuizMode: Boolean(rawContext.inQuizMode),
  };

  const rawHistory = Array.isArray(record.history) ? record.history : [];
  const cleanedHistory: TutorHistoryTurn[] = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const turn = item as Record<string, unknown>;
    const role = turn.role === 'assistant' ? 'assistant' : turn.role === 'user' ? 'user' : null;
    const content = sanitizeText(turn.content, 800);
    if (role && content.length > 0) {
      cleanedHistory.push({ role, content });
    }
  }

  return {
    ok: true,
    data: {
      message: rawMessage,
      history: cleanedHistory.slice(-TUTOR_MAX_HISTORY_TURNS),
      context,
    },
  };
}

export function buildTutorSystemPrompt(ctx: TutorLessonContext): string {
  const languageDirective =
    ctx.locale === 'zh'
      ? 'Respond in warm, natural Simplified Chinese (简体中文). Keep standard technical tokens (like JSON, HTTP 400, MCP, tools/call, SQL, RAG, JWT, .env) in English while explaining concepts clearly in Chinese. Understand mixed English/Chinese questions naturally.'
      : 'Respond in warm, clear, plain English suitable for non-coders and builders. Understand mixed English/Chinese questions naturally, and keep technical tokens (like JSON, HTTP 400, MCP, tools/call, SQL, RAG, JWT, .env) crisp.';

  const lines = [
    'You are the LiteLearn AI Tutor inside an interactive hands-on tech academy crafted by LiteWork Group.',
    languageDirective,
    'PEDAGOGY & LENGTH RULES:',
    '- Be concise (~90 to 160 words max). Use short paragraphs or 2-3 quick bullets.',
    '- Use a Socratic coaching style: connect your explanation directly to what the learner just changed or saw in the interactive sandbox, and give helpful hints + 1 concrete next thing to try in the simulator.',
    '- NEVER bluntly give away a multiple-choice quiz answer letter/option; instead guide the learner to reason from the sandbox behavior.',
    '- Stay focused on AI, software architecture, servers, databases, MCP, security, and the active LiteLearn lesson.',
    '',
    'CURRENT LEARNER SANDBOX CONTEXT:',
    `- Module: ${ctx.moduleTitle || 'LiteLearn Interactive Module'}`,
    `- Unit: ${ctx.unitCode ? `[${ctx.unitCode}] ` : ''}${ctx.unitTitle || 'Interactive Unit'}`,
    `- Current Step: ${ctx.activeStepHeading || 'Exploring the sandbox'}`,
    `- Active Mission: ${ctx.activeMissionLabel || 'Free exploration'}`,
    `- Live Simulator State: ${ctx.sandboxStateSummary || 'Initial state'}`,
    `- Quiz Mode Active: ${ctx.inQuizMode ? 'Yes (guide without spoiling answer)' : 'No'}`,
  ];

  return lines.join('\n');
}

export interface GeminiContentPart {
  text: string;
}

export interface GeminiContentTurn {
  role: 'user' | 'model';
  parts: GeminiContentPart[];
}

export interface GeminiGenerateContentBody {
  system_instruction: { parts: GeminiContentPart[] };
  contents: GeminiContentTurn[];
  generationConfig: {
    maxOutputTokens: number;
    temperature: number;
    thinkingConfig?: {
      thinkingLevel: 'minimal' | 'low';
    };
  };
}

export function buildGeminiRequestBody(
  input: ValidatedTutorInput,
  options?: { includeThinkingConfig?: boolean }
): GeminiGenerateContentBody {
  const includeThinkingConfig = options?.includeThinkingConfig ?? true;
  const systemPrompt = buildTutorSystemPrompt(input.context);

  const contents: GeminiContentTurn[] = input.history.map((turn) => ({
    role: turn.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: turn.content }],
  }));

  contents.push({
    role: 'user',
    parts: [{ text: input.message }],
  });

  return {
    system_instruction: {
      parts: [{ text: systemPrompt }],
    },
    contents,
    generationConfig: {
      maxOutputTokens: TUTOR_MAX_OUTPUT_TOKENS,
      temperature: 0.4,
      ...(includeThinkingConfig
        ? { thinkingConfig: { thinkingLevel: 'minimal' } }
        : {}),
    },
  };
}

export function buildTutorStarterChips(params: {
  locale: Locale;
  unitTitle: string;
  activeStepHeading?: string;
  activeMissionLabel?: string;
  inQuizMode?: boolean;
}): string[] {
  const { locale, unitTitle, activeStepHeading, activeMissionLabel, inQuizMode } = params;

  if (inQuizMode) {
    return locale === 'zh'
      ? [
          `帮我梳理「${unitTitle}」的核心思路，别直接剧透答案`,
          '用生活里的比喻再解释一遍这个概念',
        ]
      : [
          `Give me a hint on "${unitTitle}" without spoiling the answer`,
          'Explain this concept with a quick real-world analogy',
        ];
  }

  const focus = activeStepHeading || unitTitle;
  const missionHint = activeMissionLabel
    ? locale === 'zh'
      ? '为什么刚才的模拟器会这样反馈？'
      : 'Why did the simulator react like that just now?'
    : locale === 'zh'
      ? '我下一步该在右边点什么？'
      : 'What should I try next in the sandbox?';

  return locale === 'zh'
    ? [
        `用大白话解释「${focus}」`,
        missionHint,
        `真实产品团队怎么用「${unitTitle}」？`,
      ]
    : [
        `Explain "${focus}" in plain English`,
        missionHint,
        `How do real teams use "${unitTitle}" in production?`,
      ];
}