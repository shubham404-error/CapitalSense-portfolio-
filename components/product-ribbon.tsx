const products = [
  { label: 'CapitalSense', href: '/', active: true },
  { label: 'Stride', href: '/stride/' },
  { label: 'Paisaan', href: '/paisaan/' },
  { label: 'BhavCheck', href: '/bhavcheck/' },
];

export function ProductRibbon() {
  return (
    <nav className="product-ribbon" aria-label="CapitalSense products">
      <span className="product-ribbon-label">CapitalSense ecosystem</span>
      <div className="product-ribbon-links">
        {products.map((product) => (
          <a
            key={product.label}
            href={product.href}
            aria-current={product.active ? 'page' : undefined}
          >
            {product.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
