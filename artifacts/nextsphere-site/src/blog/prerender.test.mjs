import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { after, test } from 'node:test';
import { createServer } from 'vite';

// Run after `pnpm --filter @workspace/nextsphere-site build`.
const root = fileURLToPath(new URL('../../', import.meta.url));
const loader = await createServer({
  configFile: false, root, base: '/preview/', appType: 'custom',
  server: { middlewareMode: true, watch: null },
  esbuild: { jsx: 'automatic' },
  optimizeDeps: { noDiscovery: true, include: [] },
});
after(() => loader.close());
const { renderBlog } = await loader.ssrLoadModule('/src/blog/prerender.tsx');
const { guideArticles } = await loader.ssrLoadModule('/src/blog/articles.ts');
const decode = (html) => html.replace(/&amp;/g, '&').replace(/&quot;/g, '"')
  .replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const schemas = (html) => [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  .map(([, json]) => JSON.parse(json));
const count = (text, part) => text.split(part).length - 1;

function checkBody(body, article) {
  assert.equal(count(body, '<h1 '), 1);
  assert.equal(count(decode(body), article.title), 1);
  for (const paragraph of [...article.introduction, ...article.sections.flatMap((s) => s.paragraphs), ...article.conclusion]) {
    assert.equal(count(decode(body), paragraph), 1, `Missing or duplicated paragraph: ${paragraph}`);
  }
  for (const section of article.sections) {
    assert.ok(decode(body).includes(section.heading));
  }
  for (const image of [article.cover, ...article.sections.map((s) => s.image)].filter(Boolean)) {
    assert.ok(decode(body).includes(`alt="${image.alt}"`));
    assert.ok(decode(body).includes(image.caption));
    assert.ok(body.includes(`width="${image.width}" height="${image.height}"`));
  }
  assert.doesNotMatch(body, /opacity:\s*0(?:[;"}]|$)/, 'No article content may be hidden pending JavaScript');
  assert.doesNotMatch(body, /<script|<title|rel="canonical"/, 'Body renderer never owns metadata');
}

test('built blog index exposes every article as an ordinary, visible link', async () => {
  const html = await readFile(`${root}/dist/blog.html`, 'utf8');
  assert.equal(count(html, '<h1 '), 1);
  for (const article of guideArticles.it) {
    assert.ok(html.includes(`href="/blog/${article.slug}"`));
    assert.ok(decode(html).includes(article.title));
    assert.ok(decode(html).includes(article.description));
  }
  assert.doesNotMatch(html, /opacity:\s*0(?:[;"}]|$)/);
  assert.ok(!schemas(html).some((s) => ['Article', 'FAQPage', 'VideoObject'].includes(s['@type'])));
});

test('every built article contains its full body, one canonical and one Article schema', async () => {
  const rewrites = JSON.parse(await readFile(`${root}/vercel.json`, 'utf8')).rewrites;
  for (const article of guideArticles.it) {
    const html = await readFile(`${root}/dist/blog-${article.slug}.html`, 'utf8');
    const body = html.slice(html.indexOf('<div id="root">'));
    checkBody(body, article);
    const url = `https://www.nextsphere.it/blog/${article.slug}`;
    assert.equal(count(html, '<title>'), 1);
    assert.equal(count(html, 'rel="canonical"'), 1);
    assert.ok(html.includes(`rel="canonical" href="${url}"`));
    assert.equal(count(html, 'name="description"'), 1);
    const json = schemas(html);
    assert.equal(json.filter((s) => s['@type'] === 'Article').length, 1);
    const schema = json.find((s) => s['@type'] === 'Article');
    assert.equal(schema.url, url);
    assert.equal(schema.headline, article.title);
    assert.equal(schema.inLanguage, 'it');
    assert.ok(!json.some((s) => ['FAQPage', 'VideoObject'].includes(s['@type'])));
    assert.ok(rewrites.some((r) => r.source === `/blog/${article.slug}` && r.destination === `/blog-${article.slug}.html`));
    assert.match(html, /<script data-cookieconsent="ignore"[^>]*type="module"[^>]*src="[^"]*\/assets\/index-[^"]+\.js"/);
    assert.match(html, /id="Cookiebot"[^>]*data-blockingmode="auto"/);
    assert.match(html, /type="text\/plain" data-cookieconsent="statistics"/);
  }
});

test('shared content renders both languages, with prefix-aware article links and images', () => {
  for (const lang of ['it', 'en']) {
    const index = renderBlog('blog', '/preview/', lang);
    assert.ok(index.includes(`<main lang="${lang}">`));
    for (const article of guideArticles[lang]) {
      assert.ok(index.includes(`href="/preview/blog/${article.slug}"`));
      const body = renderBlog(`blog/${article.slug}`, '/preview/', lang);
      checkBody(body, article);
      assert.ok(body.includes('href="/preview/blog"'));
      if (article.cover) assert.ok(body.includes(`src="/preview${article.cover.src}"`));
    }
    assert.ok(index.includes('src="/preview/'));
  }
  assert.throws(() => renderBlog('blog/unknown', '/'), /unknown blog article/);
});

test('client handoff replaces static markup and retains route and language ownership', async () => {
  const main = await readFile(`${root}/src/main.tsx`, 'utf8');
  const app = await readFile(`${root}/src/App.tsx`, 'utf8');
  const language = await readFile(`${root}/src/contexts/LanguageContext.tsx`, 'utf8');
  assert.match(main, /createRoot\(document\.getElementById\('root'\)!\)\.render/);
  assert.doesNotMatch(main, /hydrateRoot\(/);
  assert.ok(main.indexOf('removeStaticSeo(document)') < main.indexOf('createRoot('));
  assert.match(app, /path="\/blog" component=\{Guides\}/);
  assert.match(app, /path="\/blog\/:slug" component=\{GuideArticle\}/);
  assert.match(language, /localStorage\.getItem\('ns_lang'\)/);
  assert.match(language, /document\.documentElement\.lang = lang/);
});
