import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createServer, type Plugin } from 'vite';
import { translations } from './src/i18n/translations';
import { guideArticles, type GuideArticle } from './src/blog/articles';

// The client and build-time metadata deliberately use the same translations.
const routes = [
  ['pricing', 'pricing'],
  ['airbnb', 'airbnb'],
  ['booking', 'booking'],
  ['guida-digitale-ospiti', 'guideDigitale'],
  ['about', 'about'],
] as const;
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function staticRouteMeta(): Plugin {
  let root: string;
  let base: string;
  return {
    name: 'nextsphere-static-route-meta',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      base = config.base;
    },
    async writeBundle(options) {
      if (!options.dir) throw new Error('Static route metadata requires a build output directory.');
      const shell = await readFile(path.join(options.dir, 'index.html'), 'utf8');
      const pages: { route: string; file: string; title: string; description: string; article?: GuideArticle }[] = [
        ...routes.map(([route, key]) => ({
          route, file: route,
          title: translations.it[`meta.${key}.title`],
          description: translations.it[`meta.${key}.description`],
        })),
        {
          route: 'blog', file: 'blog',
          title: 'Blog per host | NextSphere',
          description: 'Guide pratiche, esperienze e riflessioni sull’ospitalità dal punto di vista di Sam, host e fondatore di NextSphere.',
        },
        ...guideArticles.it.map((article) => ({
          route: `blog/${article.slug}`,
          file: `blog-${article.slug}`,
          title: `${article.title} | NextSphere`,
          description: article.description,
          article,
        })),
      ];
      // An isolated Vite module loader compiles the same TSX used by the client,
      // without starting another HTTP server or loading application plugins.
      const renderer = await createServer({
        configFile: false, root, base,
        server: { middlewareMode: true, watch: null },
        appType: 'custom',
        esbuild: { jsx: 'automatic' },
        optimizeDeps: { noDiscovery: true, include: [] },
      });
      try {
        const { renderBlog } = await renderer.ssrLoadModule('/src/blog/prerender.tsx');
        for (const { route, file, title, description, article } of pages) {
        const url = `https://www.nextsphere.it/${route}`;
        let html = shell.replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`);
        const values: Record<string, string> = {
          description, 'og:title': title, 'og:description': description, 'og:url': url,
          'twitter:title': title, 'twitter:description': description,
          ...(article ? { 'og:type': 'article' } : {}),
          ...(article?.cover ? {
            'og:image': `https://www.nextsphere.it${article.cover.src}`,
            'twitter:image': `https://www.nextsphere.it${article.cover.src}`,
          } : {}),
        };
        for (const [name, value] of Object.entries(values)) {
          const pattern = new RegExp(`(<meta\\s+(?:name|property)="${name}"\\s+content=")[^"]*(")`);
          if (!pattern.test(html)) throw new Error(`Missing metadata template: ${name}`);
          html = html.replace(pattern, (_match, before, after) => `${before}${escape(value)}${after}`);
        }
        html = html.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`);
        // Homepage FAQs and the demo's VideoObject do not describe these routes.
        html = html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g, (tag, json) => {
          const type = JSON.parse(json)['@type'];
          return type === 'FAQPage' || type === 'VideoObject' ? '' : tag;
        });
        if (article) {
          const schema = {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: article.title,
            description: article.description,
            url,
            author: { '@type': 'Person', name: 'Sam' },
            publisher: { '@type': 'Organization', name: 'NextSphere' },
            inLanguage: 'it',
            ...(article.cover ? { image: `https://www.nextsphere.it${article.cover.src}` } : {}),
            ...(article.publishedAt ? { datePublished: article.publishedAt, dateModified: article.publishedAt } : {}),
          };
          html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>\n</head>`);
        }
        if (route === 'blog' || article) {
          if (!html.includes('<div id="root"></div>')) throw new Error('Missing empty app root for blog prerender.');
          // Use a replacement callback so editorial "$" sequences remain literal.
          html = html.replace('<div id="root"></div>', () => `<div id="root">${renderBlog(route, base)}</div>`);
        }
        await writeFile(path.join(options.dir, `${file}.html`), html);
        }
      } finally {
        await renderer.close();
      }
    },
  };
}
