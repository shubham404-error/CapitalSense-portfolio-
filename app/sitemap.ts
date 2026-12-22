import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const base = 'https://capitalsense.trade';
const routes = [
  '',
  '/about',
  '/services',
  '/services/individual-investors',
  '/services/hni-investors',
  '/research',
  '/insights',
  '/newsletter',
  '/insights/meet-aadi',
  '/products',
  '/connect',
  '/disclosures',
  '/privacy',
  '/terms',
  '/insights/sip-is-a-method-not-a-product',
  '/insights/compounding-needs-time',
  '/insights/understanding-mutual-fund-risk',
  '/insights/mutual-fund-costs',
  '/insights/portfolio-overlap',
  '/insights/review-without-overreacting',
  '/insights/asset-allocation-is-the-real-portfolio',
  '/insights/large-mid-small-cap-are-not-risk-ratings',
  '/insights/emergency-fund-before-investing',
  '/insights/market-cycles-and-changing-leadership',
  '/insights/behavioural-biases-that-shape-investing',
  '/insights/goal-based-investing-start-with-the-number',
];

const productRoutes = [
  '/stride/',
  '/paisaan/',
  '/paisaan/goals/',
  '/paisaan/my-money/',
  '/paisaan/review/',
  '/paisaan/learn/',
  '/paisaan/portfolio/',
  '/paisaan/ipos/',
  '/paisaan/smallcases/',
  '/paisaan/tools/',
  '/paisaan/guide/',
  '/paisaan/risk/',
  '/bhavcheck',
  '/bhavcheck/screener',
  '/bhavcheck/analyse',
  '/bhavcheck/compare',
  '/bhavcheck/watchlists',
  '/bhavcheck/changes',
  '/bhavcheck/news',
  '/bhavcheck/guide',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const mainRoutes = routes.map((route) => ({
    url: base + route + '/',
    changeFrequency: route === '' ? 'weekly' as const : 'monthly' as const,
    priority: route === '' ? 1 : 0.6,
  }));
  const products = productRoutes.map((route) => ({
    url: base + route,
    changeFrequency: route === '/stride/' || route === '/paisaan/' || route === '/bhavcheck' ? 'daily' as const : 'weekly' as const,
    priority: route === '/stride/' || route === '/paisaan/' || route === '/bhavcheck' ? 0.9 : 0.7,
  }));
  return [...mainRoutes, ...products];
}
