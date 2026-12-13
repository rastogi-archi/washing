"use client";
import LaundryArt from "./LaundryArt";
import { useState } from "react";
import toast from "react-hot-toast";
import { MessageCircle, Send, HelpCircle } from "lucide-react";
import Link from "next/link";
export default function ContactUs() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);
    setError("");
    try {
      const body = Object.fromEntries(new FormData(form));
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.success)
        throw Error(data.message || "Could not send message");
      toast.success("Message sent");
      form.reset();
    } catch (e) {
      setError(e.message);
      toast.error("Could not send message");
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="lm-wrap lm-section">
      <div className="lm-contact-grid">
        <div>
          <span className="lm-eyebrow">WE ARE HERE TO HELP</span>
          <h1>
            Let's talk
            <br />
            laundry.
          </h1>
          <p className="lm-lead">
            Have a question, suggestion or need a hand? Send us a message.
          </p>
          <LaundryArt variant="support" />
          <div className="lm-card lm-contact-note">
            <span className="lm-icon">
              <MessageCircle />
            </span>
            <h3>General enquiries</h3>
            <p>Use the form to get in touch about LaundryMate.</p>
          </div>
          <div className="lm-card lm-contact-note">
            <span className="lm-icon">
              <HelpCircle />
            </span>
            <h3>Machine problem?</h3>
            <p>
              Report an issue directly from your{" "}
              <Link className="lm-textlink" href="/dashboard">
                student dashboard.
              </Link>
            </p>
          </div>
        </div>
        <form className="lm-card lm-form" onSubmit={send}>
          <h2>Send a message</h2>
          <p>Tell us how we can help.</p>
          <label>
            Your name
            <input
              name="name"
              autoComplete="name"
              placeholder="Full name"
              required
            />
          </label>
          <label>
            Email address
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </label>
          <label>
            Message
            <textarea
              name="message"
              rows={6}
              placeholder="How can we help?"
              required
            />
          </label>
          {error && (
            <p role="alert" className="lm-alert">
              {error}
            </p>
          )}
          <button className="lm-btn" disabled={loading}>
            {loading ? "Sending…" : "Send message"}
            <Send size={17} />
          </button>
        </form>
      </div>
    </main>
  );
}
