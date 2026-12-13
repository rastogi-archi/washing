import LaundryArt from "./LaundryArt";
import Link from "next/link";
import { Clock, Bell, ShieldCheck, ArrowRight } from "lucide-react";
const items = [
  [Clock, "Smart scheduling", "Reserve ahead and avoid scheduling conflicts."],
  [
    Bell,
    "Stay informed",
    "Get booking updates and scheduled session reminders.",
  ],
  [
    ShieldCheck,
    "Fair for everyone",
    "Booking limits help students share machines responsibly.",
  ],
];
export default function WhyChoose() {
  return (
    <section className="lm-wrap lm-section">
      <div className="lm-benefits">
        <div>
          <span className="lm-eyebrow">MADE FOR HOSTEL LIFE</span>
          <h2>
            One less thing
            <br />
            to worry about.
          </h2>
          <p>
            A little more organization makes a big difference in shared spaces.
          </p>
          <LaundryArt />
          <Link className="lm-btn" href="/login">
            Get started <ArrowRight size={17} />
          </Link>
        </div>
        <div className="lm-benefit-list">
          {items.map(([Icon, title, desc]) => (
            <article key={title}>
              <span className="lm-icon">
                <Icon />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
