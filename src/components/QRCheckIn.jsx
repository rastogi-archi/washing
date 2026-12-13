"use client";
import { useEffect, useRef, useState } from "react";
export default function QRCheckIn({ onCheckIn }) {
  const [open, setOpen] = useState(false),
    [code, setCode] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const target = useRef(null);
  useEffect(() => {
    if (!open) return;
    let scanner,
      disposed = false;
    async function start() {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (disposed) return;
        scanner = new Html5Qrcode(target.current.id);
        await scanner.start(
          { facingMode: "environment" },
          { fps: 8, qrbox: 220 },
          (value) => {
            if (!disposed) {
              setCode(value);
              setOpen(false);
            }
          },
          () => {},
        );
        if (disposed && scanner.isScanning) await scanner.stop();
      } catch (e) {
        if (!disposed) {
          setMessage("Camera unavailable. Enter the printed code below.");
          setOpen(false);
        }
      }
    }
    start();
    return () => {
      disposed = true;
      if (scanner?.isScanning) scanner.stop().catch(() => {});
    };
  }, [open]);
  return (
    <section className="lm-card lm-panel">
      <h3>QR machine check-in</h3>
      <p>
        Scan the QR attached to your reserved machine during your active slot.
      </p>
      <button
        className="lm-btn"
        type="button"
        onClick={() => {
          setMessage("");
          setOpen(!open);
        }}
      >
        {open ? "Close camera" : "Scan machine QR"}
      </button>
      <div id="lm-qr-camera" ref={target} hidden={!open} />
      <form
        className="lm-panel"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            if (await onCheckIn(code)) {
              setCode("");
              setMessage("Check-in confirmed.");
            } else setMessage("Check-in failed. Check your slot and QR.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Machine code
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Scan or enter printed code"
          />
        </label>
        <button className="lm-btn" disabled={busy}>
          {busy ? "Checking…" : "Confirm check-in"}
        </button>
      </form>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
