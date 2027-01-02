import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUpRight,
  BookOpenCheck,
  ChartNoAxesCombined,
  CheckCircle2,
  Footprints,
  Search,
  ShieldCheck,
} from 'lucide-react';

export const metadata = {
  title: 'CapitalSense Products | Goals and Evidence-Based Research',
  description: 'Build goals and habits with Stride. Research stocks, IPOs and mutual funds with BhavCheck.',
};

const products = [
  {
    number: '01',
    name: 'Stride',
    tone: 'stride',
    eyebrow: 'YOUR PRIVATE GOALS AND HABITS SPACE',
    headline: 'Give your goals a place to grow.',
    description: 'Set goals, check in on your habits and see your journey in one private space. Bucks explains your starting point in plain language.',
    useWhen: 'You want a clearer picture of your goals, a repeatable routine and a place to see your progress.',
    firstStep: 'Explore goals and your daily check-in.',
    role: 'Stride connects your goals and daily practice.',
    href: '/stride/',
    action: 'Move with Stride',
    logo: '/brand/stride-logo.svg',
    icon: Footprints,
    features: [
      { icon: CheckCircle2, title: 'Set a goal', copy: 'Give your plan an amount, a timeframe and a reason that matters to you.' },
      { icon: BookOpenCheck, title: 'Understand your starting point', copy: 'Use Bucks for a plain-language explanation of your saved goals and financial foundations.' },
      { icon: Footprints, title: 'Keep showing up', copy: 'Check in on habits and revisit your journey privately as life changes.' },
    ],
  },
  {
    number: '02',
    name: 'BhavCheck',
    tone: 'bhavcheck',
    eyebrow: 'RESEARCH MARKETS WITH CONTEXT',
    headline: 'Look beyond the price and investigate the evidence.',
    description: 'Investigate stocks, IPOs and mutual funds with dated facts, visible sources and side-by-side comparisons.',
    useWhen: 'A stock, IPO or fund has your attention and you want evidence before forming a view.',
    firstStep: 'Explore a stock, IPO or mutual fund.',
    role: 'BhavCheck narrows noise into questions worth researching.',
    href: '/bhavcheck/',
    action: 'Research with BhavCheck',
    logo: '/brand/bhavcheck-logo.svg',
    icon: ChartNoAxesCombined,
    features: [
      { icon: ChartNoAxesCombined, title: 'Read the environment', copy: 'See market structure, breadth and alignment before focusing on a ticker.' },
      { icon: Search, title: 'Explore more than stocks', copy: 'Open IPO evidence and mutual fund data alongside company research.' },
      { icon: ShieldCheck, title: 'Compare with context', copy: 'Place IPOs or funds side by side, with visible sources, dates and limits.' },
    ],
  },
];

export default function Products() {
  return (
    <main className="inner-page page-products products-revamp">
      <div className="container">
        <header className="products-revamp-hero">
          <span className="eyebrow">THE CAPITALSENSE ECOSYSTEM</span>
          <h1>One financial life.<br /><em>Two ways to explore it.</em></h1>
          <p className="page-lead">Give your goals and habits a private home, or research stocks, IPOs and mutual funds with evidence. Start with the question that matters today.</p>
          <nav className="products-revamp-jumps" aria-label="Choose a CapitalSense product">
            {products.map(({ name, eyebrow, icon: Icon }) => (
              <a href={`#${name.toLowerCase()}`} key={name}>
                <Icon size={19} aria-hidden="true" />
                <span><small>{eyebrow}</small><strong>{name}</strong></span>
                <ArrowDown size={16} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </header>

        <section className="products-system-map" aria-labelledby="system-map-title">
          <div>
            <span className="eyebrow">TWO COMPLEMENTARY TOOLS</span>
            <h2 id="system-map-title">Your context stays central.</h2>
          </div>
          <p>Use Stride to work on goals and habits. When an investment catches your eye, open BhavCheck to examine the evidence.</p>
        </section>

        <div className="products-revamp-list">
          {products.map(({ number, name, tone, eyebrow, headline, description, useWhen, firstStep, role, href, action, logo, icon: Icon, features }) => (
            <section id={name.toLowerCase()} className={`product-detail ${tone}`} aria-labelledby={`${tone}-title`} key={name}>
              <div className="product-detail-topline">
                <span>{number} / 02</span>
                <span><Icon size={18} aria-hidden="true" /> {eyebrow}</span>
              </div>

              <div className="product-detail-intro">
                <div className="product-detail-story">
                  <Image className="product-detail-logo" src={logo} alt={`${name} by CapitalSense`} width={460} height={96} unoptimized />
                  <h2 id={`${tone}-title`} className="sr-only">{name}</h2>
                  <h3>{headline}</h3>
                  <p>{description}</p>
                  <Link className="button product-detail-action" href={href}>{action} <ArrowUpRight size={17} aria-hidden="true" /></Link>
                </div>
                <aside className="product-detail-context">
                  <div><span>USE IT WHEN</span><p>{useWhen}</p></div>
                  <div><span>YOUR FIRST STEP</span><strong>{firstStep}</strong></div>
                  <div><span>ROLE IN THE ECOSYSTEM</span><p>{role}</p></div>
                </aside>
              </div>

              <div className="product-detail-features">
                {features.map(({ icon: FeatureIcon, title, copy }, index) => (
                  <article key={title}>
                    <div><span>0{index + 1}</span><FeatureIcon size={20} aria-hidden="true" /></div>
                    <h4>{title}</h4>
                    <p>{copy}</p>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="products-revamp-closing">
          <span className="eyebrow">THE SHARED STANDARD</span>
          <h2>Different tools.<br /><em>One standard for clarity.</em></h2>
          <p>Visible assumptions, useful context, honest limits and room for your own judgement. That is what makes each product part of CapitalSense.</p>
          <Link className="button primary" href="/">Return to CapitalSense <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </section>
      </div>
    </main>
  );
}
