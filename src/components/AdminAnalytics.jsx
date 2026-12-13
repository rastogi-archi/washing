"use client";
import { useState } from "react";
import { today } from "@/lib/laundryRules";
import { summarizeBookings } from "@/lib/laundryAnalytics";
function Bars({ items, label, value }) {
  const max = Math.max(1, ...items.map((x) => x[value]));
  return (
    <div className="lm-chart">
      {items.map((x) => (
        <div className="lm-chart-row" key={x[label]}>
          <small>{x[label]}</small>
          <div className="lm-chart-track">
            <div style={{ width: `${(x[value] / max) * 100}%` }} />
          </div>
          <strong>{x[value]}</strong>
        </div>
      ))}
    </div>
  );
}
export default function AdminAnalytics({ bookings, now }) {
  const [days, setDays] = useState(7);
  const a = summarizeBookings(bookings, days, today(), now);
  const peak = [...a.byHour].sort((x, y) => y.count - x.count)[0];
  return (
    <section className="lm-card lm-panel">
      <div className="lm-actions">
        <h2 className="lm-subheading">Advanced analytics</h2>
        <select
          aria-label="Analytics period"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
        >
          <option value={7}>Last 7 complete days</option>
          <option value={30}>Last 30 complete days</option>
        </select>
      </div>
      <div className="lm-three">
        {[
          ["Reservations", a.total],
          ["Cancelled", a.cancelled],
          [
            "Check-in rate",
            a.reserved ? `${Math.round((a.checked / a.reserved) * 100)}%` : "—",
          ],
        ].map(([label, n]) => (
          <div className="lm-card lm-stat" key={label}>
            <small>{label}</small>
            <strong>{n}</strong>
          </div>
        ))}
      </div>
      <div className="lm-analytics-grid">
        <div>
          <h3>Daily reserved slots</h3>
          <Bars items={a.byDay} label="date" value="count" />
        </div>
        <div>
          <h3>Booking start hours</h3>
          <p>Peak: {peak.count ? peak.hour : "No reservations"}</p>
          <Bars items={a.byHour} label="hour" value="count" />
        </div>
      </div>
      <h3>Scheduled machine utilization</h3>
      {a.byMachine.map((m) => (
        <div key={m.number}>
          <p>
            Machine {m.number}: {m.hours} reserved hours · {m.utilization}%
          </p>
          <progress
            aria-label={`Machine ${m.number} utilization`}
            value={m.utilization}
            max={100}
          />
        </div>
      ))}
      <small>
        Utilization uses 15 scheduled hours per machine/day, including
        maintenance downtime. Reservations are not actual cycle telemetry. Today
        is excluded.
      </small>
    </section>
  );
}
