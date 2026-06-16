import React, { useEffect, useRef, useState } from "react";
import { MessageSquare, X, Send, Sparkles, Loader2 } from "lucide-react";

const TOKEN_KEY = "aurora_token";
const STORAGE_KEY = "aurora-assistant-history";

const QUICK = [
  "How can I reduce no-shows this month?",
  "Draft a payment reminder for an invoice 45 days overdue.",
  "Which KPIs should I watch every Monday morning?",
];

const WELCOME = {
  role: "assistant",
  content:
    "Hi — I'm Aurora, your operations co-pilot. Ask me about no-shows, revenue, A/R, " +
    "scheduling — or I can draft patient messages and team announcements for you.",
};

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [WELCOME]; }
    catch { return [WELCOME]; }
  });
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || streaming) return;
    const next = [...messages, { role: "user", content }, { role: "assistant", content: "" }];
    setMessages(next);
    setInput("");
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/assistant/chat`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messages: next
            .filter((m, idx) => !(idx === next.length - 1 && m.role === "assistant" && !m.content))
            .map(({ role, content }) => ({ role, content })),
        }),
      });
      if (!res.body) throw new Error("No stream");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() || "";
        for (const p of parts) {
          const line = p.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (payload === "[DONE]") continue;
          try {
            const data = JSON.parse(payload);
            if (data.error) {
              setMessages((m) => {
                const c = [...m];
                c[c.length - 1] = { role: "assistant", content: `Sorry — ${data.error}` };
                return c;
              });
              continue;
            }
            if (data.delta) {
              setMessages((m) => {
                const c = [...m];
                c[c.length - 1] = {
                  role: "assistant",
                  content: (c[c.length - 1].content || "") + data.delta,
                };
                return c;
              });
            }
          } catch { /* skip malformed chunk */ }
        }
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setMessages((m) => {
          const c = [...m];
          c[c.length - 1] = { role: "assistant", content: "Sorry — I couldn't reach the model. Try again in a moment." };
          return c;
        });
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  const stop = () => abortRef.current?.abort();
  const clear = () => setMessages([WELCOME]);

  return (
    <>
      <button
        data-testid="assistant-launcher"
        onClick={() => setOpen((v) => !v)}
        className={`fixed bottom-6 right-6 z-40 group inline-flex items-center gap-2 h-12 px-5 rounded-full shadow-[0_18px_40px_-10px_rgba(2,48,32,0.45)] transition-all ${
          open ? "bg-white text-[#023020] border border-[#E5E7E2]" : "bg-[#023020] text-white hover:bg-[#023020]/90"
        }`}
        aria-label="Open Aurora assistant"
      >
        {open ? <X className="w-4 h-4" /> : (
          <>
            <span className="relative grid place-items-center">
              <Sparkles className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-[#D4A373]" />
            </span>
            <span className="text-sm font-medium">Ask Aurora</span>
          </>
        )}
      </button>

      <div
        data-testid="assistant-panel"
        aria-hidden={!open}
        className={`fixed bottom-24 right-6 z-40 w-[min(94vw,420px)] origin-bottom-right transition-all duration-300 ${
          open ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-3 scale-95 pointer-events-none"
        }`}
      >
        <div className="bg-white rounded-3xl border border-[#E5E7E2] shadow-[0_30px_60px_-15px_rgba(2,48,32,0.30)] overflow-hidden flex flex-col max-h-[78vh]">
          <header className="px-5 py-4 bg-[#023020] text-white relative overflow-hidden">
            <div aria-hidden className="absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-50"
                 style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.45), transparent 70%)" }} />
            <div className="relative flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-[#D4A373]/25 grid place-items-center">
                <Sparkles className="w-4 h-4 text-[#D4A373]" />
              </span>
              <div className="flex-1">
                <div className="font-display text-base font-medium">Aurora · AI co-pilot</div>
                <div className="text-[11px] text-white/55">Streams in real time · context aware</div>
              </div>
              <button
                onClick={clear}
                data-testid="assistant-clear"
                className="text-[10px] tracking-wider uppercase font-bold text-[#D4A373] hover:text-white transition-colors"
              >
                Clear
              </button>
            </div>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-auto px-5 py-4 space-y-3 no-scrollbar">
            {messages.map((m, i) => (
              <div
                key={i}
                data-testid={`msg-${m.role}-${i}`}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-[#023020] text-white"
                    : "bg-[#FBFBF9] border border-[#E5E7E2] text-[#023020]"
                }`}>
                  {m.content || <span className="inline-flex items-center gap-1.5 text-[#023020]/55"><Loader2 className="w-3 h-3 animate-spin" />Thinking…</span>}
                </div>
              </div>
            ))}
          </div>

          {messages.length <= 1 && (
            <div className="px-5 pb-2 flex flex-wrap gap-1.5">
              {QUICK.map((q) => (
                <button
                  key={q}
                  data-testid="quick-prompt"
                  onClick={() => send(q)}
                  className="text-[11px] px-3 py-1.5 rounded-full bg-[#FBFBF9] border border-[#E5E7E2] hover:border-[#D4A373] text-[#023020]/75 hover:text-[#023020] transition"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="px-4 py-3 border-t border-[#E5E7E2] bg-[#FBFBF9] flex items-end gap-2"
          >
            <textarea
              data-testid="assistant-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Ask anything about your clinic…"
              rows={1}
              className="flex-1 resize-none bg-white border border-[#E5E7E2] focus:border-[#D4A373] focus:ring-0 focus:outline-none rounded-xl px-3 py-2.5 text-sm text-[#023020] placeholder:text-[#023020]/40 max-h-28"
            />
            {streaming ? (
              <button
                type="button" onClick={stop} data-testid="assistant-stop"
                className="h-10 px-4 rounded-full bg-rose-50 text-rose-600 border border-rose-200 font-medium text-sm"
              >Stop</button>
            ) : (
              <button
                type="submit" data-testid="assistant-send"
                disabled={!input.trim()}
                className="h-10 w-10 rounded-full bg-[#023020] hover:bg-[#023020]/90 disabled:opacity-40 disabled:cursor-not-allowed text-white grid place-items-center shadow-sm hover:shadow-md transition-all"
                aria-label="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </form>
        </div>
      </div>
    </>
  );
}
