import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { isTokenValid, handleSessionExpired } from "../../auth/utils/authSession";
import Icon from "../../../shared/ui/Icon";
import { Card, Button, Badge, Segmented, ProgressBar, SpeakButton, LoadingState, EmptyState } from "../../../shared/ui/ui";
import { Modal } from "../../../shared/ui/overlay";
import { cx } from "../../../shared/ui/utils";

export default function FlashcardQuizPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // State nạp dữ liệu
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [setDetail, setSetDetail] = useState(null);
  const [cards, setCards] = useState([]);

  // Phase: "CONFIG" | "PLAYING" | "RESULT"
  const [phase, setPhase] = useState("CONFIG");

  // Cấu hình bài kiểm tra (CONFIG)
  const [quizConfig, setQuizConfig] = useState({
    questionCount: 5,
    timeLimitMinutes: 0, // 0 = Không giới hạn
    questionType: "MULTIPLE_CHOICE", // "MULTIPLE_CHOICE" | "FILL_BLANK" | "MIXED"
    direction: "JA_TO_VI", // "JA_TO_VI" | "VI_TO_JA" | "RANDOM"
  });

  // State trong lúc làm bài (PLAYING)
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // { [questionIdx]: answerString }
  const [typedInput, setTypedInput] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);

  // Timer refs
  const countdownTimerRef = useRef(null);
  const finishRef = useRef(null);
  const elapsedTimerRef = useRef(null);

  // State kết quả (RESULT)
  const [quizResult, setQuizResult] = useState(null);

  const getAuthHeader = useCallback(() => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);


  const formatTimer = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  // Tải chi tiết bộ thẻ
  useEffect(() => {
    if (!isTokenValid()) {
      handleSessionExpired();
      return;
    }

    const fetchSetDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(`http://localhost:8080/api/flashcard-sets/${id}`, {
          headers: getAuthHeader(),
        });
        const data = res.data;
        setSetDetail(data);

        const loadedCards = data.cards || [];
        setCards(loadedCards);

        if (loadedCards.length === 0) {
          setError("Bộ thẻ này hiện chưa có thẻ nào để tạo bài kiểm tra. Vui lòng thêm thẻ vào trước!");
        } else {
          // Set mặc định số lượng câu hỏi bằng min(10, cards.length)
          setQuizConfig((prev) => ({
            ...prev,
            questionCount: Math.min(10, loadedCards.length),
          }));
        }
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || err.response?.data || "Không thể tải bộ thẻ học!");
      } finally {
        setLoading(false);
      }
    };

    fetchSetDetail();
  }, [id, getAuthHeader]);

  // Dọn dẹp timer khi unmount
  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
    };
  }, []);

  // =========================================================
  // THUẬT TOÁN TẠO CÂU HỎI BÀI KIỂM TRA
  // =========================================================
  const generateQuizQuestions = () => {
    const { questionCount, questionType, direction } = quizConfig;
    if (cards.length === 0) return [];

    // 1. Shuffle và lấy ngẫu nhiên questionCount thẻ
    const shuffledCards = [...cards].sort(() => 0.5 - Math.random());
    const pickedCards = shuffledCards.slice(0, Math.min(questionCount, cards.length));

    // Kho từ vựng dự phòng nếu bộ thẻ có ít hơn 4 thẻ
    const fallbackVi = [
      "Học tập, nghiên cứu",
      "Lời hứa, hẹn ước",
      "Biết ơn, cảm tạ",
      "Thầy cô giáo, bác sĩ",
      "Học sinh, sinh viên",
      "Trường học, đại học",
      "Thời gian rảnh rỗi",
      "Gia đình, người thân",
      "Bạn bè, tri kỷ",
      "Công ty, nhân viên",
      "Thời tiết hôm nay",
      "Du lịch, trải nghiệm",
    ];
    const fallbackJa = [
      "べんきょう",
      "やくそく",
      "かんしゃ",
      "せんせい",
      "がくせい",
      "だいがく",
      "じかん",
      "かぞく",
      "ともだち",
      "かいしゃ",
      "てんき",
      "りょこう",
    ];

    return pickedCards.map((card, idx) => {
      // Xác định dạng câu hỏi
      let currentType = questionType;
      if (questionType === "MIXED") {
        currentType = Math.random() > 0.5 ? "MULTIPLE_CHOICE" : "FILL_BLANK";
      }

      // Xác định chiều hỏi
      let currentDir = direction;
      if (direction === "RANDOM") {
        currentDir = Math.random() > 0.5 ? "JA_TO_VI" : "VI_TO_JA";
      }

      const isJaToVi = currentDir === "JA_TO_VI";
      const prompt = isJaToVi ? card.frontText : card.backText;
      const targetAnswer = isJaToVi ? card.backText : card.frontText;

      let options = [];
      let correctOptionIndex = -1;

      if (currentType === "MULTIPLE_CHOICE") {
        // Lấy các đáp án sai từ các thẻ khác trong cùng bộ thẻ
        const otherCards = cards.filter((c) => c.id !== card.id);
        const shuffledOthers = [...otherCards].sort(() => 0.5 - Math.random());

        const wrongAnswers = [];
        for (const other of shuffledOthers) {
          const ans = isJaToVi ? other.backText : other.frontText;
          if (ans && ans.trim().toLowerCase() !== targetAnswer.trim().toLowerCase() && !wrongAnswers.includes(ans)) {
            wrongAnswers.push(ans);
          }
          if (wrongAnswers.length >= 3) break;
        }

        // Nếu chưa đủ 3 đáp án sai (do bộ thẻ ít thẻ), lấy từ fallback
        if (wrongAnswers.length < 3) {
          const pool = isJaToVi ? fallbackVi : fallbackJa;
          const shuffledPool = [...pool].sort(() => 0.5 - Math.random());
          for (const item of shuffledPool) {
            if (item.trim().toLowerCase() !== targetAnswer.trim().toLowerCase() && !wrongAnswers.includes(item)) {
              wrongAnswers.push(item);
            }
            if (wrongAnswers.length >= 3) break;
          }
        }

        // Tổng hợp 4 đáp án và shuffle
        const allFour = [targetAnswer, ...wrongAnswers.slice(0, 3)].sort(() => 0.5 - Math.random());
        options = allFour;
        correctOptionIndex = allFour.findIndex(
          (opt) => opt.trim().toLowerCase() === targetAnswer.trim().toLowerCase()
        );
      }

      return {
        id: idx + 1,
        cardId: card.id,
        type: currentType,
        direction: currentDir,
        promptText: prompt,
        promptAudioText: isJaToVi ? card.frontText : null,
        targetAnswer: targetAnswer,
        exampleText: card.exampleText,
        cardType: card.cardType || "Từ vựng",
        options: options,
        correctOptionIndex: correctOptionIndex,
      };
    });
  };

  // =========================================================
  // BẮT ĐẦU BÀI KIỂM TRA
  // =========================================================
  const startQuiz = () => {
    const generatedQuestions = generateQuizQuestions();
    if (generatedQuestions.length === 0) return;

    setQuestions(generatedQuestions);
    setCurrentIdx(0);
    setUserAnswers({});
    setTypedInput("");
    setElapsedSeconds(0);

    // Bắt đầu đếm thời gian làm bài
    if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
    elapsedTimerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    // Cài đặt đếm ngược nếu có giới hạn thời gian
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    if (quizConfig.timeLimitMinutes > 0) {
      const totalSec = quizConfig.timeLimitMinutes * 60;
      setRemainingSeconds(totalSec);

      countdownTimerRef.current = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(countdownTimerRef.current);
            // Hết giờ: tự động nộp bài (dùng bản finishQuiz mới nhất)
            finishRef.current?.(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setRemainingSeconds(null);
    }

    setPhase("PLAYING");
  };

  // =========================================================
  // XỬ LÝ LỰA CHỌN ĐÁP ÁN TRONG KHI LÀM BÀI
  // =========================================================
  const selectOption = (option) => {
    setUserAnswers((prev) => ({
      ...prev,
      [currentIdx]: option,
    }));
  };

  const handleTypedInputChange = (val) => {
    setTypedInput(val);
    setUserAnswers((prev) => ({
      ...prev,
      [currentIdx]: val,
    }));
  };

  // Khi chuyển câu hỏi: cập nhật typedInput
  useEffect(() => {
    if (phase === "PLAYING" && questions[currentIdx]) {
      const existing = userAnswers[currentIdx] || "";
      setTypedInput(existing);
    }
  }, [currentIdx, phase, questions, userAnswers]);

  const goToNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    }
  };

  const goToPrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx((prev) => prev - 1);
    }
  };

  // =========================================================
  // NỘP BÀI KIỂM TRA & TÍNH KẾT QUẢ
  // =========================================================
  const finishQuiz = useCallback(
    (isTimeOut = false) => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);

      let correctCount = 0;
      const reviewDetails = questions.map((q, idx) => {
        const userAns = (userAnswers[idx] || "").trim();
        const targetAns = q.targetAnswer.trim();

        // Kiểm tra đúng/sai:
        // Với điền từ: so sánh không phân biệt hoa thường, bỏ khoảng trắng thừa
        const cleanUser = userAns.toLowerCase().replace(/\s+/g, " ");
        const cleanTarget = targetAns.toLowerCase().replace(/\s+/g, " ");
        const isCorrect = cleanUser === cleanTarget;

        if (isCorrect) correctCount++;

        return {
          ...q,
          userAnswer: userAns,
          isCorrect: isCorrect,
        };
      });

      const total = questions.length;
      const accuracyRate = total > 0 ? Math.round((correctCount / total) * 100) : 0;

      setQuizResult({
        totalQuestions: total,
        correctCount: correctCount,
        wrongCount: total - correctCount,
        accuracyRate: accuracyRate,
        elapsedTime: elapsedSeconds,
        isTimeOut: isTimeOut,
        details: reviewDetails,
      });

      setShowSubmitConfirm(false);
      setPhase("RESULT");
    },
    [questions, userAnswers, elapsedSeconds]
  );

  useEffect(() => {
    finishRef.current = finishQuiz;
  }, [finishQuiz]);

  // Phím tắt bàn phím khi làm bài trắc nghiệm (1, 2, 3, 4 hoặc A, B, C, D)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (phase !== "PLAYING") return;
      const currentQ = questions[currentIdx];
      if (!currentQ) return;

      if (currentQ.type === "FILL_BLANK") {
        if (e.key === "Enter") {
          e.preventDefault();
          if (currentIdx < questions.length - 1) {
            goToNext();
          } else {
            setShowSubmitConfirm(true);
          }
        }
        return;
      }

      // MULTIPLE CHOICE phím tắt
      if (currentQ.type === "MULTIPLE_CHOICE" && currentQ.options?.length > 0) {
        if (e.key === "1" || e.key === "a" || e.key === "A") {
          selectOption(currentQ.options[0]);
        } else if (e.key === "2" || e.key === "b" || e.key === "B") {
          selectOption(currentQ.options[1]);
        } else if (e.key === "3" || e.key === "c" || e.key === "C") {
          if (currentQ.options[2]) selectOption(currentQ.options[2]);
        } else if (e.key === "4" || e.key === "d" || e.key === "D") {
          if (currentQ.options[3]) selectOption(currentQ.options[3]);
        } else if (e.key === "Enter") {
          if (currentIdx < questions.length - 1) {
            goToNext();
          } else {
            setShowSubmitConfirm(true);
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, currentIdx, questions]);

  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(userAnswers).filter((k) => userAnswers[k]?.trim()).length;

  const set = (patch) => setQuizConfig((c) => ({ ...c, ...patch }));
  const countOptions = [5, 10, 20].filter((n) => n < cards.length);

  // ----- Đang tải / lỗi -----
  if (loading || error) {
    return (
      <QuizShell title={setDetail?.title} onExit={() => navigate("/flashcards")}>
        {loading ? (
          <LoadingState label="Đang tải bộ thẻ..." />
        ) : (
          <EmptyState
            icon="quiz"
            title="Chưa thể tạo bài kiểm tra"
            description={typeof error === "string" ? error : "Không tải được bộ thẻ."}
            action={
              <Button variant="secondary" icon="arrowLeft" to="/flashcards">
                Về bộ thẻ
              </Button>
            }
          />
        )}
      </QuizShell>
    );
  }

  // ----- Thiết lập -----
  if (phase === "CONFIG") {
    return (
      <QuizShell title={setDetail?.title} onExit={() => navigate("/flashcards")}>
        <div className="mx-auto max-w-2xl space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-950">Bài kiểm tra</h1>
            <p className="mt-1 text-sm text-ink-500">Bộ thẻ có {cards.length} thẻ. Chọn cách làm bài phù hợp với bạn.</p>
          </div>
          <Card className="divide-y divide-ink-100">
            <ConfigRow label="Số câu hỏi">
              <Segmented
                options={[...countOptions.map((n) => ({ id: n, label: String(n) })), { id: cards.length, label: `Tất cả (${cards.length})` }]}
                value={quizConfig.questionCount}
                onChange={(n) => set({ questionCount: n })}
              />
            </ConfigRow>
            <ConfigRow label="Dạng câu hỏi">
              <Segmented
                options={[
                  { id: "MULTIPLE_CHOICE", label: "Trắc nghiệm" },
                  { id: "FILL_BLANK", label: "Tự luận" },
                  { id: "MIXED", label: "Kết hợp" },
                ]}
                value={quizConfig.questionType}
                onChange={(v) => set({ questionType: v })}
              />
            </ConfigRow>
            <ConfigRow label="Chiều hỏi">
              <Segmented
                options={[
                  { id: "JA_TO_VI", label: "Nhật → Việt" },
                  { id: "VI_TO_JA", label: "Việt → Nhật" },
                  { id: "RANDOM", label: "Ngẫu nhiên" },
                ]}
                value={quizConfig.direction}
                onChange={(v) => set({ direction: v })}
              />
            </ConfigRow>
            <ConfigRow label="Thời gian">
              <Segmented
                options={[
                  { id: 0, label: "Không giới hạn" },
                  { id: 3, label: "3 phút" },
                  { id: 5, label: "5 phút" },
                  { id: 10, label: "10 phút" },
                ]}
                value={quizConfig.timeLimitMinutes}
                onChange={(v) => set({ timeLimitMinutes: v })}
              />
            </ConfigRow>
          </Card>
          <div className="flex flex-wrap justify-between gap-2">
            <Button variant="ghost" icon="cards" to={`/flashcards/${id}/study`}>
              Học thẻ trước
            </Button>
            <Button size="lg" iconRight="arrowRight" onClick={startQuiz}>
              Bắt đầu
            </Button>
          </div>
        </div>
      </QuizShell>
    );
  }

  // ----- Đang làm -----
  if (phase === "PLAYING" && currentQ) {
    const isLast = currentIdx === questions.length - 1;
    const chosen = userAnswers[currentIdx];
    const lowTime = remainingSeconds != null && remainingSeconds <= 30;
    return (
      <QuizShell
        title={setDetail?.title}
        onExit={() => setShowQuitConfirm(true)}
        right={
          <span className={cx("flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs font-semibold", lowTime ? "bg-brand-50 text-brand-700" : "bg-ink-100 text-ink-600")}>
            <Icon name="clock" className="h-3.5 w-3.5" />
            {remainingSeconds != null ? formatTimer(remainingSeconds) : formatTimer(elapsedSeconds)}
          </span>
        }
        progress={((currentIdx + 1) / questions.length) * 100}
      >
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-ink-500">
              Câu {currentIdx + 1} / {questions.length}
            </span>
            <span className="text-xs text-ink-400">
              Đã trả lời {answeredCount}/{questions.length}
            </span>
          </div>

          <Card className="px-6 py-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">
              {currentQ.direction === "JA_TO_VI" ? "Nghĩa của từ này là gì?" : "Viết bằng tiếng Nhật"}
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <p className={cx("font-bold text-ink-950", currentQ.direction === "JA_TO_VI" ? "font-jp text-5xl" : "text-3xl")}>{currentQ.promptText}</p>
              {currentQ.promptAudioText && <SpeakButton text={currentQ.promptAudioText} />}
            </div>
          </Card>

          {currentQ.type === "MULTIPLE_CHOICE" ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {currentQ.options.map((opt, i) => (
                <button
                  key={opt + i}
                  onClick={() => selectOption(opt)}
                  className={cx(
                    "flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-[15px] transition-colors",
                    chosen === opt ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-white text-ink-800 hover:border-ink-400"
                  )}
                >
                  <span className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs font-semibold", chosen === opt ? "bg-white/15" : "bg-ink-100 text-ink-500")}>{i + 1}</span>
                  <span className={currentQ.direction === "VI_TO_JA" ? "font-jp" : ""}>{opt}</span>
                </button>
              ))}
            </div>
          ) : (
            <input
              autoFocus
              value={typedInput}
              onChange={(e) => handleTypedInputChange(e.target.value)}
              placeholder={currentQ.direction === "JA_TO_VI" ? "Nhập nghĩa tiếng Việt" : "Nhập bằng tiếng Nhật"}
              className="h-14 w-full rounded-xl border border-ink-200 bg-white px-5 text-center text-lg outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          )}

          <div className="flex items-center justify-between">
            <Button variant="ghost" icon="arrowLeft" onClick={goToPrev} disabled={currentIdx === 0}>
              Câu trước
            </Button>
            {isLast ? (
              <Button onClick={() => setShowSubmitConfirm(true)}>Nộp bài</Button>
            ) : (
              <Button variant="dark" iconRight="arrowRight" onClick={goToNext}>
                Câu sau
              </Button>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-1.5 pt-2">
            {questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIdx(i)}
                aria-label={`Câu ${i + 1}`}
                className={cx(
                  "h-7 w-7 rounded-md text-xs font-semibold transition-colors",
                  i === currentIdx ? "bg-ink-900 text-white" : userAnswers[i]?.trim() ? "bg-ink-200 text-ink-700" : "bg-white text-ink-400 ring-1 ring-inset ring-ink-200"
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>

        <Modal
          open={showSubmitConfirm}
          onClose={() => setShowSubmitConfirm(false)}
          size="sm"
          title="Nộp bài?"
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowSubmitConfirm(false)}>
                Làm tiếp
              </Button>
              <Button onClick={() => finishQuiz(false)}>Nộp bài</Button>
            </div>
          }
        >
          <p className="p-5 text-sm text-ink-700">
            Bạn đã trả lời {answeredCount}/{questions.length} câu.
            {answeredCount < questions.length && " Những câu bỏ trống sẽ được tính là sai."}
          </p>
        </Modal>
        <Modal
          open={showQuitConfirm}
          onClose={() => setShowQuitConfirm(false)}
          size="sm"
          title="Thoát bài kiểm tra?"
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowQuitConfirm(false)}>
                Ở lại
              </Button>
              <Button variant="dark" onClick={() => navigate("/flashcards")}>
                Thoát
              </Button>
            </div>
          }
        >
          <p className="p-5 text-sm text-ink-700">Kết quả bài làm hiện tại sẽ không được lưu.</p>
        </Modal>
      </QuizShell>
    );
  }

  // ----- Kết quả -----
  if (phase === "RESULT" && quizResult) {
    const r = quizResult;
    return (
      <QuizShell title={setDetail?.title} onExit={() => navigate("/flashcards")}>
        <div className="mx-auto max-w-2xl space-y-6">
          <Card className="p-8 text-center">
            {r.isTimeOut && <Badge tone="amber" className="mb-3">Hết giờ</Badge>}
            <p className="text-5xl font-bold tracking-tight text-ink-950">{r.accuracyRate}%</p>
            <p className="mt-2 text-sm text-ink-500">
              Đúng {r.correctCount}/{r.totalQuestions} câu · {formatTimer(r.elapsedTime)}
            </p>
            <ProgressBar value={r.accuracyRate} tone={r.accuracyRate >= 70 ? "green" : "brand"} className="mx-auto mt-5 max-w-xs" />
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              <Button icon="refresh" onClick={startQuiz}>
                Làm lại
              </Button>
              <Button variant="secondary" onClick={() => setPhase("CONFIG")}>
                Đổi thiết lập
              </Button>
              <Button variant="ghost" to={`/flashcards/${id}/study`}>
                Học thẻ
              </Button>
            </div>
          </Card>

          <div>
            <h2 className="mb-3 text-sm font-semibold text-ink-900">Chi tiết</h2>
            <Card className="divide-y divide-ink-100">
              {r.details.map((d, i) => (
                <div key={d.id} className="flex items-start gap-3 px-5 py-3.5">
                  <Icon name={d.isCorrect ? "checkCircle" : "xCircle"} className={cx("mt-0.5 h-5 w-5 shrink-0", d.isCorrect ? "text-emerald-600" : "text-brand-600")} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-ink-400">Câu {i + 1}</p>
                    <p className={cx("font-semibold text-ink-900", d.direction === "JA_TO_VI" && "font-jp")}>{d.promptText}</p>
                    <p className="mt-1 text-sm">
                      <span className="text-ink-500">Đáp án: </span>
                      <span className="font-medium text-emerald-700">{d.targetAnswer}</span>
                    </p>
                    {!d.isCorrect && (
                      <p className="text-sm">
                        <span className="text-ink-500">Bạn chọn: </span>
                        <span className="text-brand-700">{d.userAnswer || "(bỏ trống)"}</span>
                      </p>
                    )}
                  </div>
                  {d.promptAudioText && <SpeakButton text={d.promptAudioText} size="sm" />}
                </div>
              ))}
            </Card>
          </div>
        </div>
      </QuizShell>
    );
  }

  return null;
}

function QuizShell({ title, onExit, right, progress, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink-900">
      <header className="sticky top-0 z-20 border-b border-ink-200/80 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={onExit} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-900" aria-label="Thoát" title="Thoát">
              <Icon name="x" className="h-5 w-5" />
            </button>
            <p className="truncate text-sm font-semibold text-ink-900">{title || "Bài kiểm tra"}</p>
          </div>
          {right}
        </div>
        {progress != null && <ProgressBar value={progress} className="h-1 rounded-none" />}
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}

function ConfigRow({ label, children }) {
  return (
    <div className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-medium text-ink-700">{label}</p>
      {children}
    </div>
  );
}
