import { useEffect, useRef, useState } from 'react';

// Copies the current address, so a visitor can share the video page.
export function CopyLinkButton() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyLink() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Older browsers block the clipboard API, so use a hidden field.
      const field = document.createElement('textarea');
      field.value = url;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.top = '-1000px';
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <button className="secondary-btn copy-link" type="button" onClick={copyLink}>
        {copied ? 'Copied' : 'Copy link'}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'The link was copied.' : ''}
      </span>
    </>
  );
}
