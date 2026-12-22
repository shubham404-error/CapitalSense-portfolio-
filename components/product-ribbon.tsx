const products = [
  { label: 'CapitalSense', href: '/' },
  { label: 'Stride', href: '/stride/', active: true },
  { label: 'BhavCheck', href: '/bhavcheck/' },
];

export default function ProductRibbon() {
  return (
    <nav className="ecosystem-switcher" aria-label="CapitalSense products">
      <span className="ecosystem-switcher-title">CapitalSense ecosystem</span>
      <div className="ecosystem-switcher-links">
        {products.map((product) => (
          <a key={product.label} href={product.href} aria-current={product.active ? 'page' : undefined}>
            {product.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
