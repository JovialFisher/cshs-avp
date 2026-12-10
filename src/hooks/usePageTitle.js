import { useEffect } from 'react';

// The tab shows which page or video you are on, not just the site name.
export function usePageTitle(title) {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
}
