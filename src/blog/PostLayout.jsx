import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { formatDate, postUrl, posts } from '../data/posts';
import { profile } from '../data/profile';

const label = 'font-mono text-xs uppercase tracking-[0.1em] text-muted';

/** The post's section headings, read from the page, and the one the reader is currently in. */
function useSections(bodyRef) {
  const [sections, setSections] = useState([]);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const headings = [...bodyRef.current.querySelectorAll('h2[id]')];
    setSections(headings.map((h) => ({ id: h.id, title: h.textContent })));

    const onScroll = () => {
      // The current section is the last heading that has scrolled past the top third of the screen.
      const line = window.innerHeight / 3;
      let current = headings[0]?.id ?? null;
      for (const h of headings) if (h.getBoundingClientRect().top < line) current = h.id;
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [bodyRef]);

  return { sections, active };
}

function Contents({ sections, active }) {
  if (sections.length === 0) return null;
  return (
    <nav aria-label="On this page">
      <p className={label}>On this page</p>
      <ol className="mt-4 space-y-1 border-l border-rule">
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={s.id === active ? 'location' : undefined}
              className={`-ml-px block border-l py-1.5 pl-4 text-[13.5px] leading-snug transition-colors ${
                s.id === active ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {s.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Details({ post, links, others }) {
  return (
    <div className="space-y-10">
      <div>
        <p className={label}>About this post</p>
        <dl className="mt-4 space-y-3 text-[13.5px]">
          <div>
            <dt className="text-muted">Published</dt>
            <dd className="text-ink">{formatDate(post.date)}</dd>
          </div>
          <div>
            <dt className="text-muted">Reading time</dt>
            <dd className="text-ink">{post.readTime}</dd>
          </div>
          <div>
            <dt className="text-muted">Topics</dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {post.tags.map((t) => (
                <span key={t} className="rounded border border-rule px-2 py-0.5 font-mono text-[11px] text-ink/80">
                  {t}
                </span>
              ))}
            </dd>
          </div>
        </dl>
        {links.map((l) => (
          <a
            key={l.url}
            href={l.url}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
          >
            {l.label}
            <ArrowRight size={13} strokeWidth={1.75} />
          </a>
        ))}
      </div>

      {others.length > 0 && (
        <nav aria-label="Other posts">
          <p className={label}>Read next</p>
          <ul className="mt-4 space-y-4">
            {others.map((p) => (
              <li key={p.slug}>
                <a href={postUrl(p.slug)} className="block font-serif text-[1.15rem] leading-snug text-ink hover:text-accent">
                  {p.title}
                </a>
                <span className="mt-1 block font-mono text-[11px] text-muted">{p.readTime}</span>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <a href="#top" className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-muted hover:text-ink">
        <ArrowUp size={13} strokeWidth={1.75} />
        Back to top
      </a>
    </div>
  );
}

export default function PostLayout({ slug, links = [], children }) {
  const post = posts.find((p) => p.slug === slug);
  const others = posts.filter((p) => p.slug !== slug);
  const bodyRef = useRef(null);
  const { sections, active } = useSections(bodyRef);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:text-paper"
      >
        Skip to content
      </a>
      <Header home={false} />
      <main id="main">
        {/* On wide screens the post sits between a contents list (left) and its details (right). */}
        <article
          id="top"
          className="shell pb-20 pt-10 md:pb-28 md:pt-16 xl:grid xl:grid-cols-[200px_minmax(0,720px)_200px] xl:justify-center xl:gap-14"
        >
          <aside className="hidden xl:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pt-[4.25rem]">
              <Contents sections={sections} active={active} />
            </div>
          </aside>

          <div className="mx-auto max-w-[720px] xl:mx-0">
            <a href="/#blog" className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-muted hover:text-ink">
              <ArrowLeft size={14} strokeWidth={1.75} />
              All posts
            </a>

            <header className="mt-8 border-b border-rule pb-8">
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-accent">{post.tags.join(' · ')}</p>
              <h1 className="mt-4 font-serif text-[2.6rem] leading-[1.05] text-ink md:text-[3.6rem]">{post.title}</h1>
              <p className="mt-5 text-[18px] leading-relaxed text-muted">{post.summary}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-muted xl:hidden">
                <span>{profile.name}</span>
                <span>{formatDate(post.date)}</span>
                <span>{post.readTime}</span>
                {links.map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="text-ink underline decoration-rule underline-offset-4 hover:decoration-accent">
                    {l.label}
                  </a>
                ))}
              </div>
              <p className="mt-6 hidden font-mono text-xs text-muted xl:block">By {profile.name}</p>
            </header>

            <div ref={bodyRef} className="pb-4">
              {children}
            </div>

            {others.length > 0 && (
              <nav aria-label="More posts" className="mt-16 border-t border-rule pt-8">
                <p className={label}>Read next</p>
                <ul className="mt-4 space-y-4">
                  {others.map((p) => (
                    <li key={p.slug}>
                      <a href={postUrl(p.slug)} className="group inline-flex items-baseline gap-2 font-serif text-2xl text-ink hover:text-accent">
                        {p.title}
                        <ArrowRight size={16} strokeWidth={1.75} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>

          <aside className="hidden xl:block" aria-label="Post details">
            <div className="sticky top-24 pt-[4.25rem]">
              <Details post={post} links={links} others={others} />
            </div>
          </aside>
        </article>
      </main>
      <Footer />
    </>
  );
}
