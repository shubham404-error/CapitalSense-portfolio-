import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';

const [sourcePath, slugArg] = process.argv.slice(2);
if (!sourcePath) {
  console.error('Usage: node scripts/create-publication-kit.mjs <article.md> [slug]');
  process.exit(1);
}

const source = await readFile(resolve(sourcePath), 'utf8');
const title = source.match(/^#\s+(.+)$/m)?.[1]?.trim();
if (!title) throw new Error('The source Markdown must start with a level-one title.');
const slug = slugArg || basename(sourcePath).replace(/\.md$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const canonical = `https://capitalsense.trade/insights/${slug}/`;
const paragraphs = source.replace(/^#\s+.+$/m, '').split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean);
const summary = paragraphs.filter((item) => !item.startsWith('#') && !item.startsWith('-')).slice(0, 3).join('\n\n');
const output = resolve('publication-kits', slug);
await mkdir(output, { recursive: true });

const files = {
  'substack.md': `# ${title}\n\n${source.replace(/^#\s+.+$/m, '').trim()}\n\nOriginally published at ${canonical}\n`,
  'medium.md': `---\ntitle: "${title.replaceAll('"', '\\"')}"\ncanonical_url: "${canonical}"\npublish_status: draft\n---\n\n${source.replace(/^#\s+.+$/m, '').trim()}\n`,
  'reddit.md': `# Suggested title\n\n${title}\n\n# Native Reddit post\n\n${summary}\n\nThe useful question is not only what happened, but what evidence would change your decision.\n\nFull methodology and sources: ${canonical}\n\n# Posting note\n\nChoose one genuinely relevant community, read its self-promotion rules and answer comments. Do not cross-post the same copy across multiple communities.\n`,
  'email.md': `Subject: ${title}\nPreview: One useful idea for a clearer financial decision.\nCanonical URL: ${canonical}\n\n${summary}\n\nWhat to check next:\n\n[Add one specific, non-promotional action from the article.]\n`,
  'checklist.md': `# Publication checklist\n\n- [ ] CapitalSense canonical article is live first\n- [ ] Article schema, title, description and sources are checked\n- [ ] Substack version links to the canonical article\n- [ ] Medium canonical URL is set to ${canonical}\n- [ ] Reddit version is short, native and follows the community rules\n- [ ] Email contains one clear action and an unsubscribe link\n- [ ] Claims, dates and financial limitations are reviewed\n`,
};
await Promise.all(Object.entries(files).map(([name, contents]) => writeFile(resolve(output, name), contents, 'utf8')));
console.log(`Publication kit created at ${output}`);
