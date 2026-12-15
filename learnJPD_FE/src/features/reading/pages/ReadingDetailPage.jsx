import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import AppLayout from "../../../shared/components/layout/AppLayout";
import Icon from "../../../shared/ui/Icon";
import { Page, Card, Button, Segmented, LevelBadge, Badge, LoadingState, EmptyState, Alert } from "../../../shared/ui/ui";
import { API_BASE, authHeaders, cx } from "../../../shared/ui/utils";

const FONT_SIZES = { md: "text-lg leading-[2.1]", lg: "text-xl leading-[2.2]", xl: "text-2xl leading-[2.3]" };
const OPTIONS = ["A", "B", "C", "D"];

export default function ReadingDetailPage() {
  const { id } = useParams();
  const [passage, setPassage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFurigana, setShowFurigana] = useState(true);
  const [showTranslation, setShowTranslation] = useState(false);
  const [fontSize, setFontSize] = useState("lg");
  const [playing, setPlaying] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    axios
      .get(`${API_BASE}/reading/${id}`, { headers: authHeaders() })
      .then((r) => setPassage(r.data))
      .catch(() => setPassage(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const toggleAudio = () => {
    if (!window.speechSynthesis || !passage?.contentJa) return;
    window.speechSynthesis.cancel();
    if (playing) {
      setPlaying(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(passage.contentJa);
    u.lang = "ja-JP";
    u.rate = 0.85;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis.speak(u);
  };

  const questions = passage?.questions || [];
  const answered = Object.keys(answers).length;

  const submit = async () => {
    if (!questions.length) return;
    if (answered < questions.length && !window.confirm(`Bạn mới trả lời ${answered}/${questions.length} câu. Vẫn nộp bài?`)) return;
    setSubmitting(true);
    setError("");
    try {
      const r = await axios.post(`${API_BASE}/reading/${id}/submit`, { answers }, { headers: authHeaders() });
      setResult(r.data);
      setTimeout(() => document.getElementById("ket-qua")?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch {
      setError("Không nộp được bài. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setAnswers({});
    setResult(null);
    document.getElementById("cau-hoi")?.scrollIntoView({ behavior: "smooth" });
  };

  if (loading) {
    return (
      <AppLayout activePage="reading">
        <LoadingState label="Đang tải bài đọc..." />
      </AppLayout>
    );
  }

  if (!passage) {
    return (
      <AppLayout activePage="reading">
        <Page>
          <EmptyState icon="reading" title="Không tìm thấy bài đọc" action={<Button to="/reading" variant="secondary" icon="arrowLeft">Về danh sách</Button>} />
        </Page>
      </AppLayout>
    );
  }

  return (
    <AppLayout activePage="reading">
      <Page className="max-w-4xl">
        <Link to="/reading" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900">
          <Icon name="arrowLeft" className="h-4 w-4" /> Tất cả bài đọc
        </Link>

        <header>
          <div className="flex flex-wrap items-center gap-2">
            <LevelBadge level={passage.jlptLevel} />
            {passage.topic && <Badge>{passage.topic}</Badge>}
            <span className="text-xs text-ink-500">· {passage.estimatedMinutes || 5} phút đọc</span>
          </div>
          <h1 className="mt-3 font-jp text-3xl font-bold tracking-tight text-ink-950">{passage.titleJa}</h1>
          <p className="mt-1 text-base text-ink-600">{passage.titleVi}</p>
        </header>

        <div className="sticky top-0 z-10 -mx-1 flex flex-wrap items-center gap-2 bg-paper/90 px-1 py-2 backdrop-blur">
          <Button variant={playing ? "dark" : "secondary"} size="sm" icon={playing ? "x" : "volume"} onClick={toggleAudio}>
            {playing ? "Dừng đọc" : "Nghe bài đọc"}
          </Button>
          <ToggleChip active={showFurigana} onClick={() => setShowFurigana((v) => !v)} label="Furigana" />
          <ToggleChip active={showTranslation} onClick={() => setShowTranslation((v) => !v)} label="Bản dịch" />
          <Segmented
            className="ml-auto"
            options={[
              { id: "md", label: "A" },
              { id: "lg", label: "A+" },
              { id: "xl", label: "A++" },
            ]}
            value={fontSize}
            onChange={setFontSize}
          />
        </div>

        <Card className="px-6 py-8 sm:px-10">
          {showFurigana && passage.contentFurigana ? (
            <div className={cx("font-jp text-ink-900 [&_rt]:text-[0.5em] [&_rt]:text-ink-500", FONT_SIZES[fontSize])} dangerouslySetInnerHTML={{ __html: passage.contentFurigana }} />
          ) : (
            <p className={cx("whitespace-pre-line font-jp text-ink-900", FONT_SIZES[fontSize])}>{passage.contentJa}</p>
          )}
          {showTranslation && passage.translationVi && (
            <div className="mt-8 border-t border-ink-100 pt-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">Bản dịch</p>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink-700">{passage.translationVi}</p>
            </div>
          )}
        </Card>

        {questions.length > 0 && (
          <section id="cau-hoi" className="scroll-mt-16 space-y-4">
            <div className="flex items-end justify-between">
              <h2 className="text-lg font-semibold text-ink-900">Câu hỏi</h2>
              {!result && (
                <span className="text-sm text-ink-500">
                  Đã trả lời {answered}/{questions.length}
                </span>
              )}
            </div>

            {result && (
              <Card id="ket-qua" className="flex flex-wrap items-center justify-between gap-4 border-ink-900 bg-ink-950 p-5 text-white">
                <div>
                  <p className="text-sm text-ink-300">Kết quả</p>
                  <p className="text-2xl font-bold">
                    {result.score}/{result.totalQuestions} câu đúng
                    {result.xpEarned > 0 && <span className="ml-2 text-base font-medium text-emerald-300">+{result.xpEarned} XP</span>}
                  </p>
                </div>
                <Button variant="secondary" icon="rotate" onClick={reset}>
                  Làm lại
                </Button>
              </Card>
            )}

            {questions.map((q, qi) => {
              const detail = result?.details?.find((d) => d.questionId === q.id);
              return (
                <Card key={q.id} className="p-5">
                  <div className="flex items-start gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink-100 text-xs font-semibold text-ink-700">{qi + 1}</span>
                    <p className="flex-1 font-jp text-[15px] font-medium text-ink-900">{q.questionText}</p>
                    {detail && (
                      <Badge tone={detail.isCorrect ? "green" : "brand"}>{detail.isCorrect ? "Đúng" : "Sai"}</Badge>
                    )}
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {OPTIONS.map((key) => {
                      const text = q[`option${key}`];
                      if (!text) return null;
                      const picked = answers[q.id] === key;
                      const correct = detail?.correctOption === key;
                      const wrongPick = detail && picked && !detail.isCorrect;
                      return (
                        <button
                          key={key}
                          disabled={!!result}
                          onClick={() => setAnswers((a) => ({ ...a, [q.id]: key }))}
                          className={cx(
                            "flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors",
                            correct
                              ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                              : wrongPick
                                ? "border-brand-300 bg-brand-50 text-brand-900"
                                : picked
                                  ? "border-ink-900 bg-ink-50 text-ink-900"
                                  : "border-ink-200 text-ink-700 hover:border-ink-300",
                            result && !correct && !wrongPick && "opacity-60"
                          )}
                        >
                          <span className="font-semibold">{key}.</span>
                          <span className="font-jp">{text}</span>
                        </button>
                      );
                    })}
                  </div>
                  {detail && (detail.evidenceSentence || detail.explanation) && (
                    <div className="mt-4 space-y-1.5 rounded-lg bg-ink-50 p-3.5 text-sm">
                      {detail.evidenceSentence && (
                        <p className="font-jp text-ink-800">
                          <span className="font-sans font-semibold text-ink-500">Căn cứ: </span>
                          {detail.evidenceSentence}
                        </p>
                      )}
                      {detail.explanation && <p className="text-ink-700">{detail.explanation}</p>}
                    </div>
                  )}
                </Card>
              );
            })}

            {error && <Alert>{error}</Alert>}

            {!result && (
              <div className="flex justify-end">
                <Button size="lg" onClick={submit} disabled={submitting || answered === 0}>
                  {submitting ? "Đang chấm..." : "Nộp bài"}
                </Button>
              </div>
            )}
          </section>
        )}
      </Page>
    </AppLayout>
  );
}

function ToggleChip({ active, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-semibold transition-colors",
        active ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-white text-ink-600 hover:bg-ink-50"
      )}
    >
      {active && <Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.5} />}
      {label}
    </button>
  );
}
