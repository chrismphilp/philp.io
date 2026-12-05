'use client';

import { useEffect, useId, useRef, useState } from 'react';
import ExportedImage from 'next-image-export-optimizer';
import styles from './PangramBadge.module.css';

type PangramBadgeProps = { wordCount: number; historyUrl?: string };

export default function PangramBadge({ wordCount, historyUrl }: PangramBadgeProps) {
  const badge = useRef<HTMLSpanElement>(null);
  const touchOnFox = useRef(false);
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

  const triggerProps = {
    className: styles.trigger,
    'aria-describedby': tooltipId,
    'aria-expanded': open,
  };
  const contents = (
    <>
      <ExportedImage
        src="/blog/images/pangram.svg"
        alt=""
        width={16}
        height={16}
        placeholder="empty"
      />
      <span id={tooltipId} role="tooltip" hidden={!open} className={styles.tooltip}>
        {wordCount < 150 ? '100% likely human - short text' : '100% human written'}
      </span>
    </>
  );

  return (
    <span
      ref={badge}
      className={styles.badge}
      onFocus={(event) => {
        if (event.target.matches(':focus-visible')) setOpen(true);
      }}
      onBlur={() => setOpen(false)}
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
      {historyUrl ? (
        <a
          {...triggerProps}
          href={historyUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View Pangram report"
          onPointerDown={(event) => {
            // On touch, the fox toggles the label and tapping that label opens the report.
            touchOnFox.current =
              event.pointerType === 'touch' &&
              !(event.target instanceof Element && event.target.closest('[role="tooltip"]'));
          }}
          onClick={(event) => {
            if (touchOnFox.current && event.detail > 0) {
              event.preventDefault();
              setOpen((visible) => !visible);
            }
            touchOnFox.current = false;
          }}
        >
          {contents}
        </a>
      ) : (
        <button
          {...triggerProps}
          type="button"
          aria-label="Pangram rating"
          onClick={() => setOpen((visible) => !visible)}
        >
          {contents}
        </button>
      )}
    </span>
  );
}
