import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import AppLayout from "../../../shared/components/layout/AppLayout";
import Icon from "../../../shared/ui/Icon";
import { Page, PageHeader, Tabs, Card, Button, Badge, LoadingState, EmptyState, Alert, ProgressBar } from "../../../shared/ui/ui";
import { API_BASE, cx, inputClass } from "../../../shared/ui/utils";

const API = `${API_BASE}/han-viet`;

/** Diễn đạt độ tin cậy của quy luật bằng lời, không hiện số liệu thống kê. */
function reliability(accuracy) {
  if (accuracy >= 95) return { label: "Gần như luôn đúng", tone: "green" };
  if (accuracy >= 80) return { label: "Thường đúng", tone: "blue" };
  return { label: "Có nhiều ngoại lệ", tone: "amber" };
}

export default function HanVietPage() {
  const [params] = useSearchParams();
  const initialQuery = params.get("q") || "";
  const [tab, setTab] = useState(initialQuery ? "lookup" : "rules");

  return (
    <AppLayout activePage="han-viet">
      <Page>
        <PageHeader
          title="Hán Việt"
          description="Âm Hán Việt và âm On của Kanji có chung nguồn gốc nên chuyển đổi theo quy luật. Nắm quy luật, bạn đoán được cách đọc của chữ chưa học và nghĩa của từ ghép."
        />

        <Card className="grid gap-px overflow-hidden bg-ink-200 sm:grid-cols-3">
          {[
            ["学生", "HỌC SINH", "がくせい", "học sinh"],
            ["電話", "ĐIỆN THOẠI", "でんわ", "điện thoại"],
            ["図書館", "ĐỒ THƯ QUÁN", "としょかん", "thư viện"],
          ].map(([w, hv, r, m]) => (
            <div key={w} className="bg-white px-5 py-4">
              <p className="font-jp text-2xl font-bold text-ink-950">{w}</p>
              <p className="mt-1 text-xs font-semibold tracking-wide text-brand-700">{hv}</p>
              <p className="text-xs text-ink-500">
                <span className="font-jp">{r}</span> · {m}
              </p>
            </div>
          ))}
        </Card>

        <Tabs
          items={[
            { id: "rules", label: "Quy luật chuyển âm", icon: "layers" },
            { id: "lookup", label: "Tra cứu", icon: "search" },
            { id: "quiz", label: "Luyện tập", icon: "quiz" },
          ]}
          value={tab}
          onChange={setTab}
        />

        {tab === "rules" && <RulesTab />}
        {tab === "lookup" && <LookupTab initialQuery={initialQuery} />}
        {tab === "quiz" && <QuizTab />}
      </Page>
    </AppLayout>
  );
}

// =====================================================================
// Quy luật
// =====================================================================

function RulesTab() {
  const [rules, setRules] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(`${API}/rules`)
      .then((r) => setRules(r.data || []))
      .catch(() => setError("Không tải được nội dung."));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!rules) return <LoadingState />;

  return (
    <div className="space-y-8">
      <RuleGroup
        title="Vần cuối → đuôi âm On"
        text="Phần vần ở cuối âm Hán Việt cho biết đuôi của âm On. Đây là nhóm quy luật đáng nhớ nhất."
        rules={rules.filter((r) => r.kind === "FINAL")}
      />
      <RuleGroup
        title="Phụ âm đầu → hàng âm On"
        text="Phụ âm đầu cho biết âm On thuộc hàng nào trong bảng chữ cái."
        rules={rules.filter((r) => r.kind === "INITIAL")}
      />
    </div>
  );
}

