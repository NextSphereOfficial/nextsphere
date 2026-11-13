export interface BlogImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

export const blogSrc = (src: string) =>
  /^https?:\/\//.test(src) ? src : `${import.meta.env.BASE_URL.replace(/\/$/, '')}${src.startsWith('/') ? src : `/${src}`}`;

export const absoluteBlogSrc = (src: string) =>
  /^https?:\/\//.test(src) ? src : `https://www.nextsphere.it${src.startsWith('/') ? src : `/${src}`}`;

export function formatBlogDate(iso: string, lang: string) {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(y, m - 1, d)));
}

export function categoryLabel(category: string | undefined, lang: string) {
  const exp = category === 'experience';
  return lang === 'it' ? (exp ? 'Esperienze' : 'Guide pratiche') : (exp ? 'Experiences' : 'Practical guides');
}

export function BlogPhoto({ image, testId, eager, tall }: { image: BlogImage; testId: string; eager?: boolean; tall?: boolean }) {
  return (
    <figure data-testid={testId} className="w-full">
      <div className="rounded-[3px] border border-[#e2dccf] bg-[#efebe2] p-2 sm:p-3">
        <img
          src={blogSrc(image.src)}
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className={`mx-auto h-auto w-full object-contain ${tall ? 'max-h-[34rem]' : 'max-h-[30rem]'}`}
          style={{ aspectRatio: `${image.width} / ${image.height}` }}
        />
      </div>
      {image.caption && (
        <figcaption className="mt-3 flex gap-3 font-['Inter',sans-serif] text-sm leading-6 text-[#777168]">
          <span aria-hidden="true" className="mt-3 h-px w-6 shrink-0 bg-[#c9a66b]" />
          <span>{image.caption}</span>
        </figcaption>
      )}
    </figure>
  );
}
