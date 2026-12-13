"use client";
import { useEffect, useState } from "react";
export default function AdminQR() {
  const [codes, setCodes] = useState([]),
    [images, setImages] = useState({}),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  async function load() {
    try {
      const r = await fetch("/api/laundry?action=qrCodes", {
        cache: "no-store",
      });
      const j = await r.json();
      if (!r.ok || !j.success) throw Error(j.message);
      const QR = await import("qrcode");
      const result = await Promise.all(
        j.codes.map(async (c) => [
          c.number,
          await QR.toDataURL(c.code, { width: 320, margin: 3 }),
        ]),
      );
      setCodes(j.codes);
      setImages(Object.fromEntries(result));
    } catch (e) {
      setMessage(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function generate(number) {
    if (
      codes.some((c) => c.number === number) &&
      !window.confirm(
        "Replace this QR? The previous printed code will stop working.",
      )
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/laundry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generateQr", machineNumber: number }),
      });
      const j = await r.json();
      if (!r.ok || !j.success) throw Error(j.message);
      await load();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="lm-card lm-panel">
      <h2 className="lm-subheading">Machine QR labels</h2>
      <p>
        Download and attach a label to each machine. Replacing a label
        invalidates the old code.
      </p>
      {message && <p role="alert">{message}</p>}
      <div className="lm-three">
        {["1", "2", "3"].map((n) => (
          <div className="lm-card lm-panel" key={n}>
            <h3>Machine {n}</h3>
            {images[n] && (
              <>
                <img
                  className="lm-qr-image"
                  src={images[n]}
                  alt={`Machine ${n} check-in QR`}
                />
                <a
                  className="lm-textlink"
                  href={images[n]}
                  download={`LaundryMate-machine-${n}.png`}
                >
                  Download QR
                </a>
                <small className="lm-qr-code">
                  {codes.find((c) => c.number === n)?.code}
                </small>
              </>
            )}
            <button
              className="lm-btn"
              disabled={busy}
              onClick={() => generate(n)}
            >
              {images[n] ? "Replace QR" : "Generate QR"}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
