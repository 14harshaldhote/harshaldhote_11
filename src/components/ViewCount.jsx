import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';

// Counts one view per browser session, then shows the site-wide total. Hidden until the
// count arrives, and stays hidden if the counter isn't available (for example in local dev).
export default function ViewCount() {
  const [views, setViews] = useState(null);

  useEffect(() => {
    let counted = false;
    try { counted = sessionStorage.getItem('viewCounted') === '1'; } catch { /* storage blocked */ }
    fetch(`/api/views${counted ? '' : '?hit=1'}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        setViews(d.views);
        try { sessionStorage.setItem('viewCounted', '1'); } catch { /* storage blocked */ }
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
