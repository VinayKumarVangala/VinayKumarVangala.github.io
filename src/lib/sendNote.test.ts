import { describe, it, expect, vi } from 'vitest';
import { NOTE_ENDPOINT, sendNote } from './sendNote';

describe('sendNote', () => {
  it('posts trimmed JSON with the honeypot to the endpoint', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    await sendNote({ name: ' Asha ', message: ' Hello \n', botcheck: '' }, fetcher);
    expect(fetcher).toHaveBeenCalledWith(NOTE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Asha', message: 'Hello', botcheck: '' }),
    });
  });

  it('rejects when the response is not ok', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 500 }));
    await expect(sendNote({ name: '', message: 'Hi', botcheck: '' }, fetcher)).rejects.toThrow('500');
  });
});
