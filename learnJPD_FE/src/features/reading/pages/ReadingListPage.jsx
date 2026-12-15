import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import AppLayout from "../../../shared/components/layout/AppLayout";
import Icon from "../../../shared/ui/Icon";
import { Page, PageHeader, Segmented, LevelBadge, Badge, LoadingState, EmptyState } from "../../../shared/ui/ui";
import { API_BASE, authHeaders, cx, inputClass } from "../../../shared/ui/utils";

const LEVELS = ["N5", "N4", "N3"];

export default function ReadingListPage() {
  const [level, setLevel] = useState(() => {
    const saved = localStorage.getItem("targetLevel") || "N5";
    return LEVELS.includes(saved) ? saved : "N3";
  });
  const [topics, setTopics] = useState([]);
  const [topic, setTopic] = useState("");
  const [keyword, setKeyword] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API_BASE}/reading/topics`).then((r) => setTopics(r.data || [])).catch(() => setTopics([]));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { level };
      if (topic) params.topic = topic;
      if (keyword.trim()) params.keyword = keyword.trim();
      const r = await axios.get(`${API_BASE}/reading`, { params, headers: authHeaders() });
      setItems(r.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [level, topic, keyword]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const done = items.filter((p) => p.isCompleted).length;

  return (
    <AppLayout activePage="reading">
      <Page>
        <PageHeader
          title="Đọc hiểu"
          description="Bài đọc ngắn theo cấp độ, có bản dịch và câu hỏi kiểm tra sau mỗi bài."
          actions={<Segmented options={LEVELS} value={level} onChange={setLevel} />}
        />

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Tìm bài đọc theo tiêu đề" className={cx(inputClass, "pl-9")} />
          </div>
          {topics.length > 0 && (
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className={cx(inputClass, "sm:w-52")}>
              <option value="">Mọi chủ đề</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          )}
        </div>

        {!loading && items.length > 0 && (
          <p className="text-sm text-ink-500">
            {items.length} bài · đã hoàn thành {done}
          </p>
        )}

        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState icon="reading" title="Chưa có bài đọc" description="Thử chọn cấp độ hoặc chủ đề khác." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {items.map((p) => (
              <Link
                key={p.id}
                to={`/reading/${p.id}`}
                className="group flex flex-col rounded-xl border border-ink-200/80 bg-white p-5 shadow-card transition hover:border-ink-300"
              >
                <div className="flex items-center gap-2">
                  <LevelBadge level={p.jlptLevel} />
                  {p.topic && <Badge>{p.topic}</Badge>}
                  {p.isCompleted && (
                    <Badge tone="green" className="ml-auto">
                      <Icon name="check" className="h-3 w-3" strokeWidth={3} />
                      {p.bestScore}/{p.questionCount}
                    </Badge>
                  )}
                </div>
                <p className="mt-3 font-jp text-lg font-bold text-ink-950">{p.titleJa}</p>
                <p className="mt-0.5 text-sm text-ink-600">{p.titleVi}</p>
                <div className="mt-4 flex items-center gap-4 border-t border-ink-100 pt-3 text-xs text-ink-500">
                  <span className="flex items-center gap-1.5">
                    <Icon name="clock" className="h-3.5 w-3.5" /> {p.estimatedMinutes || 5} phút
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Icon name="quiz" className="h-3.5 w-3.5" /> {p.questionCount} câu hỏi
                  </span>
                  <span className="ml-auto flex items-center gap-1 font-semibold text-ink-700 group-hover:text-brand-600">
                    {p.isCompleted ? "Làm lại" : "Bắt đầu đọc"} <Icon name="arrowRight" className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Page>
    </AppLayout>
  );
}
