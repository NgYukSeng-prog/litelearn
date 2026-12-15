import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { isDatabaseConfigured } from '@/db';
import {
  consumeTutorQuota,
  getDailyTutorLimit,
  getTutorUsageCount,
  refundTutorQuota,
  resolveEffectiveTier,
} from '@/lib/entitlements';
import {
  buildGeminiRequestBody,
  validateTutorRequest,
} from '@/lib/tutor/promptBuilder';

interface GeminiPart {
  text?: string;
  thought?: boolean;
}

interface GeminiResponsePayload {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
  error?: {
    message?: string;
    status?: string;
  };
}

function extractGeminiReply(payload: GeminiResponsePayload): string {
  const parts = payload.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts
    .filter((part) => !part.thought && typeof part.text === 'string')
    .map((part) => part.text ?? '')
    .join('')
    .trim();
}

async function callGemini(
  apiKey: string,
  model: string,
  body: ReturnType<typeof buildGeminiRequestBody>
): Promise<Response> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  return fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'UNAUTHENTICATED', message: 'Sign in free to ask the AI Tutor' },
      { status: 401 }
    );
  }

  const effectiveTier = resolveEffectiveTier(
    session.user.planTier,
    session.user.email
  );
  const limit = getDailyTutorLimit(effectiveTier);
  const used = isDatabaseConfigured()
    ? await getTutorUsageCount(session.user.id)
    : 0;

  return NextResponse.json({
    tier: effectiveTier,
    used,
    limit,
    remaining: Math.max(0, limit - used),
    configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'UNAUTHENTICATED', message: 'Sign in free to ask the AI Tutor' },
      { status: 401 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'INVALID_INPUT', message: 'Malformed JSON body.' },
      { status: 400 }
    );
  }

  const validation = validateTutorRequest(rawBody);
  if (!validation.ok) {
    return NextResponse.json(
      { error: 'INVALID_INPUT', message: validation.error },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error: 'TUTOR_UNCONFIGURED',
        message: 'GEMINI_API_KEY is not configured on the server.',
      },
      { status: 503 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: 'DATABASE_UNAVAILABLE',
        message: 'NeonDB is not configured on the server.',
      },
      { status: 503 }
    );
  }

  const effectiveTier = resolveEffectiveTier(
    session.user.planTier,
    session.user.email
  );

  // Atomically check & increment quota BEFORE invoking Gemini
  const quota = await consumeTutorQuota(session.user.id, effectiveTier);
  if (!quota.allowed) {
    return NextResponse.json(
      {
        error: 'QUOTA_EXCEEDED',
        message: 'Daily AI Tutor limit reached.',
        used: quota.used,
        limit: quota.limit,
        remaining: 0,
        tier: effectiveTier,
        upgradeRequired: true,
      },
      { status: 429 }
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';

  try {
    let response = await callGemini(
      apiKey,
      model,
      buildGeminiRequestBody(validation.data, { includeThinkingConfig: true })
    );

    if (response.status === 400) {
      const errText = await response.text();
      if (/thinking/i.test(errText)) {
        response = await callGemini(
          apiKey,
          model,
          buildGeminiRequestBody(validation.data, { includeThinkingConfig: false })
        );
      } else {
        await refundTutorQuota(session.user.id);
        return NextResponse.json(
          {
            error: 'UPSTREAM_ERROR',
            message: 'AI Tutor could not process that request.',
            refunded: true,
          },
          { status: 502 }
        );
      }
    }

    if (!response.ok) {
      await refundTutorQuota(session.user.id);
      return NextResponse.json(
        {
          error: 'UPSTREAM_ERROR',
          message: `AI Tutor service returned status ${response.status}.`,
          refunded: true,
        },
        { status: 502 }
      );
    }

    const payload = (await response.json()) as GeminiResponsePayload;
    const reply = extractGeminiReply(payload);

    if (!reply) {
      await refundTutorQuota(session.user.id);
      return NextResponse.json(
        {
          error: 'EMPTY_RESPONSE',
          message: 'AI Tutor returned an empty response. Your quota was refunded.',
          refunded: true,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      reply,
      used: quota.used,
      limit: quota.limit,
      remaining: Math.max(0, quota.limit - quota.used),
      tier: effectiveTier,
    });
  } catch {
    await refundTutorQuota(session.user.id);
    return NextResponse.json(
      {
        error: 'UPSTREAM_ERROR',
        message: 'AI Tutor timed out or could not be reached. Your quota was refunded.',
        refunded: true,
      },
      { status: 502 }
    );
  }
}