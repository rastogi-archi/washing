import Link from "next/link";
import { WashingMachine } from "lucide-react";
export default function Footer() {
  return (
    <footer className="lm-footer">
      <div className="lm-wrap lm-footer-grid">
        <div>
          <Link href="/" className="lm-brand">
            <span className="lm-logo">
              <WashingMachine size={22} />
            </span>
            Laundry<span>Mate</span>
          </Link>
          <p>Making shared laundry simpler, fairer and more convenient.</p>
        </div>
        <div>
          <h3>Explore</h3>
          <Link href="/machines">Machine availability</Link>
          <Link href="/dashboard">My bookings</Link>
          <Link href="/about">About LaundryMate</Link>
        </div>
        <div>
          <h3>Support</h3>
          <Link href="/contact">Contact us</Link>
          <Link href="/login">Student account</Link>
          <Link href="/admin">Admin portal</Link>
        </div>
      </div>
      <div className="lm-wrap lm-footer-bottom">
        © {new Date().getFullYear()} LaundryMate{" "}
        <span>Designed for a better hostel experience.</span>
      </div>
    </footer>
  );
}
