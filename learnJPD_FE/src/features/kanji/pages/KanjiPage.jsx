import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import AppLayout from "../../../shared/components/layout/AppLayout";
import Icon from "../../../shared/ui/Icon";
import { Page, PageHeader, Card, Segmented, LevelBadge, Badge, SpeakButton, LoadingState, EmptyState, Alert } from "../../../shared/ui/ui";
import { Modal, SaveToSet } from "../../../shared/ui/overlay";
import { API_BASE, authHeaders, cx, inputClass } from "../../../shared/ui/utils";
import { KANJI_COMPOUNDS_MAP } from "../utils/kanjiCompounds";

const LEVELS = ["N5", "N4", "N3", "N2", "N1"];

const charOf = (k) => k?.kanji || k?.kanji_char || "";

export default function KanjiPage() {
  const [level, setLevel] = useState(() => localStorage.getItem("targetLevel") || "N5");
  const [mode, setMode] = useState("lesson");
  const [lessons, setLessons] = useState([]);
  const [lesson, setLesson] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    axios
      .get(`${API_BASE}/kanji/lessons`, { params: { level } })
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
      if (keyword.trim()) params.keyword = keyword.trim();
      const r = await axios.get(`${API_BASE}/kanji`, { params, headers: authHeaders() });
      setItems(r.data || []);
    } catch {
      setError("Không tải được danh sách Kanji.");
    } finally {
      setLoading(false);
    }
  }, [level, mode, lesson, keyword]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const changeLevel = (lv) => {
    setLevel(lv);
    localStorage.setItem("targetLevel", lv);
  };

  const currentLesson = lessons.find((l) => l.lessonNumber === lesson);
  const extra = selected ? KANJI_COMPOUNDS_MAP[charOf(selected)] : null;

  return (
    <AppLayout activePage="kanji">
      <Page wide>
        <PageHeader
          title="Kanji"
          description="Mỗi chữ có âm Hán Việt, cách đọc On/Kun và từ ghép thường gặp."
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
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Tìm theo chữ, âm Hán Việt hoặc nghĩa" className={cx(inputClass, "pl-9")} />
          </div>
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
              {currentLesson.lessonTitle && ` · ${currentLesson.lessonTitle}`} · {items.length} chữ
            </>
          ) : (
            `${items.length} chữ`
          )}
        </p>

        {error && <Alert>{error}</Alert>}

        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState icon="search" title="Không có chữ Kanji phù hợp" description="Thử đổi bài học, cấp độ hoặc từ khoá tìm kiếm." />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {items.map((k) => (
              <button
                key={k.id}
                onClick={() => setSelected(k)}
                className="group flex flex-col items-center rounded-xl border border-ink-200/80 bg-white px-3 pb-4 pt-5 text-center shadow-card transition hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-pop"
              >
                <span className="font-jp text-5xl font-bold leading-none text-ink-950">{charOf(k)}</span>
                <span className="mt-3 text-xs font-semibold tracking-wide text-brand-700">{k.hanViet || "—"}</span>
                <span className="mt-0.5 line-clamp-1 text-xs text-ink-500">{k.meaningVi}</span>
              </button>
            ))}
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
            </span>
          )
        }
        footer={selected && <SaveToSet kind="kanji" itemId={selected.id} label={charOf(selected)} />}
      >
        {selected && (
          <div className="grid gap-6 p-6 sm:grid-cols-[200px_1fr]">
            <div className="flex flex-col items-center rounded-xl bg-ink-50 p-6 text-center">
              <span className="font-jp-serif text-8xl font-black leading-none text-ink-950">{charOf(selected)}</span>
              <span className="mt-4 text-sm font-bold tracking-[0.15em] text-brand-700">{selected.hanViet}</span>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {selected.strokeCount != null && <Badge>{selected.strokeCount} nét</Badge>}
                {selected.radical && <Badge>Bộ {selected.radical}</Badge>}
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">Nghĩa</p>
                <p className="mt-1 text-lg font-semibold text-ink-900">{selected.meaningVi || "—"}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Reading label="Âm On" value={selected.onyomi} />
                <Reading label="Âm Kun" value={selected.kunyomi} />
              </div>
              {extra?.mnemonic && (
                <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50/60 p-3.5 text-sm text-amber-900">
                  <Icon name="lightbulb" className="mt-0.5 h-4 w-4 shrink-0" />
                  {extra.mnemonic}
                </div>
              )}
              {extra?.compounds?.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">Từ ghép thường gặp</p>
                  <ul className="divide-y divide-ink-100 rounded-lg border border-ink-200">
                    {extra.compounds.map((c) => (
                      <li key={c.word} className="flex items-center gap-3 px-3.5 py-2.5">
                        <span className="w-16 font-jp text-base font-bold text-ink-900">{c.word}</span>
                        <span className="w-28 truncate font-jp text-xs text-ink-500">{c.reading}</span>
                        <span className="min-w-0 flex-1 truncate text-sm text-ink-700">{c.meaning}</span>
                        <SpeakButton text={c.word} size="sm" />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {selected.exampleSentence && (
                <div className="rounded-lg bg-ink-50 p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-jp text-[15px] text-ink-900">{selected.exampleSentence}</p>
                    <SpeakButton text={selected.exampleSentence} size="sm" />
                  </div>
                  {selected.exampleTranslation && <p className="mt-1 text-sm text-ink-600">{selected.exampleTranslation}</p>}
                </div>
              )}
              {selected.hanViet && (
                <Link to={`/han-viet?q=${encodeURIComponent(charOf(selected))}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700">
                  Xem quy luật Hán Việt của chữ này <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}

function Reading({ label, value }) {
  const has = value && value !== "-";
  return (
    <Card className="p-3.5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-ink-500">{label}</p>
        {has && <SpeakButton text={value.split(/[、,]/)[0]} size="sm" />}
      </div>
      <p className="mt-1 font-jp text-base font-semibold text-ink-900">{has ? value : "—"}</p>
    </Card>
  );
}
