import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { Button } from "./ui";
import { API_BASE, authHeaders, cx } from "./utils";

/** Hộp thoại giữa màn hình, đóng bằng Esc hoặc bấm nền. */
export function Modal({ open, onClose, title, children, footer, size = "md" }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const width = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl" }[size];
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cx("relative flex max-h-[92vh] w-full animate-fade-in flex-col overflow-hidden rounded-t-2xl bg-white shadow-pop sm:rounded-2xl", width)}>
        <div className="flex items-center justify-between gap-4 border-b border-ink-100 px-5 py-3.5">
          <div className="min-w-0 text-sm font-semibold text-ink-900">{title}</div>
          <button onClick={onClose} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-400 hover:bg-ink-100 hover:text-ink-700" aria-label="Đóng">
            <Icon name="x" className="h-[18px] w-[18px]" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="border-t border-ink-100 bg-ink-50/60 px-5 py-3.5">{footer}</div>}
      </div>
    </div>
  );
}

export function Toast({ toast }) {
  if (!toast) return null;
  const tone = {
    success: "bg-ink-900 text-white",
    error: "bg-brand-700 text-white",
    warning: "bg-amber-500 text-ink-950",
  }[toast.tone] || "bg-ink-900 text-white";
  return (
    <div key={toast.id} className={cx("fixed left-1/2 top-5 z-[70] flex -translate-x-1/2 animate-fade-in items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium shadow-pop", tone)}>
      <Icon name={toast.tone === "success" ? "checkCircle" : "alert"} className="h-4 w-4" />
      {toast.message}
    </div>
  );
}

/**
 * Chọn bộ thẻ và lưu một mục (từ vựng / Kanji / ngữ pháp) vào đó.
 * kind: "vocabulary" | "kanji" | "grammar"
 */
export function SaveToSet({ kind, itemId, label, onSaved }) {
  const [sets, setSets] = useState(null);
  const [setId, setSetId] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    axios
      .get(`${API_BASE}/flashcard-sets/my`, { headers: authHeaders() })
      .then((res) => {
        const list = res.data || [];
        setSets(list);
        if (list.length) setSetId(String(list[0].id));
      })
      .catch(() => setSets([]));
  }, []);

  const save = async () => {
    if (!setId) return;
    setSaving(true);
    setMessage(null);
    try {
      await axios.post(`${API_BASE}/${kind}/${itemId}/add-to-set`, { setId: Number(setId) }, { headers: authHeaders() });
      const name = sets.find((s) => String(s.id) === setId)?.title || "bộ thẻ";
      setMessage({ tone: "success", text: `Đã lưu ${label ? `“${label}” ` : ""}vào “${name}”.` });
      onSaved?.();
    } catch (err) {
      setMessage({ tone: "error", text: err.response?.data?.message || "Không lưu được. Vui lòng thử lại." });
    } finally {
      setSaving(false);
    }
  };

  if (sets === null) return <p className="text-sm text-ink-400">Đang tải bộ thẻ...</p>;
  if (sets.length === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-600">Bạn chưa có bộ thẻ nào.</p>
        <Button to="/create-set" size="sm" icon="plus">
          Tạo bộ thẻ
        </Button>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <select
          value={setId}
          onChange={(e) => setSetId(e.target.value)}
          className="h-10 min-w-0 flex-1 rounded-lg border border-ink-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        >
          {sets.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title} ({s.cardCount || 0} thẻ)
            </option>
          ))}
        </select>
        <Button onClick={save} disabled={saving} icon="bookmark">
          {saving ? "Đang lưu..." : "Lưu vào bộ thẻ"}
        </Button>
      </div>
      {message && (
        <p className={cx("text-xs", message.tone === "success" ? "text-emerald-700" : "text-brand-700")}>
          {message.text}{" "}
          {message.tone === "success" && (
            <Link to={`/flashcards`} className="font-semibold underline">
              Xem bộ thẻ
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
