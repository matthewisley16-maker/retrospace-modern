import { initialsOf } from "@/lib/format";
import { Link } from "react-router";
import { useState, type ReactNode } from "react";

export function Box({
  title,
  right,
  children,
  id,
  className,
}: {
  title?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div className={`retro-box ${className ?? ""}`} id={id}>
      {title ? (
        <div className="retro-box-title">
          <span>{title}</span>
          {right}
        </div>
      ) : null}
      <div className="retro-box-body">{children}</div>
    </div>
  );
}

export function Btn({
  children,
  variant = "default",
  small,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary";
  small?: boolean;
}) {
  return (
    <button
      type="button"
      className={`retro-btn ${variant === "primary" ? "retro-btn-primary" : ""} ${
        small ? "retro-btn-small" : ""
      } ${className ?? ""}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function BtnLink({
  to,
  children,
  variant = "default",
  small,
  className,
}: {
  to: string;
  children: ReactNode;
  variant?: "default" | "primary";
  small?: boolean;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={`retro-btn ${variant === "primary" ? "retro-btn-primary" : ""} ${
        small ? "retro-btn-small" : ""
      } ${className ?? ""}`}
    >
      {children}
    </Link>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div style={{ marginBottom: 6 }}>
      <label className="retro-label">
        {label}
        {hint ? <span style={{ fontWeight: "normal" }}> — {hint}</span> : null}
      </label>
      {children}
    </div>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...rest } = props;
  return <input className={`retro-input ${className ?? ""}`} {...rest} />;
}

export function TextArea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  const { className, ...rest } = props;
  return <textarea className={`retro-textarea ${className ?? ""}`} {...rest} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { className, children, ...rest } = props;
  return (
    <select className={`retro-select ${className ?? ""}`} {...rest}>
      {children}
    </select>
  );
}

export function Avatar({
  name,
  url,
  size = 40,
  className,
}: {
  name: string;
  url?: string | null;
  size?: number;
  className?: string;
}) {
  // a picture that cannot be loaded falls back to initials, and a new url
  // clears the failure by itself (the state remembers which url broke)
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const broken = Boolean(url) && failedUrl === url;
  return (
    <span
      className={`retro-avatar ${className ?? ""}`}
      style={{ width: size, height: size, fontSize: Math.max(9, size * 0.34) }}
      title={name}
    >
      {url && !broken ? (
        <img src={url} alt={name} onError={() => setFailedUrl(url)} />
      ) : (
        initialsOf(name)
      )}
    </span>
  );
}

export function UserLink({
  handle,
  name,
  avatarUrl,
  size = 0,
}: {
  handle: string;
  name: string;
  avatarUrl?: string | null;
  size?: number;
}) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      {size > 0 ? (
        <Avatar name={name} url={avatarUrl} size={size} />
      ) : null}
      <Link to={`/profile/${handle}`}>{name}</Link>
    </span>
  );
}

export function Notice({
  kind = "error",
  children,
}: {
  kind?: "error" | "ok" | "info";
  children: ReactNode;
}) {
  if (kind === "ok") return <div className="retro-ok">{children}</div>;
  if (kind === "info") return <div className="retro-subbox">{children}</div>;
  return <div className="retro-error">{children}</div>;
}

export function Empty({ children }: { children: ReactNode }) {
  // `.retro-empty` takes its colour from the site theme, and is re-owned by the
  // profile's own palette wherever it is rendered inside a member's page.
  return <div className="retro-empty">{children}</div>;
}

export function Tabs({
  items,
  active,
}: {
  items: { to: string; label: string; badge?: number }[];
  active: string;
}) {
  return (
    <div className="retro-tabs">
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className={item.to === active ? "active" : ""}
        >
          {item.label}
          {item.badge ? ` (${item.badge})` : ""}
        </Link>
      ))}
    </div>
  );
}

export function Loading({ what = "page" }: { what?: string }) {
  return (
    <Box title="Loading">
      <div style={{ padding: 8 }}>
        Loading {what}… please wait.{" "}
        <span className="retro-meta">(56k modem noises)</span>
      </div>
    </Box>
  );
}

export function Row({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <tr>
      <th>{label}</th>
      <td>{children}</td>
    </tr>
  );
}
