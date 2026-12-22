import CapitalSenseWordmark from "./capitalsense-wordmark";

export default function EcosystemFooter() {
  return <footer className="ecosystem-footer">
    <div className="ecosystem-footer-intro">
      <a href="https://capitalsense.trade/" aria-label="CapitalSense home"><CapitalSenseWordmark /></a>
      <p>Clarity before action. Research behind the process.</p>
      <small>Stride supports learning and habit-building. It does not execute investments or provide personal financial advice.</small>
    </div>
    <div className="ecosystem-sitemap">
      <nav aria-label="Stride sitemap"><strong>Stride</strong><a href="/stride/">Home</a><a href="/stride/#research">Fund research</a><a href="/stride/#journey">My journey</a><a href="/stride/#account">Account</a></nav>
      <nav aria-label="CapitalSense products"><strong>Products</strong><a href="/bhavcheck/">BhavCheck</a><a href="/paisaan/">Paisaan</a><a href="/stride/" aria-current="page">Stride</a></nav>
      <nav aria-label="CapitalSense information"><strong>Information</strong><a href="/about/">About</a><a href="/disclosures/">Disclosures</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav>
    </div>
    <div className="ecosystem-footer-bottom"><span>© {new Date().getFullYear()} CapitalSense</span><a href="#top">Back to top ↑</a></div>
  </footer>;
}
