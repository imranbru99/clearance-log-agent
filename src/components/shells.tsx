import Link from "next/link";
import { headers } from "next/headers";
import { ThemeToggle } from "@/components/theme-toggle";
import { logout } from "@/server/auth-actions";
import type { SessionUser } from "@/lib/types";

const PUBLIC = [
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/stamp", label: "Date stamp" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Journal" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

const FOOTER = [
  ...PUBLIC,
  { href: "/about", label: "About" },
  { href: "/field", label: "The field" },
  { href: "/clinics", label: "Clinics" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/server-error", label: "If the desk stalls" },
];

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link className="brand" href={href}>
      <span className="mark-dot" aria-hidden>
        R
      </span>
      <strong>Return Day</strong>
    </Link>
  );
}

export async function SiteHeader({ user }: { user: SessionUser | null }) {
  return (
    <header className="mast">
      <div className="mast-row">
        <Brand />
        <nav className="mast-nav" aria-label="Public">
          {PUBLIC.map((item) => (
            <Link key={item.href} className="mast-tab" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeToggle />
          {user ? (
            <>
              <Link className="btn" href="/desk">
                Open field
              </Link>
              <form action={logout}>
                <button className="btn btn-ghost" type="submit">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost" href="/login">
                Sign in
              </Link>
              <Link className="btn" href="/register">
                Open a field
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ email }: { email: string }) {
  return (
    <footer className="site-footer">
      <div className="footer-row">
        <div>
          <strong>Return Day</strong>
          <p className="muted">Activity name, clinic date, whole-day count.</p>
          <p className="muted">
            <a href={`mailto:${email}`}>{email}</a>
          </p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          {FOOTER.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

function current(path: string, href: string, exact = false) {
  if (exact) return path === href;
  return path === href || path.startsWith(`${href}/`);
}

export async function DeskShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const path = (await headers()).get("x-pathname") || "";
  const links = [
    { href: "/desk", label: "Field", exact: true },
    { href: "/desk/marks", label: "Marks" },
    { href: "/desk/board", label: "Board" },
    { href: "/desk/filings", label: "Filings" },
    { href: "/desk/notices", label: "Notices" },
    { href: "/desk/export", label: "Export" },
    { href: "/desk/guide", label: "Guide" },
    { href: "/desk/profile", label: "Profile" },
    { href: "/desk/settings", label: "Settings" },
  ];
  return (
    <div className="desk">
      <aside className="spine">
        <Brand href="/desk" />
        <p className="muted" style={{ color: "#d5dfcc" }}>
          {user.name}
          <br />
          {user.role}
        </p>
        <nav aria-label="Field">
          {links.map((item) => (
            <Link
              key={item.href}
              className="nav-link"
              href={item.href}
              aria-current={current(path, item.href, item.exact) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="stack" style={{ marginTop: "1rem" }}>
          <ThemeToggle />
          {user.role !== "USER" ? (
            <Link className="btn btn-ghost" href="/admin">
              Admin desk
            </Link>
          ) : null}
          <form action={logout}>
            <button className="btn" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="face">
        <div className="face-pad">{children}</div>
      </div>
    </div>
  );
}

export async function AdminShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const path = (await headers()).get("x-pathname") || "";
  const links = [
    { href: "/admin", label: "Overview", exact: true },
    { href: "/admin/marks", label: "Marks" },
    { href: "/admin/users", label: "People" },
    { href: "/admin/roles", label: "Roles" },
    { href: "/admin/permissions", label: "Permissions" },
    { href: "/admin/jobs", label: "Jobs" },
    { href: "/admin/audit", label: "Audit" },
    { href: "/admin/blog", label: "Journal" },
    { href: "/admin/contacts", label: "Messages" },
    { href: "/admin/testimonials", label: "Quotes" },
    { href: "/admin/pricing", label: "Prices" },
    { href: "/admin/media", label: "Media" },
    { href: "/admin/notices", label: "Notices" },
    { href: "/admin/export", label: "Export" },
    { href: "/admin/settings", label: "Settings" },
  ];
  return (
    <div className="desk">
      <aside className="spine">
        <Brand href="/admin" />
        <p className="muted" style={{ color: "#d5dfcc" }}>
          {user.name}
          <br />
          {user.role}
        </p>
        <nav aria-label="Admin">
          {links.map((item) => (
            <Link
              key={item.href}
              className="nav-link"
              href={item.href}
              aria-current={current(path, item.href, item.exact) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="stack" style={{ marginTop: "1rem" }}>
          <ThemeToggle />
          <Link className="btn btn-ghost" href="/desk">
            Member field
          </Link>
          <form action={logout}>
            <button className="btn" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="face">
        <div className="band">
          <strong>Return Day admin</strong>
          <span>CLEAR_DAY counts whole days and files the clinic sentence.</span>
        </div>
        <div className="face-pad">{children}</div>
      </div>
    </div>
  );
}
