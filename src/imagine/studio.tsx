import { useEffect, useRef, useState } from "react";
import { Toaster, toast } from "sonner";
import {
  ArrowUp,
  Camera,
  ChevronDown,
  ChevronLeft,
  Download,
  Flame,
  Heart,
  Image as ImageIcon,
  ImagePlus,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Pause,
  Play,
  Share,
  Sparkles,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  TriangleAlert,
  UnfoldHorizontal,
  Video,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { SEED, type Ratio } from "./data";
import { askImagine, generateStill } from "./api";

type Mode = "ask" | "imagine";
type Layout = "image" | "video";
type Preset = "spicy" | "normal";
type Dur = "6s" | "10s";
type Res = "480p" | "720p";
type Speed = "fast" | "expert";

type Item = {
  id: string;
  prompt: string;
  src?: string;
  video?: string;
  ratio: Ratio;
  kind: "image" | "video";
  status: "ready" | "generating" | "error";
  error?: string;
  liked: boolean;
  vote?: "up" | "down";
  user?: boolean;
};

type ChatMsg = { id: string; role: "user" | "assistant"; text: string };

type Settings = {
  duration: Dur;
  resolution: Res;
  preset: Preset;
  model: Speed;
};

const DEFAULTS: Settings = {
  duration: "6s",
  resolution: "720p",
  preset: "normal",
  model: "fast",
};

function uid() {
  return crypto.randomUUID();
}

export function Studio() {
  const [mode, setMode] = useState<Mode>("imagine");
  const [items, setItems] = useState<Item[]>(() =>
    SEED.map((seed) => ({ ...seed, status: "ready" as const, liked: false })),
  );
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [prompt, setPrompt] = useState("");
  const [askText, setAskText] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [asking, setAsking] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [layout, setLayout] = useState<Layout>("image");
  const [drawer, setDrawer] = useState(false);
  const [panel, setPanel] = useState<null | "more" | "settings">(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [modelOpen, setModelOpen] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [burst, setBurst] = useState<string | null>(null);
  const [intent, setIntent] = useState<"image" | "video">("image");
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const feedRef = useRef<HTMLDivElement>(null);
  const imagineRef = useRef<HTMLInputElement>(null);
  const askRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const recogRef = useRef<{ stop: () => void } | null>(null);
  const heardRef = useRef("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("imagine-settings");
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<Settings>;
      setSettings({ ...DEFAULTS, ...parsed });
    } catch {
      /* keep defaults */
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("imagine-settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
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

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight });
  }, [messages, asking]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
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

  function like(id: string) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, liked: !item.liked } : item)));
    setBurst(id);
    window.setTimeout(() => setBurst((cur) => (cur === id ? null : cur)), 700);
  }

  function openItem(item: Item) {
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

  async function mint(nextPrompt: string, kind: "image" | "video", base?: Item) {
    const taken = Number(sessionStorage.getItem("imagine-gens") || "0");
    if (taken >= 8) {
      toast("Session limit reached");
      return;
    }
    const id = base?.user ? base.id : uid();
    const seed: Item = {
      id,
      prompt: nextPrompt,
      src: base?.src,
      ratio: base?.ratio ?? "tall",
      kind,
      status: "generating",
      liked: false,
      user: true,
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
      const res = await generateStill({ data: { prompt: nextPrompt, preset: settings.preset } });
      if (res.ok) sessionStorage.setItem("imagine-gens", String(taken + 1));
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? res.ok
              ? { ...item, src: res.url, status: "ready", error: undefined }
              : { ...item, status: "error", error: res.error }
            : item,
        ),
      );
      if (!res.ok) toast(res.error);
    } catch {
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: "error", error: "Could not generate. Try again." } : item,
        ),
      );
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
    void mint(reference ? `${text}. Use the attached photo as the subject reference.` : text, kind);
  }

  function submitEdit() {
    if (!active) return;
    const text = draft.trim();
    if (!text) return;
    void mint(text, layout === "video" ? "video" : "image", active);
  }

  async function sendAsk(text: string) {
    const clean = text.trim();
    if (!clean || asking) return;
    const history = messages.map((msg) => ({ role: msg.role, content: msg.text }));
    const userMsg: ChatMsg = { id: uid(), role: "user", text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setAskText("");
    setAsking(true);
    setModelOpen(false);
    try {
      const res = await askImagine({
        data: { prompt: clean, model: settings.model, history },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: "assistant",
          text: res.ok ? res.text : res.error,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: uid(), role: "assistant", text: "Could not reach Grok. Try again." },
      ]);
    } finally {
      setAsking(false);
    }
  }

  function stopListen() {
    recogRef.current?.stop();
    recogRef.current = null;
    setListening(false);
  }

  function startListen(target: Mode) {
    const Ctor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRec }).webkitSpeechRecognition;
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
      if (target === "ask") void sendAsk(said);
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

  function onFile(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setReference(String(reader.result));
    reader.readAsDataURL(file);
  }

  function togglePlay() {
    const node = videoRef.current;
    if (node) {
      if (node.paused) void node.play();
      else node.pause();
      return;
    }
    setPlaying((v) => !v);
  }

  async function saveActive() {
    if (!active?.src) return;
    try {
      const res = await fetch(active.src);
      const blob = await res.blob();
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
    if (navigator.share) {
      try {
        await navigator.share({ title: "Imagine", text: active.prompt });
        return;
      } catch {
        return;
      }
    }
    await navigator.clipboard.writeText(active.prompt);
    toast("Prompt copied");
  }

  const chips = [
    { label: "Voice Mode", icon: <Wave live />, run: () => startListen("ask") },
      {
        label: "Create Videos",
        icon: <Video size={22} strokeWidth={1.75} />,
        run: () => {
          setMode("imagine");
          setIntent("video");
          window.setTimeout(() => imagineRef.current?.focus(), 40);
        },
      },
      {
        label: "Open Camera",
        icon: <Camera size={22} strokeWidth={1.75} />,
        run: () => {
          setMode("imagine");
          fileRef.current?.click();
        },
      },
      {
        label: "Edit Image",
        icon: <ImagePlus size={22} strokeWidth={1.75} />,
        run: () => {
          setMode("imagine");
          setIntent("image");
          window.setTimeout(() => imagineRef.current?.focus(), 40);
        },
      },
  ];

  return (
    <div className="phone">
      <Toaster theme="dark" position="top-center" offset={68} />
      <header className="topbar">
        <button className="icon-hit" aria-label="Menu" onClick={() => setDrawer(true)}>
          <Menu size={22} strokeWidth={1.75} />
        </button>
        <div className="mode-switch" role="tablist" aria-label="Mode">
          <button
            className="mode-btn"
            role="tab"
            aria-selected={mode === "ask"}
            aria-pressed={mode === "ask"}
            onClick={() => setMode("ask")}
          >
            <MessageCircle size={16} strokeWidth={1.75} />
            Ask
          </button>
          <button
            className="mode-btn"
            role="tab"
            aria-selected={mode === "imagine"}
            aria-pressed={mode === "imagine"}
            onClick={() => setMode("imagine")}
          >
            <ImageIcon size={16} strokeWidth={1.75} />
            Imagine
          </button>
        </div>
        {mode === "imagine" ? (
          <button
            className="icon-hit"
            aria-label="Compose"
            onClick={() => imagineRef.current?.focus()}
          >
            <SquarePen size={20} strokeWidth={1.75} />
          </button>
        ) : (
          <button className="icon-hit" aria-label="Voice" onClick={() => startListen("ask")}>
            <GhostIcon />
          </button>
        )}
      </header>

      {mode === "imagine" ? (
        <div className="feed" ref={feedRef}>
          {items.map((item) => (
            <button key={item.id} className={`tile ${item.ratio}`} onClick={() => openItem(item)}>
              {item.src ? <img src={item.src} alt={item.prompt} /> : <span className="tile-fill" />}
              {item.status === "generating" && (
                <span className="gen-mask">
                  <span className="gen-pill">
                    <i className="spinner" /> Generating...
                  </span>
                </span>
              )}
              {item.status === "error" && <span className="err-line">{item.error}</span>}
              {burst === item.id && (
                <span className="heart-burst">
                  <Heart size={64} className="liked" />
                </span>
              )}
            </button>
          ))}
        </div>
      ) : (
        <div className="ask-stage">
          {messages.length === 0 && !asking ? (
            <div className="logo-wrap" aria-hidden>
              <GrokMark />
            </div>
          ) : (
            <div className="thread" ref={threadRef}>
              {messages.map((msg) =>
                msg.role === "user" ? (
                  <div key={msg.id} className="bubble-user">
                    {msg.text}
                  </div>
                ) : (
                  <div key={msg.id} className="bubble-ai">
                    {msg.text}
                  </div>
                ),
              )}
              {asking && <div className="thinking">Thinking…</div>}
            </div>
          )}
        </div>
      )}

      {mode === "imagine" && !openId && (
        <form
          className="dock imagine-dock"
          onSubmit={(e) => {
            e.preventDefault();
            submitImagine();
          }}
        >
          <label className="imagine-field glass">
            <button
              type="button"
              className="attach"
              aria-label="Attach reference"
              onClick={() => fileRef.current?.click()}
            >
              {reference ? <img src={reference} alt="" /> : <ImagePlus size={20} strokeWidth={1.75} />}
            </button>
            <input
              ref={imagineRef}
              value={prompt}
              placeholder={intent === "video" ? "Describe a video" : "Type to imagine"}
              aria-label={intent === "video" ? "Describe a video" : "Type to imagine"}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="speak-dark glass"
            aria-pressed={listening}
            onClick={() => (listening ? stopListen() : startListen("imagine"))}
          >
            <Wave live={listening} />
            Speak
          </button>
        </form>
      )}

      {mode === "ask" && !openId && (
        <div className="dock">
          {messages.length === 0 && (
            <div className="ask-chips">
              {chips.map((chip) => (
                <button key={chip.label} className="ask-chip" onClick={chip.run}>
                  {chip.icon}
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>
          )}
          <form
            className="ask-card"
            onSubmit={(e) => {
              e.preventDefault();
              void sendAsk(askText);
            }}
          >
            <textarea
              ref={askRef}
              rows={1}
              value={askText}
              placeholder="Ask Anything"
              aria-label="Ask Anything"
              onChange={(e) => setAskText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendAsk(askText);
                }
              }}
            />
            <div className="ask-tools">
              <button type="button" className="tool" aria-label="Attach" onClick={() => fileRef.current?.click()}>
                <Paperclip size={18} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                className="tool"
                aria-expanded={modelOpen}
                onClick={() => setModelOpen((v) => !v)}
              >
                <Zap size={16} strokeWidth={1.75} />
                {settings.model === "fast" ? "Fast" : "Expert"}
                <ChevronDown size={14} strokeWidth={1.75} />
              </button>
              {modelOpen && (
                <div className="model-menu" role="menu">
                  {(["fast", "expert"] as const).map((speed) => (
                    <button
                      key={speed}
                      type="button"
                      role="menuitemradio"
                      aria-checked={settings.model === speed}
                      onClick={() => {
                        setSettings((s) => ({ ...s, model: speed }));
                        setModelOpen(false);
                      }}
                    >
                      {speed === "fast" ? "Fast" : "Expert"}
                      {settings.model === speed ? <span aria-hidden>✓</span> : <span />}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                className="speak-light"
                aria-pressed={listening}
                onClick={() => (listening ? stopListen() : startListen("ask"))}
              >
                <Wave live={listening} />
                Speak
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="home-ind" aria-hidden>
        <span />
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = "";
          setMode("imagine");
        }}
      />

      {drawer && (
        <>
          <button className="drawer-scrim" aria-label="Close menu" onClick={() => setDrawer(false)} />
          <aside className="drawer">
            <div className="drawer-head">
              Library
              <button className="icon-hit" aria-label="Close" onClick={() => setDrawer(false)}>
                <X size={20} />
              </button>
            </div>
            <button
              className="edit-chip"
              onClick={() => {
                setDrawer(false);
                setMode("imagine");
                window.setTimeout(() => imagineRef.current?.focus(), 40);
              }}
            >
              New image
            </button>
            <div className="lib">
              {items.map((item) => (
                <button
                  key={item.id}
                  className="lib-row"
                  onClick={() => {
                    setDrawer(false);
                    setMode("imagine");
                    openItem(item);
                  }}
                >
                  {item.src ? <img src={item.src} alt="" /> : <span className="lib-ph" />}
                  <span>{item.prompt}</span>
                </button>
              ))}
            </div>
          </aside>
        </>
      )}

      {active && (
        <div className={`viewer ${editing ? "editing" : ""}`} role="dialog" aria-label="Creation">
          <header className="viewer-top">
            <button className="icon-hit" aria-label="Back" onClick={closeViewer}>
              <ChevronLeft size={26} strokeWidth={1.75} />
            </button>
            <div className="viewer-toggle">
              <button aria-label="Image" aria-pressed={layout === "image"} onClick={() => setLayout("image")}>
                <ImageIcon size={16} />
              </button>
              <button
                aria-label="Video"
                aria-pressed={layout === "video"}
                onClick={() => {
                  setLayout("video");
                  setPlaying(true);
                }}
              >
                <Video size={16} />
              </button>
            </div>
            <button className="icon-hit" aria-label="Share" onClick={() => void shareActive()}>
              <Share size={18} strokeWidth={1.75} />
            </button>
          </header>

          <div
            className={`viewer-stage ${layout}`}
            onDoubleClick={() => like(active.id)}
            onClick={() => panel && setPanel(null)}
          >
            {active.video && layout === "video" ? (
              <video
                ref={videoRef}
                src={active.video}
                poster={active.src}
                playsInline
                loop
                muted={muted}
                autoPlay
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              />
            ) : active.src ? (
              <img src={active.src} alt={active.prompt} className={layout === "video" && playing ? "drift" : ""} />
            ) : (
              <span className="stage-motion" />
            )}
            {active.status === "generating" && (
              <div className="gen-mask">
                <span className="gen-pill">
                  <i className="spinner" /> Generating...
                </span>
              </div>
            )}
            {layout === "video" && active.status !== "generating" && (
              <div className="transport">
                <button aria-label={playing ? "Pause" : "Play"} onClick={togglePlay}>
                  {playing ? <Pause size={20} /> : <Play size={20} />}
                </button>
                <button aria-label={muted ? "Unmute" : "Mute"} onClick={() => setMuted((v) => !v)}>
                  {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
                <button aria-label="Like" onClick={() => like(active.id)}>
                  <Heart size={20} className={active.liked ? "liked" : ""} />
                </button>
                <button aria-label="Download" onClick={() => void saveActive()}>
                  <Download size={20} />
                </button>
                <button aria-label="Share" onClick={() => void shareActive()}>
                  <Share size={20} />
                </button>
                <button aria-label="More" onClick={() => setPanel((p) => (p === "more" ? null : "more"))}>
                  <MoreHorizontal size={20} />
                </button>
              </div>
            )}
            {burst === active.id && (
              <span className="heart-burst">
                <Heart size={88} className="liked" />
              </span>
            )}
            {panel === "more" && (
              <div className="menu-pop" onClick={(e) => e.stopPropagation()}>
                <div className="menu-split">
                  <button
                    aria-pressed={active.vote === "up"}
                    onClick={() =>
                      setItems((prev) =>
                        prev.map((item) =>
                          item.id === active.id ? { ...item, vote: item.vote === "up" ? undefined : "up" } : item,
                        ),
                      )
                    }
                  >
                    <ThumbsUp size={18} />
                    Thumbs Up
                  </button>
                  <button
                    aria-pressed={active.vote === "down"}
                    onClick={() =>
                      setItems((prev) =>
                        prev.map((item) =>
                          item.id === active.id ? { ...item, vote: item.vote === "down" ? undefined : "down" } : item,
                        ),
                      )
                    }
                  >
                    <ThumbsDown size={18} />
                    Thumbs Down
                  </button>
                </div>
                <div className="menu-label">Presets</div>
                <button
                  className="menu-row"
                  role="menuitemradio"
                  aria-checked={settings.preset === "spicy"}
                  onClick={() => setSettings((s) => ({ ...s, preset: "spicy" }))}
                >
                  <Flame size={16} /> Spicy <i className="radio" />
                </button>
                <button
                  className="menu-row"
                  role="menuitemradio"
                  aria-checked={settings.preset === "normal"}
                  onClick={() => setSettings((s) => ({ ...s, preset: "normal" }))}
                >
                  Normal <i className="radio" />
                </button>
                <div className="menu-label">Features</div>
                <button
                  className="menu-row"
                  onClick={() => {
                    setSettings((s) => ({ ...s, duration: "10s" }));
                    setPanel(null);
                    toast("Extended to 10s");
                  }}
                >
                  <UnfoldHorizontal size={16} /> Extend
                </button>
                <hr className="hair" />
                <button
                  className="menu-row"
                  onClick={() => {
                    setPanel(null);
                    toast("Report sent");
                  }}
                >
                  <TriangleAlert size={16} /> Report Issue
                </button>
              </div>
            )}
            {panel === "settings" && (
              <div className="settings-card" onClick={(e) => e.stopPropagation()}>
                <h2>Video Settings</h2>
                <div className="settings-row">
                  <span>Duration</span>
                  <div className="seg" role="group" aria-label="Duration">
                    {(["6s", "10s"] as const).map((dur) => (
                      <button
                        key={dur}
                        aria-pressed={settings.duration === dur}
                        onClick={() => setSettings((s) => ({ ...s, duration: dur }))}
                      >
                        {dur}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="settings-row">
                  <span>Resolution</span>
                  <div className="seg" role="group" aria-label="Resolution">
                    {(["480p", "720p"] as const).map((res) => (
                      <button
                        key={res}
                        aria-pressed={settings.resolution === res}
                        onClick={() => setSettings((s) => ({ ...s, resolution: res }))}
                      >
                        {res}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {editing ? (
            <form
              className="edit-dock"
              onSubmit={(e) => {
                e.preventDefault();
                submitEdit();
              }}
            >
              <div className="edit-tags">
                <span>Edit {layout === "video" ? "video" : "image"}</span>
                <button type="button" className="spec-btn" onClick={() => setPanel("settings")}>
                  {specLabel}
                </button>
              </div>
              <div className="edit-row">
                <input
                  value={draft}
                  aria-label="Edit prompt"
                  onChange={(e) => setDraft(e.target.value)}
                  autoFocus
                />
                <button className="send" aria-label="Send" type="submit">
                  <ArrowUp size={18} />
                </button>
              </div>
            </form>
          ) : layout === "video" ? (
            <div className="viewer-meta">
              <button
                className="edit-chip"
                onClick={() => {
                  setDraft(active.prompt);
                  setEditing(true);
                  setPanel(null);
                }}
              >
                Edit video
              </button>
              <button className="spec-btn" onClick={() => setPanel((p) => (p === "settings" ? null : "settings"))}>
                {specLabel}
              </button>
            </div>
          ) : (
            <div className="viewer-detail">
              <div className="detail-actions">
                <button
                  className="video-cta"
                  onClick={() => {
                    setLayout("video");
                    setPlaying(true);
                  }}
                >
                  <Play size={18} /> Video
                </button>
                <span className="grow" />
                <button aria-label="Like" onClick={() => like(active.id)}>
                  <Heart size={20} className={active.liked ? "liked" : ""} />
                </button>
                <button aria-label="Download" onClick={() => void saveActive()}>
                  <Download size={20} />
                </button>
                <button aria-label="Share" onClick={() => void shareActive()}>
                  <Share size={20} />
                </button>
                <button aria-label="More" onClick={() => setPanel((p) => (p === "more" ? null : "more"))}>
                  <MoreHorizontal size={20} />
                </button>
              </div>
              <p className="prompt-line">{active.prompt}</p>
              <div className="edit-bar">
                <button
                  className="edit-main"
                  onClick={() => {
                    setDraft(active.prompt);
                    setEditing(true);
                    setPanel(null);
                  }}
                >
                  <Sparkles size={16} /> Edit image
                </button>
                <button
                  className="send"
                  aria-label="Regenerate"
                  onClick={() => {
                    setDraft(active.prompt);
                    void mint(active.prompt, "image", active);
                  }}
                >
                  <ArrowUp size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {listening && (
        <div className="voice">
          <div className="orb">
            <GrokMark small />
          </div>
          <strong>{heard || "Listening…"}</strong>
          <p>Speak a prompt. It lands in {mode === "ask" ? "Ask" : "Imagine"}.</p>
          <button className="voice-stop" onClick={stopListen}>
            Stop
          </button>
        </div>
      )}
    </div>
  );
}

type SpeechRec = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function Wave({ live = false }: { live?: boolean }) {
  return (
    <span className={live ? "wave live" : "wave"} aria-hidden>
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

function GrokMark({ small = false }: { small?: boolean }) {
  const size = small ? 46 : 84;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
      <path
        d="M32 10c-12.2 0-22 9.8-22 22s9.8 22 22 22 22-9.8 22-22"
        stroke="currentColor"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d="M18 44c6-14 16-24 34-32"
        stroke="currentColor"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GhostIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3.2c-3.7 0-6.4 2.6-6.4 6.1v7.2c0 .5.6.8 1 .4l1.5-1.2 1.6 1.3c.4.3.9.3 1.3 0l1-0.8 1 0.8c.4.3.9.3 1.3 0l1.6-1.3 1.5 1.2c.4.4 1 .1 1-.4V9.3c0-3.5-2.7-6.1-6.4-6.1z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="9.3" cy="10" r="0.9" fill="currentColor" />
      <circle cx="14.7" cy="10" r="0.9" fill="currentColor" />
    </svg>
  );
}
