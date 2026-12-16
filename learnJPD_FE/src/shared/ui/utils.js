/** Ghép class, bỏ giá trị rỗng. */
export function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

export const inputClass =
  "w-full h-10 rounded-lg border border-ink-200 bg-white px-3 text-sm text-ink-900 placeholder:text-ink-400 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100";

/** Đọc to văn bản tiếng Nhật bằng giọng có sẵn của trình duyệt. */
export function speakJapanese(text) {
  if (!text || typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

// Dev: gọi thẳng backend; bản build production: gọi /api cùng domain (Nginx chuyển tiếp).
export const API_BASE =
  import.meta.env.VITE_API_BASE ?? (import.meta.env.PROD ? "/api" : "http://localhost:8080/api");

export function authHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}
