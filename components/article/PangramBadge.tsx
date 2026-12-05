'use client';

import { useEffect, useId, useRef, useState } from 'react';
import ExportedImage from 'next-image-export-optimizer';
import styles from './PangramBadge.module.css';

export default function PangramBadge({ shortTextVerdict }: { shortTextVerdict?: string }) {
  const badge = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !badge.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', dismissOutside, true);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside, true);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [open]);

  return (
    <span
      ref={badge}
      className={styles.badge}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (
          event.pointerType !== 'touch' &&
          !event.currentTarget.querySelector(':focus-visible')
        ) {
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        className={styles.trigger}
        aria-label="Pangram rating"
        aria-describedby={tooltipId}
        aria-expanded={open}
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((visible) => !visible)}
      >
        <ExportedImage
          src="/blog/images/pangram.svg"
          alt=""
          width={16}
          height={16}
          placeholder="empty"
        />
      </button>
      <span id={tooltipId} role="tooltip" hidden={!open} className={styles.tooltip}>
        {shortTextVerdict ? (
          <>
            100% human · short text
            <br />
            {shortTextVerdict}
          </>
        ) : (
          '100% human written'
        )}
      </span>
    </span>
  );
}
