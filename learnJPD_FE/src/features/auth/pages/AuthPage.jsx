import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import axios from "axios";
import { isTokenValid, clearAuthStorage, recordUserActivity, parseJwt } from "../utils/authSession";
import Icon from "../../../shared/ui/Icon";
import { Logo, Button, Field, Alert } from "../../../shared/ui/ui";
import { API_BASE } from "../../../shared/ui/utils";

const EMPTY_FORM = { email: "", password: "", confirmPassword: "", username: "" };

function storeSession(token) {
  localStorage.setItem("token", token);
  const payload = parseJwt(token);
  if (payload?.sub) localStorage.setItem("userEmail", payload.sub);
  recordUserActivity();
}

function responseText(err) {
  const d = err?.response?.data;
  if (typeof d === "string") return d;
  return d?.message || "";
}

export default function AuthPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get("mode") === "register" ? "register" : "login");
  const [form, setForm] = useState(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice] = useState(() => {
    const stored = sessionStorage.getItem("auth_expired_notice");
    sessionStorage.removeItem("auth_expired_notice");
    if (stored) return stored;
    return params.get("expired") ? "Phiên đăng nhập đã kết thúc. Vui lòng đăng nhập lại để tiếp tục học." : "";
  });

  useEffect(() => {
    if (isTokenValid()) navigate("/home", { replace: true });
    else clearAuthStorage();
  }, [navigate]);

  const isRegister = mode === "register";

  const switchMode = (next) => {
    setMode(next);
    setError("");
    setForm(EMPTY_FORM);
  };

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const validate = () => {
    if (!form.email.includes("@")) return "Vui lòng nhập email hợp lệ.";
    if (form.password.length < 4) return "Mật khẩu cần ít nhất 4 ký tự.";
    if (isRegister) {
      if (form.username.trim().length < 2) return "Tên hiển thị cần ít nhất 2 ký tự.";
      if (form.password !== form.confirmPassword) return "Mật khẩu xác nhận không khớp.";
    }
    return "";
  };

  const submit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = isRegister
        ? await axios.post(`${API_BASE}/auth/register`, {
            username: form.username.trim(),
            email: form.email.trim(),
            password: form.password,
          })
        : await axios.post(`${API_BASE}/auth/login`, { email: form.email.trim(), password: form.password });
      storeSession(res.data);
      navigate("/home");
    } catch (err) {
      const text = responseText(err);
      if (!err.response) {
        setError("Không thể kết nối máy chủ. Vui lòng thử lại sau.");
      } else if (isRegister) {
        setError(text.includes("Email already exists") ? "Email này đã được đăng ký." : "Không thể tạo tài khoản. Vui lòng thử lại.");
      } else {
        setError("Email hoặc mật khẩu không đúng.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-2">
      {/* Cột thương hiệu */}
      <aside className="relative hidden overflow-hidden bg-ink-950 p-12 text-white lg:flex lg:flex-col">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 font-jp-serif text-lg font-black">日</span>
          <span className="text-[17px] font-bold">
            Nihon<span className="text-brand-400">AI</span>
          </span>
        </Link>
        <span className="pointer-events-none absolute -bottom-24 -right-10 select-none font-jp-serif text-[420px] font-black leading-none text-white/[0.04]">
          学
        </span>
        <div className="relative mt-auto max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Mỗi ngày một chút,
            <br />
            tiếng Nhật sẽ thành của bạn.
          </h2>
          <ul className="mt-10 space-y-4 text-[15px] text-ink-300">
            {[
              ["review", "Kế hoạch ôn tập được chuẩn bị sẵn mỗi ngày"],
              ["bridge", "Học Kanji nhanh hơn nhờ âm Hán Việt"],
              ["sparkles", "Trợ lý giải đáp bằng tiếng Việt"],
            ].map(([icon, text]) => (
              <li key={text} className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/10">
                  <Icon name={icon} className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Biểu mẫu */}
      <main className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between lg:justify-end">
          <Logo className="lg:hidden" />
          <Link to="/" className="flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900">
            <Icon name="arrowLeft" className="h-4 w-4" /> Trang chủ
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-2xl font-bold tracking-tight text-ink-950">{isRegister ? "Tạo tài khoản" : "Đăng nhập"}</h1>
          <p className="mt-2 text-sm text-ink-500">
            {isRegister ? "Miễn phí, chỉ mất chưa đến một phút." : "Chào mừng bạn quay lại. Tiếp tục bài học của bạn."}
          </p>

          {notice && !isRegister && (
            <Alert tone="info" className="mt-6">
              {notice}
            </Alert>
          )}

          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            {isRegister && (
              <Field label="Tên hiển thị" name="username" value={form.username} onChange={update} placeholder="Nguyễn Văn A" autoComplete="nickname" icon="user" />
            )}
            <Field label="Email" type="email" name="email" value={form.email} onChange={update} placeholder="ban@email.com" autoComplete="email" icon="mail" />
            <Field label="Mật khẩu">
              <Icon name="lock" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={update}
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder="••••••••"
                className="h-10 w-full rounded-lg border border-ink-200 bg-white pl-9 pr-10 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-ink-400 hover:text-ink-700"
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} className="h-4 w-4" />
              </button>
            </Field>
            {isRegister && (
              <Field
                label="Xác nhận mật khẩu"
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={update}
                autoComplete="new-password"
                placeholder="••••••••"
                icon="lock"
              />
            )}

            {error && <Alert tone="error">{error}</Alert>}

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? "Đang xử lý..." : isRegister ? "Tạo tài khoản" : "Đăng nhập"}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-ink-500">
            {isRegister ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
            <button type="button" onClick={() => switchMode(isRegister ? "login" : "register")} className="font-semibold text-brand-600 hover:text-brand-700">
              {isRegister ? "Đăng nhập" : "Đăng ký miễn phí"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
