import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import AppLayout from "../../../shared/components/layout/AppLayout";
import Icon from "../../../shared/ui/Icon";
import { Page, PageHeader, Card, Segmented, LevelBadge, Badge, SpeakButton, LoadingState, EmptyState, Alert } from "../../../shared/ui/ui";
import { Modal, SaveToSet } from "../../../shared/ui/overlay";
import { API_BASE, authHeaders, cx, inputClass } from "../../../shared/ui/utils";

const LEVELS = ["N5", "N4", "N3", "N2", "N1"];

export default function VocabularyPage() {
  const [level, setLevel] = useState(() => localStorage.getItem("targetLevel") || "N5");
  const [mode, setMode] = useState("lesson");
  const [lessons, setLessons] = useState([]);
  const [lesson, setLesson] = useState(null);
  const [topics, setTopics] = useState([]);
  const [topic, setTopic] = useState("");
  const [keyword, setKeyword] = useState("");
  const [showRomaji, setShowRomaji] = useState(() => localStorage.getItem("vocab_show_romaji") === "true");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    axios.get(`${API_BASE}/vocabulary/topics`).then((r) => setTopics(r.data || [])).catch(() => setTopics([]));
  }, []);

  useEffect(() => {
    axios
      .get(`${API_BASE}/vocabulary/lessons`, { params: { level } })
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
      const r = await axios.get(`${API_BASE}/vocabulary`, { params, headers: authHeaders() });
      setItems(r.data || []);
    } catch {
      setError("Không tải được danh sách từ vựng.");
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

  const toggleRomaji = () => {
    setShowRomaji((v) => {
      localStorage.setItem("vocab_show_romaji", String(!v));
      return !v;
    });
  };

  const currentLesson = lessons.find((l) => l.lessonNumber === lesson);

  return (
    <AppLayout activePage="vocabulary">
      <Page wide>
        <PageHeader
          title="Từ vựng"
          description="Từ vựng theo bài học và cấp độ, có phát âm và ví dụ. Lưu từ cần nhớ vào bộ thẻ để ôn tập."
          actions={<Segmented options={LEVELS} value={level} onChange={changeLevel} />}
        />

        <div className={cx("grid gap-6", mode === "lesson" && lessons.length > 0 && "lg:grid-cols-[260px_1fr]")}>
          {mode === "lesson" && lessons.length > 0 && (
            <aside className="lg:sticky lg:top-0 lg:self-start">
              <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">Bài học</p>
              <div className="flex gap-2 overflow-x-auto pb-2 lg:max-h-[calc(100vh-220px)] lg:flex-col lg:gap-0.5 lg:overflow-y-auto lg:pb-0">
                {lessons.map((l) => (
                  <button
                    key={l.lessonNumber}
                    onClick={() => setLesson(l.lessonNumber)}
                    className={cx(
                      "flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors lg:w-full",
                      lesson === l.lessonNumber ? "bg-ink-900 text-white" : "bg-white text-ink-700 hover:bg-ink-100 lg:bg-transparent"
                    )}
                  >
                    <span className={cx("w-6 text-xs font-semibold tabular-nums", lesson === l.lessonNumber ? "text-ink-300" : "text-ink-400")}>
                      {String(l.lessonNumber).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium">{l.lessonTitle || `Bài ${l.lessonNumber}`}</span>
                    {l.wordCount != null && <span className={cx("text-xs", lesson === l.lessonNumber ? "text-ink-300" : "text-ink-400")}>{l.wordCount}</span>}
                  </button>
                ))}
              </div>
            </aside>
          )}

          <div className="min-w-0 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Tìm theo từ, cách đọc hoặc nghĩa" className={cx(inputClass, "pl-9")} />
              </div>
              {topics.length > 0 && (
                <select value={topic} onChange={(e) => setTopic(e.target.value)} className={cx(inputClass, "sm:w-48")}>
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

            <div className="flex items-center justify-between text-sm">
              <p className="text-ink-500">
                {mode === "lesson" && currentLesson ? (
                  <>
                    <span className="font-semibold text-ink-900">Bài {currentLesson.lessonNumber}</span>
                    {currentLesson.lessonTitle && ` · ${currentLesson.lessonTitle}`} · {items.length} từ
                  </>
                ) : (
                  `${items.length} từ`
                )}
              </p>
              <button onClick={toggleRomaji} className="text-[13px] font-medium text-ink-500 hover:text-ink-900">
                {showRomaji ? "Ẩn romaji" : "Hiện romaji"}
              </button>
            </div>

            {error && <Alert>{error}</Alert>}

            {loading ? (
              <LoadingState />
            ) : items.length === 0 ? (
              <EmptyState icon="search" title="Không có từ vựng phù hợp" description="Thử đổi bài học, cấp độ hoặc từ khoá tìm kiếm." />
            ) : (
              <Card className="divide-y divide-ink-100 overflow-hidden">
                {items.map((v) => (
                  <div
                    key={v.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelected(v)}
                    onKeyDown={(e) => e.key === "Enter" && setSelected(v)}
                    className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-ink-50/70 sm:px-5"
                  >
                    <div className="w-28 shrink-0 sm:w-40">
                      <p className="font-jp text-xl font-bold leading-tight text-ink-950">{v.word}</p>
                      {v.hiragana && v.hiragana !== v.word && <p className="mt-0.5 font-jp text-xs text-ink-500">{v.hiragana}</p>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-900">{v.meaningVi}</p>
                      <p className="mt-0.5 truncate text-xs text-ink-400">
                        {showRomaji && v.romaji ? `${v.romaji}` : v.partOfSpeech || v.topic || ""}
                      </p>
                    </div>
                    <div className="hidden items-center gap-2 sm:flex">
                      {v.topic && <Badge>{v.topic}</Badge>}
                      <LevelBadge level={v.jlptLevel} />
                    </div>
                    <SpeakButton text={v.word} size="sm" />
                    <Icon name="chevronRight" className="h-4 w-4 text-ink-300 group-hover:text-ink-500" />
                  </div>
                ))}
              </Card>
            )}
          </div>
        </div>
      </Page>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={
          selected && (
            <span className="flex items-center gap-2">
              <LevelBadge level={selected.jlptLevel} />
              {selected.lessonNumber != null && <span className="text-ink-500">Bài {selected.lessonNumber}</span>}
            </span>
          )
        }
        footer={selected && <SaveToSet kind="vocabulary" itemId={selected.id} label={selected.word} />}
      >
        {selected && (
          <div className="space-y-6 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-jp text-5xl font-bold leading-tight text-ink-950">{selected.word}</p>
                <p className="mt-2 font-jp text-lg text-ink-600">
                  {selected.hiragana}
                  {selected.romaji && <span className="ml-2 font-sans text-sm text-ink-400">{selected.romaji}</span>}
                </p>
              </div>
              <SpeakButton text={selected.word} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">Nghĩa</p>
              <p className="mt-1 text-lg font-semibold text-ink-900">{selected.meaningVi || "—"}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selected.partOfSpeech && <Badge>{selected.partOfSpeech}</Badge>}
                {selected.topic && <Badge>{selected.topic}</Badge>}
                {selected.kanji && selected.kanji !== "-" && <Badge tone="brand">Kanji: {selected.kanji}</Badge>}
              </div>
            </div>
            {selected.exampleSentence && (
              <div className="rounded-xl bg-ink-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-jp text-base leading-relaxed text-ink-900">{selected.exampleSentence}</p>
                  <SpeakButton text={selected.exampleSentence} size="sm" />
                </div>
                {selected.exampleTranslation && <p className="mt-1.5 text-sm text-ink-600">{selected.exampleTranslation}</p>}
              </div>
            )}
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
