import React, { FC, useEffect, useRef, useState } from 'react';
import { IconCopy } from '@checkout/app/modules/payment/core/icons';

interface Props {
  value: string;
  label: string;
  copiedLabel: string;
  variant: 'pri' | 'gho';
}

const CopyButton: FC<Props> = ({ value, label, copiedLabel, variant }) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  const handle = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const ta = document.createElement('textarea');
        ta.value = value;
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
        } catch {
          /* noop */
        }
        document.body.removeChild(ta);
      }
    } catch {
      /* clipboard unavailable — ignore */
    }
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1300);
  };

  return (
    <button type="button" className={`zp-btn ${variant}`} onClick={handle} disabled={copied}>
      <IconCopy />
      <span>{copied ? `${copiedLabel} ✓` : label}</span>
    </button>
  );
};

export default CopyButton;
