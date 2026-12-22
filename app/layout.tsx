import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/bricolage-grotesque';
import './globals.css';
import './research-simulator.css';
import EcosystemFooter from '../components/ecosystem-footer';
import ProductRibbon from '../components/product-ribbon';
import './dark.css';
export const metadata: Metadata = {
  metadataBase: new URL('https://capitalsense.trade/'),
  title: 'Stride by CapitalSense | Build better financial habits',
  description: 'Turn financial goals into habits you can understand, practise and sustain with Stride by CapitalSense.',
  applicationName: 'Stride by CapitalSense',
  alternates: { canonical: '/stride/' },
  category: 'Finance',
  openGraph: {
    title: 'Stride by CapitalSense | Goals that become habits',
    description: 'Connect your goals, financial awareness and everyday habits in one clear practice.',
    url: '/stride/',
    siteName: 'CapitalSense',
    locale: 'en_IN',
    type: 'website',
    images: [{ url: '/stride/social-card.png', width: 1200, height: 630, alt: 'Stride by CapitalSense' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Capital_SenseHQ',
    title: 'Stride by CapitalSense',
    description: 'Turn financial goals into habits you can understand, practise and sustain.',
    images: ['/stride/social-card.png'],
  },
  icons: { icon: '/stride/icon.svg' },
};

const applicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Stride by CapitalSense',
  url: 'https://capitalsense.trade/stride/',
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Any',
  description: 'A financial goal, habit and awareness platform for the next generation of Indian users.',
  isPartOf: { '@type': 'WebSite', name: 'CapitalSense', url: 'https://capitalsense.trade/' },
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
};

export default function Layout({children}:{children:React.ReactNode}) {return <html lang="en-IN" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:"try{var t=localStorage.getItem('stride-theme');document.documentElement.dataset.theme=t==='dark'||t==='light'?t:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){document.documentElement.dataset.theme='light'}"}} /></head><body id="top"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(applicationSchema)}} /><a className="skip-link" href="#main-content">Skip to content</a><ProductRibbon />{children}<EcosystemFooter /></body></html>}
