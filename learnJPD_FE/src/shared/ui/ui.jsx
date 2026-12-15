import { Link } from "react-router-dom";
import Icon from "./Icon";
import { cx, inputClass, speakJapanese } from "./utils";

/* =====================================================================
   Component giao diện dùng chung. Giữ tối giản: mực trung tính, đỏ son
   chỉ dùng cho hành động chính và điểm nhấn.
   ===================================================================== */

export function Logo({ to = "/", compact = false, className = "" }) {
  return (
    <Link to={to} className={cx("flex items-center gap-2.5 shrink-0", className)}>
      <span className="grid place-items-center w-9 h-9 rounded-lg bg-brand-600 text-white font-jp-serif text-lg font-black leading-none">
        日
      </span>
      {!compact && (
        <span className="text-[17px] font-bold tracking-tight text-ink-900">
          Nihon<span className="text-brand-600">AI</span>
        </span>
      )}
    </Link>
  );
}

const BUTTON_VARIANTS = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 shadow-sm",
  dark: "bg-ink-900 text-white hover:bg-ink-800 shadow-sm",
  secondary: "bg-white text-ink-800 border border-ink-200 hover:bg-ink-50 hover:border-ink-300 shadow-card",
  ghost: "text-ink-600 hover:text-ink-900 hover:bg-ink-100",
  danger: "bg-white text-brand-700 border border-brand-200 hover:bg-brand-50",
};

const BUTTON_SIZES = {
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-lg",
  lg: "h-12 px-6 text-[15px] gap-2 rounded-xl",
};

/** Nút bấm. Truyền `to` để thành Link. */
export function Button({ variant = "primary", size = "md", icon, iconRight, to, className = "", children, ...props }) {
  const classes = cx(
    "inline-flex items-center justify-center font-semibold whitespace-nowrap transition-colors",
    "disabled:opacity-50 disabled:pointer-events-none",
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    className
  );
  const iconSize = size === "lg" ? "w-5 h-5" : "w-4 h-4";
  const content = (
    <>
      {icon && <Icon name={icon} className={iconSize} />}
      {children}
      {iconRight && <Icon name={iconRight} className={iconSize} />}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  );
}

export function Card({ className = "", children, as: Tag = "div", ...props }) {
  return (
    <Tag className={cx("rounded-xl border border-ink-200/80 shadow-card", !/(^|\s)bg-/.test(className) && "bg-white", className)} {...props}>
      {children}
    </Tag>
  );
}

const BADGE_TONES = {
  neutral: "bg-ink-100 text-ink-700",
  brand: "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200/70",
  green: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70",
  amber: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200/70",
  blue: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/70",
  dark: "bg-ink-900 text-white",
};

export function Badge({ tone = "neutral", className = "", children }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold", BADGE_TONES[tone], className)}>
      {children}
    </span>
  );
}

/** Nhãn cấp độ JLPT với màu cố định theo cấp. */
export function LevelBadge({ level }) {
  if (!level) return null;
  const tone = { N5: "green", N4: "blue", N3: "amber", N2: "brand", N1: "dark" }[String(level).toUpperCase()] || "neutral";
  return <Badge tone={tone}>{String(level).toUpperCase()}</Badge>;
}

