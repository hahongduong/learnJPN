import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import AppLayout from "../../../shared/components/layout/AppLayout";
import Icon from "../../../shared/ui/Icon";
import { Page, PageHeader, Segmented, LevelBadge, Badge, SpeakButton, LoadingState, EmptyState, Alert } from "../../../shared/ui/ui";
import { Modal, SaveToSet } from "../../../shared/ui/overlay";
import { API_BASE, authHeaders, cx, inputClass } from "../../../shared/ui/utils";

const LEVELS = ["N5", "N4", "N3", "N2", "N1"];

/** Tách chuỗi ví dụ "• 日本語（Tiếng Việt）" thành [{ jp, vi }]. */
function parseExamples(text) {
  if (!text) return [];
  return text
    .split("\n")
    .map((l) => l.replace(/^[•・\s-]+/, "").trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^(.*?)[(（](.*)[)）]\s*$/);
      return m ? { jp: m[1].trim(), vi: m[2].trim() } : { jp: line, vi: "" };
    });
}

export default function GrammarPage() {
  const [level, setLevel] = useState(() => localStorage.getItem("targetLevel") || "N5");
  const [mode, setMode] = useState("lesson");
  const [lessons, setLessons] = useState([]);
  const [lesson, setLesson] = useState(null);
  const [topics, setTopics] = useState([]);
  const [topic, setTopic] = useState("");
  const [keyword, setKeyword] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    axios.get(`${API_BASE}/grammar/topics`).then((r) => setTopics(r.data || [])).catch(() => setTopics([]));
  }, []);

  useEffect(() => {
    axios
      .get(`${API_BASE}/grammar/lessons`, { params: { level } })
      .then((r) => {
        const list = r.data || [];
        setLessons(list);
        setLesson(list[0]?.lessonNumber ?? null);
      })
      .catch(() => {
        setLessons([]);
        setLesson(null);
      });
  }, [level]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { level };
      if (mode === "lesson" && lesson != null) params.lesson = lesson;
      if (topic) params.topic = topic;
      if (keyword.trim()) params.keyword = keyword.trim();
      const r = await axios.get(`${API_BASE}/grammar`, { params, headers: authHeaders() });
      setItems(r.data || []);
    } catch {
      setError("Không tải được danh sách ngữ pháp.");
    } finally {
      setLoading(false);
    }
  }, [level, mode, lesson, topic, keyword]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const changeLevel = (lv) => {
    setLevel(lv);
    localStorage.setItem("targetLevel", lv);
  };

  const currentLesson = lessons.find((l) => l.lessonNumber === lesson);
  const examples = selected ? parseExamples(selected.examples) : [];

  return (
    <AppLayout activePage="grammar">
      <Page wide>
        <PageHeader
          title="Ngữ pháp"
          description="Mẫu câu theo bài học, có cấu trúc, cách dùng, lưu ý và ví dụ song ngữ."
          actions={<Segmented options={LEVELS} value={level} onChange={changeLevel} />}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {mode === "lesson" && lessons.length > 0 && (
            <select value={lesson ?? ""} onChange={(e) => setLesson(Number(e.target.value))} className={cx(inputClass, "sm:w-72")}>
              {lessons.map((l) => (
                <option key={l.lessonNumber} value={l.lessonNumber}>
                  Bài {l.lessonNumber}
                  {l.lessonTitle ? ` · ${l.lessonTitle}` : ""}
                </option>
              ))}
            </select>
          )}
          <div className="relative flex-1">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Tìm mẫu câu hoặc nghĩa" className={cx(inputClass, "pl-9")} />
          </div>
          {topics.length > 0 && (
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className={cx(inputClass, "sm:w-44")}>
              <option value="">Mọi chủ đề</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          )}
          <Segmented
            options={[
              { id: "lesson", label: "Theo bài" },
              { id: "all", label: "Tất cả" },
            ]}
            value={mode}
            onChange={setMode}
          />
        </div>

        <p className="text-sm text-ink-500">
          {mode === "lesson" && currentLesson ? (
            <>
              <span className="font-semibold text-ink-900">Bài {currentLesson.lessonNumber}</span>
              {currentLesson.lessonTitle && ` · ${currentLesson.lessonTitle}`} · {items.length} mẫu câu
            </>
          ) : (
            `${items.length} mẫu câu`
          )}
        </p>

        {error && <Alert>{error}</Alert>}

        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState icon="search" title="Không có mẫu ngữ pháp phù hợp" description="Thử đổi bài học, cấp độ hoặc từ khoá tìm kiếm." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {items.map((g) => {
              const first = parseExamples(g.examples)[0];
              return (
                <button
                  key={g.id}
                  onClick={() => setSelected(g)}
                  className="group flex flex-col rounded-xl border border-ink-200/80 bg-white p-5 text-left shadow-card transition hover:border-ink-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-jp text-lg font-bold text-ink-950">{g.title}</p>
                    <LevelBadge level={g.jlptLevel} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-ink-700">{g.meaningVi}</p>
                  {g.structure && <p className="mt-3 w-fit rounded-md bg-ink-50 px-2.5 py-1 font-jp text-[13px] text-ink-700">{g.structure}</p>}
                  {first && <p className="mt-3 line-clamp-1 font-jp text-[13px] text-ink-500">{first.jp}</p>}
                </button>
              );
            })}
          </div>
        )}
      </Page>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        size="lg"
        title={
          selected && (
            <span className="flex items-center gap-2">
              <LevelBadge level={selected.jlptLevel} />
              {selected.lessonNumber != null && <span className="text-ink-500">Bài {selected.lessonNumber}</span>}
              {selected.topic && <Badge>{selected.topic}</Badge>}
            </span>
          )
        }
        footer={selected && <SaveToSet kind="grammar" itemId={selected.id} label={selected.title} />}
      >
        {selected && (
          <div className="space-y-6 p-6">
            <div>
              <p className="font-jp text-3xl font-bold text-ink-950">{selected.title}</p>
              <p className="mt-2 text-lg font-semibold text-ink-800">{selected.meaningVi}</p>
            </div>

            {selected.structure && (
              <Section title="Cấu trúc">
                <p className="rounded-lg border border-ink-200 bg-ink-50 px-4 py-3 font-jp text-base text-ink-900">{selected.structure}</p>
              </Section>
            )}

            {selected.explanation && (
              <Section title="Cách dùng">
                <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink-700">{selected.explanation}</p>
              </Section>
            )}

            {examples.length > 0 && (
              <Section title="Ví dụ">
                <ul className="divide-y divide-ink-100 rounded-lg border border-ink-200">
                  {examples.map((ex, i) => (
                    <li key={i} className="flex items-start gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-jp text-[15px] text-ink-900">{ex.jp}</p>
                        {ex.vi && <p className="mt-0.5 text-sm text-ink-500">{ex.vi}</p>}
                      </div>
                      <SpeakButton text={ex.jp} size="sm" />
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {selected.cautionNotes && (
              <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50/60 p-3.5 text-sm leading-relaxed text-amber-900">
                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="whitespace-pre-line">{selected.cautionNotes}</span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}

function Section({ title, children }) {
  return (
    <section>
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">{title}</p>
      {children}
    </section>
  );
}
