import Link from 'next/link';
import {ArrowRight,WashingMachine} from 'lucide-react';
export default function NotFound(){return <main className="lm-wrap lm-empty-page"><span className="lm-icon"><WashingMachine/></span><span className="lm-eyebrow">ERROR 404</span><h1>This page took a spin.</h1><p>We couldn't find the page you were looking for.</p><Link href="/" className="lm-btn">Back to home <ArrowRight size={18}/></Link></main>}
