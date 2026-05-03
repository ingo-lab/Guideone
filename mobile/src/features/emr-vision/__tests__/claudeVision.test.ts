import { extractEmrViaClaude, ClaudeVisionError } from '../claudeVision';
import type { CapturedImage } from '../types';

function img(): CapturedImage {
  return {
    uri: 'file:///tmp/x.jpg',
    width: 800,
    height: 600,
    base64: 'AAA_FAKE_BASE64',
    capturedAt: 0,
  };
}

function mockFetch(payload: unknown, ok = true, status = 200): typeof fetch {
  return (async () => {
    return {
      ok,
      status,
      json: async () => payload,
    } as unknown as Response;
  }) as unknown as typeof fetch;
}

describe('extractEmrViaClaude', () => {
  it('parses a well-formed JSON response into masked EMRFields', async () => {
    const fetchImpl = mockFetch({
      content: [
        {
          type: 'text',
          text: '```json\n{"vitals":[{"key":"BP","value":"142/91","unit":"mmHg","flag":"H"}],"labs":[{"key":"Cr","value":"1.5","unit":"mg/dL"}],"meds":[{"key":"metformin","value":"500mg bid"}]}\n```',
        },
      ],
    });

    const r = await extractEmrViaClaude(img(), 'sk-ant-test-123', { fetchImpl });

    expect(r.source).toBe('claude-vision');
    expect(r.fields).toHaveLength(3);
    expect(r.fields[0]).toMatchObject({ kind: 'vital', key: 'BP', value: '142/91', unit: 'mmHg', flag: 'H' });
    expect(r.fields[1]).toMatchObject({ kind: 'lab', key: 'Cr', value: '1.5' });
    expect(r.fields[2]).toMatchObject({ kind: 'medication', key: 'metformin' });
    expect(typeof r.maskedText).toBe('string');
  });

  it('drops image bytes after a successful call', async () => {
    const fetchImpl = mockFetch({
      content: [{ type: 'text', text: '{"vitals":[],"labs":[],"meds":[]}' }],
    });
    const i = img();
    await extractEmrViaClaude(i, 'sk-ant-test-123', { fetchImpl });
    expect(i.base64).toBeUndefined();
  });

  it('throws a friendly Korean error when the response is not parseable JSON', async () => {
    const fetchImpl = mockFetch({
      content: [{ type: 'text', text: 'sorry, I cannot help' }],
    });
    await expect(
      extractEmrViaClaude(img(), 'sk-ant-test-123', { fetchImpl }),
    ).rejects.toBeInstanceOf(ClaudeVisionError);
  });

  it('throws on a 401 with a friendly key-error message', async () => {
    const fetchImpl = mockFetch({ error: { message: 'invalid' } }, false, 401);
    await expect(
      extractEmrViaClaude(img(), 'sk-ant-test-123', { fetchImpl }),
    ).rejects.toThrow(/API 키/);
  });

  it('rejects an obviously malformed key without making a network call', async () => {
    let called = false;
    const fetchImpl = (async () => {
      called = true;
      return { ok: true, status: 200, json: async () => ({}) } as unknown as Response;
    }) as unknown as typeof fetch;
    await expect(
      extractEmrViaClaude(img(), 'not-a-key', { fetchImpl }),
    ).rejects.toBeInstanceOf(ClaudeVisionError);
    expect(called).toBe(false);
  });
});
