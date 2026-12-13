"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  WashingMachine,
  ChevronDown,
  LogOut,
  UserRound,
} from "lucide-react";
import toast from "react-hot-toast";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "./AuthProvider";
const links = [
  ["Home", "/"],
  ["Machines", "/machines"],
  ["My bookings", "/dashboard"],
  ["About", "/about"],
  ["Contact", "/contact"],
  ["Admin", "/admin"],
];
export default function Navbar() {
  const [open, setOpen] = useState(false),
    [profile, setProfile] = useState(false),
    [busy, setBusy] = useState(false);
  const { status, user, refresh, clear } = useAuth();
  const path = usePathname(),
    router = useRouter(),
    account = useRef(null);
  const close = () => {
    setOpen(false);
    setProfile(false);
  };
  useEffect(() => {
    close();
  }, [path]);
  useEffect(() => {
    const outside = (e) => {
      if (!account.current?.contains(e.target)) setProfile(false);
    };
    const escape = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  async function logout() {
    setBusy(true);
    try {
      const r = await fetch("/api/laundry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      if (r.status !== 401) {
        const j = await r.json();
        if (!r.ok || !j.success) throw Error(j.message || "Logout failed");
      }
      clear();
      close();
      router.replace("/login");
      router.refresh();
      toast.success("Signed out");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }
  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "U";
  return (
    <header className="lm-header">
      <nav className="lm-nav" aria-label="Main navigation">
        <Link className="lm-brand" href="/" onClick={close}>
          <span className="lm-logo">
            <WashingMachine size={23} />
          </span>
          Laundry<span>Mate</span>
        </Link>
        <button
          className="lm-menu"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <div className={`lm-navlinks ${open ? "is-open" : ""}`}>
          {links
            .filter(([, url]) => url !== "/admin" || user?.role === "admin")
            .map(([label, url]) => (
              <Link
                key={url}
                href={url}
                aria-current={path === url ? "page" : undefined}
                onClick={close}
              >
                {label}
              </Link>
            ))}
          <ThemeToggle />
          {status === "authenticated" ? (
            <div className="lm-account" ref={account}>
              <button
                className="lm-profile-trigger"
                aria-expanded={profile}
                aria-controls="lm-profile-panel"
                onClick={() => setProfile(!profile)}
              >
                <span className="lm-avatar">
                  {user.avatar ? <img src={user.avatar} alt="" /> : initials}
                </span>
                <span className="lm-profile-name">{user.name}</span>
                <ChevronDown size={15} />
              </button>
              {profile && (
                <div className="lm-profile-panel" id="lm-profile-panel">
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                  <small className="lm-role">
                    {user.role === "admin" ? "Administrator" : "Student"}
                  </small>
                  <Link href="/profile" onClick={close}>
                    <UserRound size={17} /> Edit profile
                  </Link>
                  <button onClick={logout} disabled={busy}>
                    <LogOut size={17} />
                    {busy ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              )}
            </div>
          ) : status === "guest" ? (
            <Link className="lm-login-link" href="/login" onClick={close}>
              Sign in
            </Link>
          ) : status === "error" ? (
            <button className="lm-textlink" onClick={refresh}>
              Retry account
            </button>
          ) : (
            <span className="lm-account-loading" role="status">
              Checking account…
            </span>
          )}
        </div>
      </nav>
    </header>
  );
}
