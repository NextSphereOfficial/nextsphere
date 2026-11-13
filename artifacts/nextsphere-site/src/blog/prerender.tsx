import { renderToStaticMarkup } from 'react-dom/server';
import { Router } from 'wouter';
import { GuidesContent } from '../pages/Guides';
import { GuideArticleContent } from '../pages/GuideArticle';
import { guideArticles } from './articles';
import type { Language } from '../i18n/translations';

/**
 * Only the body is rendered here: staticRouteMeta owns the initial head.
 * createRoot replaces this markup, rather than hydrating it, so the saved
 * client language and React 19 metadata never conflict with the Italian shell.
 */
export function renderBlog(route: string, base: string, lang: Language = 'it') {
  const slug = route === 'blog' ? undefined : route.replace(/^blog\//, '');
  if (slug !== undefined && !guideArticles[lang].some((article) => article.slug === slug)) {
    throw new Error(`Cannot prerender unknown blog article: ${route} (${lang})`);
  }
  return renderToStaticMarkup(
    <Router base={base.replace(/\/$/, '')} ssrPath={`${base.replace(/\/$/, '')}/${route}`}>
      <nav aria-label={lang === 'it' ? 'Navigazione principale' : 'Main navigation'} className="bg-[#fbfaf7] px-6 py-5">
        <a href={base} className="font-semibold underline">NextSphere — Home</a>
      </nav>
      <main lang={lang}>
        {slug === undefined
          ? <GuidesContent lang={lang} prerender />
          : <GuideArticleContent lang={lang} slug={slug} prerender />}
      </main>
    </Router>,
  );
}
