import Link from "next/link";
import {
  CalendarDays,
  WashingMachine,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
const steps = [
  [
    CalendarDays,
    "Pick your time",
    "Browse available sessions and choose a time that works for you.",
  ],
  [
    WashingMachine,
    "Reserve a machine",
    "Book a free slot or join the waiting list for a reserved one.",
  ],
  [
    CheckCircle2,
    "Make laundry happen",
    "Track your booking, manage changes and receive updates.",
  ],
];
export default function About() {
  return (
    <section className="lm-wrap lm-section">
      <div className="lm-section-head">
        <span className="lm-eyebrow">HOW IT WORKS</span>
        <h2>Fresh clothes in three easy steps.</h2>
        <p>Built around your schedule, not the other way around.</p>
      </div>
      <div className="lm-three">
        {steps.map(([Icon, title, desc], i) => (
          <article className="lm-card lm-step" key={title}>
            <span className="lm-icon">
              <Icon />
            </span>
            <span className="lm-step-no">0{i + 1}</span>
            <h3>{title}</h3>
            <p>{desc}</p>
          </article>
        ))}
      </div>
      <div className="lm-center">
        <Link className="lm-textlink" href="/machines">
          Find your next slot <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}

