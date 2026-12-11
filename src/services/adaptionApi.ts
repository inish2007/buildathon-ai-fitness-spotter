import {
  AiMode,
  CoachingResponse,
  CorrectiveExercise,
  RiskLevel,
  SquatAnalysisRequest,
} from '../types/analysis';
import { EXERCISE_LIBRARY, generateMockCoachingResponse } from './mockAiService';

export interface AdaptionApiConfig {
  mode: AiMode;
  baseUrl: string;
  apiKey: string;
  timeoutMs: number;
}

/**
 * Reads runtime configuration from Vite environment variables.
 * SECURITY NOTE: Never ship real production API keys in client-side bundles.
 * When connecting the trained Adaption AI backend in production, route requests
 * through a secure backend proxy that injects credentials server-side.
 */
export function getAdaptionConfig(overrideMode?: AiMode): AdaptionApiConfig {
  const envMode = import.meta.env.VITE_AI_MODE;
  const defaultMode: AiMode = envMode === 'api' ? 'api' : 'mock';
  const timeoutRaw = Number(import.meta.env.VITE_ADAPTION_API_TIMEOUT_MS);

  return {
    mode: overrideMode ?? defaultMode,
    baseUrl: (import.meta.env.VITE_ADAPTION_API_URL as string | undefined) ?? '',
    apiKey: (import.meta.env.VITE_ADAPTION_API_KEY as string | undefined) ?? '',
    timeoutMs: Number.isFinite(timeoutRaw) && timeoutRaw > 0 ? timeoutRaw : 5000,
  };
}

interface RawAdaptionExercise {
  name?: unknown;
  description?: unknown;
  duration?: unknown;
  targetArea?: unknown;
  cues?: unknown;
}

interface RawAdaptionResponse {
  riskLevel?: unknown;
  risk_level?: unknown;
  explanation?: unknown;
  message?: unknown;
  exercises?: unknown;
  issueCategory?: unknown;
}

function normalizeRiskLevel(value: unknown): RiskLevel {
  if (typeof value !== 'string') return 'MEDIUM';
  const upper = value.trim().toUpperCase();
  if (upper === 'LOW' || upper === 'MEDIUM' || upper === 'HIGH') {
    return upper;
  }
  return 'MEDIUM';
}

function mapExercise(
  raw: RawAdaptionExercise | undefined,
  fallback: CorrectiveExercise,
  index: number
): CorrectiveExercise {
  if (!raw || typeof raw !== 'object') return fallback;

  const name =
    typeof raw.name === 'string' && raw.name.trim().length > 0
      ? raw.name.trim()
      : fallback.name;
  const description =
    typeof raw.description === 'string' && raw.description.trim().length > 0
      ? raw.description.trim()
      : fallback.description;
  const duration =
    typeof raw.duration === 'string' && raw.duration.trim().length > 0
      ? raw.duration.trim()
      : fallback.duration;
  const targetArea =
    typeof raw.targetArea === 'string' && raw.targetArea.trim().length > 0
      ? raw.targetArea.trim()
      : fallback.targetArea;
  const cues =
    Array.isArray(raw.cues) && raw.cues.every((c) => typeof c === 'string')
      ? (raw.cues as string[])
      : fallback.cues;

  return {
    id: `api-ex-${index}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name,
    description,
    duration,
    iconType: fallback.iconType,
    targetArea,
    cues,
  };
}

/**
 * Isolated response mapper so Adaption API schema changes never leak into UI components.
 */
export function mapAdaptionApiResponse(payload: unknown): CoachingResponse {
  const raw = (payload && typeof payload === 'object' ? payload : {}) as RawAdaptionResponse;

  const riskLevel = normalizeRiskLevel(raw.riskLevel ?? raw.risk_level);
  const explanation =
    typeof raw.explanation === 'string' && raw.explanation.trim().length > 0
      ? raw.explanation.trim()
      : typeof raw.message === 'string' && raw.message.trim().length > 0
        ? raw.message.trim()
        : 'Form telemetry received from Adaption AI.';

  const rawExercises = Array.isArray(raw.exercises) ? raw.exercises : [];
  const ex1 = mapExercise(
    rawExercises[0] as RawAdaptionExercise | undefined,
    EXERCISE_LIBRARY.wallSquat,
    0
  );
  const ex2 = mapExercise(
    rawExercises[1] as RawAdaptionExercise | undefined,
    EXERCISE_LIBRARY.deadBug,
    1
  );

  return {
    riskLevel,
    explanation,
    exercises: [ex1, ex2],
    source: 'api',
    timestamp: Date.now(),
    issueCategory:
      typeof raw.issueCategory === 'string' ? raw.issueCategory : undefined,
  };
}

export class AdaptionApiError extends Error {
  readonly code: 'CONFIG_MISSING' | 'TIMEOUT' | 'NETWORK' | 'HTTP_ERROR';

  constructor(
    message: string,
    code: 'CONFIG_MISSING' | 'TIMEOUT' | 'NETWORK' | 'HTTP_ERROR'
  ) {
    super(message);
    this.name = 'AdaptionApiError';
    this.code = code;
  }
}

/**
 * Primary service method called by the analysis hook.
 * Switches cleanly between MOCK AI MODE and the real Adaption API endpoint.
 */
export async function analyzeSquatForm(
  input: SquatAnalysisRequest,
  options?: { mode?: AiMode; signal?: AbortSignal }
): Promise<CoachingResponse> {
  const config = getAdaptionConfig(options?.mode);

  if (config.mode === 'mock') {
    // Brief realistic async micro-delay so loading/transition states behave consistently
    return generateMockCoachingResponse(input);
  }

  if (!config.baseUrl || config.baseUrl.includes('example.com')) {
    throw new AdaptionApiError(
      'Adaption API endpoint is not configured yet. Set VITE_ADAPTION_API_URL or switch to Mock AI Mode.',
      'CONFIG_MISSING'
    );
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort('timeout'), config.timeoutMs);

  const onExternalAbort = () => controller.abort('cancelled');
  options?.signal?.addEventListener('abort', onExternalAbort);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (config.apiKey && config.apiKey !== 'your_api_key_placeholder') {
      headers.Authorization = `Bearer ${config.apiKey}`;
    }

    const response = await fetch(config.baseUrl, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        kneeAngle: input.kneeAngle,
        torsoLean: input.torsoLean,
        hipAngle: input.hipAngle,
        heelLifted: input.heelLifted,
        phase: input.phase,
        confidence: input.confidence,
      }),
    });

    if (!response.ok) {
      throw new AdaptionApiError(
        `Adaption API returned HTTP ${response.status}`,
        'HTTP_ERROR'
      );
    }

    const data: unknown = await response.json();
    return mapAdaptionApiResponse(data);
  } catch (err) {
    if (err instanceof AdaptionApiError) throw err;
    if (controller.signal.aborted) {
      const reason = controller.signal.reason;
      if (reason === 'timeout') {
        throw new AdaptionApiError(
          `Adaption API request timed out after ${config.timeoutMs}ms.`,
          'TIMEOUT'
        );
      }
    }
    throw new AdaptionApiError(
      err instanceof Error ? err.message : 'Unable to reach Adaption API.',
      'NETWORK'
    );
  } finally {
    window.clearTimeout(timeoutId);
    options?.signal?.removeEventListener('abort', onExternalAbort);
  }
}
