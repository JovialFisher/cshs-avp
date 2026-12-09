import { useEffect, useState } from 'react';

// Open state for a small panel. Escape or a click outside `keepSelector`
// closes it, so every popover behaves the same way.
export function usePopover(keepSelector) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onDocClick = (event) => {
      if (!event.target.closest(keepSelector)) {
        setOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, keepSelector]);

  return [open, setOpen];
}
