'use client';

import { useEffect } from 'react';

export default function ArchivePosition() {
  useEffect(() => {
    // After "All writing" lands on the card, Chrome would reuse this fragment
    // on Back, overriding the reader's later scroll position in the archive.
    const { hash, pathname, search } = window.location;
    if (!hash.startsWith('#post-') || !document.getElementById(hash.slice(1))) return;

    const frame = requestAnimationFrame(() => {
      if (window.location.hash === hash && window.location.pathname === pathname) {
        window.history.replaceState(window.history.state, '', pathname + search);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return null;
}
