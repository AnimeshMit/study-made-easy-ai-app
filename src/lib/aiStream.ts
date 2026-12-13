export interface ChatPayload {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  context?: {
    page?: string;
    studentName?: string;
    semester?: string;
    subjects?: string[];
  };
  attachment?: {
    name: string;
    mimeType: string;
    base64: string;
  };
}

export async function streamAIChat(
  payload: ChatPayload,
  onDelta: (accumulatedText: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, stream: true }),
    signal,
  });

  const contentType = res.headers.get('content-type') || '';

  if (!res.ok || !contentType.includes('text/event-stream')) {
    let errMsg = 'Gemini AI request failed.';
    try {
      const data = (await res.json()) as { error?: string; reply?: string };
      if (res.ok && data.reply) {
        onDelta(data.reply);
        return data.reply;
      }
      if (data.error) errMsg = data.error;
    } catch {
      // ignore parse failure
    }
    throw new Error(errMsg);
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error('Streaming response body unavailable.');
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let accumulated = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split('\n\n');
    buffer = events.pop() || '';

    for (const evt of events) {
      for (const line of evt.split('\n')) {
        if (!line.startsWith('data:')) continue;
        const raw = line.slice(5).trim();
        if (!raw) continue;
        const parsed = JSON.parse(raw) as { delta?: string; error?: string; done?: boolean };
        if (parsed.error) {
          throw new Error(parsed.error);
        }
        if (parsed.delta) {
          accumulated += parsed.delta;
          onDelta(accumulated);
        }
      }
    }
  }

  const finalReply = accumulated.trim();
  if (!finalReply) {
    throw new Error('AI returned an empty response. Please try again.');
  }
  return finalReply;
}
