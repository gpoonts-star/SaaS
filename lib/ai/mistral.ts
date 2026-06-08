export type MistralChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type MistralChatCompletionResponse = {
  choices?: Array<{
    message?: { role?: string; content?: string };
  }>;
};

export async function mistralChatComplete(opts: {
  apiKey: string;
  model: string;
  messages: MistralChatMessage[];
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  /** When true (default), asks Mistral for JSON object output. */
  jsonMode?: boolean;
}): Promise<string> {
  const {
    apiKey,
    model,
    messages,
    temperature = 0.3,
    maxTokens = 1800,
    timeoutMs = 45000,
    jsonMode = true,
  } = opts;

  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Mistral API error (${res.status}). ${text}`.slice(0, 600));
    }

    const data = (await res.json()) as MistralChatCompletionResponse;
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Mistral returned no content.");
    return content;
  } finally {
    clearTimeout(t);
  }
}

