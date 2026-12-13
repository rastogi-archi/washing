"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import LaundryCountdown from "./LaundryCountdown";
import QRCheckIn from "./QRCheckIn";
import AdminQR from "./AdminQR";
import AdminAnalytics from "./AdminAnalytics";
import LaundryArt from "./LaundryArt";
import { motion, useReducedMotion } from "framer-motion";
import {
  WashingMachine,
  CalendarDays,
  Clock,
  ArrowRight,
  ShieldCheck,
  LogOut,
  Bell,
  Wrench,
} from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { today, at } from "@/lib/laundryRules";
const api = "/api/laundry";
async function readResponse(r) {
  if (!r.headers.get("content-type")?.includes("application/json")) {
    throw new Error(
      `Laundry API returned HTTP ${r.status} instead of JSON. Check src/app/api/laundry/route.js and the Next.js terminal.`,
    );
  }
  const j = await r.json();
  if (!r.ok || !j.success)
    throw Error(j.message || `Request failed (${r.status})`);
  return j;
}
async function get(action, date) {
  return readResponse(
    await fetch(
      `${api}?action=${action}${date ? "&date=" + encodeURIComponent(date) : ""}`,
      { cache: "no-store" },
    ),
  );
}
async function post(body) {
  return readResponse(
    await fetch(api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}
const panel = "lm-card lm-panel";
export default function LaundryPortal({ mode }) {
  const reduced = useReducedMotion();
  const auth = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (mode === "login" && auth.status === "authenticated")
      router.replace("/dashboard");
  }, [mode, auth.status, router]);
  const [date, setDate] = useState(today),
    [data, setData] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [register, setRegister] = useState(false),
    [form, setForm] = useState({
      name: "",
      email: "",
      password: "",
      message: "",
      machineNumber: "1",
    }),
    [reschedule, setReschedule] = useState(""),
    [now, setNow] = useState(Date.now());
  const load = useCallback(async () => {
    if (mode === "login") return;
    try {
      setData(await get(mode === "machines" ? "availability" : mode, date));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [mode, date]);
  useEffect(() => {
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, [load]);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  async function act(body) {
    setBusy(true);
    setError("");
    try {
      await post(body);
      toast.success("Success");
      if (body.action === "logout") {
        auth.clear();
      } else if (body.action === "login" || body.action === "register") {
        await auth.refresh();
      } else {
        await load();
      }
      return true;
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  const field = (name, type = "text") => (
    <Input
      aria-label={name}
      placeholder={
        name === "email"
          ? "you@example.com"
          : name === "password"
            ? "At least 8 characters"
            : name === "name"
              ? "Your full name"
              : "Describe the issue"
      }
      type={type}
      minLength={name === "password" ? 8 : undefined}
      autoComplete={
        name === "password"
          ? register
            ? "new-password"
            : "current-password"
          : name === "email"
            ? "email"
            : name === "name"
              ? "name"
              : undefined
      }
      value={form[name]}
      onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      required
    />
  );
  const bookingCard = (b) => (
    <div key={b._id} className={panel}>
      <div className="lm-machine-title">
        <span className="lm-icon">
          <WashingMachine size={22} />
        </span>
        <div>
          <h3>Machine {b.machineNumber}</h3>
          <small>{b.date}</small>
        </div>
      </div>
      <p>
        {b.startTime} – {b.endTime} ·{" "}
        {b.status === "booked" && at(b.date, b.endTime) <= now
          ? "completed"
          : b.status}
      </p>
      {b.status === "booked" &&
        at(b.date, b.startTime) <= now &&
        at(b.date, b.endTime) > now && (
          <LaundryCountdown booking={b} now={now} />
        )}
      {mode === "dashboard" &&
        b.status === "booked" &&
        at(b.date, b.startTime) > now && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => {
                if (window.confirm("Cancel this reservation?"))
                  act({ action: "cancel", bookingId: b._id });
              }}
            >
              Cancel
            </Button>
            <Link className="underline" href={`/machines?reschedule=${b._id}`}>
              Reschedule
            </Link>
          </div>
        )}
    </div>
  );
  useEffect(() => {
    if (mode === "machines")
      setReschedule(
        new URLSearchParams(window.location.search).get("reschedule") || "",
      );
  }, [mode]);
  if (
    mode === "login" &&
    (auth.status === "loading" || auth.status === "authenticated")
  )
    return (
      <main className="lm-wrap lm-portal lm-loading" role="status">
        {auth.status === "authenticated"
          ? "Opening your dashboard…"
          : "Checking account…"}
      </main>
    );
  return (
    <main className={`lm-portal lm-${mode}`}>
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="lm-wrap lm-portal-inner"
      >
        {mode === "login" ? (
          <div className="lm-auth-grid">
            <aside className="lm-auth-art">
              <span className="lm-eyebrow">YOUR LAUNDRY, YOUR TIME</span>
              <LaundryArt variant="wash" />
              <h2>
                A fresh start.
                <br />
                Every laundry day.
              </h2>
              <p>
                Manage reservations, discover available machines and stay on top
                of your schedule.
              </p>
              <span>
                <ShieldCheck size={19} /> Student account access
              </span>
            </aside>
            <form
              className="lm-card lm-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await act({
                    action: register ? "register" : "login",
                    ...form,
                  })
                )
                  router.replace("/dashboard");
              }}
            >
              <span className="lm-eyebrow">STUDENT PORTAL</span>
              <h1>{register ? "Create your account" : "Welcome back."}</h1>
              <p>
                {register
                  ? "Get started with smarter laundry scheduling."
                  : "Sign in to manage your laundry bookings."}
              </p>
              {register && <label>Full name{field("name")}</label>}
              <label>Email address{field("email", "email")}</label>
              <label>Password{field("password", "password")}</label>
              {error && (
                <p role="alert" className="lm-alert">
                  {error}
                </p>
              )}
              <button className="lm-btn" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : register
                    ? "Create account"
                    : "Sign in"}
                <ArrowRight size={18} />
              </button>
              <button
                type="button"
                className="lm-textlink"
                onClick={() => {
                  setRegister(!register);
                  setError("");
                }}
              >
                {register
                  ? "Already registered? Sign in"
                  : "New to LaundryMate? Create an account"}
              </button>
            </form>
          </div>
        ) : (
          <>
            <header className="lm-portal-heading">
              <div>
                <span className="lm-eyebrow">
                  {mode === "admin"
                    ? "MANAGEMENT CONSOLE"
                    : mode === "dashboard"
                      ? "STUDENT WORKSPACE"
                      : "RESERVATIONS"}
                </span>
                <h1>
                  {
                    {
                      machines: "Find your laundry slot.",
                      dashboard: "My laundry.",
                      admin: "Admin overview.",
                    }[mode]
                  }
                </h1>
                <p>
                  {
                    {
                      machines:
                        "Choose a date and reserve a machine that fits your day.",
                      dashboard:
                        "Manage your reservations, updates and machine reports.",
                      admin:
                        "Monitor reservations, machine health and student reports.",
                    }[mode]
                  }
                </p>
              </div>
              {mode === "machines" && (
                <span className="lm-live">
                  <span className="lm-dot" /> Refreshes every 15s
                </span>
              )}
            </header>
            {error && (
              <div role="alert" className="lm-alert">
                {error}{" "}
                <button className="lm-textlink" onClick={load}>
                  Try again
                </button>
                {/login/i.test(error) && auth.status !== "authenticated" && (
                  <Link className="lm-textlink" href="/login">
                    Sign in
                  </Link>
                )}
              </div>
            )}
            {!data && !error && (
              <div className="lm-card lm-loading" role="status">
                Loading your laundry workspace…
              </div>
            )}
          </>
        )}
        {mode === "machines" && (
          <>
            <div className="lm-card lm-datebar">
              <div>
                <CalendarDays size={22} />
                <div>
                  <h3>Booking date</h3>
                  <small>60-minute sessions · 7 AM – 10 PM</small>
                </div>
              </div>
              <Input
                type="date"
                aria-label="Booking date"
                min={today()}
                value={date}
                onChange={(e) => {
                  if (e.target.value) setDate(e.target.value);
                }}
              />
            </div>
            {reschedule && (
              <p>
                Choose a replacement slot. Your old booking is retained if the
                change fails.
              </p>
            )}
            <div className="lm-legend">
              <span>
                <i /> Available
              </span>
              <span>
                <i /> Reserved / waitlist
              </span>
              <span>Times in IST</span>
            </div>
            {data?.machines
              .filter((m) => !m.maintenance)
              .some((m) => m.slots.some((s) => s.available)) && (
              <div className="lm-suggestion">
                <span>Recommended slot</span>{" "}
                {(() => {
                  const options = data.machines
                    .filter((m) => !m.maintenance)
                    .flatMap((m) =>
                      m.slots
                        .filter((s) => s.available)
                        .map((s) => ({
                          ...s,
                          number: m.number,
                          free: m.slots.filter((x) => x.available).length,
                        })),
                    )
                    .sort(
                      (a, b) =>
                        a.startTime.localeCompare(b.startTime) ||
                        b.free - a.free,
                    );
                  return `Machine ${options[0].number} at ${options[0].startTime}`;
                })()}
              </div>
            )}
            <div className="lm-machine-grid">
              {data?.machines.map((m) => (
                <section key={m.number} className={panel}>
                  <div className="lm-machine-title">
                    <LaundryArt variant="machine" />
                    <div>
                      <h3>Machine {m.number}</h3>
                      <small>Hostel laundry</small>
                    </div>
                  </div>
                  <p
                    className={`lm-status ${m.maintenance ? "lm-status-warn" : m.occupied ? "lm-status-warn" : ""}`}
                  >
                    {m.maintenance
                      ? "Maintenance"
                      : m.occupied
                        ? "Reserved session in progress"
                        : "No current reservation"}
                  </p>
                  {!m.maintenance && (
                    <div className="lm-slots">
                      {m.slots
                        .filter((s) => at(date, s.startTime) > now)
                        .map((s) => (
                          <button
                            key={s.startTime}
                            disabled={busy}
                            className={`lm-slot ${s.available ? "lm-slot-free" : "lm-slot-taken"}`}
                            title={
                              s.available
                                ? "Reserve this slot"
                                : "Join waiting list"
                            }
                            onClick={async () => {
                              if (
                                (await act({
                                  action: s.available
                                    ? reschedule
                                      ? "reschedule"
                                      : "book"
                                    : "wait",
                                  bookingId: reschedule,
                                  machineNumber: m.number,
                                  date,
                                  startTime: s.startTime,
                                  endTime: s.endTime,
                                })) &&
                                s.available
                              )
                                setReschedule("");
                            }}
                          >
                            {s.startTime}–{s.endTime}
                            <small>
                              {s.available ? "Book slot" : "Join waitlist"}
                            </small>
                          </button>
                        ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          </>
        )}
        {mode === "dashboard" && data && (
          <>
            <div className="lm-actions">
              <Link href="/machines" className="lm-btn">
                Book a machine <ArrowRight size={17} />
              </Link>
              <Button
                disabled={busy}
                onClick={async () => {
                  if (await act({ action: "logout" })) router.replace("/login");
                }}
              >
                Logout
              </Button>
            </div>
            <div className="lm-three">
              {[
                [
                  "Upcoming",
                  data.bookings.filter(
                    (b) => b.status === "booked" && at(b.date, b.endTime) > now,
                  ).length,
                ],
                [
                  "Completed",
                  data.bookings.filter(
                    (b) =>
                      b.status === "booked" && at(b.date, b.endTime) <= now,
                  ).length,
                ],
                ["Unread updates", data.notices.filter((n) => !n.read).length],
              ].map(([label, count]) => (
                <div className="lm-card lm-stat" key={label}>
                  <small>{label}</small>
                  <strong>{count}</strong>
                </div>
              ))}
            </div>
            <QRCheckIn onCheckIn={(code) => act({ action: "checkIn", code })} />
            <h2 className="lm-subheading">Your bookings</h2>
            {data.bookings.length === 0 && (
              <div className="lm-card lm-empty">
                <CalendarDays />
                <h3>No bookings yet</h3>
                <p>Your reservations will appear here.</p>
                <Link href="/machines" className="lm-btn">
                  Find a slot
                </Link>
              </div>
            )}
            <div className="grid gap-3 md:grid-cols-2">
              {data.bookings.map(bookingCard)}
            </div>
            <h2 className="lm-subheading">Notifications</h2>
            <Button disabled={busy} onClick={() => act({ action: "read" })}>
              Mark all read
            </Button>
            {!data.notices.length && (
              <p className="lm-muted">You are all caught up.</p>
            )}
            {data.notices.map((n) => (
              <p key={n._id} className={panel}>
                {!n.read ? "● " : ""}
                {n.message}
              </p>
            ))}
            <h2 className="lm-subheading">Waiting list</h2>
            {!data.waiting.length && (
              <p className="lm-muted">No waiting list entries.</p>
            )}
            {data.waiting.map((w) => (
              <p className={panel} key={w._id}>
                {w.date} · Machine {w.machineNumber} · {w.startTime} ·{" "}
                {w.status}
              </p>
            ))}
            <form
              className={panel}
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await act({
                    action: "complaint",
                    machineNumber: form.machineNumber,
                    message: form.message,
                  })
                )
                  setForm({ ...form, message: "" });
              }}
            >
              <h2 className="lm-subheading">Report a machine issue</h2>
              <select
                aria-label="Machine"
                value={form.machineNumber}
                onChange={(e) =>
                  setForm({ ...form, machineNumber: e.target.value })
                }
              >
                {["1", "2", "3"].map((n) => (
                  <option key={n} value={n}>
                    Machine {n}
                  </option>
                ))}
              </select>
              {field("message")}
              <Button disabled={busy}>Submit complaint</Button>
            </form>
            {data.complaints.map((c) => (
              <p className={panel} key={c._id}>
                {c.message} · {c.status}
              </p>
            ))}
          </>
        )}
        {mode === "admin" && data && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="lm-card lm-stat">
                <small>Total bookings</small>
                <strong>{data.stats.total}</strong>
              </div>
              <div className="lm-card lm-stat">
                <small>Cancelled</small>
                <strong>{data.stats.cancelled}</strong>
              </div>
            </div>
            <AdminAnalytics bookings={data.bookings} now={now} />
            <AdminQR />
            <h2 className="lm-subheading">Machine management</h2>
            {data.machines.map((m) => (
              <div className={panel} key={m.number}>
                Machine {m.number} · {m.maintenance ? "Maintenance" : "Enabled"}{" "}
                <Button
                  disabled={busy}
                  onClick={() => {
                    if (
                      m.maintenance ||
                      window.confirm(
                        "Disable machine and cancel current/future bookings?",
                      )
                    )
                      act({
                        action: "maintenance",
                        machineNumber: m.number,
                        maintenance: !m.maintenance,
                      });
                  }}
                >
                  {m.maintenance ? "Enable" : "Maintenance"}
                </Button>
              </div>
            ))}
            <h2 className="lm-subheading">Reservations by machine</h2>
            {data.stats.byMachine.map((m) => (
              <div className="lm-card lm-panel" key={m.number}>
                Machine {m.number}: {m.count}
                <div className="h-3 rounded bg-slate-200">
                  <div
                    className="h-3 rounded bg-teal-600"
                    style={{
                      width: `${(100 * m.count) / Math.max(1, ...data.stats.byMachine.map((x) => x.count))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
            <h2 className="lm-subheading">All bookings</h2>
            {data.bookings.map(bookingCard)}
            <h2 className="lm-subheading">Complaints</h2>
            {data.complaints.map((c) => (
              <div key={c._id} className={panel}>
                Machine {c.machineNumber}: {c.message} · {c.status}
                {c.status === "open" && (
                  <Button
                    disabled={busy}
                    onClick={() => act({ action: "resolve", id: c._id })}
                  >
                    Resolve
                  </Button>
                )}
              </div>
            ))}
          </>
        )}
      </motion.div>
    </main>
  );
}
