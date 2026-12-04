import Monogram from './Monogram';
import { profile } from '../data/profile';
import { useActiveSection } from '../hooks/useActiveSection';

const links = [
  { id: 'work', label: 'Work' },
  { id: 'blog', label: 'Blog' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

// 'top' is observed too, so scrolling back to the hero clears the highlight.
const observedIds = ['top', ...links.map((l) => l.id)];

// On a blog post the section links point back to the home page.
export default function Header({ home = true }) {
  const onPage = useActiveSection(home ? observedIds : []);
  const active = home ? onPage : 'blog';
  const base = home ? '' : '/';

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/80 backdrop-blur-md">
      <div className="shell flex h-14 items-center justify-between gap-4">
        <a href={home ? '#top' : '/'} className="flex items-center gap-2.5 rounded text-ink">
          <Monogram className="h-7 w-7" />
          <span className="text-[15px] font-medium tracking-tight">{profile.name}</span>
        </a>

        <nav aria-label="Sections" className="hidden h-full md:block">
          <ul className="flex h-full items-center gap-1">
            {links.map(({ id, label }) => {
              const isActive = active === id;
              return (
                <li key={id} className="relative flex h-full items-center">
                  <a
                    href={`${base}#${id}`}
                    aria-current={isActive ? (home ? 'location' : 'page') : undefined}
                    className={`rounded px-3 py-1.5 font-mono text-[12px] uppercase tracking-[0.08em] transition-colors ${
                      isActive ? 'text-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {label}
                  </a>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3 -bottom-px h-px bg-accent transition-opacity ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
