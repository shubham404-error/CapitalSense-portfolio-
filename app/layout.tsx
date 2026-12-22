import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { MotionSystem } from '@/components/motion-system';
import { ProductRibbon } from '@/components/product-ribbon';
import { AccountProvider } from '@/components/account-provider';

export const metadata: Metadata = {
  metadataBase: new URL('https://capitalsense.trade/'),
  title: {
    default: 'CapitalSense | Plan, practise and research with clarity',
    template: '%s | CapitalSense'
  },
  description: 'A connected financial clarity ecosystem for Indian investors. Build better investing habits with Stride and research markets with BhavCheck.',
  applicationName: 'CapitalSense',
  authors: [{ name: 'CapitalSense', url: 'https://capitalsense.trade/' }],
  creator: 'CapitalSense',
  publisher: 'CapitalSense',
  category: 'Finance',
  referrer: 'origin-when-cross-origin',
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    title: 'CapitalSense | Clarity before action',
    description: 'Plan your money, build investing habits and research markets with connected tools that keep your judgement in the loop.',
    url: '/',
    siteName: 'CapitalSense',
    locale: 'en_IN',
    type: 'website',
    images: [{ url: '/social-card.png', width: 1200, height: 630, alt: 'CapitalSense, clarity before action' }]
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Capital_SenseHQ',
    title: 'CapitalSense | Clarity before action',
    description: 'A connected financial clarity ecosystem for planning, investing practice and market research.',
    images: ['/social-card.png']
  },
  icons: { icon: '/icon.png', apple: '/icon.png' },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://capitalsense.trade/#organization',
  name: 'CapitalSense',
  alternateName: 'Capital Sense',
  url: 'https://capitalsense.trade/',
  logo: 'https://capitalsense.trade/icon.png',
  description: 'A connected financial clarity ecosystem for Indian investors, spanning financial planning, investing practice and market research.',
  sameAs: [
    'https://www.linkedin.com/company/capitalsense/',
    'https://x.com/Capital_SenseHQ',
    'https://www.instagram.com/capitalsense.trade/',
    'https://www.youtube.com/channel/UCB23Q4WnTkLawRe28Jm0mWQ',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    telephone: '+91-8850405723',
    availableLanguage: ['English', 'Hindi'],
  },
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://capitalsense.trade/#website',
  url: 'https://capitalsense.trade/',
  name: 'CapitalSense',
  publisher: { '@id': 'https://capitalsense.trade/#organization' },
  inLanguage: 'en-IN',
};

export default function RootLayout({children}:{children:React.ReactNode}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
        <ThemeProvider>
          <AccountProvider>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <MotionSystem/>
          <ProductRibbon />
          <SiteHeader />
          <div id="main-content" tabIndex={-1}>{children}</div>
          <SiteFooter />
          </AccountProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
