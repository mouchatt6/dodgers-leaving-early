import { codeToHtml } from 'shiki';
import { CopyButton } from './CopyButton';

/** Build-time syntax highlighting (server component; no client JS beyond the copy button). */
export async function CodeBlock({ code, lang = 'python', title }: { code: string; lang?: string; title?: string }) {
  const html = await codeToHtml(code, { lang, theme: 'github-dark-default' });
  return (
    <div className="code-block">
      <div className="code-block__bar">
        <span className="code-block__title">{title}</span>
        <CopyButton text={code} label="Copy code" />
      </div>
      <div className="code-block__body" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
