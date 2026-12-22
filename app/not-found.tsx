import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="inner-page"><div className="container">
      <span className="eyebrow">PAGE NOT FOUND</span>
      <h1>This path does not lead <em>anywhere yet.</em></h1>
      <p className="page-lead">The page may have moved as CapitalSense shifted to its new domain. Start again or choose one of our products.</p>
      <div className="hero-actions">
        <Link className="button primary" href="/">Return home</Link>
        <Link className="text-link" href="/products">Explore products →</Link>
      </div>
    </div></main>
  );
}
