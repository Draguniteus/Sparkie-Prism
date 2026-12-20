import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/api-shBs0cZD.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var imageCalls = 0;
async function xai(path, body) {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		status: 0,
		text: "offline"
	};
	const res = await fetch(`https://api.x.ai/v1${path}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify(body)
	});
	if (!res.ok) {
		const text = await res.text();
		console.error("xAI", path, res.status, text.slice(0, 300));
		return {
			status: res.status,
			text
		};
	}
	return {
		status: res.status,
		json: await res.json()
	};
}
function friendly(status) {
	if (status === 0) return "Imagine is offline in this preview.";
	if (status === 402 || status === 429) return "Image quota is used up for now.";
	return "Could not generate. Try again.";
}
var generateStill_createServerFn_handler = createServerRpc({
	id: "9ba9688eba23eff44a3ef045641fa559bc060845b70d47182ad34acfbcabae2f",
	name: "generateStill",
	filename: "src/imagine/api.ts"
}, (opts) => generateStill.__executeServer(opts));
var generateStill = createServerFn({ method: "POST" }).validator((input) => {
	const prompt = String(input?.prompt ?? "").trim();
	if (prompt.length < 1 || prompt.length > 800) throw new Error("Enter a prompt first.");
	return {
		prompt,
		preset: input?.preset === "spicy" ? "spicy" : "normal"
	};
}).handler(generateStill_createServerFn_handler, async ({ data }) => {
	if (imageCalls >= 8) return {
		ok: false,
		error: "Session generation limit reached."
	};
	imageCalls += 1;
	const result = await xai("/images/generations", {
		model: "grok-imagine-image",
		prompt: data.preset === "spicy" ? `${data.prompt}. Vivid color, dramatic light, bold cinematic contrast.` : data.prompt,
		n: 1,
		response_format: "url"
	});
	const item = result.json?.data?.[0];
	if (item?.url) return {
		ok: true,
		url: item.url
	};
	if (item?.b64_json) return {
		ok: true,
		url: `data:image/png;base64,${item.b64_json}`
	};
	return {
		ok: false,
		error: friendly(result.status)
	};
});
var askImagine_createServerFn_handler = createServerRpc({
	id: "c006b8a227e71b869553947e50871738b9f9c979c2f448a825aeb97cdc43f022",
	name: "askImagine",
	filename: "src/imagine/api.ts"
}, (opts) => askImagine.__executeServer(opts));
var askImagine = createServerFn({ method: "POST" }).validator((input) => {
	const prompt = String(input?.prompt ?? "").trim();
	if (prompt.length < 1 || prompt.length > 2e3) throw new Error("Ask something first.");
	return {
		prompt,
		model: input?.model === "expert" ? "expert" : "fast",
		history: Array.isArray(input?.history) ? input.history.slice(-6).map((turn) => ({
			role: turn?.role === "assistant" ? "assistant" : "user",
			content: String(turn?.content ?? "").slice(0, 2e3)
		})) : []
	};
}).handler(askImagine_createServerFn_handler, async ({ data }) => {
	const result = await xai("/chat/completions", {
		model: "grok-4.5",
		max_tokens: data.model === "expert" ? 700 : 280,
		messages: [
			{
				role: "system",
				content: data.model === "expert" ? "You are Grok inside Imagine. Be clear and concrete. Plain text, no markdown headings. Keep it under 180 words." : "You are Grok inside Imagine. Answer in a few tight sentences. Plain text, no markdown headings."
			},
			...data.history,
			{
				role: "user",
				content: data.prompt
			}
		]
	});
	const text = result.json?.choices?.[0]?.message?.content?.trim();
	if (text) return {
		ok: true,
		text
	};
	return {
		ok: false,
		error: friendly(result.status)
	};
});
export { askImagine_createServerFn_handler, generateStill_createServerFn_handler };
