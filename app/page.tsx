import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  ChartNoAxesCombined,
  CheckCircle2,
  Compass,
  Footprints,
  Layers3,
  MessageCircleMore,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { TopicMarquee } from '@/components/topic-marquee';
import { SectionHeading } from '@/components/section-heading';
import { WhatsAppCta } from '@/components/whatsapp-cta';
import { YouTubeStory } from '@/components/youtube-story';

export const metadata = {
  title: 'CapitalSense | Clarity before action',
  description: 'A connected financial clarity ecosystem for planning your money, building investing habits, researching markets and accessing human support when needed.',
  alternates: { canonical: '/' },
};

const frictions = [
  {
    icon: Sparkles,
    label: 'Attention pressure',
    title: 'Noise makes everything feel urgent.',
    description: 'Headlines, notifications and opinions keep changing the question before you have understood the first one.',
    bias: 'Availability bias',
  },
  {
    icon: ChartNoAxesCombined,
    label: 'Performance pressure',
    title: 'What just went up feels safer than it is.',
    description: 'Recent returns can become a shortcut for quality, suitability and what may happen next.',
    bias: 'Recency bias',
  },
  {
    icon: Layers3,
    label: 'Complexity pressure',
    title: 'More holdings can look like more diversification.',
    description: 'Different names and dashboards can still hide the same exposures, assumptions and risks.',
    bias: 'Complexity bias',
  },
  {
    icon: Footprints,
    label: 'Behaviour pressure',
    title: 'Good intentions disappear without a repeatable habit.',
    description: 'A plan only becomes useful when you can revisit it without reacting to every market move.',
    bias: 'Action bias',
  },
];

const method = [
  ['01', 'Bring your question', 'Start with the decision in front of you, not a product, prediction or trending ticker.', Compass],
  ['02', 'See the whole context', 'Connect the goal, timeframe, holdings, behaviour and market evidence that shape it.', Layers3],
  ['03', 'Challenge the shortcut', 'Make assumptions, trade-offs and likely biases visible before they drive the choice.', BrainCircuit],
  ['04', 'Choose your next step', 'Use what you understand to research further, wait, change course or ask for help.', CheckCircle2],
];

const products = [
  {
    number: '01',
    name: 'Paisaan',
    eyebrow: 'PLAN YOUR FINANCIAL LIFE',
    title: 'Turn money questions into a plan you can inspect.',
    description: 'Work through goals, savings, portfolios and higher-stakes choices in plain language, with the assumptions kept visible.',
    outcome: 'Start with a goal, portfolio or decision.',
    href: '/paisaan/',
    action: 'Plan with Paisaan',
    icon: Target,
    tone: 'paisaan',
    logo: '/brand/paisaan-logo.svg',
  },
  {
    number: '02',
    name: 'Stride',
    eyebrow: 'BUILD YOUR INVESTING PRACTICE',
    title: 'Make learning and consistency easier to keep.',
    description: 'Reflect, learn, research and track your journey in a more engaging, social experience without turning money into a flex.',
    outcome: 'Start with your investing vibe check.',
    href: '/stride/',
    action: 'Move with Stride',
    icon: Footprints,
    tone: 'stride',
    logo: '/brand/stride-logo.svg',
  },
  {
    number: '03',
    name: 'BhavCheck',
    eyebrow: 'RESEARCH MARKETS WITH CONTEXT',
    title: 'Look beyond the price and investigate the evidence.',
    description: 'Read the market environment, discover leadership and examine companies with visible data, sources and freshness.',
    outcome: 'Start with the market, a screen or a company.',
    href: '/bhavcheck/',
    action: 'Research with BhavCheck',
    icon: ChartNoAxesCombined,
    tone: 'bhavcheck',
    logo: '/brand/bhavcheck-logo.svg',
  },
];

