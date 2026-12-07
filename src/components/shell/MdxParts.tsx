import { REFERENCES, REFERENCE_NUMBER } from '@/data/references';

/** Numbered citation linking to the references panel, e.g. [3]. */
export function Cite({ k }: { k: string }) {
  const keys = k.split(',').map((s) => s.trim());
  return (
    <span className="cite">
      [
      {keys.map((key, i) => {
        const n = REFERENCE_NUMBER[key];
        const ref = REFERENCES.find((r) => r.key === key);
        return (
          <span key={key}>
            {i > 0 && ', '}
            <a href={`#ref-${key}`} title={ref?.text}>
              {n ?? '?'}
            </a>
          </span>
        );
      })}
      ]
    </span>
  );
}

/** A collapsible FAQ item. */
export function Faq({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <div className="faq">
      <details>
        <summary>{q}</summary>
        <div className="faq__body">{children}</div>
      </details>
    </div>
  );
}

export function ReferenceList() {
  return (
    <ol className="references">
      {REFERENCES.map((r) => (
        <li key={r.key} id={`ref-${r.key}`}>
          {r.text}
          {r.url && (
            <>
              {' '}
              <a href={r.url} rel="noreferrer" target="_blank">
                link
              </a>
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
