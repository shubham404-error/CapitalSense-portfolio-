import type { Metadata } from 'next';
import { NewsletterAdmin } from '@/components/newsletter-admin';

export const metadata: Metadata = { title: 'Newsletter operations', robots: { index: false, follow: false } };

export default function NewsletterAdminPage() {
  return <main className="inner-page"><div className="container"><span className="eyebrow">PRIVATE OPERATIONS</span><h1>CapitalSense Brief</h1><p className="page-lead">Manage explicit opt-ins, export the list for Substack and create or send a Resend broadcast. The admin token stays in this tab and is never stored.</p><NewsletterAdmin /></div></main>;
}
