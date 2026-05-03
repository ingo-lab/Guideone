/**
 * generateSummary — unit tests with mocked fetch.
 *
 * Three cases:
 *   1. happy path — API returns a well-formed JSON summary
 *   2. 401 unauthorized — error path with friendly Korean message
 *   3. malformed JSON — error path with structured AiSummaryError
 */

import { generateSummary, AiSummaryError } from '../generate';
import type { GuidelineBodyDoc } from '@/lib/guidelineBody';

function makeBody(): GuidelineBodyDoc {
  return {
    title_ko: '고혈압 진료지침 2022',
    publisher: '대한고혈압학회',
    sections: [
      {
        heading: '진단 기준',
        paragraphs: [
          'SBP ≥ 140 mmHg 또는 DBP ≥ 90 mmHg 인 경우 고혈압으로 진단한다.',
        ],
      },
      {
        heading: '1차 치료',
        paragraphs: [
          '생활습관 개선을 우선 시행한다. ARB/ACEi, CCB, 티아지드 이뇨제가 1차 약제이다.',
        ],
      },
    ],
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

describe('generateSummary', () => {
  it('parses a well-formed JSON summary from Claude (happy path)', async () => {
    const apiPayload = {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            summaryKo:
              '고혈압의 진단 기준은 SBP ≥ 140 또는 DBP ≥ 90 mmHg 이며, 1차 치료는 생활습관 개선과 ARB/ACEi, CCB, 티아지드 이뇨제이다.',
            keyRecs: [
              { class: 'I', text: 'SBP ≥ 140 시 고혈압 진단' },
              { class: 'I', text: '생활습관 개선 우선 시행' },
              { class: 'IIa', text: 'ARB/ACEi 1차 약제 고려' },
            ],
            keyDrugs: [
              { name: 'losartan', dose: '50mg PO QD', note: '신기능 모니터' },
              { name: 'amlodipine', dose: '5mg PO QD' },
            ],
            decisionFlow: [
              { step: 1, condition: 'SBP ≥ 140', action: '고혈압 진단' },
              { step: 2, condition: '동반 질환 없음', action: '생활습관 개선' },
            ],
            citations: [
              { sectionIdx: 0, quote: 'SBP ≥ 140 mmHg 또는 DBP ≥ 90 mmHg' },
              { sectionIdx: 1, quote: '생활습관 개선을 우선 시행한다' },
            ],
          }),
        },
      ],
      usage: { input_tokens: 4000, output_tokens: 800 },
    };

    const fetchImpl = jest.fn().mockResolvedValue(jsonResponse(apiPayload, 200));

    const summary = await generateSummary(makeBody(), 'sk-ant-fake-key', {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      now: () => 1714704000000, // 2024-05-03
    });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(summary.summaryKo).toContain('고혈압');
    expect(summary.keyRecs.length).toBe(3);
    expect(summary.keyRecs[0].class).toBe('I');
    expect(summary.keyDrugs.length).toBe(2);
    expect(summary.keyDrugs[0].name).toBe('losartan');
    expect(summary.decisionFlow?.length).toBe(2);
    expect(summary.citations.length).toBe(2);
    expect(summary.citations[0].sectionIdx).toBe(0);
    expect(summary.modelUsed).toBe('claude-haiku-4-5');
    // 4000 input × $1/M + 800 output × $5/M = $0.008 → ₩10.4 (rounded)
    expect(summary.costEstimateKrw).toBeGreaterThan(0);
    expect(summary.costEstimateKrw).toBeLessThan(20);
    // generatedAt must be valid ISO timestamp
    expect(() => new Date(summary.generatedAt)).not.toThrow();

    // Verify request shape — uses x-api-key header, anthropic-version, Haiku model.
    const callArgs = fetchImpl.mock.calls[0];
    expect(callArgs[0]).toBe('https://api.anthropic.com/v1/messages');
    const reqInit = callArgs[1];
    expect(reqInit.method).toBe('POST');
    expect(reqInit.headers['x-api-key']).toBe('sk-ant-fake-key');
    expect(reqInit.headers['anthropic-version']).toBeTruthy();
    expect(JSON.parse(reqInit.body).model).toBe('claude-haiku-4-5');
  });

  it('throws AiSummaryError with KO message on 401 unauthorized', async () => {
    const fetchImpl = jest.fn().mockResolvedValue(jsonResponse({ error: { message: 'invalid' } }, 401));

    await expect(
      generateSummary(makeBody(), 'sk-ant-bad-key', {
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toThrow(AiSummaryError);

    let caught: unknown = null;
    try {
      await generateSummary(makeBody(), 'sk-ant-bad-key', {
        fetchImpl: fetchImpl as unknown as typeof fetch,
      });
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(AiSummaryError);
    const err = caught as AiSummaryError;
    expect(err.userMessage).toContain('API 키');
    expect(err.userMessage).toMatch(/유효하지|확인/);
  });

  it('throws AiSummaryError when response text is not parseable JSON (malformed)', async () => {
    const apiPayload = {
      content: [
        {
          type: 'text',
          // Looks like JSON but is truncated / non-conforming
          text: 'Sure! Here is a summary: …없음…',
        },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    };

    const fetchImpl = jest.fn().mockResolvedValue(jsonResponse(apiPayload, 200));

    await expect(
      generateSummary(makeBody(), 'sk-ant-fake-key', {
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toThrow(AiSummaryError);

    let caught: unknown = null;
    try {
      await generateSummary(makeBody(), 'sk-ant-fake-key', {
        fetchImpl: fetchImpl as unknown as typeof fetch,
      });
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(AiSummaryError);
    const err = caught as AiSummaryError;
    expect(err.userMessage).toMatch(/JSON|해석/);
  });
});
