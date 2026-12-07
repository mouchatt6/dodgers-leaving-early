'use client';

import { useState } from 'react';

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
    window.setTimeout(() => setState('idle'), 1800);
  };
  return (
    <button type="button" className="copy-button" onClick={onClick} aria-live="polite">
      {state === 'copied' ? 'Copied ✓' : state === 'failed' ? 'Press ⌘C to copy' : label}
    </button>
  );
}