/** Tiêu đề trang thống nhất. */
export function PageHeader({ eyebrow, title, description, actions, className = "" }) {
  return (
    <div className={cx("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="min-w-0 space-y-1.5">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-600">{eyebrow}</p>}
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-ink-900">{title}</h1>
        {description && <p className="max-w-2xl text-[15px] leading-relaxed text-ink-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Khung nội dung chuẩn bên trong AppLayout. */
export function Page({ className = "", children, wide = false }) {
  return (
    <div className={cx("mx-auto w-full px-4 py-6 sm:px-6 lg:px-10 lg:py-8 space-y-6", wide ? "max-w-7xl" : "max-w-6xl", className)}>
      {children}
    </div>
  );
}

/** Tab dạng gạch chân. items: [{ id, label, icon?, count? }] */
export function Tabs({ items, value, onChange, className = "" }) {
  return (
    <div className={cx("flex gap-1 overflow-x-auto border-b border-ink-200", className)} role="tablist">
      {items.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={cx(
              "relative -mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-sm font-semibold transition-colors",
              active ? "border-brand-600 text-ink-900" : "border-transparent text-ink-500 hover:text-ink-800"
            )}
          >
            {t.icon && <Icon name={t.icon} className="w-4 h-4" />}
            {t.label}
            {t.count != null && (
              <span className={cx("rounded-md px-1.5 text-[11px]", active ? "bg-brand-50 text-brand-700" : "bg-ink-100 text-ink-500")}>
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Nhóm nút lựa chọn dạng viên (segmented). */
export function Segmented({ options, value, onChange, className = "" }) {
  return (
    <div className={cx("inline-flex rounded-lg bg-ink-100 p-1", className)}>
      {options.map((o) => {
        const id = typeof o === "string" ? o : o.id;
        const label = typeof o === "string" ? o : o.label;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={cx(
              "rounded-md px-3 py-1.5 text-[13px] font-semibold transition-colors",
              value === id ? "bg-white text-ink-900 shadow-card" : "text-ink-500 hover:text-ink-800"
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function Spinner({ className = "w-5 h-5" }) {
  return (
    <svg className={cx("animate-spin text-ink-400", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function LoadingState({ label = "Đang tải..." }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-sm font-medium text-ink-500">
      <Spinner />
      {label}
    </div>
  );
}

export function EmptyState({ icon = "info", title, description, action, className = "" }) {
  return (
    <div className={cx("flex flex-col items-center rounded-xl border border-dashed border-ink-200 bg-white px-6 py-14 text-center", className)}>
      <span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-ink-100 text-ink-500">
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <h3 className="text-base font-semibold text-ink-900">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-500">{description}</p>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

export function Alert({ tone = "error", children, className = "" }) {
  const tones = {
    error: "bg-brand-50 text-brand-800 border-brand-200",
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    info: "bg-sky-50 text-sky-800 border-sky-200",
    warning: "bg-amber-50 text-amber-900 border-amber-200",
  };
  const icons = { error: "alert", success: "checkCircle", info: "info", warning: "alert" };
  return (
    <div className={cx("flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm", tones[tone], className)}>
      <Icon name={icons[tone]} className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Ô nhập liệu có nhãn. */
export function Field({ label, hint, error, icon, className = "", children, ...inputProps }) {
  return (
    <label className={cx("block space-y-1.5", className)}>
      {label && <span className="text-[13px] font-semibold text-ink-700">{label}</span>}
      <span className="relative block">
        {icon && <Icon name={icon} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />}
        {children || <input className={cx(inputClass, icon && "pl-9")} {...inputProps} />}
      </span>
      {error ? <span className="text-xs text-brand-700">{error}</span> : hint && <span className="text-xs text-ink-500">{hint}</span>}
    </label>
  );
}

/** Ô thống kê nhỏ. */
export function Stat({ label, value, hint, icon, className = "" }) {
  return (
    <Card className={cx("p-4 sm:p-5", className)}>
      <div className="flex items-center justify-between text-ink-500">
        <span className="text-[13px] font-medium">{label}</span>
        {icon && <Icon name={icon} className="h-4 w-4" />}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-ink-900">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-ink-500">{hint}</p>}
    </Card>
  );
}

export function ProgressBar({ value = 0, className = "", tone = "brand" }) {
  const color = { brand: "bg-brand-600", green: "bg-emerald-500", dark: "bg-ink-900" }[tone];
  return (
    <div className={cx("h-1.5 w-full overflow-hidden rounded-full bg-ink-100", className)}>
      <div className={cx("h-full rounded-full transition-all", color)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function SpeakButton({ text, className = "", size = "md" }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speakJapanese(text);
      }}
      title="Nghe phát âm"
      className={cx(
        "grid place-items-center rounded-full text-ink-500 transition hover:bg-ink-100 hover:text-ink-900",
        size === "sm" ? "h-7 w-7" : "h-9 w-9",
        className
      )}
    >
      <Icon name="volume" className={size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]"} />
    </button>
  );
}
