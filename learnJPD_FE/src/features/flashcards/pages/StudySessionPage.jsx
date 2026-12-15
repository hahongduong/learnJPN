import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { isTokenValid, handleSessionExpired } from "../../auth/utils/authSession";
import Icon from "../../../shared/ui/Icon";
import { Card, Button, Segmented, ProgressBar, SpeakButton, LoadingState, EmptyState } from "../../../shared/ui/ui";
import { Modal } from "../../../shared/ui/overlay";
import { cx } from "../../../shared/ui/utils";

export default function StudySessionPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // State chung
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [setDetail, setSetDetail] = useState(null);
  const [session, setSession] = useState(null);
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [summary, setSummary] = useState(null);

  // Theo dõi tiến độ thời gian thực (Đã nhớ & Chưa nhớ)
  const [rememberedCardIds, setRememberedCardIds] = useState(new Set());
  const [forgottenCardIds, setForgottenCardIds] = useState(new Set());

  // Chế độ học: "FLIP" hoặc "TYPE"
  const [studyMode, setStudyMode] = useState("FLIP");
  const [typedAnswer, setTypedAnswer] = useState("");
  const [typeFeedback, setTypeFeedback] = useState(null);

  // Timer
  const [timerSeconds, setTimerSeconds] = useState(0);
  const timerRef = useRef(null);
  const ratingRef = useRef(false);
  // Mở khoá chấm thẻ khi đã sang thẻ mới (tránh bấm phím nhanh làm nhảy quá số thẻ)
  useEffect(() => {
    ratingRef.current = false;
  }, [currentIndex, cards]);

  // Resume dialog
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [pendingResumeIndex, setPendingResumeIndex] = useState(0);

  const getAuthHeader = useCallback(() => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);


  const formatTimer = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  // Khởi động phiên học
  const startNewSession = useCallback(async (resume = false, startIndex = 0) => {
    try {
      setLoading(true);
      const res = await axios.post(
        `http://localhost:8080/api/flashcard-sets/${id}/study/start`,
        {
          mode: studyMode,
          resumeExisting: resume,
          shuffle: false,
        },
        { headers: getAuthHeader() }
      );

      const sessionData = res.data;
      setSession(sessionData);
      setCards(sessionData.cards || []);
      setCurrentIndex(resume ? sessionData.lastCardIndex || 0 : startIndex);
      setIsFlipped(false);
      setIsCompleted(false);
      setTypedAnswer("");
      setTypeFeedback(null);
      setShowResumeModal(false);
      setRememberedCardIds(new Set());
      setForgottenCardIds(new Set());

      setTimerSeconds(0);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Không thể khởi động phiên học!");
    } finally {
      setLoading(false);
    }
  }, [id, studyMode, getAuthHeader]);

  // Tải chi tiết bộ thẻ
  const fetchSetAndInitSession = useCallback(async () => {
    if (!isTokenValid()) {
      handleSessionExpired();
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const detailRes = await axios.get(`http://localhost:8080/api/flashcard-sets/${id}`, {
        headers: getAuthHeader(),
      });
      const data = detailRes.data;
      setSetDetail(data);

      if (!data.cards || data.cards.length === 0) {
        setError("Bộ thẻ này hiện chưa có thẻ nào để học. Vui lòng thêm thẻ trước!");
        setLoading(false);
        return;
      }

      if (data.activeSessionId && data.activeSessionLastIndex > 0) {
        setPendingResumeIndex(data.activeSessionLastIndex);
        setShowResumeModal(true);
        setLoading(false);
        return;
      }

      await startNewSession(true, 0);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.response?.data || "Không thể tải bộ thẻ học!");
    } finally {
      setLoading(false);
    }
  }, [id, getAuthHeader, startNewSession]);

  useEffect(() => {
    fetchSetAndInitSession();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [fetchSetAndInitSession]);

  // Hoàn thành phiên học
  const finishSession = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsCompleted(true);

    try {
      if (session) {
        const res = await axios.get(
          `http://localhost:8080/api/flashcard-sets/study/sessions/${session.sessionId}/summary`,
          { headers: getAuthHeader() }
        );
        setSummary(res.data);
      }
    } catch (err) {
      console.error("Lỗi lấy tổng kết phiên:", err);
      setSummary({
        totalReviewed: cards.length,
        accuracyRate: 90,
        correctCount: cards.length,
      });
    }
  }, [session, cards.length, getAuthHeader]);

  // Chuyển thẻ tiếp theo
  const goToNextCard = useCallback(() => {
    if (currentIndex + 1 >= cards.length) {
      finishSession();
    } else {
      setCurrentIndex((prev) => prev + 1);
      setIsFlipped(false);
      setTypedAnswer("");
      setTypeFeedback(null);
    }
  }, [currentIndex, cards.length, finishSession]);

  // Đánh giá thẻ: ĐÃ NHỚ (Right) hoặc CHƯA NHỚ (Left)
  const handleRateCard = useCallback(
    async (rating, isCorrect) => {
      if (!cards[currentIndex] || !session || ratingRef.current) return;
      ratingRef.current = true;
      const currentCard = cards[currentIndex];

      // Cập nhật trạng thái tiến độ thời gian thực
      if (isCorrect) {
        setRememberedCardIds((prev) => new Set(prev).add(currentCard.id));
        setForgottenCardIds((prev) => {
          const next = new Set(prev);
          next.delete(currentCard.id);
          return next;
        });
      } else {
        setForgottenCardIds((prev) => new Set(prev).add(currentCard.id));
        setRememberedCardIds((prev) => {
          const next = new Set(prev);
          next.delete(currentCard.id);
          return next;
        });
      }

      try {
        await axios.post(
          `http://localhost:8080/api/flashcard-sets/study/review`,
          {
            sessionId: session.sessionId,
            cardId: currentCard.id,
            rating: rating,
            isCorrect: isCorrect,
            currentCardIndex: currentIndex + 1,
          },
          { headers: getAuthHeader() }
        );
      } catch (err) {
        console.error("Lỗi lưu đánh giá thẻ:", err);
      }

      goToNextCard();
    },
    [cards, currentIndex, session, getAuthHeader, goToNextCard]
  );

  // Chỉ ôn lại các thẻ Chưa nhớ
  const studyForgottenCardsOnly = () => {
    const forgottenList = (setDetail?.cards || cards).filter((c) => forgottenCardIds.has(c.id));
    if (forgottenList.length === 0) return;
    setCards(forgottenList);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsCompleted(false);
    setRememberedCardIds(new Set());
    setForgottenCardIds(new Set());
    setTimerSeconds(0);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setTimerSeconds((s) => s + 1), 1000);
  };

  // Type Mode Check
  const handleCheckTypedAnswer = () => {
    const currentCard = cards[currentIndex];
    if (!currentCard) return;

    const cleanInput = typedAnswer.trim().toLowerCase();
    const cleanTarget = (currentCard.frontText || "").trim().toLowerCase();
    const isCorrect = cleanInput === cleanTarget;

    setTypeFeedback({
      correct: isCorrect,
      expected: currentCard.frontText,
    });

    if (isCorrect) {
      setRememberedCardIds((prev) => new Set(prev).add(currentCard.id));
      setForgottenCardIds((prev) => {
        const next = new Set(prev);
        next.delete(currentCard.id);
        return next;
      });
    } else {
      setForgottenCardIds((prev) => new Set(prev).add(currentCard.id));
      setRememberedCardIds((prev) => {
        const next = new Set(prev);
        next.delete(currentCard.id);
        return next;
      });
    }

    if (session) {
      axios
        .post(
          `http://localhost:8080/api/flashcard-sets/study/review`,
          {
            sessionId: session.sessionId,
            cardId: currentCard.id,
            rating: isCorrect ? "GOOD" : "AGAIN",
            isCorrect: isCorrect,
            currentCardIndex: currentIndex + 1,
          },
          { headers: getAuthHeader() }
        )
        .catch(console.error);
    }
  };

  // Keyboard Shortcuts:
  // - ArrowLeft hoặc phím 'A': Chưa nhớ
  // - ArrowRight hoặc phím 'D': Đã nhớ
  // - Space hoặc ArrowUp / ArrowDown: Lật thẻ
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isCompleted || loading || showResumeModal) return;

      // Nếu đang gõ text trong ô input thì xử lý Enter
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        if (e.key === "Enter" && studyMode === "TYPE" && !typeFeedback) {
          handleCheckTypedAnswer();
        }
        return;
      }

      if (e.code === "Space" || e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        handleRateCard("AGAIN", false); // Chưa nhớ
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        handleRateCard("GOOD", true); // Đã nhớ
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCompleted, loading, showResumeModal, studyMode, typeFeedback, handleRateCard]);

  const currentCard = cards[currentIndex];
  const progressPercent = cards.length > 0 ? Math.round((currentIndex / cards.length) * 100) : 0;

  const total = cards.length;
  const answeredCount = rememberedCardIds.size + forgottenCardIds.size;

  return (
    <div className="flex min-h-screen select-none flex-col bg-paper text-ink-900">
      <header className="sticky top-0 z-20 border-b border-ink-200/80 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => navigate("/flashcards")}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-900"
              aria-label="Thoát"
              title="Thoát"
            >
              <Icon name="x" className="h-5 w-5" />
            </button>
            <h1 className="truncate text-sm font-semibold text-ink-900">{setDetail?.title || "Bộ thẻ"}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Segmented
              className="hidden sm:inline-flex"
              options={[
                { id: "FLIP", label: "Lật thẻ" },
                { id: "TYPE", label: "Gõ đáp án" },
              ]}
              value={studyMode}
              onChange={setStudyMode}
            />
            <span className="hidden items-center gap-1.5 rounded-lg bg-ink-100 px-2.5 py-1.5 font-mono text-xs font-semibold text-ink-600 sm:flex">
              <Icon name="clock" className="h-3.5 w-3.5" />
              {formatTimer(timerSeconds)}
            </span>
            <Button size="sm" variant="secondary" to={`/flashcards/${id}/quiz`}>
              Kiểm tra
            </Button>
          </div>
        </div>
        {total > 0 && !isCompleted && <ProgressBar value={progressPercent} className="h-1 rounded-none" />}
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-6">
        {loading ? (
          <LoadingState label="Đang chuẩn bị thẻ..." />
        ) : error ? (
          <EmptyState
            icon="cards"
            title="Chưa thể bắt đầu"
            description={typeof error === "string" ? error : "Không tải được bộ thẻ."}
            action={
              <Button variant="secondary" icon="arrowLeft" to="/flashcards">
                Về bộ thẻ
              </Button>
            }
          />
        ) : isCompleted ? (
          <Card className="mx-auto w-full max-w-lg p-8 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <Icon name="checkCircle" className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-2xl font-bold text-ink-950">Hoàn thành lượt học</h2>
            <p className="mt-1 text-sm text-ink-500">Tiến độ đã được lưu. Những thẻ chưa nhớ sẽ được nhắc lại sớm hơn.</p>
            <div className="mt-7 grid grid-cols-3 divide-x divide-ink-100">
              {[
                ["Đã nhớ", rememberedCardIds.size, "text-emerald-700"],
                ["Chưa nhớ", forgottenCardIds.size, "text-brand-700"],
                ["Thời gian", formatTimer(timerSeconds), "text-ink-900"],
              ].map(([label, value, color]) => (
                <div key={label}>
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-ink-500">{label}</p>
                </div>
              ))}
            </div>
            {summary?.accuracyRate != null && <p className="mt-4 text-xs text-ink-500">Độ chính xác cả lượt: {Math.round(summary.accuracyRate)}%</p>}
            <div className="mt-8 flex flex-col gap-2">
              {forgottenCardIds.size > 0 && (
                <Button icon="rotate" onClick={studyForgottenCardsOnly}>
                  Học lại {forgottenCardIds.size} thẻ chưa nhớ
                </Button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" icon="refresh" onClick={() => startNewSession(false, 0)}>
                  Học lại từ đầu
                </Button>
                <Button variant="secondary" to={`/flashcards/${id}/quiz`}>
                  Làm bài kiểm tra
                </Button>
              </div>
              <Button variant="ghost" to="/flashcards">
                Về bộ thẻ
              </Button>
            </div>
          </Card>
        ) : currentCard ? (
          <div className="flex flex-1 flex-col">
            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="font-medium text-ink-500">
                Thẻ {currentIndex + 1} / {total}
              </span>
              {answeredCount > 0 && (
                <span className="flex items-center gap-3 text-xs font-semibold">
                  <span className="text-emerald-700">{rememberedCardIds.size} đã nhớ</span>
                  <span className="text-brand-700">{forgottenCardIds.size} chưa nhớ</span>
                </span>
              )}
            </div>

            {studyMode === "FLIP" ? (
              <>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setIsFlipped((f) => !f)}
                  className="perspective-1000 block h-[340px] w-full cursor-pointer outline-none sm:h-[380px]"
                  aria-label="Lật thẻ"
                >
                  <div className={cx("transform-style-3d relative h-full w-full transition-transform duration-500", isFlipped && "rotate-y-180")}>
                    <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-ink-200 bg-white p-8 shadow-pop">
                      <SpeakButton text={currentCard.frontText} className="absolute right-4 top-4" />
                      <p className="text-center font-jp text-5xl font-bold leading-tight text-ink-950 sm:text-6xl">{currentCard.frontText}</p>
                      <p className="absolute bottom-5 text-xs text-ink-400">Bấm hoặc nhấn Space để lật</p>
                    </div>
                    <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-ink-950 p-8 text-white shadow-pop">
                      <p className="text-center text-3xl font-semibold leading-snug">{currentCard.backText}</p>
                      {currentCard.exampleText && <p className="mt-6 max-w-md text-center font-jp text-base leading-relaxed text-ink-300">{currentCard.exampleText}</p>}
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleRateCard("AGAIN", false)}
                    className="flex h-14 items-center justify-center gap-2 rounded-xl border border-brand-200 bg-white text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
                  >
                    <Icon name="rotate" className="h-4 w-4" />
                    Chưa nhớ
                    <kbd className="ml-1 hidden rounded border border-brand-200 px-1.5 text-[11px] font-medium sm:inline">←</kbd>
                  </button>
                  <button
                    onClick={() => handleRateCard("GOOD", true)}
                    className="flex h-14 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    <Icon name="check" className="h-4 w-4" />
                    Đã nhớ
                    <kbd className="ml-1 hidden rounded border border-white/30 px-1.5 text-[11px] font-medium sm:inline">→</kbd>
                  </button>
                </div>
              </>
            ) : (
              <Card className="p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">Nghĩa</p>
                <p className="mt-2 text-3xl font-semibold text-ink-950">{currentCard.backText}</p>
                {currentCard.exampleText && <p className="mt-3 font-jp text-sm text-ink-500">{currentCard.exampleText}</p>}
                <div className="mt-6 flex gap-2">
                  <input
                    autoFocus
                    value={typedAnswer}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    disabled={!!typeFeedback}
                    placeholder="Gõ mặt trước bằng tiếng Nhật"
                    className="h-12 flex-1 rounded-lg border border-ink-200 bg-white px-4 font-jp text-lg outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                  />
                  {!typeFeedback && (
                    <Button size="lg" variant="dark" onClick={handleCheckTypedAnswer} disabled={!typedAnswer.trim()}>
                      Kiểm tra
                    </Button>
                  )}
                </div>
                {typeFeedback && (
                  <div
                    className={cx(
                      "mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-3 text-sm",
                      typeFeedback.correct ? "bg-emerald-50 text-emerald-800" : "bg-brand-50 text-brand-800"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Icon name={typeFeedback.correct ? "checkCircle" : "xCircle"} className="h-4 w-4" />
                      {typeFeedback.correct ? (
                        "Chính xác"
                      ) : (
                        <>
                          Đáp án: <b className="font-jp">{typeFeedback.expected}</b>
                        </>
                      )}
                    </span>
                    <Button size="sm" variant="dark" iconRight="arrowRight" onClick={goToNextCard}>
                      Tiếp tục
                    </Button>
                  </div>
                )}
              </Card>
            )}

            <p className="mt-auto hidden pt-8 text-center text-xs text-ink-400 sm:block">
              Phím tắt: <kbd className="rounded border border-ink-200 px-1">Space</kbd> lật thẻ ·{" "}
              <kbd className="rounded border border-ink-200 px-1">←</kbd> chưa nhớ · <kbd className="rounded border border-ink-200 px-1">→</kbd> đã nhớ
            </p>
          </div>
        ) : null}
      </main>

      <Modal
        open={showResumeModal}
        onClose={() => navigate("/flashcards")}
        size="sm"
        title="Tiếp tục lượt học trước?"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => startNewSession(false, 0)}>
              Học từ đầu
            </Button>
            <Button onClick={() => startNewSession(true, pendingResumeIndex)}>Tiếp tục</Button>
          </div>
        }
      >
        <p className="p-5 text-sm text-ink-700">
          Lần trước bạn đã học đến thẻ thứ <b>{pendingResumeIndex}</b>. Bạn muốn học tiếp hay bắt đầu lại?
        </p>
      </Modal>
    </div>
  );
}
