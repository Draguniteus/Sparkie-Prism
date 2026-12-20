import { createServerFn } from "@tanstack/react-start";

type ImageResult = { ok: true; url: string } | { ok: false; error: string };
type AskResult = { ok: true; text: string } | { ok: false; error: string };

let imageCalls = 0;

async function xai(path: string, body: unknown): Promise<{ status: number; json?: unknown; text?: string }> {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) return { status: 0, text: "offline" };
  const res = await fetch(`https://api.x.ai/v1${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    console.error("xAI", path, res.status, text.slice(0, 300));
    return { status: res.status, text };
  }
  return { status: res.status, json: await res.json() };
}

function friendly(status: number): string {
  if (status === 0) return "Imagine is offline in this preview.";
  if (status === 402 || status === 429) return "Image quota is used up for now.";
  return "Could not generate. Try again.";
}

export const generateStill = createServerFn({ method: "POST" })
  .validator((input: { prompt: string; preset?: string }) => {
    const prompt = String(input?.prompt ?? "").trim();
    if (prompt.length < 1 || prompt.length > 800) throw new Error("Enter a prompt first.");
    const preset = input?.preset === "spicy" ? "spicy" : "normal";
    return { prompt, preset };
  })
  .handler(async ({ data }): Promise<ImageResult> => {
    if (imageCalls >= 8) return { ok: false, error: "Session generation limit reached." };
    imageCalls += 1;
    const prompt =
      data.preset === "spicy"
        ? `${data.prompt}. Vivid color, dramatic light, bold cinematic contrast.`
        : data.prompt;
    const result = await xai("/images/generations", {
      model: "grok-imagine-image",
      prompt,
      n: 1,
      response_format: "url",
    });
    const payload = result.json as { data?: { url?: string; b64_json?: string }[] } | undefined;
    const item = payload?.data?.[0];
    if (item?.url) return { ok: true, url: item.url };
    if (item?.b64_json) return { ok: true, url: `data:image/png;base64,${item.b64_json}` };
    return { ok: false, error: friendly(result.status) };
  });

export const askImagine = createServerFn({ method: "POST" })
  .validator((input: { prompt: string; model?: string; history?: { role: string; content: string }[] }) => {
    const prompt = String(input?.prompt ?? "").trim();
    if (prompt.length < 1 || prompt.length > 2000) throw new Error("Ask something first.");
    const model = input?.model === "expert" ? "expert" : "fast";
    const history = Array.isArray(input?.history)
      ? input.history.slice(-6).map((turn) => ({
          role: turn?.role === "assistant" ? ("assistant" as const) : ("user" as const),
          content: String(turn?.content ?? "").slice(0, 2000),
        }))
      : [];
    return { prompt, model, history };
  })
  .handler(async ({ data }): Promise<AskResult> => {
    const result = await xai("/chat/completions", {
      model: "grok-4.5",
      max_tokens: data.model === "expert" ? 700 : 280,
      messages: [
        {
          role: "system",
          content:
            data.model === "expert"
              ? "You are Grok inside Imagine. Be clear and concrete. Plain text, no markdown headings. Keep it under 180 words."
              : "You are Grok inside Imagine. Answer in a few tight sentences. Plain text, no markdown headings.",
        },
        ...data.history,
        { role: "user", content: data.prompt },
      ],
    });
    const payload = result.json as { choices?: { message?: { content?: string } }[] } | undefined;
    const text = payload?.choices?.[0]?.message?.content?.trim();
    if (text) return { ok: true, text };
    return { ok: false, error: friendly(result.status) };
  });
