/**
 * HO01 — AI 보조 (Claude Sonnet): 의뢰 사유 정제
 *
 * Calls Claude Sonnet to reformat raw referral reason text into proper
 * medical document style. PHI anonymization is recommended by the prompt.
 *
 * API key resolution order:
 *   1. EXPO_PUBLIC_ANTHROPIC_API_KEY env var (CI / EAS secrets)
 *   2. anthropicKey.getAnthropicKey() — user-supplied key stored in secure store
 *
 * If neither is available → returns rawText unchanged with warning.
 * Compilation does NOT fail when no key is present.
 *
 * SaMD avoidance: prompt explicitly forbids "권고/처방/시행" action verbs.
 * Output is always labelled as reference text — no clinical decision language.
 */

import { getAnthropicKey } from '@/lib/anthropicKey';

export interface AiAssistResult {
  refined: string;
  warning?: string;
}

const BANNED_ACTION_VERBS_RE =
  /권고|처방|시행하|투여하|투약하|주사하|절개하|진단하/g;

/**
 * Replace SaMD-risky action verbs with safe alternatives.
 * Belt-and-suspenders guard in addition to the prompt instruction.
 */
function scrubActionVerbs(text: string): string {
  return text.replace(BANNED_ACTION_VERBS_RE, (match) => {
    const map: Record<string, string> = {
      '권고': '검토',
      '처방': '참고',
      '시행하': '확인하',
      '투여하': '사용 중인',
      '투약하': '복용 중인',
      '주사하': '적용 중인',
      '절개하': '처치',
      '진단하': '소견',
    };
    return map[match] ?? match;
  });
}

const SYSTEM_PROMPT = `당신은 한국 의료 문서 정리 보조 도구입니다.
다음 규칙을 반드시 따르세요:
1. 의뢰 사유를 의료 문서 문체로 정리합니다 (3-5 문장).
2. PHI (환자 실명, 주민번호, 전화번호) 가 보이면 익명화를 권고하는 [익명화 권장] 태그를 붙이세요.
3. 권고/처방/시행/투여/투약 등 의료기기 규정상 금지 단어를 사용하지 마세요.
4. 출력은 정리된 의뢰 사유 텍스트만 반환하세요. 추가 설명, 제목, 서명 불필요.
5. 한국어로 작성하세요.`;

/**
 * Refine referral reason text using Claude Sonnet.
 *
 * @param rawText - The physician's raw draft of the referral reason
 * @returns Refined text + optional warning message
 */
export async function refineReferralReason(
  rawText: string,
): Promise<AiAssistResult> {
  if (!rawText.trim()) {
    return { refined: rawText, warning: '입력 텍스트가 없습니다.' };
  }

  // Key resolution
  const envKey = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY as string | undefined;
  const storedKey = envKey || (await getAnthropicKey());

  if (!storedKey) {
    return {
      refined: rawText,
      warning: 'AI 보조 사용 안 됨 — API 키가 설정되지 않았습니다. 프로필 > Anthropic API 키 설정 후 사용하세요.',
    };
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': storedKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5',
        max_tokens: 512,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: `다음 의뢰 사유를 정리해주세요:\n\n${rawText}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.warn('[aiAssist] Anthropic API error:', response.status, errBody);
      return {
        refined: rawText,
        warning: `AI 보조 오류 (${response.status}) — 원본 텍스트를 사용합니다.`,
      };
    }

    const data = (await response.json()) as {
      content: Array<{ type: string; text: string }>;
    };

    const rawRefined = data.content
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();

    const refined = scrubActionVerbs(rawRefined);

    return { refined };
  } catch (err) {
    console.warn('[aiAssist] Network error:', err);
    return {
      refined: rawText,
      warning: 'AI 보조 네트워크 오류 — 원본 텍스트를 사용합니다.',
    };
  }
}
