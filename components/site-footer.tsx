import Link from 'next/link';
import { WhatsAppCta } from './whatsapp-cta';

type SocialName = 'linkedin' | 'x' | 'instagram' | 'youtube' | 'whatsapp';

const socialLinks: Array<{ name: SocialName; label: string; href: string }> = [
  { name: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/capitalsense/' },
  { name: 'x', label: 'X', href: 'https://x.com/Capital_SenseHQ' },
  { name: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/capitalsense.trade/' },
  { name: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/channel/UCB23Q4WnTkLawRe28Jm0mWQ' },
  { name: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/918850405723?text=Hello%20CapitalSense%2C%20I%20would%20like%20to%20learn%20more%20about%20the%20CapitalSense%20ecosystem.' },
];

function SocialLogo({ name }: { name: SocialName }) {
  if (name === 'linkedin') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 7.6H1.6V22h3.6V7.6ZM3.4 2A2.1 2.1 0 1 0 3.4 6.2 2.1 2.1 0 0 0 3.4 2ZM22.4 13.7c0-4.3-2.3-6.3-5.4-6.3-2.5 0-3.6 1.4-4.2 2.3V7.6H9.2V22h3.6v-7.1c0-1.9.4-3.8 2.8-3.8 2.4 0 2.4 2.2 2.4 3.9v7h3.6l.8-8.3Z" /></svg>;
  if (name === 'x') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2h3.7l-8.1 9.2L24 22h-7.4l-5.8-7.6L4.1 22H.4l8.7-9.9L0 2h7.6l5.2 6.9L18.9 2Zm-1.3 18.1h2L6.5 3.8H4.4l13.2 16.3Z" /></svg>;
  if (name === 'instagram') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.1 2h9.8A5.1 5.1 0 0 1 22 7.1v9.8a5.1 5.1 0 0 1-5.1 5.1H7.1A5.1 5.1 0 0 1 2 16.9V7.1A5.1 5.1 0 0 1 7.1 2Zm-.2 2A2.9 2.9 0 0 0 4 6.9v10.2A2.9 2.9 0 0 0 6.9 20h10.2a2.9 2.9 0 0 0 2.9-2.9V6.9A2.9 2.9 0 0 0 17.1 4H6.9Zm10.6 1.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" /></svg>;
  if (name === 'youtube') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" /></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 1.9 17.8L.2 24l6.4-1.7A11.8 11.8 0 0 0 20.5 3.5ZM12.1 21a9.7 9.7 0 0 1-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4A9.7 9.7 0 1 1 12.1 21Zm5.3-7.3c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2l-.9 1.1c-.2.3-.5.3-.8.1a7.9 7.9 0 0 1-2.3-1.4A8.6 8.6 0 0 1 9.1 11c-.2-.3 0-.5.1-.7l.5-.5.3-.6c.1-.2.1-.4 0-.6l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2.8.4 1.5.6 2 .7.8.3 1.6.2 2.2.1.7-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3Z" /></svg>;
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="wordmark footer-wordmark"><span>Capital</span><b>Sense</b><i>.</i></Link>
          <p>Clarity before action.<br />Plan, practise and research<br />with your judgement intact.</p>
          <nav className="footer-socials" aria-label="Follow CapitalSense">
            {socialLinks.map(({ name, label, href }) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={`CapitalSense on ${label}`} title={label}><SocialLogo name={name} /><span>{label}</span></a>)}
          </nav>
        </div>
        <div className="footer-col">
          <strong>Explore</strong>
          <Link href="/products">All products</Link>
          <Link href="/insights">Learn</Link>
          <Link href="/newsletter">Newsletter</Link>
          <Link href="/research">Our approach</Link>
        </div>
        <div className="footer-col">
          <strong>Ecosystem</strong>
          <Link href="/stride/">Stride</Link>
          <Link href="/paisaan/">Paisaan</Link>
          <Link href="/bhavcheck/">BhavCheck</Link>
        </div>
        <div className="footer-col">
          <strong>CapitalSense</strong>
          <Link href="/about">About</Link>
          <Link href="/services">Investor services</Link>
          <WhatsAppCta className="footer-whatsapp">Start a conversation</WhatsAppCta>
          <Link href="/disclosures">Disclosures</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms of use</Link>
        </div>
      </div>
      <div className="footer-bottom">© 2026 CapitalSense. All rights reserved. <span>Educational tools and general information, not personalised investment advice. Mutual fund investments are subject to market risks.</span></div>
    </footer>
  );
}
