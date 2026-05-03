/**
 * generateAlgorithm — unit tests with mocked fetch.
 *
 * Three cases:
 *   1. happy path — API returns a well-formed flow JSON, branches resolve,
 *      citations clamp into range
 *   2. 401 unauthorized — error path with friendly Korean message
 *   3. malformed JSON — error path with structured AlgorithmError
 */

import { generateAlgorithm, AlgorithmError } from '../generate';
import type { GuidelineBodyDoc } from '@/lib/guidelineBody';

function makeBody(): GuidelineBodyDoc {
  return {
    title_ko: 'STEMI 진료지침 2024',
    publisher: '대한심장학회',
    sections: [
      {
        heading: '응급실 도착 평가',
        paragraphs: [
          '흉통 환자에서 12-lead ECG 를 10분 이내 시행한다. ST elevation 이 있으면 STEMI 로 진단한다.',
        ],
      },
      {
        heading: '재관류 치료',
        paragraphs: [
          'PCI 가능 병원이면 door-to-balloon 90분 이내. 가능 시 primary PCI 가 1차 선택. 불가능 시 fibrinolysis 30분 이내.',
        ],
      },
      {
        heading: '보조 약제',
        paragraphs: [
          '아스피린 부하용량 + P2Y12 inhibitor + 항응고제 표준 3중 요법.',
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

describe('generateAlgorithm', () => {
  it('parses a well-formed flow from Claude (happy path)', async () => {
    const apiPayload = {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            entryStepId: 'step-1',
            steps: [
              {
                id: 'step-1',
                label: '흉통 환자 — 12-lead ECG',
                actions: ['10분 이내 ECG'],
                branches: [
                  { conditionLabel: 'ST 상승', nextStepId: 'step-2' },
                  { conditionLabel: 'ST 정상', nextStepId: 'step-other' },
                ],
                citation: {
                  sectionIdx: 0,
                  quote: '흉통 환자에서 12-lead ECG 를 10분 이내 시행한다.',
                },
                class: 'I',
                critical: true,
              },
              {
                id: 'step-2',
                label: '재관류 결정',
                condition: 'PCI 가능 병원?',
                branches: [
                  { conditionLabel: 'YES', nextStepId: 'step-3' },
                  { conditionLabel: 'NO', nextStepId: 'step-4' },
                ],
                citation: {
                  sectionIdx: 1,
                  quote: 'PCI 가능 병원이면 door-to-balloon 90분 이내',
                },
                class: 'I',
              },
              {
                id: 'step-3',
                label: 'Primary PCI 90분 이내',
                actions: ['Door-to-balloon ≤ 90분', '심도자실 호출'],
                citation: {
                  sectionIdx: 1,
                  quote: 'primary PCI 가 1차 선택',
                },
                class: 'I',
              },
              {
                id: 'step-4',
                label: '섬유소용해 30분 이내',
                actions: ['Door-to-needle ≤ 30분'],
                citation: {
                  sectionIdx: 1,
                  quote: 'fibrinolysis 30분 이내',
                },
                class: 'IIa',
              },
            ],
          }),
        },
      ],
      usage: { input_tokens: 8000, output_tokens: 1200 },
    };

    const fetchImpl = jest.fn().mockResolvedValue(jsonResponse(apiPayload, 200));

    const flow = await generateAlgorithm(makeBody(), 'sk-ant-fake-key', {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      now: () => 1714704000000, // 2024-05-03
    });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(flow.entryStepId).toBe('step-1');
    // step-other is dropped because it doesn't exist in steps[]; orphan branch
    // pruning removes it from step-1.branches. So branches should now have
    // length 1 (only "ST 상승" → step-2 survives).
    expect(flow.steps.length).toBe(4);
    const step1 = flow.steps.find((s) => s.id === 'step-1');
    expect(step1?.branches?.length).toBe(1);
    expect(step1?.branches?.[0].nextStepId).toBe('step-2');
    expect(step1?.critical).toBe(true);
    expect(step1?.class).toBe('I');
    // citations
    expect(flow.citationsCount).toBe(4);
    expect(flow.steps[0].citation?.sectionIdx).toBe(0);
    // model + cost surfaced
    expect(flow.modelUsed).toBe('claude-haiku-4-5');
    expect(flow.costEstimateKrw).toBeGreaterThan(0);
    expect(() => new Date(flow.generatedAt)).not.toThrow();

    // Verify request shape — uses x-api-key header, anthropic-version, Haiku model.
    const callArgs = fetchImpl.mock.calls[0];
    expect(callArgs[0]).toBe('https://api.anthropic.com/v1/messages');
    const reqInit = callArgs[1];
    expect(reqInit.method).toBe('POST');
    expect(reqInit.headers['x-api-key']).toBe('sk-ant-fake-key');
    expect(reqInit.headers['anthropic-version']).toBeTruthy();
    expect(JSON.parse(reqInit.body).model).toBe('claude-haiku-4-5');
  });

  it('throws AlgorithmError with KO message on 401 unauthorized', async () => {
    const fetchImpl = jest
      .fn()
      .mockResolvedValue(jsonResponse({ error: { message: 'invalid' } }, 401));

    await expect(
      generateAlgorithm(makeBody(), 'sk-ant-bad-key', {
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toThrow(AlgorithmError);

    let caught: unknown = null;
    try {
      await generateAlgorithm(makeBody(), 'sk-ant-bad-key', {
        fetchImpl: fetchImpl as unknown as typeof fetch,
      });
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(AlgorithmError);
    const err = caught as AlgorithmError;
    expect(err.userMessage).toContain('API 키');
    expect(err.userMessage).toMatch(/유효하지|확인/);
  });

  it('throws AlgorithmError when response text is not parseable JSON (malformed)', async () => {
    const apiPayload = {
      content: [
        {
          type: 'text',
          // Looks vaguely like prose but no JSON object
          text: '죄송합니다, 본문에서 알고리듬을 추출할 수 없었어요.',
        },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    };

    const fetchImpl = jest.fn().mockResolvedValue(jsonResponse(apiPayload, 200));

    await expect(
      generateAlgorithm(makeBody(), 'sk-ant-fake-key', {
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toThrow(AlgorithmError);

    let caught: unknown = null;
    try {
      await generateAlgorithm(makeBody(), 'sk-ant-fake-key', {
        fetchImpl: fetchImpl as unknown as typeof fetch,
      });
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(AlgorithmError);
    const err = caught as AlgorithmError;
    expect(err.userMessage).toMatch(/JSON|해석/);
  });
});
