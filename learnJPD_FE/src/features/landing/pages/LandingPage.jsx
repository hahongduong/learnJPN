import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { isTokenValid, clearAuthStorage } from "../../auth/utils/authSession";
import Icon from "../../../shared/ui/Icon";
import { Logo, Button, Card, LevelBadge, SpeakButton } from "../../../shared/ui/ui";
import { API_BASE, authHeaders } from "../../../shared/ui/utils";

const FALLBACK_WORDS = [
  { id: 1, word: "勉強", reading: "べんきょう", meaning: "Học tập", level: "N5" },
  { id: 2, word: "約束", reading: "やくそく", meaning: "Lời hứa, cuộc hẹn", level: "N4" },
  { id: 3, word: "感謝", reading: "かんしゃ", meaning: "Biết ơn, cảm tạ", level: "N3" },
];

const FALLBACK_KANJI = [
  { id: 1, kanji: "日", hanViet: "NHẬT", meaning: "Mặt trời, ngày", onyomi: "ニチ、ジツ" },
  { id: 2, kanji: "本", hanViet: "BẢN", meaning: "Gốc, sách", onyomi: "ホン" },
  { id: 3, kanji: "学", hanViet: "HỌC", meaning: "Học tập", onyomi: "ガク" },
];

const FEATURES = [
  {
    icon: "review",
    title: "Ôn tập mỗi ngày",
    text: "Mỗi ngày hệ thống chuẩn bị sẵn những thẻ bạn cần ôn. Chỉ 10–15 phút là đủ để nhớ lâu.",
  },
  {
    icon: "bridge",
    title: "Kanji qua âm Hán Việt",
    text: "Tận dụng vốn từ Hán Việt sẵn có để đoán cách đọc và nghĩa của Kanji nhanh hơn người học khác.",
  },
  {
    icon: "book",
    title: "Từ vựng theo bài học",
    text: "Từ vựng chia theo cấp độ JLPT và từng bài, có phát âm, ví dụ và lưu ngay vào bộ thẻ.",
  },
  {
    icon: "grammar",
    title: "Ngữ pháp rõ ràng",
    text: "Mỗi mẫu câu có cấu trúc, cách dùng và ví dụ song ngữ, sắp xếp từ N5 đến N1.",
  },
  {
    icon: "reading",
    title: "Đọc hiểu theo cấp độ",
    text: "Bài đọc ngắn có câu hỏi kiểm tra, giúp bạn làm quen với dạng đề thi thật.",
  },
  {
    icon: "sparkles",
    title: "Trợ lý giải đáp",
    text: "Hỏi bất kỳ điều gì về tiếng Nhật và nhận giải thích bằng tiếng Việt, kèm ví dụ cụ thể.",
  },
];

const ROADMAP = [
  { level: "N5", title: "Nền tảng", text: "Kana, khoảng 800 từ, 100 Kanji và ngữ pháp cơ bản." },
  { level: "N4", title: "Giao tiếp hằng ngày", text: "Mở rộng 1.500 từ, 300 Kanji, đọc hội thoại đơn giản." },
  { level: "N3", title: "Trung cấp", text: "Đọc hiểu văn bản ngắn, diễn đạt ý kiến cá nhân." },
  { level: "N2–N1", title: "Nâng cao", text: "Báo chí, văn bản công việc và học thuật." },
];

const HAN_VIET_EXAMPLES = [
  { word: "学生", parts: "HỌC · SINH", reading: "がくせい", meaning: "học sinh" },
  { word: "電話", parts: "ĐIỆN · THOẠI", reading: "でんわ", meaning: "điện thoại" },
  { word: "大学", parts: "ĐẠI · HỌC", reading: "だいがく", meaning: "đại học" },
];

function mapWords(raw) {
  return (Array.isArray(raw) ? raw : [])
    .filter((x) => x && typeof x === "object")
    .map((x, i) => ({
      id: x.id || i,
      word: x.word || x.kanji || "",
      reading: x.hiragana || x.romaji || "",
      meaning: x.meaningVi || x.meaning || "",
      level: x.jlptLevel || x.level || "",
    }))
    .filter((x) => x.word);
}

