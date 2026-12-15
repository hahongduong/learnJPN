import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import AppLayout from "../../../shared/components/layout/AppLayout";
import Icon from "../../../shared/ui/Icon";
import { Page, Card, Button, Segmented, Stat, ProgressBar, Badge, Alert } from "../../../shared/ui/ui";
import { API_BASE, authHeaders, cx } from "../../../shared/ui/utils";

const LEVEL_INFO = {
  N5: "Nền tảng: Kana, khoảng 800 từ vựng, 100 Kanji và các mẫu câu cơ bản.",
  N4: "Sơ cấp: khoảng 1.500 từ vựng, 300 Kanji và các thể động từ thông dụng.",
  N3: "Trung cấp: khoảng 3.000 từ vựng, 650 Kanji, đọc hiểu đoạn văn vừa.",
  N2: "Cao cấp: khoảng 6.000 từ vựng, 1.000 Kanji, đọc báo và văn bản công việc.",
  N1: "Thành thạo: khoảng 10.000 từ vựng, 2.000 Kanji, văn bản học thuật.",
};

const MODULES = [
  { to: "/kana", icon: "kana", title: "Bảng chữ cái", text: "Hiragana, Katakana và luyện viết" },
  { to: "/vocabulary", icon: "book", title: "Từ vựng", text: "Theo bài học và cấp độ", countKey: "totalVocabulary", unit: "từ" },
  { to: "/kanji", icon: "kanji", title: "Kanji", text: "Âm đọc, nghĩa và từ ghép", countKey: "totalKanji", unit: "chữ" },
  { to: "/han-viet", icon: "bridge", title: "Hán Việt", text: "Đoán âm đọc từ Hán Việt" },
  { to: "/grammar", icon: "grammar", title: "Ngữ pháp", text: "Mẫu câu và ví dụ", countKey: "totalGrammar", unit: "mẫu" },
  { to: "/reading", icon: "reading", title: "Đọc hiểu", text: "Bài đọc có câu hỏi" },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return "Chào buổi sáng";
  if (h < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

export default function DashboardPage() {
  const [userEmail] = useState(() => localStorage.getItem("userEmail") || "");
  const name = userEmail.split("@")[0] || "bạn";
  const [level, setLevel] = useState(() => localStorage.getItem("targetLevel") || "N5");
  const [data, setData] = useState(null);
  const [review, setReview] = useState(null);
  const [savingLevel, setSavingLevel] = useState(false);
  const [error, setError] = useState("");
  const [activeStage, setActiveStage] = useState(null);

  const load = useCallback(async (lvl) => {
    try {
      const res = await axios.get(`${API_BASE}/home`, { params: { level: lvl }, headers: authHeaders() });
      setData(res.data);
      if (res.data?.targetLevel) {
        setLevel(res.data.targetLevel);
        localStorage.setItem("targetLevel", res.data.targetLevel);
      }
      setError("");
    } catch {
      setError("Không tải được dữ liệu. Vui lòng thử lại sau.");
    }
  }, []);

  useEffect(() => {
    load(localStorage.getItem("targetLevel") || "N5");
    axios
      .get(`${API_BASE}/srs/summary`, { headers: authHeaders() })
      .then((res) => setReview(res.data))
      .catch(() => setReview(null));
  }, [load]);

  const changeLevel = async (next) => {
    if (next === level || savingLevel) return;
    setSavingLevel(true);
    setLevel(next);
    localStorage.setItem("targetLevel", next);
    setActiveStage(null);
    try {
      const res = await axios.put(`${API_BASE}/home/level`, { level: next }, { headers: authHeaders() });
      if (res.data) setData(res.data);
    } catch {
      await load(next);
    } finally {
      setSavingLevel(false);
    }
  };

  const levels = data?.availableLevels?.length ? data.availableLevels : ["N5", "N4", "N3", "N2", "N1"];
  const missions = data?.dailyMissions || [];
  const missionsDone = missions.filter((m) => m.completed).length;
  const stages = data?.roadmap || [];
  const stage = stages.find((s) => s.id === activeStage) || stages.find((s) => (s.progress ?? 0) < 100) || stages[0];

  const dueTotal = (review?.dueCount || 0) + (review?.newCount || 0);
  const today = new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <AppLayout activePage="dashboard">
      <Page wide>
        {/* Lời chào + mục tiêu */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm capitalize text-ink-500">{today}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink-950 sm:text-[28px]">
              {greeting()}, {name}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-ink-500">Mục tiêu</span>
            <Segmented options={levels} value={level} onChange={changeLevel} />
          </div>
        </div>

        {error && <Alert tone="warning">{error}</Alert>}

        {/* Ôn tập hôm nay + thống kê */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="relative overflow-hidden border-ink-900 bg-ink-950 p-6 text-white lg:col-span-2 sm:p-8">
            <span className="pointer-events-none absolute -right-6 -top-10 select-none font-jp-serif text-[180px] font-black leading-none text-white/[0.05]">
              復
            </span>
            <div className="relative">
              <p className="text-sm font-medium text-ink-300">Ôn tập hôm nay</p>
              {review == null ? (
                <p className="mt-3 text-3xl font-bold">—</p>
              ) : dueTotal > 0 ? (
                <>
                  <p className="mt-2 text-4xl font-bold tracking-tight">{dueTotal} thẻ</p>
                  <p className="mt-2 text-sm text-ink-300">
                    {review.dueCount} thẻ cần ôn lại · {review.newCount} thẻ mới
                    {review.reviewedToday > 0 && ` · đã ôn ${review.reviewedToday} lượt hôm nay`}
                  </p>
                </>
              ) : review.totalTracked > 0 ? (
                <>
                  <p className="mt-2 text-3xl font-bold tracking-tight">Bạn đã hoàn thành hôm nay</p>
                  <p className="mt-2 text-sm text-ink-300">Đã ôn {review.reviewedToday} lượt. Hẹn gặp lại vào ngày mai.</p>
                </>
              ) : (
                <>
                  <p className="mt-2 text-3xl font-bold tracking-tight">Chưa có thẻ để ôn</p>
                  <p className="mt-2 text-sm text-ink-300">Tạo hoặc lưu một bộ thẻ để bắt đầu.</p>
                </>
              )}
              <div className="mt-7 flex flex-wrap gap-2">
                {dueTotal > 0 ? (
                  <Button to="/review" iconRight="arrowRight">
                    Bắt đầu ôn tập
                  </Button>
                ) : (
                  <Button to="/vocabulary" iconRight="arrowRight">
                    Học từ mới
                  </Button>
                )}
                <Link to="/flashcards" className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold text-ink-200 transition-colors hover:bg-white/10 hover:text-white">
                  Bộ thẻ của tôi
                </Link>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Stat label="Chuỗi ngày học" value={data?.streak ?? "—"} hint="ngày liên tiếp" icon="flame" />
            <Stat label="Điểm kinh nghiệm" value={data?.xp ?? "—"} hint="XP" icon="star" />
            <Stat label="Thẻ đang học" value={review?.totalTracked ?? "—"} hint="trong lịch ôn" icon="cards" />
            <Stat label="Tiến độ" value={data?.overallLevelProgress != null ? `${data.overallLevelProgress}%` : "—"} hint={`cấp độ ${level}`} icon="trend" />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {/* Nhiệm vụ hôm nay */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink-900">Nhiệm vụ hôm nay</h2>
              <span className="text-sm font-medium text-ink-500">
                {missionsDone}/{missions.length}
              </span>
            </div>
            <ProgressBar className="mt-3" value={missions.length ? (missionsDone / missions.length) * 100 : 0} tone="green" />
            <ul className="mt-5 space-y-1">
              {missions.length === 0 && <li className="py-6 text-center text-sm text-ink-400">Chưa có nhiệm vụ.</li>}
              {missions.map((m) => (
                <li key={m.id}>
                  <Link to={m.link || "/flashcards"} className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-ink-50">
                    <span
                      className={cx(
                        "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                        m.completed ? "border-emerald-500 bg-emerald-500 text-white" : "border-ink-300"
                      )}
                    >
                      {m.completed && <Icon name="check" className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span className={cx("min-w-0 flex-1 truncate text-sm", m.completed ? "text-ink-400 line-through" : "text-ink-800")}>{m.title}</span>
                    <span className="text-xs text-ink-400">{m.completed ? `+${m.xp} XP` : m.progressText}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          {/* Lộ trình */}
          <Card className="p-6 lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-ink-900">Lộ trình {level}</h2>
                <p className="mt-1 text-sm text-ink-500">{LEVEL_INFO[level]}</p>
              </div>
              {data?.overallLevelProgress != null && <Badge tone="dark">{data.overallLevelProgress}% hoàn thành</Badge>}
            </div>

            {stages.length > 0 && (
              <>
                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {stages.map((s, i) => {
                    const active = stage?.id === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => setActiveStage(s.id)}
                        className={cx(
                          "rounded-lg border p-3 text-left transition-colors",
                          active ? "border-ink-900 bg-ink-50" : "border-ink-200 hover:border-ink-300"
                        )}
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">Chặng {i + 1}</p>
                        <p className="mt-0.5 line-clamp-1 text-sm font-semibold text-ink-900">{(s.title || "").split(":").pop().trim()}</p>
                        <ProgressBar className="mt-2.5" value={s.progress ?? 0} tone={(s.progress ?? 0) >= 100 ? "green" : "brand"} />
                      </button>
                    );
                  })}
                </div>

                {stage && (
                  <div className="mt-5 border-t border-ink-100 pt-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-ink-900">{stage.title}</h3>
                      {stage.duration && <span className="text-xs text-ink-500">· {stage.duration}</span>}
                    </div>
                    {stage.description && <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{stage.description}</p>}
                    {stage.milestones?.length > 0 && (
                      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                        {stage.milestones.map((m, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm">
                            <Icon name={m.done ? "checkCircle" : "clock"} className={cx("mt-0.5 h-4 w-4 shrink-0", m.done ? "text-emerald-600" : "text-ink-300")} />
                            <span>
                              <span className={m.done ? "text-ink-400 line-through" : "text-ink-800"}>{m.label}</span>
                              {m.progressDetail && <span className="block text-xs text-ink-400">{m.progressDetail}</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </>
            )}
          </Card>
        </div>

        {/* Lối tắt */}
        <section>
          <h2 className="mb-3 text-base font-semibold text-ink-900">Tiếp tục học</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => (
              <Link key={m.to} to={m.to} className="group flex items-center gap-4 rounded-xl border border-ink-200/80 bg-white p-4 shadow-card transition hover:border-ink-300">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-ink-50 text-ink-700 group-hover:bg-brand-50 group-hover:text-brand-600">
                  <Icon name={m.icon} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink-900">{m.title}</p>
                  <p className="truncate text-xs text-ink-500">
                    {m.countKey && data?.[m.countKey] != null ? `${data[m.countKey]} ${m.unit} · ` : ""}
                    {m.text}
                  </p>
                </div>
                <Icon name="chevronRight" className="h-4 w-4 text-ink-300 group-hover:text-ink-600" />
              </Link>
            ))}
          </div>
        </section>

        <QuickTranslate level={level} />
      </Page>
    </AppLayout>
  );
}

function QuickTranslate({ level }) {
  const [query, setQuery] = useState("");
  const [direction, setDirection] = useState("vi-ja");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  const translate = async (e) => {
    e.preventDefault();
    const text = query.trim();
    if (!text) return;
    setLoading(true);
    try {
      const prompt =
        direction === "vi-ja"
          ? `Dịch sang tiếng Nhật tự nhiên: "${text}". Ghi rõ chữ Hán, cách đọc và 1 câu ví dụ ngắn trình độ ${level}.`
          : `Dịch sang tiếng Việt: "${text}". Ghi rõ cách đọc và giải thích ngắn gọn.`;
      const res = await axios.post(`${API_BASE}/ai/preview`, { message: prompt }, { headers: authHeaders() });
      setResult(res.data?.reply || String(res.data || ""));
    } catch {
      setResult("Chưa dịch được, bạn thử lại sau nhé.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink-900">Dịch nhanh</h2>
          <p className="mt-0.5 text-sm text-ink-500">Tra một từ hoặc một câu, kèm cách đọc và ví dụ.</p>
        </div>
        <Segmented
          options={[
            { id: "vi-ja", label: "Việt → Nhật" },
            { id: "ja-vi", label: "Nhật → Việt" },
          ]}
          value={direction}
          onChange={setDirection}
        />
      </div>
      <form onSubmit={translate} className="mt-4 flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={300}
          placeholder={direction === "vi-ja" ? "Ví dụ: Rất vui được gặp bạn" : "例: よろしくお願いします"}
          className="h-10 flex-1 rounded-lg border border-ink-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        />
        <Button type="submit" variant="dark" disabled={loading}>
          {loading ? "Đang dịch..." : "Dịch"}
        </Button>
      </form>
      {result && <div className="mt-4 whitespace-pre-line rounded-lg bg-ink-50 px-4 py-3 text-sm leading-relaxed text-ink-800">{result}</div>}
    </Card>
  );
}
