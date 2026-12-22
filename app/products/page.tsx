import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUpRight,
  BookOpenCheck,
  ChartNoAxesCombined,
  CheckCircle2,
  Footprints,
  Layers3,
  Search,
  ShieldCheck,
  Target,
  WalletCards,
} from 'lucide-react';

export const metadata = {
  title: 'CapitalSense Products | Plan, Practise and Research',
  description: 'Explore Paisaan, Stride and BhavCheck, three connected CapitalSense products for financial planning, investing practice and market research.',
};

const products = [
  {
    number: '01',
    name: 'Paisaan',
    tone: 'paisaan',
    eyebrow: 'PLAN YOUR FINANCIAL LIFE',
    headline: 'Turn money questions into a plan you can inspect.',
    description: 'Work through goals, savings, portfolios and higher-stakes choices in plain language, with the assumptions kept visible.',
    useWhen: 'You have a financial goal, a portfolio question or a decision that needs structure before action.',
    firstStep: 'Start with a goal, portfolio or decision.',
    role: 'Paisaan connects the numbers to the life decision behind them.',
    href: '/paisaan/',
    action: 'Plan with Paisaan',
    logo: '/brand/paisaan-logo.svg',
    icon: Target,
    features: [
      { icon: Target, title: 'Plan a goal', copy: 'Turn an amount and timeframe into a savings path you can examine.' },
      { icon: WalletCards, title: 'Understand what you own', copy: 'Review holdings, concentration and gaps without hiding the assumptions.' },
      { icon: Layers3, title: 'Frame a decision', copy: 'Compare important choices through consistent criteria and plain-language context.' },
    ],
  },
  {
    number: '02',
    name: 'Stride',
    tone: 'stride',
    eyebrow: 'BUILD YOUR INVESTING PRACTICE',
    headline: 'Make learning and consistency easier to keep.',
    description: 'Reflect, learn, research and track your journey in a more engaging, social experience without turning money into a flex.',
    useWhen: 'You want to learn, build a repeatable habit and make progress feel tangible without performance theatre.',
    firstStep: 'Start with your investing vibe check.',
    role: 'Stride turns intention into a practice you can return to.',
    href: '/stride/',
    action: 'Move with Stride',
    logo: '/brand/stride-logo.svg',
    icon: Footprints,
    features: [
      { icon: CheckCircle2, title: 'Know your starting point', copy: 'Use a short check-in to reflect on your preferences, confidence and context.' },
      { icon: BookOpenCheck, title: 'Learn through action', copy: 'Research funds, revisit practical lessons and keep the reasoning close.' },
      { icon: Footprints, title: 'Track the journey', copy: 'Save private moments and share progress only when it adds meaning.' },
    ],
  },
  {
    number: '03',
    name: 'BhavCheck',
    tone: 'bhavcheck',
    eyebrow: 'RESEARCH MARKETS WITH CONTEXT',
    headline: 'Look beyond the price and investigate the evidence.',
    description: 'Read the market environment, discover leadership and examine companies with visible data, sources and freshness.',
    useWhen: 'A stock, sector or market move has your attention and you want evidence before forming a view.',
    firstStep: 'Start with the market, a screen or a company.',
    role: 'BhavCheck narrows noise into questions worth researching.',
    href: '/bhavcheck/',
    action: 'Research with BhavCheck',
    logo: '/brand/bhavcheck-logo.svg',
    icon: ChartNoAxesCombined,
    features: [
      { icon: ChartNoAxesCombined, title: 'Read the environment', copy: 'See market structure, breadth and alignment before focusing on a ticker.' },
      { icon: Search, title: 'Find leadership', copy: 'Explore sectors, relative strength and screens to focus your attention.' },
      { icon: ShieldCheck, title: 'Inspect the evidence', copy: 'Examine companies with visible sources, data freshness and clear limits.' },
    ],
  },
];

export default function Products() {
  return (
    <main className="inner-page page-products products-revamp">
      <div className="container">
        <header className="products-revamp-hero">
          <span className="eyebrow">THE CAPITALSENSE ECOSYSTEM</span>
          <h1>One financial life.<br /><em>Three connected ways to move forward.</em></h1>
          <p className="page-lead">Plan your financial life, build a better investing practice and research markets with context. Start with the question that matters today, then move between products as that question changes.</p>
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
            <span className="eyebrow">ONE SYSTEM, NOT THREE SILOS</span>
            <h2 id="system-map-title">Your context stays central.</h2>
          </div>
          <p>Paisaan helps frame the financial decision. Stride helps you build the habits and understanding to keep going. BhavCheck helps investigate the market evidence. None of them asks you to hand over your judgement.</p>
        </section>

        <div className="products-revamp-list">
          {products.map(({ number, name, tone, eyebrow, headline, description, useWhen, firstStep, role, href, action, logo, icon: Icon, features }) => (
            <section id={name.toLowerCase()} className={`product-detail ${tone}`} aria-labelledby={`${tone}-title`} key={name}>
              <div className="product-detail-topline">
                <span>{number} / 03</span>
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
