"use client";
import { at } from "@/lib/laundryRules";
export default function LaundryCountdown({ booking, now }) {
  const start = +at(booking.date, booking.startTime),
    end = +at(booking.date, booking.endTime);
  const left = Math.max(0, Math.ceil((end - now) / 1000)),
    progress = Math.min(
      100,
      Math.max(0, ((now - start) / (end - start)) * 100),
    );
  const clock = [
    Math.floor(left / 3600),
    Math.floor((left % 3600) / 60),
    left % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return (
    <div className="lm-countdown">
      <div className="lm-ring" style={{ "--progress": `${progress}%` }}>
        <div>
          <strong>{clock}</strong>
          <small>remaining</small>
        </div>
      </div>
      <div>
        <strong>
          {booking.checkedInAt ? "Checked in" : "Awaiting check-in"}
        </strong>
        <p>Reserved slot countdown (not machine telemetry)</p>
        <progress aria-label="Elapsed reservation" value={progress} max={100} />
      </div>
    </div>
  );
}