const principles = [
  ['Your judgement stays central', 'CapitalSense organises the decision. It does not pretend to replace your judgement with a score.'],
  ['Assumptions stay visible', 'Calculations, classifications and research are more useful when you can see what they depend on.'],
  ['Context travels with you', 'One CapitalSense identity connects the ecosystem while each product protects the information entrusted to it.'],
  ['Uncertainty is part of the answer', 'No guaranteed outcomes, manufactured urgency or false precision. Limits belong beside the insight.'],
];

const featured = [
  ['BEHAVIOUR', 'A SIP is a habit, not an investment product', 'sip-is-a-method-not-a-product', 'PROCESS / BEGINNER'],
  ['RISK', 'The Riskometer is a starting point. Here is what to look at next.', 'understanding-mutual-fund-risk', 'RISK / CONTEXT'],
  ['PORTFOLIO', 'Five funds. One crowded trade? How to spot portfolio overlap.', 'portfolio-overlap', 'BIAS / DIVERSIFICATION'],
];

export default function Home() {
  return <main className="motion-home ecosystem-home">
    <section className="hero cinematic-hero ecosystem-hero">
      <div className="hero-grid-bg" />
      <div className="hero-visual ecosystem-decision-map" aria-hidden="true">
        <div className="decision-core"><small>YOUR CONTEXT</small><strong>You decide.</strong><span>with a clearer view</span></div>
        <div className="decision-node node-plan"><Target size={18} /><span>Plan</span></div>
        <div className="decision-node node-practice"><Footprints size={18} /><span>Practice</span></div>
        <div className="decision-node node-research"><ChartNoAxesCombined size={18} /><span>Research</span></div>
        <div className="bias-chip bias-one">RECENT RETURNS ≠ THE PLAN</div>
        <div className="bias-chip bias-two">PAUSE THE FOMO</div>
        <div className="bias-chip bias-three">CHECK THE ASSUMPTION</div>
      </div>
      <div className="container hero-content">
        <span className="kicker hero-kicker">● &nbsp; CAPITALSENSE / FINANCIAL CLARITY ECOSYSTEM</span>
        <h1>Money decisions<br /><em>are connected.</em><br />Your tools should<br /><em>be too.</em></h1>
        <p className="hero-copy">Plan your financial life, build better investing habits and research markets with context inside one ecosystem designed to help you understand before you act.</p>
        <div className="hero-actions">
          <Link className="button primary hero-primary" href="#ecosystem">Explore the ecosystem <ArrowRight size={16} /></Link>
          <Link className="button quiet" href="#start-here">Choose where to begin <ArrowRight size={16} /></Link>
        </div>
        <div className="hero-foot"><span>PLAN / PRACTICE / RESEARCH</span><span className="scroll-cue"><i /> YOU KEEP THE JUDGEMENT</span></div>
      </div>
      <div className="hero-index">CS / 001</div>
    </section>

    <TopicMarquee />

    <section className="section market-friction">
      <div className="container">
        <div className="friction-intro" data-reveal="up">
          <div><span className="eyebrow">THE PROBLEM / 01</span><h2>The market is good at moving your attention.<br /><em>Not always your understanding.</em></h2></div>
          <div><p>Financial decisions now arrive through fragments: a viral opinion, a returns table, a notification, a new product and another dashboard. The pressure to act often appears before the context needed to decide.</p><p>That does not mean you are bad with money. It means predictable human biases are being asked to operate in a noisy environment.</p></div>
        </div>
        <div className="friction-grid">
          {frictions.map(({ icon: Icon, label, title, description, bias }, index) => <article key={title} data-reveal="up" style={{ '--reveal-delay': `${index * 90}ms` } as React.CSSProperties}>
            <div className="friction-card-top"><Icon size={22} /><span>{label}</span></div>
            <h3>{title}</h3><p>{description}</p><small>{bias}</small>
          </article>)}
        </div>
        <div className="agency-statement" data-reveal="up"><BrainCircuit size={28} /><p><strong>CapitalSense does not make you a passenger.</strong> It gives you a structure for noticing the pressure, checking the evidence and making the decision yourself.</p></div>
      </div>
    </section>

    <section className="section decision-story" aria-labelledby="decision-story-title">
      <div className="container decision-story-grid">
        <div className="decision-story-copy" data-reveal="left">
          <span className="eyebrow">A FAMILIAR MONEY STORY</span>
          <h2 id="decision-story-title">The tip did not feel risky because it came from someone Nitin trusted.</h2>
          <p>Nitin trusted Manoj. Manoj trusted a group message. Nobody checked the original source. See how borrowed confidence travels, and why trust in a person cannot replace evidence about an investment.</p>
          <div className="decision-story-lesson">
            <span>THE IDEA TO KEEP</span>
            <strong>Good intentions are not the same as financial expertise.</strong>
          </div>
        </div>
        <div data-reveal="right">
          <YouTubeStory />
          <p className="story-caption">A tip can introduce an idea. Evidence should decide what happens next.</p>
        </div>
      </div>
    </section>

    <section className="section clarity-method">
      <div className="container">
        <SectionHeading eyebrow="THE CAPITALSENSE METHOD / 02" title="A pause between the trigger and the decision." description="You bring the question. CapitalSense helps organise the context, expose the shortcut and show what is worth investigating next." />
        <ol className="method-path">
          {method.map(([number, title, description, Icon], index) => {
            const StepIcon = Icon as typeof Compass;
            return <li key={number as string} data-reveal="up" style={{ '--reveal-delay': `${index * 100}ms` } as React.CSSProperties}>
              <span className="method-number">{number as string}</span><StepIcon size={21} /><h3>{title as string}</h3><p>{description as string}</p>
            </li>;
          })}
        </ol>
        <div className="method-result"><span>THE RESULT IS NOT A COMMAND</span><strong>It is a decision you can explain to yourself.</strong></div>
      </div>
    </section>

    <section className="section ecosystem-products" id="ecosystem">
      <div className="container">
        <div className="ecosystem-heading" data-reveal="up"><SectionHeading eyebrow="ONE ECOSYSTEM / THREE STARTING POINTS" title="Start with the question that matters today." description="Each product focuses on a different part of the same financial life. Use one or move between them as your question changes." /><Link className="text-link" href="/products">See the complete product overview <ArrowUpRight size={15} /></Link></div>
        <div className="ecosystem-product-grid">
          {products.map(({ number, name, eyebrow, title, description, outcome, href, action, icon: Icon, tone, logo }, index) => <article className={`ecosystem-product-card ${tone}`} key={name} data-reveal="up" style={{ '--reveal-delay': `${index * 110}ms` } as React.CSSProperties}>
            <div className="product-card-head"><span>{number}</span><Icon size={26} /></div>
            <small>{eyebrow}</small><Image className="ecosystem-product-logo" src={logo} alt={`${name} by CapitalSense`} width={420} height={96} unoptimized /><h3 className="sr-only">{name}</h3><h4>{title}</h4><p>{description}</p>
            <div className="product-first-step"><span>YOUR FIRST STEP</span><strong>{outcome}</strong></div>
            <Link className="button product-card-action" href={href}>{action} <ArrowUpRight size={16} /></Link>
          </article>)}
        </div>
      </div>
    </section>

    <section className="section shared-standard">
      <div className="container shared-standard-grid">
        <div data-reveal="left"><span className="eyebrow">THE SHARED STANDARD / 03</span><h2>Different tools.<br /><em>One standard for clarity.</em></h2><p>CapitalSense is the common identity, research discipline and trust layer connecting the ecosystem.</p></div>
        <div className="principle-list" data-reveal="right">{principles.map(([title, description], index) => <article key={title}><span>0{index + 1}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div>
      </div>
    </section>

    <section className="section home-about" id="about">
      <div className="container home-about-grid">
        <div data-reveal="left">
          <span className="eyebrow">ABOUT CAPITALSENSE / BUILT WITH A CLEAR SCOPE</span>
          <h2>Built for the moment<br /><em>before you act.</em></h2>
        </div>
        <div className="home-about-story" data-reveal="right">
          <p>CapitalSense is an independent, founder-led financial clarity ecosystem built in India. It brings planning, investing practice, market research, education and human support into one connected experience.</p>
          <p>We are not building another feed that tells you what to chase. We are building a process that helps you frame the question, inspect the evidence, notice your biases and make a decision you can explain.</p>
          <div className="home-about-proof" aria-label="CapitalSense credibility and scope">
            <article><span>FOUNDER-LED</span><strong>Shubham Haresh Tejani</strong><p>Technology, structured research and investor education shaped around a single clarity-first philosophy.</p></article>
            <article><span>ONE CONNECTED PHILOSOPHY</span><strong>Clarity before action</strong><p>Planning, investing practice and market research are designed to strengthen the same decision process.</p></article>
            <article><span>THE BOUNDARY STAYS VISIBLE</span><strong>Tools are not disguised advice</strong><p>Educational tools and market-research content remain distinct from personalised investment advice.</p></article>
          </div>
          <div className="hero-actions"><Link className="button primary" href="/about">Read our story <ArrowRight size={16} /></Link><Link className="text-link" href="/disclosures">See credentials and disclosures <ArrowUpRight size={15} /></Link></div>
        </div>
      </div>
    </section>

    <section className="section human-support">
      <div className="container human-support-card" data-reveal="up">
        <div className="human-support-icon"><MessageCircleMore size={34} /></div>
        <div><span className="eyebrow">HUMAN SUPPORT / WHEN A TOOL IS NOT ENOUGH</span><h2>Sometimes you need a conversation,<br /><em>not another screen.</em></h2><p>For mutual-fund questions and portfolio understanding, CapitalSense also offers human investor support within its clearly disclosed service and regulatory scope.</p></div>
        <div className="human-support-actions"><Link className="button primary" href="/services">Explore investor services <ArrowRight size={16} /></Link><WhatsAppCta className="text-link">Start a conversation</WhatsAppCta></div>
      </div>
    </section>

    <section className="section journal-section">
      <div className="container">
        <div className="section-top" data-reveal><SectionHeading eyebrow="LEARN THE IDEA / 04" title="Build judgement, not dependence." description="Practical explanations of behaviour, planning, portfolios, markets and risk, so the reasoning stays useful beyond one decision." /><Link className="text-link" href="/insights">Explore all insights <ArrowUpRight size={15} /></Link></div>
        <div className="articles motion-articles">{featured.map(([tag, title, slug, meta], index) => <article key={slug} data-reveal="up" style={{ '--reveal-delay': `${index * 130}ms` } as React.CSSProperties}><div className={`article-art art-${index}`}><span>{meta}</span><b>0{index + 1}</b></div><small>{tag}</small><h3>{title}</h3><Link className="text-link" href={`/insights/${slug}`}>Read the guide <ArrowUpRight size={15} /></Link></article>)}</div>
      </div>
    </section>

    <section className="final-cta motion-final" id="start-here">
      <div className="cta-orbit" />
      <div className="container" data-reveal="up">
        <span className="eyebrow">START WITH YOUR QUESTION</span><h2>You do not need to know<br />which product you need.</h2><p>Choose what you want to understand. Your starting point can change as your financial life changes.</p>
        <div className="start-chooser">
          <Link href="/paisaan/"><Target size={20} /><span><small>I want to understand</small><strong>my money and goals</strong></span><ArrowUpRight size={17} /></Link>
          <Link href="/stride/"><Footprints size={20} /><span><small>I want to improve</small><strong>my investing habits</strong></span><ArrowUpRight size={17} /></Link>
          <Link href="/bhavcheck/"><ChartNoAxesCombined size={20} /><span><small>I want to research</small><strong>markets and companies</strong></span><ArrowUpRight size={17} /></Link>
          <Link href="/services"><ShieldCheck size={20} /><span><small>I want human support with</small><strong>my mutual-fund questions</strong></span><ArrowUpRight size={17} /></Link>
        </div>
      </div>
    </section>
  </main>;
}