function mapKanji(raw) {
  return (Array.isArray(raw) ? raw : [])
    .filter((x) => x && typeof x === "object")
    .map((x, i) => ({
      id: x.id || i,
      kanji: x.kanji || x.kanjiChar || x.kanji_char || "",
      hanViet: x.hanViet || "",
      meaning: x.meaningVi || x.meaning || "",
      onyomi: x.onyomi || "",
    }))
    .filter((x) => x.kanji);
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(() => isTokenValid() && !!localStorage.getItem("userEmail"));
  const [stats, setStats] = useState({ totalVocabulary: null, totalKanji: null, totalGrammar: null });
  const [words, setWords] = useState(FALLBACK_WORDS);
  const [kanji, setKanji] = useState(FALLBACK_KANJI);

  useEffect(() => {
    axios
      .get(`${API_BASE}/home`)
      .then(({ data }) => {
        if (!data) return;
        setStats({
          totalVocabulary: data.libraryVocabulary ?? data.totalVocabulary ?? null,
          totalKanji: data.libraryKanji ?? data.totalKanji ?? null,
          totalGrammar: data.libraryGrammar ?? data.totalGrammar ?? null,
        });
        const w = mapWords(data.featuredWords);
        const k = mapKanji(data.featuredKanji);
        if (w.length) setWords(w.slice(0, 4));
        if (k.length) setKanji(k.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  const start = () => navigate(isLoggedIn ? "/home" : "/login?mode=register");

  return (
    <div className="min-h-screen bg-paper text-ink-900">
      {/* Thanh điều hướng */}
      <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-medium text-ink-600 md:flex">
            <a href="#tinh-nang" className="hover:text-ink-900">Tính năng</a>
            <a href="#han-viet" className="hover:text-ink-900">Hán Việt</a>
            <a href="#lo-trinh" className="hover:text-ink-900">Lộ trình</a>
            <a href="#tro-ly" className="hover:text-ink-900">Trợ lý</a>
          </nav>
          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    clearAuthStorage();
                    setIsLoggedIn(false);
                  }}
                >
                  Đăng xuất
                </Button>
                <Button to="/home" size="sm" iconRight="arrowRight">
                  Vào học
                </Button>
              </>
            ) : (
              <>
                <Button to="/login" variant="ghost" size="sm">
                  Đăng nhập
                </Button>
                <Button to="/login?mode=register" size="sm">
                  Bắt đầu miễn phí
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:pb-28 lg:pt-24">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-3 py-1 text-xs font-semibold text-ink-600 shadow-card">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
              Nền tảng học tiếng Nhật cho người Việt
            </p>
            <h1 className="text-[40px] font-bold leading-[1.1] tracking-tight text-ink-950 sm:text-[56px]">
              Học tiếng Nhật bài bản.
              <br />
              <span className="text-brand-600">Nhớ lâu</span> từ ngày đầu.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-600">
              Từ vựng, Kanji, ngữ pháp và đọc hiểu theo lộ trình JLPT N5 → N1. Mỗi ngày một kế hoạch ôn tập ngắn,
              cùng trợ lý giải đáp bằng tiếng Việt bất cứ lúc nào.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button size="lg" onClick={start} iconRight="arrowRight">
                {isLoggedIn ? "Tiếp tục học" : "Bắt đầu miễn phí"}
              </Button>
              <Button size="lg" variant="secondary" onClick={() => document.getElementById("tinh-nang")?.scrollIntoView()}>
                Xem tính năng
              </Button>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-ink-200 pt-6">
              {[
                [stats.totalVocabulary, "Từ vựng"],
                [stats.totalKanji, "Chữ Kanji"],
                [stats.totalGrammar, "Mẫu ngữ pháp"],
              ].map(([n, label]) => (
                <div key={label}>
                  <dt className="text-xs font-medium text-ink-500">{label}</dt>
                  <dd className="mt-1 text-2xl font-bold tracking-tight text-ink-900">{n != null ? n.toLocaleString("vi-VN") : "—"}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Minh hoạ sản phẩm: thẻ ôn tập */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -right-4 -top-4 h-full w-full rounded-2xl border border-ink-200 bg-white/60" />
            <Card className="relative overflow-hidden rounded-2xl p-0 shadow-pop">
              <div className="flex items-center justify-between border-b border-ink-100 px-5 py-3.5">
                <span className="text-xs font-semibold text-ink-500">Ôn tập hôm nay</span>
                <span className="text-xs font-semibold text-ink-900">12 / 30</span>
              </div>
              <div className="px-8 py-10 text-center">
                <p className="font-jp text-[72px] font-bold leading-none text-ink-950">学生</p>
                <p className="mt-4 font-jp text-lg text-ink-600">がくせい</p>
                <div className="mx-auto my-5 h-px w-16 bg-ink-200" />
                <p className="text-lg font-semibold text-ink-900">Học sinh, sinh viên</p>
                <p className="mt-1 text-sm font-semibold tracking-wide text-brand-600">HỌC · SINH</p>
              </div>
              <div className="grid grid-cols-4 gap-px border-t border-ink-100 bg-ink-100 text-center text-xs font-semibold">
                {[
                  ["Quên", "text-brand-700"],
                  ["Khó", "text-amber-700"],
                  ["Nhớ", "text-emerald-700"],
                  ["Dễ", "text-sky-700"],
                ].map(([l, c]) => (
                  <span key={l} className={`bg-white py-3 ${c}`}>
                    {l}
                  </span>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Tính năng */}
      <section id="tinh-nang" className="scroll-mt-16 border-t border-ink-200/70 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
          <SectionTitle
            eyebrow="Tính năng"
            title="Mọi thứ bạn cần trong một nơi"
            text="Không cần chuyển qua lại giữa nhiều ứng dụng. Học, luyện và ôn tập liền mạch trên cùng một nền tảng."
          />
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-ink-200 bg-ink-200 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-white p-7">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-600">
                  <Icon name={f.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-base font-semibold text-ink-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hán Việt */}
      <section id="han-viet" className="scroll-mt-16 bg-ink-950 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-400">Lợi thế của người Việt</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Bạn đã biết sẵn hàng nghìn từ tiếng Nhật — chỉ là chưa nhận ra.
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-ink-300">
              Phần lớn từ Hán trong tiếng Nhật có âm Hán Việt tương ứng. Nhìn 学生, bạn đọc được “học sinh” và đoán
              ngay nghĩa. NihonAI giúp bạn biến lợi thế đó thành phương pháp học Kanji nhanh và chắc.
            </p>
            <Button to={isLoggedIn ? "/han-viet" : "/login?mode=register"} className="mt-8" iconRight="arrowRight">
              Học Kanji qua Hán Việt
            </Button>
          </div>
          <div className="space-y-3">
            {HAN_VIET_EXAMPLES.map((e) => (
              <div key={e.word} className="flex items-center gap-5 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-4">
                <span className="font-jp text-4xl font-bold">{e.word}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold tracking-wide text-brand-300">{e.parts}</p>
                  <p className="font-jp text-sm text-ink-400">{e.reading}</p>
                </div>
                <span className="text-sm font-medium text-ink-200">{e.meaning}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Nội dung mẫu */}
      <section className="border-b border-ink-200/70">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
          <SectionTitle
            eyebrow="Nội dung"
            title="Học liệu được biên soạn cẩn thận"
            text="Mỗi từ có cách đọc, nghĩa tiếng Việt và phát âm chuẩn. Mỗi Kanji có âm Hán Việt và các cách đọc."
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-500">
                <Icon name="book" className="h-4 w-4" /> Từ vựng
              </h3>
              <ul className="divide-y divide-ink-100">
                {words.map((w) => (
                  <li key={w.id} className="flex items-center gap-4 py-3.5">
                    <span className="w-24 shrink-0 font-jp text-xl font-bold text-ink-900">{w.word}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-800">{w.meaning}</p>
                      <p className="font-jp text-xs text-ink-500">{w.reading}</p>
                    </div>
                    <LevelBadge level={w.level} />
                    <SpeakButton text={w.word} size="sm" />
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-6">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-500">
                <Icon name="kanji" className="h-4 w-4" /> Kanji
              </h3>
              <ul className="divide-y divide-ink-100">
                {kanji.map((k) => (
                  <li key={k.id} className="flex items-center gap-4 py-3.5">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-ink-50 font-jp text-2xl font-bold text-ink-900">
                      {k.kanji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold tracking-wide text-brand-700">{k.hanViet}</p>
                      <p className="truncate text-sm text-ink-600">{k.meaning}</p>
                    </div>
                    <span className="font-jp text-sm text-ink-500">{k.onyomi}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Lộ trình */}
      <section id="lo-trinh" className="scroll-mt-16 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
          <SectionTitle eyebrow="Lộ trình" title="Từ con số 0 đến JLPT N1" text="Chọn cấp độ mục tiêu, nền tảng sẽ sắp xếp nội dung phù hợp cho bạn." />
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ROADMAP.map((r, i) => (
              <li key={r.level} className="relative">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-900 text-xs font-bold text-white">{i + 1}</span>
                  <span className="h-px flex-1 bg-ink-200" />
                </div>
                <p className="mt-5 text-xs font-bold text-brand-600">{r.level}</p>
                <h3 className="mt-1 text-base font-semibold text-ink-900">{r.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{r.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Trợ lý */}
      <AssistantDemo isLoggedIn={isLoggedIn} onRequireLogin={() => navigate("/login")} onExpired={() => setIsLoggedIn(false)} />

      {/* Kêu gọi hành động */}
      <section className="border-t border-ink-200/70">
        <div className="mx-auto max-w-6xl px-5 py-20 text-center sm:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">Bắt đầu hành trình hôm nay</h2>
          <p className="mx-auto mt-4 max-w-xl text-[17px] text-ink-500">Tạo tài khoản miễn phí trong 30 giây. Không cần thẻ thanh toán.</p>
          <Button size="lg" onClick={start} className="mt-8" iconRight="arrowRight">
            {isLoggedIn ? "Tiếp tục học" : "Tạo tài khoản miễn phí"}
          </Button>
        </div>
      </section>

      <footer className="border-t border-ink-200/70 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-ink-500 sm:flex-row sm:px-8">
          <Logo />
          <div className="flex gap-6">
            <a href="#tinh-nang" className="hover:text-ink-900">Tính năng</a>
            <a href="#lo-trinh" className="hover:text-ink-900">Lộ trình</a>
            <Link to="/login" className="hover:text-ink-900">Đăng nhập</Link>
          </div>
          <p>© {new Date().getFullYear()} NihonAI</p>
        </div>
      </footer>
    </div>
  );
}

function SectionTitle({ eyebrow, title, text }) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-600">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-[17px] leading-relaxed text-ink-500">{text}</p>}
    </div>
  );
}

const SAMPLE_QUESTION = "Phân biệt 〜てしまう và 〜ておく";
const SAMPLE_ANSWER = `「〜てしまう」diễn tả hành động đã hoàn tất, thường kèm cảm giác tiếc nuối:
宿題を忘れてしまった。→ Tôi lỡ quên bài tập mất rồi.

「〜ておく」diễn tả làm sẵn việc gì để chuẩn bị:
旅行の前にホテルを予約しておく。→ Đặt khách sạn sẵn trước chuyến đi.`;

function AssistantDemo({ isLoggedIn, onRequireLogin, onExpired }) {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [question, setQuestion] = useState(SAMPLE_QUESTION);
  const [reply, setReply] = useState(SAMPLE_ANSWER);
  const [loading, setLoading] = useState(false);

  const ask = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;
    if (!isLoggedIn) {
      onRequireLogin();
      return;
    }
    setLoading(true);
    setQuestion(text);
    setMessage("");
    try {
      const res = await axios.post(`${API_BASE}/ai/preview`, { message: text }, { headers: authHeaders() });
      setReply(res.data?.reply || String(res.data || ""));
    } catch (err) {
      if (err.response?.status === 401) {
        clearAuthStorage();
        onExpired();
        navigate("/login?expired=1");
      } else {
        setReply("Trợ lý đang bận, bạn thử lại sau ít phút nhé.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="tro-ly" className="scroll-mt-16 border-t border-ink-200/70">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:py-24">
        <div>
          <SectionTitle
            eyebrow="Trợ lý"
            title="Bí ở đâu, hỏi ngay ở đó"
            text="Hỏi về ngữ pháp, cách dùng từ, sắc thái lịch sự hay tình huống giao tiếp. Câu trả lời bằng tiếng Việt, có ví dụ đi kèm."
          />
          <ul className="mt-8 space-y-3 text-[15px] text-ink-700">
            {["Giải thích ngắn gọn, dễ hiểu", "Phân biệt các mẫu câu dễ nhầm", "Ví dụ thực tế kèm bản dịch"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <Icon name="check" className="h-4 w-4 text-brand-600" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <Card className="overflow-hidden rounded-2xl p-0 shadow-pop">
          <div className="flex items-center gap-3 border-b border-ink-100 px-5 py-3.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">
              <Icon name="sparkles" className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink-900">Trợ lý NihonAI</p>
              <p className="text-xs text-ink-500">Chuyên về tiếng Nhật</p>
            </div>
          </div>
          <div className="space-y-4 bg-ink-50/60 px-5 py-5">
            <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-ink-900 px-4 py-2.5 text-sm text-white">{question}</div>
            <div className="max-w-[92%] whitespace-pre-line rounded-2xl rounded-bl-sm border border-ink-200 bg-white px-4 py-3 text-sm leading-relaxed text-ink-800">
              {loading ? <span className="text-ink-400">Đang soạn câu trả lời...</span> : reply}
            </div>
          </div>
          <form onSubmit={ask} className="flex gap-2 border-t border-ink-100 p-3">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1000}
              placeholder={isLoggedIn ? "Nhập câu hỏi về tiếng Nhật..." : "Đăng nhập để đặt câu hỏi"}
              className="h-10 flex-1 rounded-lg border border-ink-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
            <Button type="submit" icon="send" disabled={loading}>
              Gửi
            </Button>
          </form>
        </Card>
      </div>
    </section>
  );
}
