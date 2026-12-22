import Link from 'next/link';
import { InvestorJourney, ReviewIllustration } from '@/components/service-illustrations';

export const metadata = {
  title: 'About CapitalSense',
  description: 'Why CapitalSense exists, how its connected products work and the verified scope behind its investor-first approach.',
};

const principles = [
  ['01', 'Process before prediction', 'Markets are uncertain. A repeatable process matters more than pretending to know every next move.'],
  ['02', 'Clarity over complexity', 'Financial information becomes useful when you can understand the decision, the assumptions and the trade-offs.'],
  ['03', 'Evidence over excitement', 'Recent returns, headlines and stories should not replace portfolio context and documented reasoning.'],
  ['04', 'Agency before dependence', 'The purpose of a tool is to strengthen your judgement, not make you dependent on another score or opinion.'],
];

const ecosystemRoles = [
  ['Paisaan', 'Plan your financial life', 'Turn goals, savings, portfolios and important money questions into a plan whose assumptions you can inspect.'],
  ['Stride', 'Build your investing practice', 'Learn, reflect and build consistency through an experience designed around behaviour rather than performance theatre.'],
  ['BhavCheck', 'Research with context', 'Explore markets and companies with structured evidence, visible sources and clear data freshness.'],
  ['Human support', 'Talk when a tool is not enough', 'Discuss mutual-fund questions and portfolio understanding within a clearly disclosed service and regulatory scope.'],
];

export default function About() {
  return <main className="inner-page page-about"><div className="container">
    <span className="eyebrow">ABOUT CAPITALSENSE</span>
    <h1 data-reveal="up">Financial clarity should make you<br /><em>more capable, not more dependent.</em></h1>
    <p className="page-lead" data-reveal="up">CapitalSense is an independent, founder-led ecosystem built in India to connect financial planning, investing behaviour, market research, education and human support while keeping the final judgement with you.</p>

    <InvestorJourney />

    <section className="inner-block about-origin" data-reveal="up">
      <span className="eyebrow">WHY WE EXIST</span>
      <h2>The problem is not a shortage of information.</h2>
      <p>Money decisions now arrive through fragments. A trending stock, a returns table, a notification and a confident opinion can all compete for attention before the underlying question is clear.</p>
      <p>CapitalSense creates a pause between that pressure and the decision. It helps you connect the goal, timeframe, holdings, behaviour and market evidence, then makes the assumptions and likely biases easier to inspect.</p>
      <p>The outcome is not a command. It is a decision process you can understand, challenge and revisit as your life changes.</p>
    </section>

    <section className="inner-block about-ecosystem" aria-labelledby="about-ecosystem-heading">
      <span className="eyebrow">ONE IDEA / DIFFERENT STARTING POINTS</span>
      <h2 id="about-ecosystem-heading">How the ecosystem fits together</h2>
      <p>No single dashboard can solve every financial question. Each CapitalSense product focuses on one part of the same financial life and shares one clarity-first standard.</p>
      <div className="about-role-grid">
        {ecosystemRoles.map(([name, title, description]) => <article key={name}><span>{name}</span><h3>{title}</h3><p>{description}</p></article>)}
      </div>
      <Link className="text-link" href="/products">Explore all CapitalSense products <span aria-hidden="true">↗</span></Link>
    </section>

    <section className="inner-block about-principles" aria-labelledby="principles-heading">
      <h2 id="principles-heading">How we think</h2>
      <div className="about-principles-layout">
        <figure className="about-principles-visual"><ReviewIllustration index={3} /><figcaption><span className="eyebrow">LOOK BENEATH THE HEADLINE</span><h3>A clearer view,<br />one layer at a time.</h3><p>Bring goals, holdings, risks and costs into the same picture before deciding.</p></figcaption></figure>
        <div className="inner-cards about-principles-list">{principles.map(([number, title, description]) => <article key={number}><span className="eyebrow">{number} / PRINCIPLE</span><h3>{title}</h3><p>{description}</p></article>)}</div>
      </div>
    </section>

    <section className="inner-block about-founder" aria-labelledby="founder-heading">
      <span className="eyebrow">THE PERSON BEHIND THE PROCESS</span>
      <h2 id="founder-heading">Founder-led, with the scope made visible</h2>
      <div className="founder-introduction">
        <p>CapitalSense was founded by <strong>Shubham Haresh Tejani</strong>, whose work brings together computer science, artificial intelligence, financial markets and structured investment research.</p>
        <p>The ecosystem is built around a simple belief: technology should help people inspect a financial decision more carefully. It should not manufacture certainty, urgency or dependence.</p>
      </div>
      <div className="founder-details">
        <section className="founder-profile" aria-labelledby="founder-profile-heading">
          <h3 id="founder-profile-heading">Founder and builder</h3>
          <p className="founder-name"><strong>Shubham Haresh Tejani</strong><span>Founder, CapitalSense</span></p>
          <p>Shubham has an academic background in Computer Science and Engineering with a specialisation in Artificial Intelligence and Machine Learning. His interests span financial markets, equity research, quantitative analysis and explainable data-driven systems.</p>
          <p>He holds NISM certifications in Equity Derivatives and Research Analysis. These qualifications inform the research discipline behind CapitalSense, but do not by themselves constitute regulatory authorisation for investment advice.</p>
          <a className="text-link" href="https://www.linkedin.com/company/capitalsense/" target="_blank" rel="noopener noreferrer">CapitalSense on LinkedIn <span aria-hidden="true">↗</span></a>
        </section>
        <section className="founder-philosophy" aria-labelledby="founder-philosophy-heading">
          <h3 id="founder-philosophy-heading">What you should expect from us</h3>
          <ul>
            <li><strong>Methods you can inspect:</strong> frameworks should be systematic, explainable and consistently applied.</li>
            <li><strong>Evidence you can trace:</strong> market observations should carry sources, dates and visible limitations.</li>
            <li><strong>Boundaries you can understand:</strong> education, research tools and regulated distribution activity should never be blurred together.</li>
          </ul>
        </section>
      </div>
    </section>

    <section className="inner-block" data-reveal="up">
      <h2>What guides our work</h2>
      <p>We explain risks, costs and uncertainty as clearly as possible. No return is guaranteed, a tool is not a recommendation, and a conversation need not lead to a transaction.</p>
      <div className="hero-actions"><Link className="button primary" href="/products">Explore the ecosystem <span aria-hidden="true">↗</span></Link><Link className="text-link" href="/disclosures">Read our disclosures <span aria-hidden="true">↗</span></Link></div>
    </section>
  </div></main>;
}
