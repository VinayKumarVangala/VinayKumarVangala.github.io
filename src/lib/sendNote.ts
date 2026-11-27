/** Public endpoint that forwards visitor notes to the owner. It holds no secret on this side. */
export const NOTE_ENDPOINT = 'https://portfolio-discord.10avinaykumar.workers.dev/';

export const NOTE_LIMITS = { name: 100, message: 2000 } as const;

export interface NotePayload {
  name: string;
  message: string;
  /** Honeypot: people never see this field, so anything in it came from a bot. */
  botcheck: string;
}

export const sendNote = async (payload: NotePayload, fetcher: typeof fetch = fetch) => {
  const response = await fetcher(NOTE_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: payload.name.trim(), message: payload.message.trim(), botcheck: payload.botcheck }),
  });
  if (!response.ok) throw new Error(`The note service answered ${response.status}`);
};
