import { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import AppLayout from "../../../shared/components/layout/AppLayout";
import Icon from "../../../shared/ui/Icon";
import { Page, PageHeader, Card, Button, SpeakButton, LoadingState, EmptyState, Alert } from "../../../shared/ui/ui";
import { API_BASE, cx } from "../../../shared/ui/utils";

const API = `${API_BASE}/srs`;

// 4 mức độ nhớ
const RATINGS = [
  { key: "AGAIN", label: "Quên", hotkey: "1", className: "border-brand-200 text-brand-700 hover:bg-brand-50" },
  { key: "HARD", label: "Khó", hotkey: "2", className: "border-amber-200 text-amber-800 hover:bg-amber-50" },
  { key: "GOOD", label: "Nhớ", hotkey: "3", className: "border-emerald-200 text-emerald-700 hover:bg-emerald-50" },
  { key: "EASY", label: "Dễ", hotkey: "4", className: "border-sky-200 text-sky-700 hover:bg-sky-50" },
];

function formatNextDue(isoString) {
  if (!isoString) return null;
  const due = new Date(isoString);
  const now = new Date();
  const minutes = Math.round((due - now) / 60000);
  if (minutes <= 1) return "ngay bây giờ";
  if (minutes < 60) return `sau ${minutes} phút`;
  if (minutes < 24 * 60) return `sau ${Math.round(minutes / 60)} giờ`;
  return `vào ${due.toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit" })}`;
}

export default function ReviewPage() {
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({ reviewed: 0, forgot: 0 });
  const submittingRef = useRef(false);

  const authHeader = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API}/queue`, { params: { limit: 100 }, headers: authHeader() });
      setQueue(res.data?.items || []);
      setSummary(res.data?.summary || null);
      setIndex(0);
      setShowAnswer(false);
    } catch (err) {
      console.error("Lỗi tải hàng đợi ôn tập:", err);
      setError("Không tải được danh sách thẻ cần ôn. Bạn thử tải lại trang nhé.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const current = queue[index];

  const rate = useCallback(
    async (rating) => {
      if (!current || submittingRef.current) return;
      submittingRef.current = true;
      setSubmitting(true);
      try {
        await axios.post(`${API}/review`, { cardId: current.cardId, rating }, { headers: authHeader() });
        setStats((s) => ({ reviewed: s.reviewed + 1, forgot: s.forgot + (rating === "AGAIN" ? 1 : 0) }));

        if (index + 1 < queue.length) {
          setIndex(index + 1);
          setShowAnswer(false);
        } else {
          // Hết lượt: tải lại để lấy các thẻ vừa "Quên" (đến hạn lại sau vài phút)
          await loadQueue();
        }
      } catch (err) {
        console.error("Lỗi ghi nhận đánh giá:", err);
        setError("Không lưu được đánh giá. Kiểm tra kết nối rồi thử lại nhé.");
      } finally {
        submittingRef.current = false;
        setSubmitting(false);
      }
    },
    [current, index, queue.length, loadQueue]
  );

  // Phím tắt: Space/Enter = lật thẻ, 1-4 = đánh giá
  useEffect(() => {
    const onKey = (e) => {
      if (!current || e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (!showAnswer && (e.code === "Space" || e.key === "Enter")) {
        e.preventDefault();
        setShowAnswer(true);
        return;
      }
      if (showAnswer) {
        const r = RATINGS.find((x) => x.hotkey === e.key);
        if (r) {
          e.preventDefault();
          rate(r.key);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, showAnswer, rate]);

  // Đếm số thẻ còn lại theo loại (giống Anki: Mới / Đang học / Ôn lại)
  const remaining = queue.slice(index);
  const counts = {
    newCards: remaining.filter((i) => i.newCard).length,
    learning: remaining.filter((i) => !i.newCard && (i.state === "LEARNING" || i.state === "RELEARNING")).length,
    review: remaining.filter((i) => i.state === "REVIEW").length,
  };

  const reviewedSession = stats.reviewed;

  return (
    <AppLayout activePage="review">
      <Page className="max-w-3xl">
        <PageHeader
          title="Ôn tập hôm nay"
          description="Ôn đúng những thẻ sắp quên. Đều đặn mỗi ngày vài phút sẽ giúp bạn nhớ lâu hơn."
        />

        {error && <Alert>{error}</Alert>}

        {loading ? (
          <LoadingState label="Đang chuẩn bị thẻ..." />
        ) : current ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-4">
                <Count color="bg-sky-500" label="Mới" value={counts.newCards} />
                <Count color="bg-amber-500" label="Đang học" value={counts.learning} />
                <Count color="bg-emerald-500" label="Ôn lại" value={counts.review} />
              </div>
              {current.setTitle && <span className="truncate text-xs text-ink-400">{current.setTitle}</span>}
            </div>

            <Card className="overflow-hidden">
              <div className="relative flex min-h-[220px] flex-col items-center justify-center px-6 py-10 text-center">
                <SpeakButton text={current.frontText} className="absolute right-4 top-4" />
                <p className="font-jp text-5xl font-bold leading-tight text-ink-950 sm:text-6xl">{current.frontText}</p>
              </div>
              {showAnswer && (
                <div className="animate-fade-in border-t border-dashed border-ink-200 bg-ink-50/50 px-6 py-8 text-center">
                  <p className="text-2xl font-semibold text-ink-900">{current.backText}</p>
                  {current.exampleText && <p className="mx-auto mt-3 max-w-lg font-jp text-[15px] leading-relaxed text-ink-600">{current.exampleText}</p>}
                </div>
              )}
            </Card>

            {!showAnswer ? (
              <Button size="lg" variant="dark" className="w-full" onClick={() => setShowAnswer(true)}>
                Hiện đáp án
                <kbd className="ml-2 hidden rounded border border-white/25 px-1.5 text-[11px] font-medium sm:inline">Space</kbd>
              </Button>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {RATINGS.map((r) => (
                  <button
                    key={r.key}
                    disabled={submitting}
                    onClick={() => rate(r.key)}
                    className={cx("flex flex-col items-center rounded-xl border bg-white py-3 transition-colors disabled:opacity-50", r.className)}
                  >
                    <span className="text-sm font-semibold">{r.label}</span>
                    <span className="mt-0.5 text-[11px] text-ink-500">{current.intervals?.[r.key] || ""}</span>
                  </button>
                ))}
              </div>
            )}

            <p className="hidden text-center text-xs text-ink-400 sm:block">
              Phím tắt: <kbd className="rounded border border-ink-200 px-1">Space</kbd> hiện đáp án ·{" "}
              <kbd className="rounded border border-ink-200 px-1">1</kbd>–<kbd className="rounded border border-ink-200 px-1">4</kbd> chọn mức độ nhớ
            </p>
          </div>
        ) : summary?.totalTracked > 0 || reviewedSession > 0 ? (
          <Card className="p-10 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <Icon name="checkCircle" className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-xl font-bold text-ink-950">Bạn đã ôn xong cho hôm nay</h2>
            <p className="mt-1.5 text-sm text-ink-500">
              {reviewedSession > 0 && `Lượt này bạn đã ôn ${reviewedSession} thẻ. `}
              {summary?.nextDueAt ? `Thẻ tiếp theo sẽ sẵn sàng ${formatNextDue(summary.nextDueAt)}.` : "Hẹn gặp lại vào ngày mai."}
            </p>
            {summary?.newAvailable > 0 && summary?.newCount === 0 && (
              <p className="mt-1 text-sm text-ink-500">Bạn đã học đủ thẻ mới hôm nay, phần còn lại sẽ có vào ngày mai.</p>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button variant="secondary" to="/flashcards">
                Bộ thẻ của tôi
              </Button>
              <Button to="/vocabulary">Học từ mới</Button>
            </div>
          </Card>
        ) : (
          <EmptyState
            icon="cards"
            title="Chưa có thẻ nào để ôn"
            description="Tạo bộ thẻ, lưu bộ thẻ từ cộng đồng, hoặc lưu từ vựng và Kanji vào bộ thẻ. Thẻ mới sẽ tự xuất hiện ở đây."
            action={
              <>
                <Button to="/create-set" icon="plus">
                  Tạo bộ thẻ
                </Button>
                <Button to="/vocabulary" variant="secondary">
                  Học từ vựng
                </Button>
              </>
            }
          />
        )}
      </Page>
    </AppLayout>
  );
}

function Count({ color, label, value }) {
  return (
    <span className="flex items-center gap-1.5 text-ink-600">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {label} <b className="text-ink-900">{value}</b>
    </span>
  );
}
