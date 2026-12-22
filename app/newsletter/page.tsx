import type { Metadata } from 'next';
import Link from 'next/link';
import { NewsletterPreference } from '@/components/newsletter-preference';

export const metadata: Metadata = {
  title: 'CapitalSense Brief',
  description: 'A practical newsletter about financial decisions, investor behaviour, planning and market research from CapitalSense.',
  alternates: { canonical: 'https://capitalsense.trade/newsletter/' },
};

export default function NewsletterPage() {
  return <main className="inner-page page-newsletter"><div className="container">
    <span className="eyebrow">THE CAPITALSENSE BRIEF</span>
    <h1>One useful idea.<br /><em>One clearer decision.</em></h1>
    <p className="page-lead">A compact note about planning, investing behaviour and market evidence. Written to improve the next decision, not to fill your inbox.</p>
    <NewsletterPreference />
    <section className="newsletter-principles" aria-label="What subscribers receive">
      <article><span>01</span><h2>What changed</h2><p>The market, rule or behaviour worth noticing, without turning every movement into breaking news.</p></article>
      <article><span>02</span><h2>Why it matters</h2><p>The decision context, assumptions and limitations that a headline usually leaves out.</p></article>
      <article><span>03</span><h2>What to check</h2><p>One practical question or action that helps you decide for yourself.</p></article>
    </section>
    <section className="inner-block"><h2>Read before you subscribe</h2><p>CapitalSense Brief is general investor education. It is not personalised investment advice, a stock tip or a promise of returns. Every email includes a one-click unsubscribe link.</p><Link className="text-link" href="/insights">Read CapitalSense Insights</Link></section>
  </div></main>;
}
