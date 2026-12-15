import { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import axios from "axios";
import { isTokenValid, handleSessionExpired, logoutUser, recordUserActivity } from "../../../features/auth/utils/authSession";
import AiSenseiChatBubble from "../ai/AiSenseiChatBubble";
import Icon from "../../ui/Icon";
import { Logo } from "../../ui/ui";
import { API_BASE, authHeaders, cx } from "../../ui/utils";

const NAV_GROUPS = [
  {
    items: [
      { id: "dashboard", path: "/home", label: "Tổng quan", icon: "home" },
      { id: "review", path: "/review", label: "Ôn tập hôm nay", icon: "review", countKey: "review" },
    ],
  },
  {
    title: "Học",
    items: [
      { id: "kana", path: "/kana", label: "Bảng chữ cái", icon: "kana" },
      { id: "vocabulary", path: "/vocabulary", label: "Từ vựng", icon: "book" },
      { id: "kanji", path: "/kanji", label: "Kanji", icon: "kanji" },
      { id: "han-viet", path: "/han-viet", label: "Hán Việt", icon: "bridge" },
      { id: "grammar", path: "/grammar", label: "Ngữ pháp", icon: "grammar" },
      { id: "reading", path: "/reading", label: "Đọc hiểu", icon: "reading" },
    ],
  },
  {
    title: "Bộ thẻ",
    items: [
      { id: "flashcards", path: "/flashcards", label: "Bộ thẻ của tôi", icon: "cards" },
      { id: "create-set", path: "/create-set", label: "Tạo bộ thẻ", icon: "plus" },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function AppLayout({ children, activePage = "" }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [userEmail] = useState(() => localStorage.getItem("userEmail") || "");
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    if (!isTokenValid()) {
      handleSessionExpired();
      return;
    }
    recordUserActivity();
  }, []);

  // Số thẻ cần ôn hôm nay — cập nhật mỗi lần đổi trang
  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    axios
      .get(`${API_BASE}/srs/summary`, { headers: authHeaders() })
      .then((res) => setReviewCount((res.data?.dueCount || 0) + (res.data?.newCount || 0)))
      .catch(() => setReviewCount(0));
  }, [location.pathname]);

  const isActive = (item) =>
    activePage === item.id || location.pathname === item.path || (item.path !== "/home" && location.pathname.startsWith(item.path + "/"));

  const current = ALL_ITEMS.find(isActive);
  const displayName = userEmail.split("@")[0] || "Học viên";
  const initial = displayName.charAt(0).toUpperCase();

  const nav = (onNavigate) => (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
      {NAV_GROUPS.map((group, gi) => (
        <div key={gi}>
          {group.title && <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-400">{group.title}</p>}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(item);
              const count = item.countKey === "review" ? reviewCount : 0;
              return (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    onClick={onNavigate}
                    className={cx(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-ink-100 hover:text-ink-900"
                    )}
                  >
                    <Icon name={item.icon} className={cx("h-[18px] w-[18px]", active ? "text-white" : "text-ink-400")} />
                    <span className="flex-1 truncate">{item.label}</span>
                    {count > 0 && (
                      <span className={cx("rounded-md px-1.5 text-[11px] font-semibold", active ? "bg-white/20 text-white" : "bg-brand-600 text-white")}>
                        {count > 99 ? "99+" : count}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const userCard = (
    <div className="border-t border-ink-100 p-3">
      <div className="flex items-center gap-3 rounded-lg px-2 py-2">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-200 text-xs font-bold text-ink-700">{initial}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink-900">{displayName}</p>
          <p className="truncate text-xs text-ink-500">{userEmail}</p>
        </div>
        <button onClick={logoutUser} title="Đăng xuất" className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 hover:bg-ink-100 hover:text-ink-700">
          <Icon name="logout" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-paper text-ink-900">
      {/* Thanh bên (desktop) */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-ink-200/80 bg-white md:flex">
        <div className="flex h-16 items-center border-b border-ink-100 px-5">
          <Logo to="/home" />
        </div>
        {nav()}
        {userCard}
      </aside>

      {/* Ngăn kéo (mobile) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-ink-950/40" onClick={() => setMobileOpen(false)} />
          <div className="relative flex h-full w-72 max-w-[85%] animate-fade-in flex-col bg-white shadow-pop">
            <div className="flex h-16 items-center justify-between border-b border-ink-100 px-5">
              <Logo to="/home" />
              <button onClick={() => setMobileOpen(false)} className="grid h-8 w-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100" aria-label="Đóng menu">
                <Icon name="x" className="h-5 w-5" />
              </button>
            </div>
            {nav(() => setMobileOpen(false))}
            {userCard}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-ink-200/80 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg border border-ink-200 text-ink-600 md:hidden" aria-label="Mở menu">
              <Icon name="menu" className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              <Link to="/home" className="hidden text-ink-500 hover:text-ink-900 sm:inline">
                Trang chủ
              </Link>
              {current && current.id !== "dashboard" && (
                <>
                  <Icon name="chevronRight" className="hidden h-4 w-4 text-ink-300 sm:inline" />
                  <span className="truncate font-semibold text-ink-900">{current.label}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {reviewCount > 0 && location.pathname !== "/review" && (
              <Link
                to="/review"
                className="hidden items-center gap-2 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-[13px] font-semibold text-ink-700 shadow-card hover:bg-ink-50 sm:flex"
              >
                <span className="h-2 w-2 rounded-full bg-brand-600" />
                {reviewCount} thẻ cần ôn
              </Link>
            )}
            <div className="relative">
              <button onClick={() => setProfileOpen((v) => !v)} className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-ink-100">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-900 text-xs font-bold text-white">{initial}</span>
                <Icon name="chevronDown" className="h-4 w-4 text-ink-400" />
              </button>
              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 z-40 mt-2 w-60 animate-fade-in rounded-xl border border-ink-200 bg-white p-1.5 shadow-pop">
                    <div className="border-b border-ink-100 px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-ink-900">{displayName}</p>
                      <p className="truncate text-xs text-ink-500">{userEmail}</p>
                    </div>
                    {[
                      ["/home", "home", "Tổng quan"],
                      ["/flashcards", "cards", "Bộ thẻ của tôi"],
                    ].map(([to, icon, label]) => (
                      <Link key={to} to={to} onClick={() => setProfileOpen(false)} className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-ink-50">
                        <Icon name={icon} className="h-4 w-4 text-ink-400" />
                        {label}
                      </Link>
                    ))}
                    <button onClick={logoutUser} className="mt-1 flex w-full items-center gap-2.5 rounded-lg border-t border-ink-100 px-3 py-2 text-sm text-brand-700 hover:bg-brand-50">
                      <Icon name="logout" className="h-4 w-4" />
                      Đăng xuất
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>

      <AiSenseiChatBubble />
    </div>
  );
}
