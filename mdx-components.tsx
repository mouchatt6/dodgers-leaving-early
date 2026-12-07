import type { MDXComponents } from 'mdx/types';
import { Callout, FigureFrame } from '@/components/stadium';
import {
  CoalitionTable,
  EquilibriaTable,
  OwnPayoffTable,
  PayoffTable,
  PolicyTable,
  RegimeTable,
  StateTable,
} from '@/components/figures/Tables';
import { NashField } from '@/components/figures/NashField';
import { Cite, Faq } from '@/components/shell/MdxParts';
import { CrowdSim, PolicyWhatIf } from '@/components/interactives';

/** Figures that break out of the text column. */
const WIDE = new Set(['figure-4', 'figure-9']);

function Figure({ id, title, caption, children }: { id: string; title: string; caption?: string; children: React.ReactNode }) {
  const number = Number(id.replace(/\D+/g, ''));
  return (
    <FigureFrame id={id} number={number} title={title} caption={caption} wide={WIDE.has(id)}>
      {children}
    </FigureFrame>
  );
}

function Note({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <Callout tone="caveat" title={title}>
      {children}
    </Callout>
  );
}

const components: MDXComponents = {
  Figure,
  Note,
  Faq,
  Cite,
  OwnPayoffTable,
  PayoffTable,
  StateTable,
  EquilibriaTable,
  CoalitionTable,
  RegimeTable,
  PolicyTable,
  NashField,
  CrowdSim,
  PolicyWhatIf,
};

export function useMDXComponents(overrides: MDXComponents): MDXComponents {
  return { ...overrides, ...components };
}
