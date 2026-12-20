import { r as __toESM } from "../_runtime.mjs";
import { f as require_jsx_runtime, p as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { C as Download, D as ArrowUp, E as Camera, S as Ellipsis, T as ChevronDown, _ as Menu, a as Video, b as Heart, c as ThumbsUp, d as Sparkles, f as Share, g as MessageCircle, h as Paperclip, i as Volume2, l as ThumbsDown, m as Pause, n as X, o as UnfoldHorizontal, p as Play, r as VolumeX, s as TriangleAlert, t as Zap, u as SquarePen, v as Image, w as ChevronLeft, x as Flame, y as ImagePlus } from "../_libs/lucide-react.mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-BARQMa1g.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SEED = [
	{
		id: "robot",
		ratio: "tall",
		kind: "image",
		src: "/gallery/robot.jpg",
		prompt: "Tiny olive robot in a puddle, reaching for a droplet under a wet leaf"
	},
	{
		id: "rocket",
		ratio: "tall",
		kind: "image",
		src: "/gallery/rocket.jpg",
		prompt: "Paper rocket launching from a stack of pastel origami cups"
	},
	{
		id: "guitar",
		ratio: "tall",
		kind: "image",
		src: "/gallery/guitar.jpg",
		prompt: "Rooftop guitarist, glass guitar spilling light into butterflies"
	},
	{
		id: "bunny",
		ratio: "tall",
		kind: "image",
		src: "/gallery/bunny.jpg",
		prompt: "Crocheted bunny riding a pastel knitted hot air balloon"
	},
	{
		id: "mushrooms",
		ratio: "wide",
		kind: "image",
		src: "/gallery/mushrooms.jpg",
		prompt: "Bioluminescent violet mushrooms in a dark mist"
	},
	{
		id: "ridge",
		ratio: "wide",
		kind: "image",
		src: "/gallery/ridge.jpg",
		prompt: "Small silhouette creature on a ridge at golden sunset"
	},
	{
		id: "lounge",
		ratio: "tall",
		kind: "image",
		src: "/gallery/lounge.jpg",
		prompt: "Crimson lounge, evening gown and a long black coat"
	},
	{
		id: "silver",
		ratio: "tall",
		kind: "image",
		src: "/gallery/silver.jpg",
		prompt: "Silver gown and scarlet scarf beside a black motorcycle"
	},
	{
		id: "cobalt",
		ratio: "tall",
		kind: "video",
		src: "/gallery/cobalt.jpg",
		video: "/gallery/cobalt.mp4",
		prompt: "A cyberpunk woman dances to music in a glossy cobalt suit"
	},
	{
		id: "cello",
		ratio: "wide",
		kind: "image",
		src: "/gallery/cello.jpg",
		prompt: "Blonde cellist in cool window light"
	}
];
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var generateStill = createServerFn({ method: "POST" }).validator((input) => {
	const prompt = String(input?.prompt ?? "").trim();
	if (prompt.length < 1 || prompt.length > 800) throw new Error("Enter a prompt first.");
	return {
		prompt,
		preset: input?.preset === "spicy" ? "spicy" : "normal"
	};
}).handler(createSsrRpc("9ba9688eba23eff44a3ef045641fa559bc060845b70d47182ad34acfbcabae2f"));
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
}).handler(createSsrRpc("c006b8a227e71b869553947e50871738b9f9c979c2f448a825aeb97cdc43f022"));
var DEFAULTS = {
	duration: "6s",
	resolution: "720p",
	preset: "normal",
	model: "fast"
};
function uid() {
	return crypto.randomUUID();
}
function Studio() {
	const [mode, setMode] = (0, import_react.useState)("imagine");
	const [items, setItems] = (0, import_react.useState)(() => SEED.map((seed) => ({
		...seed,
		status: "ready",
		liked: false
	})));
	const [settings, setSettings] = (0, import_react.useState)(DEFAULTS);
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const [askText, setAskText] = (0, import_react.useState)("");
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [asking, setAsking] = (0, import_react.useState)(false);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const [layout, setLayout] = (0, import_react.useState)("image");
	const [drawer, setDrawer] = (0, import_react.useState)(false);
	const [panel, setPanel] = (0, import_react.useState)(null);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [listening, setListening] = (0, import_react.useState)(false);
	const [heard, setHeard] = (0, import_react.useState)("");
	const [modelOpen, setModelOpen] = (0, import_react.useState)(false);
	const [reference, setReference] = (0, import_react.useState)(null);
	const [burst, setBurst] = (0, import_react.useState)(null);
	const [intent, setIntent] = (0, import_react.useState)("image");
	const [playing, setPlaying] = (0, import_react.useState)(true);
	const [muted, setMuted] = (0, import_react.useState)(true);
	const feedRef = (0, import_react.useRef)(null);
	const imagineRef = (0, import_react.useRef)(null);
	const askRef = (0, import_react.useRef)(null);
	const fileRef = (0, import_react.useRef)(null);
	const videoRef = (0, import_react.useRef)(null);
	const threadRef = (0, import_react.useRef)(null);
	const recogRef = (0, import_react.useRef)(null);
	const heardRef = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem("imagine-settings");
			if (!raw) return;
			const parsed = JSON.parse(raw);
			setSettings({
				...DEFAULTS,
				...parsed
			});
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		localStorage.setItem("imagine-settings", JSON.stringify(settings));
	}, [settings]);
	(0, import_react.useEffect)(() => {
		const vv = window.visualViewport;
		if (!vv) return;
		const sync = () => {
			const overlap = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
			document.documentElement.style.setProperty("--kb", `${overlap}px`);
		};
		vv.addEventListener("resize", sync);
		vv.addEventListener("scroll", sync);
		return () => {
			vv.removeEventListener("resize", sync);
			vv.removeEventListener("scroll", sync);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight });
	}, [messages, asking]);
	(0, import_react.useEffect)(() => {
		function onKey(e) {
			if (e.key !== "Escape") return;
			if (listening) stopListen();
			else if (panel) setPanel(null);
			else if (editing) setEditing(false);
			else if (openId) closeViewer();
			else if (drawer) setDrawer(false);
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	});
	const active = items.find((item) => item.id === openId) ?? null;
	const specLabel = `${settings.resolution} · ${settings.duration}`;
	function like(id) {
		setItems((prev) => prev.map((item) => item.id === id ? {
			...item,
			liked: !item.liked
		} : item));
		setBurst(id);
		window.setTimeout(() => setBurst((cur) => cur === id ? null : cur), 700);
	}
	function openItem(item) {
		setOpenId(item.id);
		setLayout(item.kind === "video" ? "video" : "image");
		setPanel(null);
		setEditing(false);
		setPlaying(true);
		setDraft(item.prompt);
	}
	function closeViewer() {
		setOpenId(null);
		setPanel(null);
		setEditing(false);
	}
	async function mint(nextPrompt, kind, base) {
		const taken = Number(sessionStorage.getItem("imagine-gens") || "0");
		if (taken >= 8) {
			toast("Session limit reached");
			return;
		}
		const id = base?.user ? base.id : uid();
		const seed = {
			id,
			prompt: nextPrompt,
			src: base?.src,
			ratio: base?.ratio ?? "tall",
			kind,
			status: "generating",
			liked: false,
			user: true
		};
		setItems((prev) => {
			const without = base?.user ? prev.filter((item) => item.id !== id) : prev;
			return [seed, ...without];
		});
		setOpenId(id);
		setLayout(kind === "video" ? "video" : "image");
		setEditing(false);
		setPanel(null);
		feedRef.current?.scrollTo({ top: 0 });
		try {
			const res = await generateStill({ data: {
				prompt: nextPrompt,
				preset: settings.preset
			} });
			if (res.ok) sessionStorage.setItem("imagine-gens", String(taken + 1));
			setItems((prev) => prev.map((item) => item.id === id ? res.ok ? {
				...item,
				src: res.url,
				status: "ready",
				error: void 0
			} : {
				...item,
				status: "error",
				error: res.error
			} : item));
			if (!res.ok) toast(res.error);
		} catch {
			setItems((prev) => prev.map((item) => item.id === id ? {
				...item,
				status: "error",
				error: "Could not generate. Try again."
			} : item));
			toast("Could not generate. Try again.");
		}
	}
	function submitImagine() {
		const text = prompt.trim();
		if (!text) {
			imagineRef.current?.focus();
			return;
		}
		const kind = intent;
		setPrompt("");
		setIntent("image");
		mint(reference ? `${text}. Use the attached photo as the subject reference.` : text, kind);
	}
	function submitEdit() {
		if (!active) return;
		const text = draft.trim();
		if (!text) return;
		mint(text, layout === "video" ? "video" : "image", active);
	}
	async function sendAsk(text) {
		const clean = text.trim();
		if (!clean || asking) return;
		const history = messages.map((msg) => ({
			role: msg.role,
			content: msg.text
		}));
		const userMsg = {
			id: uid(),
			role: "user",
			text: clean
		};
		setMessages((prev) => [...prev, userMsg]);
		setAskText("");
		setAsking(true);
		setModelOpen(false);
		try {
			const res = await askImagine({ data: {
				prompt: clean,
				model: settings.model,
				history
			} });
			setMessages((prev) => [...prev, {
				id: uid(),
				role: "assistant",
				text: res.ok ? res.text : res.error
			}]);
		} catch {
			setMessages((prev) => [...prev, {
				id: uid(),
				role: "assistant",
				text: "Could not reach Grok. Try again."
			}]);
		} finally {
			setAsking(false);
		}
	}
	function stopListen() {
		recogRef.current?.stop();
		recogRef.current = null;
		setListening(false);
	}
	function startListen(target) {
		const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
		if (!Ctor) {
			toast("Voice isn't available in this browser");
			setListening(true);
			setHeard("");
			return;
		}
		const recog = new Ctor();
		recog.lang = "en-US";
		recog.interimResults = true;
		recog.continuous = false;
		recog.onresult = (ev) => {
			let said = "";
			for (let i = 0; i < ev.results.length; i += 1) said += ev.results[i][0].transcript;
			heardRef.current = said;
			setHeard(said);
		};
		recog.onerror = () => {
			setListening(false);
			toast("Microphone unavailable");
		};
		recog.onend = () => {
			setListening(false);
			recogRef.current = null;
			const said = heardRef.current.trim();
			if (!said) return;
			if (target === "ask") sendAsk(said);
			else {
				setMode("imagine");
				setPrompt(said);
			}
		};
		recogRef.current = recog;
		heardRef.current = "";
		setHeard("");
		setListening(true);
		try {
			recog.start();
		} catch {
			setListening(false);
			toast("Microphone unavailable");
		}
	}
	function onFile(file) {
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => setReference(String(reader.result));
		reader.readAsDataURL(file);
	}
	function togglePlay() {
		const node = videoRef.current;
		if (node) {
			if (node.paused) node.play();
			else node.pause();
			return;
		}
		setPlaying((v) => !v);
	}
	async function saveActive() {
		if (!active?.src) return;
		try {
			const blob = await (await fetch(active.src)).blob();
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `imagine-${active.id}.jpg`;
			a.click();
			URL.revokeObjectURL(url);
			toast("Saved");
		} catch {
			toast("Couldn't save");
		}
	}
	async function shareActive() {
		if (!active) return;
		if (navigator.share) try {
			await navigator.share({
				title: "Imagine",
				text: active.prompt
			});
			return;
		} catch {
			return;
		}
		await navigator.clipboard.writeText(active.prompt);
		toast("Prompt copied");
	}
	const chips = [
		{
			label: "Voice Mode",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, { live: true }),
			run: () => startListen("ask")
		},
		{
			label: "Create Videos",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
				size: 22,
				strokeWidth: 1.75
			}),
			run: () => {
				setMode("imagine");
				setIntent("video");
				window.setTimeout(() => imagineRef.current?.focus(), 40);
			}
		},
		{
			label: "Open Camera",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
				size: 22,
				strokeWidth: 1.75
			}),
			run: () => {
				setMode("imagine");
				fileRef.current?.click();
			}
		},
		{
			label: "Edit Image",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
				size: 22,
				strokeWidth: 1.75
			}),
			run: () => {
				setMode("imagine");
				setIntent("image");
				window.setTimeout(() => imagineRef.current?.focus(), 40);
			}
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "phone",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
				theme: "dark",
				position: "top-center",
				offset: 68
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "topbar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-hit",
						"aria-label": "Menu",
						onClick: () => setDrawer(true),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {
							size: 22,
							strokeWidth: 1.75
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mode-switch",
						role: "tablist",
						"aria-label": "Mode",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "mode-btn",
							role: "tab",
							"aria-selected": mode === "ask",
							"aria-pressed": mode === "ask",
							onClick: () => setMode("ask"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, {
								size: 16,
								strokeWidth: 1.75
							}), "Ask"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "mode-btn",
							role: "tab",
							"aria-selected": mode === "imagine",
							"aria-pressed": mode === "imagine",
							onClick: () => setMode("imagine"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, {
								size: 16,
								strokeWidth: 1.75
							}), "Imagine"]
						})]
					}),
					mode === "imagine" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-hit",
						"aria-label": "Compose",
						onClick: () => imagineRef.current?.focus(),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePen, {
							size: 20,
							strokeWidth: 1.75
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-hit",
						"aria-label": "Voice",
						onClick: () => startListen("ask"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GhostIcon, {})
					})
				]
			}),
			mode === "imagine" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "feed",
				ref: feedRef,
				children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: `tile ${item.ratio}`,
					onClick: () => openItem(item),
					children: [
						item.src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: item.src,
							alt: item.prompt
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tile-fill" }),
						item.status === "generating" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gen-mask",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "gen-pill",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "spinner" }), " Generating..."]
							})
						}),
						item.status === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "err-line",
							children: item.error
						}),
						burst === item.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "heart-burst",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
								size: 64,
								className: "liked"
							})
						})
					]
				}, item.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ask-stage",
				children: messages.length === 0 && !asking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "logo-wrap",
					"aria-hidden": true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GrokMark, {})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "thread",
					ref: threadRef,
					children: [messages.map((msg) => msg.role === "user" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bubble-user",
						children: msg.text
					}, msg.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bubble-ai",
						children: msg.text
					}, msg.id)), asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "thinking",
						children: "Thinking…"
					})]
				})
			}),
			mode === "imagine" && !openId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "dock imagine-dock",
				onSubmit: (e) => {
					e.preventDefault();
					submitImagine();
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "imagine-field glass",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "attach",
						"aria-label": "Attach reference",
						onClick: () => fileRef.current?.click(),
						children: reference ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: reference,
							alt: ""
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
							size: 20,
							strokeWidth: 1.75
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: imagineRef,
						value: prompt,
						placeholder: intent === "video" ? "Describe a video" : "Type to imagine",
						"aria-label": intent === "video" ? "Describe a video" : "Type to imagine",
						onChange: (e) => setPrompt(e.target.value)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "speak-dark glass",
					"aria-pressed": listening,
					onClick: () => listening ? stopListen() : startListen("imagine"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, { live: listening }), "Speak"]
				})]
			}),
			mode === "ask" && !openId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dock",
				children: [messages.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "ask-chips",
					children: chips.map((chip) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "ask-chip",
						onClick: chip.run,
						children: [chip.icon, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: chip.label })]
					}, chip.label))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "ask-card",
					onSubmit: (e) => {
						e.preventDefault();
						sendAsk(askText);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						ref: askRef,
						rows: 1,
						value: askText,
						placeholder: "Ask Anything",
						"aria-label": "Ask Anything",
						onChange: (e) => setAskText(e.target.value),
						onKeyDown: (e) => {
							if (e.key === "Enter" && !e.shiftKey) {
								e.preventDefault();
								sendAsk(askText);
							}
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ask-tools",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "tool",
								"aria-label": "Attach",
								onClick: () => fileRef.current?.click(),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, {
									size: 18,
									strokeWidth: 1.75
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "tool",
								"aria-expanded": modelOpen,
								onClick: () => setModelOpen((v) => !v),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
										size: 16,
										strokeWidth: 1.75
									}),
									settings.model === "fast" ? "Fast" : "Expert",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
										size: 14,
										strokeWidth: 1.75
									})
								]
							}),
							modelOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "model-menu",
								role: "menu",
								children: ["fast", "expert"].map((speed) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "menuitemradio",
									"aria-checked": settings.model === speed,
									onClick: () => {
										setSettings((s) => ({
											...s,
											model: speed
										}));
										setModelOpen(false);
									},
									children: [speed === "fast" ? "Fast" : "Expert", settings.model === speed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": true,
										children: "✓"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {})]
								}, speed))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "speak-light",
								"aria-pressed": listening,
								onClick: () => listening ? stopListen() : startListen("ask"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, { live: listening }), "Speak"]
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "home-ind",
				"aria-hidden": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: fileRef,
				type: "file",
				accept: "image/*",
				hidden: true,
				onChange: (e) => {
					onFile(e.target.files?.[0]);
					e.target.value = "";
					setMode("imagine");
				}
			}),
			drawer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "drawer-scrim",
				"aria-label": "Close menu",
				onClick: () => setDrawer(false)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "drawer",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "drawer-head",
						children: ["Library", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "icon-hit",
							"aria-label": "Close",
							onClick: () => setDrawer(false),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 20 })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "edit-chip",
						onClick: () => {
							setDrawer(false);
							setMode("imagine");
							window.setTimeout(() => imagineRef.current?.focus(), 40);
						},
						children: "New image"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lib",
						children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "lib-row",
							onClick: () => {
								setDrawer(false);
								setMode("imagine");
								openItem(item);
							},
							children: [item.src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: item.src,
								alt: ""
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lib-ph" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.prompt })]
						}, item.id))
					})
				]
			})] }),
			active && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `viewer ${editing ? "editing" : ""}`,
				role: "dialog",
				"aria-label": "Creation",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "viewer-top",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "icon-hit",
								"aria-label": "Back",
								onClick: closeViewer,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
									size: 26,
									strokeWidth: 1.75
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "viewer-toggle",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									"aria-label": "Image",
									"aria-pressed": layout === "image",
									onClick: () => setLayout("image"),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { size: 16 })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									"aria-label": "Video",
									"aria-pressed": layout === "video",
									onClick: () => {
										setLayout("video");
										setPlaying(true);
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { size: 16 })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "icon-hit",
								"aria-label": "Share",
								onClick: () => void shareActive(),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, {
									size: 18,
									strokeWidth: 1.75
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `viewer-stage ${layout}`,
						onDoubleClick: () => like(active.id),
						onClick: () => panel && setPanel(null),
						children: [
							active.video && layout === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
								ref: videoRef,
								src: active.video,
								poster: active.src,
								playsInline: true,
								loop: true,
								muted,
								autoPlay: true,
								onPlay: () => setPlaying(true),
								onPause: () => setPlaying(false)
							}) : active.src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: active.src,
								alt: active.prompt,
								className: layout === "video" && playing ? "drift" : ""
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "stage-motion" }),
							active.status === "generating" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "gen-mask",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "gen-pill",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "spinner" }), " Generating..."]
								})
							}),
							layout === "video" && active.status !== "generating" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "transport",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": playing ? "Pause" : "Play",
										onClick: togglePlay,
										children: playing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 20 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { size: 20 })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": muted ? "Unmute" : "Mute",
										onClick: () => setMuted((v) => !v),
										children: muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { size: 20 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { size: 20 })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": "Like",
										onClick: () => like(active.id),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
											size: 20,
											className: active.liked ? "liked" : ""
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": "Download",
										onClick: () => void saveActive(),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { size: 20 })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": "Share",
										onClick: () => void shareActive(),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, { size: 20 })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": "More",
										onClick: () => setPanel((p) => p === "more" ? null : "more"),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, { size: 20 })
									})
								]
							}),
							burst === active.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "heart-burst",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									size: 88,
									className: "liked"
								})
							}),
							panel === "more" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "menu-pop",
								onClick: (e) => e.stopPropagation(),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "menu-split",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											"aria-pressed": active.vote === "up",
											onClick: () => setItems((prev) => prev.map((item) => item.id === active.id ? {
												...item,
												vote: item.vote === "up" ? void 0 : "up"
											} : item)),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { size: 18 }), "Thumbs Up"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											"aria-pressed": active.vote === "down",
											onClick: () => setItems((prev) => prev.map((item) => item.id === active.id ? {
												...item,
												vote: item.vote === "down" ? void 0 : "down"
											} : item)),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsDown, { size: 18 }), "Thumbs Down"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "menu-label",
										children: "Presets"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										className: "menu-row",
										role: "menuitemradio",
										"aria-checked": settings.preset === "spicy",
										onClick: () => setSettings((s) => ({
											...s,
											preset: "spicy"
										})),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { size: 16 }),
											" Spicy ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "radio" })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										className: "menu-row",
										role: "menuitemradio",
										"aria-checked": settings.preset === "normal",
										onClick: () => setSettings((s) => ({
											...s,
											preset: "normal"
										})),
										children: ["Normal ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "radio" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "menu-label",
										children: "Features"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										className: "menu-row",
										onClick: () => {
											setSettings((s) => ({
												...s,
												duration: "10s"
											}));
											setPanel(null);
											toast("Extended to 10s");
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnfoldHorizontal, { size: 16 }), " Extend"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", { className: "hair" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										className: "menu-row",
										onClick: () => {
											setPanel(null);
											toast("Report sent");
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { size: 16 }), " Report Issue"]
									})
								]
							}),
							panel === "settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "settings-card",
								onClick: (e) => e.stopPropagation(),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Video Settings" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "settings-row",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Duration" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "seg",
											role: "group",
											"aria-label": "Duration",
											children: ["6s", "10s"].map((dur) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												"aria-pressed": settings.duration === dur,
												onClick: () => setSettings((s) => ({
													...s,
													duration: dur
												})),
												children: dur
											}, dur))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "settings-row",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Resolution" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "seg",
											role: "group",
											"aria-label": "Resolution",
											children: ["480p", "720p"].map((res) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												"aria-pressed": settings.resolution === res,
												onClick: () => setSettings((s) => ({
													...s,
													resolution: res
												})),
												children: res
											}, res))
										})]
									})
								]
							})
						]
					}),
					editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "edit-dock",
						onSubmit: (e) => {
							e.preventDefault();
							submitEdit();
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "edit-tags",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Edit ", layout === "video" ? "video" : "image"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "spec-btn",
								onClick: () => setPanel("settings"),
								children: specLabel
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "edit-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: draft,
								"aria-label": "Edit prompt",
								onChange: (e) => setDraft(e.target.value),
								autoFocus: true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "send",
								"aria-label": "Send",
								type: "submit",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { size: 18 })
							})]
						})]
					}) : layout === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "viewer-meta",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "edit-chip",
							onClick: () => {
								setDraft(active.prompt);
								setEditing(true);
								setPanel(null);
							},
							children: "Edit video"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "spec-btn",
							onClick: () => setPanel((p) => p === "settings" ? null : "settings"),
							children: specLabel
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "viewer-detail",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "detail-actions",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										className: "video-cta",
										onClick: () => {
											setLayout("video");
											setPlaying(true);
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { size: 18 }), " Video"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "grow" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": "Like",
										onClick: () => like(active.id),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
											size: 20,
											className: active.liked ? "liked" : ""
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": "Download",
										onClick: () => void saveActive(),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { size: 20 })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": "Share",
										onClick: () => void shareActive(),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, { size: 20 })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": "More",
										onClick: () => setPanel((p) => p === "more" ? null : "more"),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, { size: 20 })
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "prompt-line",
								children: active.prompt
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "edit-bar",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									className: "edit-main",
									onClick: () => {
										setDraft(active.prompt);
										setEditing(true);
										setPanel(null);
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { size: 16 }), " Edit image"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "send",
									"aria-label": "Regenerate",
									onClick: () => {
										setDraft(active.prompt);
										mint(active.prompt, "image", active);
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { size: 18 })
								})]
							})
						]
					})
				]
			}),
			listening && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "voice",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "orb",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GrokMark, { small: true })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: heard || "Listening…" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Speak a prompt. It lands in ",
						mode === "ask" ? "Ask" : "Imagine",
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "voice-stop",
						onClick: stopListen,
						children: "Stop"
					})
				]
			})
		]
	});
}
function Wave({ live = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: live ? "wave live" : "wave",
		"aria-hidden": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
		]
	});
}
function GrokMark({ small = false }) {
	const size = small ? 46 : 84;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 64 64",
		fill: "none",
		"aria-hidden": true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M32 10c-12.2 0-22 9.8-22 22s9.8 22 22 22 22-9.8 22-22",
			stroke: "currentColor",
			strokeWidth: "5.2",
			strokeLinecap: "round"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M18 44c6-14 16-24 34-32",
			stroke: "currentColor",
			strokeWidth: "5.2",
			strokeLinecap: "round"
		})]
	});
}
function GhostIcon() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: "22",
		height: "22",
		viewBox: "0 0 24 24",
		fill: "none",
		"aria-hidden": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M12 3.2c-3.7 0-6.4 2.6-6.4 6.1v7.2c0 .5.6.8 1 .4l1.5-1.2 1.6 1.3c.4.3.9.3 1.3 0l1-0.8 1 0.8c.4.3.9.3 1.3 0l1.6-1.3 1.5 1.2c.4.4 1 .1 1-.4V9.3c0-3.5-2.7-6.1-6.4-6.1z",
				stroke: "currentColor",
				strokeWidth: "1.6",
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "9.3",
				cy: "10",
				r: "0.9",
				fill: "currentColor"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "14.7",
				cy: "10",
				r: "0.9",
				fill: "currentColor"
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Studio, {});
}
export { Home as component };