function RuleGroup({ title, text, rules }) {
  return (
    <section>
      <h2 className="text-base font-semibold text-ink-900">{title}</h2>
      <p className="mt-1 text-sm text-ink-500">{text}</p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {rules.map((r) => {
          const rel = reliability(r.accuracy);
          return (
            <Card key={r.code} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[15px] font-semibold text-ink-900">{r.title}</h3>
                <Badge tone={rel.tone} className="shrink-0">
                  {rel.label}
                </Badge>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{r.hint}</p>
              {r.examples.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {r.examples.map((e) => (
                    <KanjiChip key={e.kanji} e={e} />
                  ))}
                </div>
              )}
              {r.exceptions.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-ink-400">Ngoại lệ:</span>
                  {r.exceptions.map((e) => (
                    <KanjiChip key={e.kanji} e={e} muted />
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </section>
  );
}

function KanjiChip({ e, muted = false }) {
  return (
    <span
      title={e.meaningVi || ""}
      className={cx(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs",
        muted ? "border-dashed border-ink-200 text-ink-500" : "border-ink-200 bg-ink-50/60 text-ink-700"
      )}
    >
      <span className="font-jp text-sm font-bold text-ink-900">{e.kanji}</span>
      <span className="font-semibold">{e.hanViet}</span>
      <span className="font-jp text-ink-500">{e.onyomi}</span>
    </span>
  );
}

// =====================================================================
// Tra cứu
// =====================================================================

const SUGGESTIONS = ["ĐÔNG", "HỌC", "QUỐC", "生", "金", "NHẬT"];

function LookupTab({ initialQuery }) {
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (value) => {
    const q = value.trim();
    if (!q) return;
    setLoading(true);
    setError("");
    try {
      const r = await axios.get(`${API}/lookup`, { params: { q } });
      setResult(r.data);
    } catch (err) {
      setResult(null);
      setError(err.response?.data?.message || "Không tra được, bạn thử lại nhé.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQuery) search(initialQuery);
  }, [initialQuery, search]);

  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          search(query);
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={20}
            placeholder="Nhập âm Hán Việt (đông, quoc...) hoặc một chữ Kanji (東)"
            className={cx(inputClass, "h-11 pl-9")}
          />
        </div>
        <Button type="submit" size="lg" variant="dark" disabled={loading}>
          {loading ? "Đang tra..." : "Tra cứu"}
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-ink-400">Thử:</span>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => {
              setQuery(s);
              search(s);
            }}
            className="rounded-full border border-ink-200 bg-white px-3 py-1 font-jp text-xs font-semibold text-ink-700 hover:border-ink-300"
          >
            {s}
          </button>
        ))}
      </div>

      {error && <Alert>{error}</Alert>}

      {result && (
        <Card className="p-6">
          <div className="flex flex-wrap items-end gap-5">
            {result.kanji && <span className="font-jp-serif text-7xl font-black leading-none text-ink-950">{result.kanji.kanji}</span>}
            <div>
              <p className="text-2xl font-bold tracking-wide text-brand-700">{result.hanViet}</p>
              {result.kanji ? (
                <p className="mt-1 text-sm text-ink-600">
                  Âm On: <b className="font-jp text-ink-900">{result.kanji.onyomi}</b>
                  {result.kanji.meaningVi && <> · {result.kanji.meaningVi}</>}
                </p>
              ) : (
                <p className="mt-1 text-sm text-ink-500">Âm On dự đoán theo các quy luật bên dưới</p>
              )}
            </div>
          </div>

          {result.rules.length > 0 && (
            <ul className="mt-6 space-y-2">
              {result.rules.map((r) => (
                <li key={r.code} className="flex items-start gap-3 rounded-lg bg-ink-50 px-4 py-3">
                  <Icon
                    name={r.matches === false ? "alert" : r.matches ? "checkCircle" : "arrowRight"}
                    className={cx("mt-0.5 h-4 w-4 shrink-0", r.matches === false ? "text-amber-600" : r.matches ? "text-emerald-600" : "text-ink-400")}
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink-900">{r.title}</p>
                    <p className="text-sm text-ink-600">{r.hint}</p>
                    {r.matches === false && <p className="mt-1 text-xs font-medium text-amber-700">Chữ này là trường hợp ngoại lệ.</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 border-t border-ink-100 pt-5">
            <p className="text-sm font-semibold text-ink-900">Chữ cùng âm “{result.hanViet}”</p>
            <p className="text-xs text-ink-500">Những chữ cùng âm Hán Việt thường có cùng âm On.</p>
            {result.sameSound.length ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {result.sameSound.map((e) => (
                  <KanjiChip key={e.kanji} e={e} />
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-ink-400">Chưa có chữ nào khác.</p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

// =====================================================================
// Luyện tập
// =====================================================================

function QuizTab() {
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await axios.get(`${API}/quiz`, { params: { count: 10 } });
      setQuestions(r.data || []);
      setIndex(0);
      setPicked(null);
      setScore(0);
    } catch {
      setError("Không tải được câu hỏi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <LoadingState />;
  if (error) return <Alert>{error}</Alert>;
  if (!questions.length) return <EmptyState icon="quiz" title="Chưa có câu hỏi" />;

  if (index >= questions.length) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <p className="text-5xl font-bold tracking-tight text-ink-950">
          {score}/{questions.length}
        </p>
        <p className="mt-2 text-sm text-ink-500">
          {pct >= 80 ? "Bạn đã nắm quy luật rất tốt." : "Xem lại phần Quy luật chuyển âm rồi thử lại nhé."}
        </p>
        <Button className="mt-6" icon="refresh" onClick={load}>
          Làm bộ câu hỏi mới
        </Button>
      </Card>
    );
  }

  const q = questions[index];
  const answered = picked !== null;
  const choose = (i) => {
    if (answered) return;
    setPicked(i);
    if (i === q.answerIndex) setScore((s) => s + 1);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between text-sm text-ink-500">
        <span>
          Câu {index + 1}/{questions.length} · {q.type === "ONYOMI" ? "Đoán âm On" : "Đoán nghĩa từ ghép"}
        </span>
        <span>
          Điểm <b className="text-ink-900">{score}</b>
        </span>
      </div>
      <ProgressBar value={(index / questions.length) * 100} />

      <Card className="px-6 py-10 text-center">
        <p className="text-sm text-ink-500">{q.prompt}</p>
        <p className="mt-4 font-jp text-6xl font-bold text-ink-950">{q.subject}</p>
        <p className="mt-3 text-lg font-semibold tracking-wide text-brand-700">{q.hanViet}</p>
      </Card>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {q.options.map((opt, i) => {
          const right = i === q.answerIndex;
          const mine = i === picked;
          return (
            <button
              key={i}
              onClick={() => choose(i)}
              disabled={answered}
              className={cx(
                "rounded-xl border px-4 py-3.5 text-left transition-colors",
                q.type === "ONYOMI" ? "text-center font-jp text-2xl" : "text-[15px]",
                answered && right
                  ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                  : answered && mine
                    ? "border-brand-300 bg-brand-50 text-brand-900"
                    : answered
                      ? "border-ink-200 bg-white text-ink-400"
                      : "border-ink-200 bg-white text-ink-800 hover:border-ink-400"
              )}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className={cx("whitespace-pre-line rounded-lg px-4 py-3.5 text-sm leading-relaxed", picked === q.answerIndex ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900")}>
          <p className="mb-1 font-semibold">{picked === q.answerIndex ? "Chính xác" : "Chưa đúng"}</p>
          {q.explanation.replace(/^✗ ngoại lệ: /gm, "Ngoại lệ: ").replace(/^✓ /gm, "• ")}
        </div>
      )}

      {answered && (
        <Button
          variant="dark"
          size="lg"
          className="w-full"
          iconRight="arrowRight"
          onClick={() => {
            setIndex(index + 1);
            setPicked(null);
          }}
        >
          {index + 1 < questions.length ? "Câu tiếp theo" : "Xem kết quả"}
        </Button>
      )}
    </div>
  );
}
