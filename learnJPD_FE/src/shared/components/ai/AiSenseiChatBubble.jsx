import { useState, useEffect, useRef } from "react";
import axios from "axios";
import Icon from "../../ui/Icon";
import { API_BASE, authHeaders, cx, speakJapanese } from "../../ui/utils";

const GREETING = "Xin chào! Bạn có thể hỏi mình về từ vựng, Kanji, ngữ pháp hay cách nói tự nhiên trong tiếng Nhật.";

const SUGGESTIONS = [
  "Phân biệt は và が",
  "Cách chia thể て nhóm 1",
  "Giải thích 〜なければならない",
  "Các câu chào hỏi thông dụng",
];

const now = () => new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

export default function AiSenseiChatBubble() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(0);
  const [messages, setMessages] = useState([{ id: 1, role: "ai", text: GREETING, time: "" }]);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const openRef = useRef(open);

  useEffect(() => {
    openRef.current = open;
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [open, messages]);

  const send = async (preset) => {
    const text = (typeof preset === "string" ? preset : input).trim();
    if (!text || loading) return;
    setMessages((m) => [...m, { id: Date.now(), role: "user", text, time: now() }]);
    setInput("");
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/ai/preview`, { message: text }, { headers: authHeaders() });
      const reply = res.data?.reply || String(res.data || "");
      setMessages((m) => [...m, { id: Date.now() + 1, role: "ai", text: reply, time: now() }]);
      if (!openRef.current) setUnread((c) => c + 1);
    } catch {
      setMessages((m) => [
        ...m,
        { id: Date.now() + 1, role: "ai", text: "Trợ lý đang bận, bạn thử lại sau ít phút nhé.", time: now() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggle = () => {
    setOpen((o) => !o);
    setUnread(0);
  };

  return (
    <>
      <button
        onClick={toggle}
        title={open ? "Đóng trợ lý" : "Hỏi trợ lý"}
        className={cx(
          "fixed bottom-5 right-5 z-50 flex h-12 items-center gap-2 rounded-full pl-4 pr-5 text-sm font-semibold text-white shadow-pop transition-colors",
          open ? "bg-ink-800 hover:bg-ink-700" : "bg-ink-900 hover:bg-ink-800"
        )}
      >
        <Icon name={open ? "x" : "sparkles"} className="h-[18px] w-[18px]" />
        <span className="hidden sm:inline">{open ? "Đóng" : "Hỏi trợ lý"}</span>
        {unread > 0 && !open && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[11px] font-bold ring-2 ring-paper">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex h-[560px] max-h-[calc(100vh-110px)] w-[400px] max-w-[calc(100vw-32px)] animate-fade-in flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-pop sm:right-5">
          <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-white">
                <Icon name="sparkles" className="h-[18px] w-[18px]" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-900">Trợ lý NihonAI</p>
                <p className="text-xs text-ink-500">Giải đáp mọi câu hỏi về tiếng Nhật</p>
              </div>
            </div>
            <button
              onClick={() => setMessages([{ id: Date.now(), role: "ai", text: GREETING, time: "" }])}
              title="Cuộc trò chuyện mới"
              className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 hover:bg-ink-100 hover:text-ink-700"
            >
              <Icon name="refresh" className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-ink-50/50 px-4 py-4">
            {messages.map((m) => (
              <div key={m.id} className={cx("flex flex-col", m.role === "user" ? "items-end" : "items-start")}>
                <div
                  className={cx(
                    "max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed",
                    m.role === "user"
                      ? "rounded-br-sm bg-ink-900 text-white"
                      : "rounded-bl-sm border border-ink-200 bg-white text-ink-800"
                  )}
                >
                  {m.text}
                </div>
                {(m.time || m.role === "ai") && (
                  <div className="mt-1 flex items-center gap-2 px-1 text-[11px] text-ink-400">
                    {m.time && <span>{m.time}</span>}
                    {m.role === "ai" && m.id !== 1 && (
                      <button onClick={() => speakJapanese(m.text)} className="flex items-center gap-1 hover:text-ink-700">
                        <Icon name="volume" className="h-3.5 w-3.5" /> Nghe
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-sm border border-ink-200 bg-white px-4 py-3">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-400" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-1.5 border-t border-ink-100 px-3 py-2.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-ink-200 px-3 py-1 text-xs font-medium text-ink-600 hover:border-ink-300 hover:bg-ink-50"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-center gap-2 border-t border-ink-100 p-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              disabled={loading}
              placeholder="Nhập câu hỏi..."
              className="h-10 flex-1 rounded-lg border border-ink-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="grid h-10 w-10 place-items-center rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-40"
              aria-label="Gửi"
            >
              <Icon name="send" className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
