import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Icon from "../../../shared/ui/Icon";
import { Card, Button, Segmented, ProgressBar, SpeakButton, Badge } from "../../../shared/ui/ui";
import { cx } from "../../../shared/ui/utils";
import {
  HIRAGANA_GROUPS,
  isRomajiAnswerCorrect
} from "../data/kanaData";

const nowMs = () => Date.now();

/** Số ngẫu nhiên có hạt giống: cùng câu hỏi luôn cho cùng thứ tự đáp án. */
function seededRandom(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Tạo âm thanh Web Audio API không phụ thuộc file ngoài
function playFeedbackSound(type) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    if (type === "correct") {
      // Âm thanh 'ting' êm dịu 2 nốt
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.08); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else if (type === "wrong") {
      // Âm thanh 'buzz' ngắn cảnh báo
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn autoplay
  }
}

export default function KanaQuizView({ onFinishSession }) {
  // Trạng thái màn hình: "SETUP", "QUIZ", "RESULT"
  const [gameState, setGameState] = useState("SETUP");

  // Thiết lập Quiz
  const [selectedScript, setSelectedScript] = useState("hiragana"); // "hiragana", "katakana", "both"
  const [selectedGroupIds, setSelectedGroupIds] = useState(() => ["a", "ka", "sa", "ta", "na"]);
  const [quizMode, setQuizMode] = useState("typing"); // "typing" hoặc "choice"
  const [fontStyle, setFontStyle] = useState("sans"); // "sans" (gothic) hoặc "serif" (mincho)
  const [autoPlayAudio, setAutoPlayAudio] = useState(false);

  // Tiến trình Quiz
  const [quizQueue, setQuizQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [inputStatus, setInputStatus] = useState("idle"); // "idle", "correct", "wrong"
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [skippedCurrent, setSkippedCurrent] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Theo dõi lỗi để phân tích chữ sai
  // Map: charKey -> { char, romaji, scriptType, failCount, mnemonic }
  const [mistakesMap, setMistakesMap] = useState({});

  const inputRef = useRef(null);

  // Web Speech API phát âm
  const speakKana = useCallback((text) => {
    if (!("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }, []);

  // Tổng hợp danh sách ký tự dựa trên lựa chọn nhóm và bảng chữ cái
  const availableItems = useMemo(() => {
    const list = [];
    HIRAGANA_GROUPS.forEach(group => {
      if (!selectedGroupIds.includes(group.id)) return;

      group.items.forEach(item => {
        if (selectedScript === "hiragana" || selectedScript === "both") {
          list.push({
            ...item,
            char: item.hira,
            scriptType: "hiragana",
            groupId: group.id
          });
        }
        if (selectedScript === "katakana" || selectedScript === "both") {
          list.push({
            ...item,
            char: item.kata,
            scriptType: "katakana",
            groupId: group.id
          });
        }
      });
    });
    return list;
  }, [selectedScript, selectedGroupIds]);

  // Bộ chọn nhóm nhanh
  const handleSelectAllMain = () => {
    const mainIds = HIRAGANA_GROUPS.filter(g => g.category === "main").map(g => g.id);
    setSelectedGroupIds(mainIds);
  };

  const handleSelectAll = () => {
    setSelectedGroupIds(HIRAGANA_GROUPS.map(g => g.id));
  };

  const handleClearAll = () => {
    setSelectedGroupIds([]);
  };

  const toggleGroup = (id) => {
    if (selectedGroupIds.includes(id)) {
      setSelectedGroupIds(selectedGroupIds.filter(gId => gId !== id));
    } else {
      setSelectedGroupIds([...selectedGroupIds, id]);
    }
  };

  // Bắt đầu làm Quiz
  const startQuiz = (customItems = null) => {
    const pool = customItems || availableItems;
    if (pool.length === 0) return;

    // Trộn ngẫu nhiên câu hỏi (Fisher-Yates shuffle)
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    setQuizQueue(shuffled);
    setCurrentIndex(0);
    setInputValue("");
    setInputStatus("idle");
    setStreak(0);
    setMaxStreak(0);
    setMistakesMap({});
    setSkippedCurrent(false);
    setStartTime(nowMs());
    setGameState("QUIZ");
  };

  const currentItem = quizQueue[currentIndex];

  // Tự động phát âm khi chuyển câu
  useEffect(() => {
    if (gameState === "QUIZ" && currentItem) {
      if (autoPlayAudio) {
        speakKana(currentItem.char);
      }
      setInputValue("");
      setInputStatus("idle");
      setSkippedCurrent(false);
      setIsTransitioning(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      // Auto focus ô gõ
      const timer = setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, gameState, currentItem, autoPlayAudio, speakKana]);

  // Xử lý khi người dùng nhập Romaji
  const handleInputChange = (e) => {
    if (isTransitioning) return;
    const val = e.target.value;
    setInputValue(val);

    if (!currentItem) return;

    // Tự động kiểm tra ngay khi gõ
    if (isRomajiAnswerCorrect(val, currentItem.romaji)) {
      handleAnswerCorrect();
    }
  };

  // Khi nhấn Enter trong ô gõ
  const handleInputKeyDown = (e) => {
    if (isTransitioning) return;
    if (e.key === "Enter") {
      e.preventDefault();
      if (!currentItem) return;

      if (isRomajiAnswerCorrect(inputValue, currentItem.romaji)) {
        handleAnswerCorrect();
      } else {
        handleAnswerWrong();
      }
    }
  };

  // Trả lời đúng
  const handleAnswerCorrect = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    playFeedbackSound("correct");
    setInputStatus("correct");

    const newStreak = streak + 1;
    setStreak(newStreak);
    if (newStreak > maxStreak) setMaxStreak(newStreak);

    // Chuyển câu tiếp theo sau hiệu ứng chớp xanh nhẹ (200ms) và làm sạch input ngay lập tức
    setTimeout(() => {
      setInputValue("");
      setInputStatus("idle");
      setIsTransitioning(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      advanceNextQuestion();
    }, 200);
  };

  // Trả lời sai (Phong cách Tofugu: Rung lắc và không lộ đáp án để người dùng tự nhớ)
  const handleAnswerWrong = () => {
    playFeedbackSound("wrong");
    setInputStatus("wrong");
    setStreak(0);

    // Ghi nhận lỗi vào bảng thống kê
    setMistakesMap(prev => {
      const key = `${currentItem.scriptType}_${currentItem.char}`;
      const existing = prev[key] || {
        char: currentItem.char,
        romaji: currentItem.romaji,
        scriptType: currentItem.scriptType,
        failCount: 0,
        mnemonic: currentItem.mnemonic
      };
      return {
        ...prev,
        [key]: {
          ...existing,
          failCount: existing.failCount + 1
        }
      };
    });

    // Reset hiệu ứng rung sau 400ms
    setTimeout(() => {
      setInputStatus("idle");
    }, 400);
  };

  // Bỏ qua câu hỏi hiện tại (Skip - Đưa về cuối hàng đợi để học lại)
  const handleSkipQuestion = () => {
    if (skippedCurrent) {
      // Nếu đã xem đáp án, đẩy ký tự này về cuối hàng đợi
      setQuizQueue(prev => [...prev, currentItem]);
      advanceNextQuestion();
    } else {
      // Lần 1: Hiển thị đáp án đúng để học
      setSkippedCurrent(true);
      setStreak(0);
      speakKana(currentItem.char);

      // Ghi nhận lỗi vào bảng thống kê
      setMistakesMap(prev => {
        const key = `${currentItem.scriptType}_${currentItem.char}`;
        const existing = prev[key] || {
          char: currentItem.char,
          romaji: currentItem.romaji,
          scriptType: currentItem.scriptType,
          failCount: 0,
          mnemonic: currentItem.mnemonic
        };
        return {
          ...prev,
          [key]: {
            ...existing,
            failCount: existing.failCount + 1
          }
        };
      });
    }
  };

  // Chuyển sang câu hỏi kế tiếp hoặc kết thúc Quiz
  const advanceNextQuestion = () => {
    setInputValue("");
    setInputStatus("idle");
    setSkippedCurrent(false);
    setIsTransitioning(false);
    if (inputRef.current) {
      inputRef.current.value = "";
    }

    if (currentIndex + 1 < quizQueue.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Hoàn thành phiên quiz
      const totalElapsed = Math.round((nowMs() - startTime) / 1000);
      setElapsedSeconds(totalElapsed);
      setGameState("RESULT");

      if (onFinishSession) {
        onFinishSession({
          totalQuestions: quizQueue.length,
          maxStreak,
          mistakesCount: Object.keys(mistakesMap).length
        });
      }
    }
  };

  // Tạo các lựa chọn trắc nghiệm (cho chế độ Multiple Choice)
  const choiceOptions = useMemo(() => {
    if (quizMode !== "choice" || !currentItem) return [];
    const correct = currentItem.romaji;
    const pool = ["a", "i", "u", "e", "o", "ka", "ki", "ku", "ke", "ko", "sa", "shi", "su", "se", "so", "ta", "chi", "tsu", "te", "to", "na", "ni", "nu", "ne", "no", "ha", "hi", "fu", "he", "ho", "ma", "mi", "mu", "me", "mo", "ya", "yu", "yo", "ra", "ri", "ru", "re", "ro", "wa", "wo", "n"];
    const rand = seededRandom(`${currentIndex}:${currentItem.char}`);
    const wrongs = shuffle(pool.filter((r) => r !== correct), rand).slice(0, 3);
    return shuffle([correct, ...wrongs], rand);
  }, [quizMode, currentItem, currentIndex]);

  // Ôn lại những chữ sai
  const handlePracticeMissedOnly = () => {
    const missedChars = Object.values(mistakesMap).map(m => {
      const found = HIRAGANA_GROUPS.flatMap(g => g.items).find(i => (m.scriptType === "katakana" ? i.kata : i.hira) === m.char);
      return {
        ...found,
        char: m.char,
        scriptType: m.scriptType,
        romaji: m.romaji,
        mnemonic: m.mnemonic
      };
    });

    if (missedChars.length > 0) {
      startQuiz(missedChars);
    }
  };

  // =========================================================
  // Màn hình 1: Thiết lập
  // =========================================================
  if (gameState === "SETUP") {
    const groupSections = [
      ["main", "Âm cơ bản"],
      ["dakuten", "Âm đục"],
      ["combo", "Âm ghép"],
    ];
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <SetupOption label="Bảng chữ">
            <Segmented
              options={[
                { id: "hiragana", label: "Hiragana" },
                { id: "katakana", label: "Katakana" },
                { id: "both", label: "Cả hai" },
              ]}
              value={selectedScript}
              onChange={setSelectedScript}
            />
          </SetupOption>
          <SetupOption label="Cách trả lời">
            <Segmented
              options={[
                { id: "typing", label: "Gõ romaji" },
                { id: "choice", label: "Trắc nghiệm" },
              ]}
              value={quizMode}
              onChange={setQuizMode}
            />
          </SetupOption>
          <SetupOption label="Kiểu chữ">
            <Segmented
              options={[
                { id: "sans", label: "Gothic" },
                { id: "serif", label: "Mincho" },
              ]}
              value={fontStyle}
              onChange={setFontStyle}
            />
          </SetupOption>
        </div>

        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-ink-900">Chọn hàng chữ</h3>
              <p className="text-xs text-ink-500">Đã chọn {availableItems.length} chữ</p>
            </div>
            <div className="flex gap-1.5">
              <Button size="sm" variant="ghost" onClick={handleSelectAllMain}>
                Âm cơ bản
              </Button>
              <Button size="sm" variant="ghost" onClick={handleSelectAll}>
                Chọn tất cả
              </Button>
              <Button size="sm" variant="ghost" onClick={handleClearAll}>
                Bỏ chọn
              </Button>
            </div>
          </div>
          <div className="mt-4 space-y-4">
            {groupSections.map(([cat, title]) => (
              <div key={cat}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">{title}</p>
                <div className="flex flex-wrap gap-2">
                  {HIRAGANA_GROUPS.filter((g) => g.category === cat).map((group) => {
                    const checked = selectedGroupIds.includes(group.id);
                    const preview = group.items
                      .slice(0, 3)
                      .map((i) => (selectedScript === "katakana" ? i.kata : i.hira))
                      .join("");
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => toggleGroup(group.id)}
                        className={cx(
                          "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors",
                          checked ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-white text-ink-700 hover:border-ink-300"
                        )}
                      >
                        <span className="font-jp">{preview}</span>
                        <span className={cx("text-xs", checked ? "text-ink-300" : "text-ink-400")}>{group.items[0]?.romaji}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-ink-600">
            <input type="checkbox" checked={autoPlayAudio} onChange={(e) => setAutoPlayAudio(e.target.checked)} className="h-4 w-4 accent-brand-600" />
            Tự động phát âm mỗi chữ
          </label>
          <Button size="lg" iconRight="arrowRight" onClick={() => startQuiz()} disabled={availableItems.length === 0}>
            Bắt đầu ({availableItems.length} chữ)
          </Button>
        </div>
      </div>
    );
  }

  // =========================================================
  // Màn hình 2: Đang làm
  // =========================================================
  if (gameState === "QUIZ" && currentItem) {
    const progress = ((currentIndex + 1) / quizQueue.length) * 100;
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-ink-500">
            {currentIndex + 1} / {quizQueue.length}
          </span>
          <div className="flex items-center gap-3">
            {streak > 1 && (
              <span className="flex items-center gap-1 font-semibold text-amber-700">
                <Icon name="flame" className="h-4 w-4" /> {streak}
              </span>
            )}
            <Button size="sm" variant="ghost" icon="x" onClick={() => setGameState("SETUP")}>
              Dừng
            </Button>
          </div>
        </div>
        <ProgressBar value={progress} />

        <Card
          className={cx(
            "px-6 py-10 text-center transition-colors",
            inputStatus === "correct" && "border-emerald-400 bg-emerald-50/40",
            inputStatus === "wrong" && "animate-shake border-brand-300 bg-brand-50/40"
          )}
        >
          <div className="flex justify-center">
            <SpeakButton text={currentItem.char} />
          </div>
          <p className={cx("select-none py-4 text-[120px] leading-none text-ink-950", fontStyle === "serif" ? "font-jp-serif" : "font-jp")}>{currentItem.char}</p>

          {skippedCurrent ? (
            <div className="mx-auto mt-2 max-w-sm rounded-lg bg-amber-50 px-4 py-3">
              <p className="text-xs text-amber-800">Đáp án</p>
              <p className="text-2xl font-bold tracking-wide text-ink-900">{currentItem.romaji}</p>
              {currentItem.mnemonic && <p className="mt-1 text-xs text-ink-600">{currentItem.mnemonic}</p>}
            </div>
          ) : (
            <p className="text-sm text-ink-500">{quizMode === "typing" ? "Gõ cách đọc bằng romaji" : "Chọn cách đọc đúng"}</p>
          )}

          {quizMode === "typing" ? (
            <div className="mx-auto mt-5 max-w-xs space-y-3">
              <input
                ref={inputRef}
                type="text"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck="false"
                placeholder={skippedCurrent ? "" : "ví dụ: ka"}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
                disabled={skippedCurrent || isTransitioning}
                className={cx(
                  "h-12 w-full rounded-lg border bg-white px-4 text-center text-lg font-semibold tracking-wide outline-none transition",
                  inputStatus === "correct"
                    ? "border-emerald-500 text-emerald-800"
                    : inputStatus === "wrong"
                      ? "border-brand-400 text-brand-800"
                      : "border-ink-200 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                )}
              />
              <div className="flex items-center justify-between text-xs">
                <span className="hidden text-ink-400 sm:inline">Enter để kiểm tra</span>
                <button type="button" onClick={handleSkipQuestion} className="font-semibold text-ink-600 hover:text-ink-900">
                  {skippedCurrent ? "Câu tiếp theo →" : "Không nhớ, xem đáp án"}
                </button>
              </div>
            </div>
          ) : (
            <div className="mx-auto mt-5 grid max-w-sm grid-cols-2 gap-2">
              {choiceOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={isTransitioning}
                  onClick={() => (isRomajiAnswerCorrect(opt, currentItem.romaji) ? handleAnswerCorrect() : handleAnswerWrong())}
                  className="h-12 rounded-lg border border-ink-200 bg-white text-base font-semibold tracking-wide text-ink-800 transition-colors hover:border-ink-400"
                >
                  {opt}
                </button>
              ))}
              <button type="button" onClick={handleSkipQuestion} className="col-span-2 mt-1 text-xs font-semibold text-ink-500 hover:text-ink-900">
                {skippedCurrent ? "Câu tiếp theo →" : "Không nhớ, xem đáp án"}
              </button>
            </div>
          )}
        </Card>
      </div>
    );
  }

  // =========================================================
  // Màn hình 3: Kết quả
  // =========================================================
  if (gameState === "RESULT") {
    const totalCount = quizQueue.length;
    const mistakesList = Object.values(mistakesMap).sort((a, b) => b.failCount - a.failCount);
    const correctCount = totalCount - mistakesList.length;
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 100;
    const minutes = Math.floor(elapsedSeconds / 60);
    const seconds = elapsedSeconds % 60;

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Card className="p-6 text-center sm:p-8">
          <p className="text-sm text-ink-500">Hoàn thành</p>
          <h2 className="mt-1 text-2xl font-bold text-ink-950">
            {accuracy >= 90 ? "Rất tốt, bạn đã nhớ gần hết" : accuracy >= 70 ? "Khá tốt, tiếp tục nhé" : "Hãy ôn lại những chữ còn sai"}
          </h2>
          <div className="mx-auto mt-6 grid max-w-md grid-cols-3 divide-x divide-ink-100">
            {[
              ["Chính xác", `${accuracy}%`],
              ["Chuỗi dài nhất", maxStreak],
              ["Thời gian", minutes ? `${minutes}p ${seconds}s` : `${seconds}s`],
            ].map(([l, v]) => (
              <div key={l}>
                <p className="text-2xl font-bold text-ink-900">{v}</p>
                <p className="text-xs text-ink-500">{l}</p>
              </div>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {mistakesList.length > 0 && (
              <Button icon="rotate" onClick={handlePracticeMissedOnly}>
                Ôn lại {mistakesList.length} chữ sai
              </Button>
            )}
            <Button variant="secondary" icon="refresh" onClick={() => startQuiz()}>
              Làm lại
            </Button>
            <Button variant="ghost" onClick={() => setGameState("SETUP")}>
              Đổi thiết lập
            </Button>
          </div>
        </Card>

        {mistakesList.length > 0 && (
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-semibold text-ink-900">Chữ cần chú ý</h3>
            <ul className="divide-y divide-ink-100">
              {mistakesList.map((m) => (
                <li key={`${m.scriptType}_${m.char}`} className="flex items-center gap-4 py-3">
                  <span className="w-12 text-center font-jp text-3xl text-ink-950">{m.char}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink-900">
                      {m.romaji} <span className="font-normal capitalize text-ink-400">· {m.scriptType}</span>
                    </p>
                    {m.mnemonic && <p className="truncate text-xs text-ink-500">{m.mnemonic}</p>}
                  </div>
                  <Badge tone="brand">Sai {m.failCount} lần</Badge>
                  <SpeakButton text={m.char} size="sm" />
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    );
  }

  return null;
}

function SetupOption({ label, children }) {
  return (
    <Card className="space-y-2.5 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">{label}</p>
      {children}
    </Card>
  );
}
