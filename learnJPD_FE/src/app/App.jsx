import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import HomePage from '../features/landing/pages/LandingPage'; 
import Login from '../features/auth/pages/AuthPage';
import Dashboard from '../features/dashboard/pages/DashboardPage';
import CreateFlashcardSet from '../features/flashcards/pages/CreateFlashcardSetPage';
import MyFlashcards from '../features/flashcards/pages/MyFlashcardsPage'; 
import StudySessionPage from '../features/flashcards/pages/StudySessionPage';
import FlashcardQuizPage from '../features/flashcards/pages/FlashcardQuizPage';
import VocabularyPage from '../features/vocabulary/pages/VocabularyPage';
import GrammarPage from '../features/grammar/pages/GrammarPage';
import KanjiPage from '../features/kanji/pages/KanjiPage';
import KanaPage from '../features/kana/pages/KanaPage';
import ReadingListPage from '../features/reading/pages/ReadingListPage';
import ReadingDetailPage from '../features/reading/pages/ReadingDetailPage';
import ReviewPage from '../features/review/pages/ReviewPage';
import HanVietPage from '../features/hanviet/pages/HanVietPage';

function App() {
  return (
    <Router>
      <Routes>
        {/* Trang chủ landing */}
        <Route path="/" element={<HomePage />} />

        {/* Xác thực */}
        <Route path="/login" element={<Login />} />

        {/* Dashboard học tập */}
        <Route path="/home" element={<Dashboard />} />
        <Route path="/dashboard" element={<Navigate to="/home" replace />} />

        {/* Ôn tập thẻ đến hạn */}
        <Route path="/review" element={<ReviewPage />} />

        {/* Quản lý flashcards */}
        <Route path="/flashcards" element={<MyFlashcards />} />
        <Route path="/myflashcards" element={<Navigate to="/flashcards" replace />} />
        <Route path="/createflashCard" element={<CreateFlashcardSet />} />
        <Route path="/create-set" element={<CreateFlashcardSet />} />

        {/* Màn hình học bộ thẻ */}
        <Route path="/flashcards/:id/study" element={<StudySessionPage />} />
        <Route path="/set/:id" element={<StudySessionPage />} />

        {/* Bài kiểm tra từ flashcard */}
        <Route path="/flashcards/:id/quiz" element={<FlashcardQuizPage />} />
        {/* <Navigate to="/flashcards/:id/quiz"> không thay :id bằng id thật, nên render thẳng trang quiz */}
        <Route path="/flashcards/:id/test" element={<FlashcardQuizPage />} />
        <Route path="/set/:id/quiz" element={<FlashcardQuizPage />} />

        {/* Bảng chữ cái Hiragana & Katakana */}
        <Route path="/kana" element={<KanaPage />} />
        <Route path="/alphabet" element={<Navigate to="/kana" replace />} />
        <Route path="/kana-quiz" element={<Navigate to="/kana" replace />} />

        {/* Kho từ vựng, Kanji & Ngữ pháp (Giai đoạn 2) */}
        <Route path="/vocabulary" element={<VocabularyPage />} />
        <Route path="/grammar" element={<GrammarPage />} />
        <Route path="/kanji" element={<KanjiPage />} />
        <Route path="/han-viet" element={<HanVietPage />} />

        {/* Bài đọc hiểu Dokkai (Giai đoạn 3) */}
        <Route path="/reading" element={<ReadingListPage />} />
        <Route path="/reading/:id" element={<ReadingDetailPage />} />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;