"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  ShieldCheck,
  WashingMachine,
} from "lucide-react";
export default function Hero() {
  const reduced = useReducedMotion();
  return (
    <section className="lm-hero lm-wrap">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
      >
        <span className="lm-eyebrow">
          <span className="lm-dot" /> YOUR CAMPUS LAUNDRY COMPANION
        </span>
        <h1>
          Less waiting.
          <br />
          More <em>living.</em>
        </h1>
        <p>
          Make laundry day the easiest part of hostel life. Find a free machine,
          reserve your time and get back to what matters.
        </p>
        <div className="lm-actions">
          <Link href="/book-machine" className="lm-btn">
            Reserve a machine <ArrowRight size={19} />
          </Link>
          <Link href="/machines" className="lm-btn lm-secondary">
            Explore availability
          </Link>
        </div>
        <div className="lm-hero-notes">
          <span>
            <ShieldCheck size={17} /> Fair access
          </span>
          <span>
            <Clock size={17} /> No queues
          </span>
          <span>
            <CalendarDays size={17} /> Easy scheduling
          </span>
        </div>
      </motion.div>
      <div
        className="lm-hero-art"
        aria-label="Illustration of laundry scheduling"
      >
        <div className="lm-art-label">LAUNDRY DAY, SIMPLIFIED.</div>
        <div className="lm-washer">
          <div className="lm-washer-top">
            <i />
            <i />
            <span>LM / 01</span>
          </div>
          <div className="lm-washer-door">
            <div className="lm-water" />
            <WashingMachine size={64} strokeWidth={1} />
          </div>
          <div className="lm-washer-bottom" />
        </div>
        <div className="lm-float lm-float-one">
          <CalendarDays />
          <div>
            <b>Your time, your slot</b>
            <small>Plan ahead in seconds</small>
          </div>
        </div>
        <div className="lm-float lm-float-two">
          <span className="lm-dot" />
          <div>
            <b>Stay in the loop</b>
            <small>Booking updates</small>
          </div>
        </div>
      </div>
    </section>
  );
}
