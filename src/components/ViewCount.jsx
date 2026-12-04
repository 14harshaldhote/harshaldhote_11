import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';

// Only visits to the live site count; local dev and Vercel preview links never do.
const LIVE_HOST = 'harshaldhote-11.vercel.app';
const OWNER_KEY = 'notMyView';

// Visiting the site once with ?me marks this browser as the owner's, so its visits are never
// counted (it still sees the total). ?me=off undoes it.
function isOwner() {
  try {
    const flag = new URLSearchParams(window.location.search).get('me');
    if (flag === 'off') localStorage.removeItem(OWNER_KEY);
    else if (flag !== null) localStorage.setItem(OWNER_KEY, '1');
    return localStorage.getItem(OWNER_KEY) === '1';
  } catch {
    return false;
  }
}

// Counts one view per visitor session, then shows the site-wide total. Hidden until the count
// arrives, and stays hidden if the counter isn't available.
export default function ViewCount() {
  const [views, setViews] = useState(null);

  useEffect(() => {
    let counted = false;
    try { counted = sessionStorage.getItem('viewCounted') === '1'; } catch { /* storage blocked */ }
    const countable = window.location.hostname === LIVE_HOST && !navigator.webdriver && !isOwner() && !counted;
    fetch(`/api/views/${countable ? '?hit=1' : ''}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        setViews(d.views);
        if (countable) try { sessionStorage.setItem('viewCounted', '1'); } catch { /* storage blocked */ }
      })
      .catch(() => {});
  }, []);

  if (views == null) return null;
  return (
    <p className="inline-flex items-center gap-1.5" aria-label={`${views.toLocaleString('en-IN')} views`}>
      <Eye size={13} strokeWidth={1.75} aria-hidden="true" />
      {views.toLocaleString('en-IN')} views
    </p>
  );
}
