# CapitalSense Website

Research-first public website for CapitalSense.

- Brand accent: Electric blue
- Typography: system-native editorial sans serif stack (no runtime font dependency)
- Visual style: institutional + editorial + minimalist technology
- Themes: light, dark and system

## Routes
Home, About, Services, Research, Insights, Products, Connect, Disclosures, Privacy and Terms.

## Development
Use stable Node.js 24.22.2 (`nvm install && nvm use`) and npm 12.2.1 or later within major 12. Install dependencies with `npm ci`, then run `npm run dev`. Run `npm run typecheck` and `npm run build` before pushing. CI reads the same Node version from `.nvmrc`. The legacy `/ecosystem` URL continues to display Products.

## Before launch
Verify founder biography, ARN/EUIN, empanelments and contact details. Replace placeholder article cards with reviewed content. Configure secure server-side enquiry and newsletter providers. Complete legal, privacy, regulatory and accessibility reviews.

## Full website on Apple Silicon

Keep four sibling directories. Check out this branch as `landing page`, the sip-social branch as `Stride`, and the two main branches as `decision-studio` and `capitalsense-web`. Stop running servers before reinstalling. Run `zsh scripts/setup-mac.zsh` once from this checkout to install isolated Node runtimes and locked packages. Run `scripts/start-mac.command` to serve all four apps at http://127.0.0.1:3000/. The local proxy forwards /stride, /paisaan and /bhavcheck to their own Next servers. It does not emulate production newsletter delivery or Cloudflare service bindings. Use Control-C to stop.

GitHub Pages builds the landing site and Stride demo. The production domain runs through the Cloudflare gateway. Deploy the landing Worker and gateway using their separate manual workflows, with the gateway last. Check the live platform health endpoint and each product after deployment.
