import { useCallback } from 'react';

// Native scrolling only. A view change jumps back to the top the way a normal
// page load does, and the wheel is never taken over.
export function useScrollTop() {
  return useCallback(() => {
    window.scrollTo(0, 0);
  }, []);
}
