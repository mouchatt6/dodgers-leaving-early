import '@/styles/components.css';
import {
  Callout,
  CarStream,
  FigureFrame,
  HeroScene,
  InningHeader,
  Scoreboard,
  SegmentNumber,
  Stadium,
  TldrCard,
} from '@/components/stadium';

export const metadata = { title: 'Stadium art demo' };

const full = { state: 'full' } as const;

export default function Page() {
  return (
    <main>
      <HeroScene cycle>
        <h1 style={{ font: '700 var(--fs-6) var(--font-display)', margin: 0, textTransform: 'uppercase' }}>Bottom of the 7th.</h1>
        <p style={{ fontSize: 'var(--fs-3)', color: 'var(--text-muted)', margin: '0.5rem 0 0' }}>
          Leave now and beat the traffic, or stay for the end?
        </p>
      </HeroScene>

      <div style={{ width: 'min(var(--wide-width), 100% - 2rem)', margin: '0 auto' }}>
        <TldrCard items={['Stand-in finding one.', 'Stand-in finding two.', 'Stand-in finding three.']} />
        <InningHeader n={3} title="The crowd and the traffic" />

        <FigureFrame id="figure-1" number={1} title="All sections full" caption="Illustrative, not to scale." wide>
          <Stadium sections={[full, full, full]} />
        </FigureFrame>

        <FigureFrame id="figure-2" number={2} title="Section 2 empty, cars on the early road" wide>
          <Stadium sections={[full, { state: 'empty', highlight: true }, full]}>
            <CarStream path="feeder-2" count={3} progress={0.9} />
            <CarStream path="early" count={6} progress={0.55} density={1.4} />
            <CarStream path="main" count={8} progress={0.7} density={2.2} braking mode="queue" seed={1} />
          </Stadium>
        </FigureFrame>

        <FigureFrame id="figure-3" number={3} title="Early exit closed, section 1 emptying" wide>
          <Stadium
            sections={[{ state: 'emptying', highlight: true }, full, full]}
            gates={{ early: 'closed', main: 'open' }}
          />
        </FigureFrame>

        <FigureFrame id="figure-4" number={4} title="Early exit capped; signal on sections 1 and 3" wide>
          <Stadium sections={[full, full, full]} gates={{ early: 'capped', main: 'open' }} signal={[0, 2]} />
        </FigureFrame>

        <FigureFrame id="figure-5" number={5} title="Scoreboard readout">
          <div style={{ maxWidth: 520 }}>
            <Scoreboard
              title="Payoffs"
              inning="BOT 7"
              rows={[
                { label: 'Section 1', color: 'var(--c-section-1)', value: -1, arrow: 'down', arrowLabel: '-3' },
                { label: 'Section 2', color: 'var(--c-section-2)', value: -3, arrow: 'up', arrowLabel: '+2' },
                { label: 'Section 3', color: 'var(--c-section-3)', value: -3, note: 'stays' },
              ]}
              status="NASH EQUILIBRIUM"
            />
          </div>
          <p>
            Numerals: <SegmentNumber value={-3} /> <SegmentNumber value="-11/5" /> <SegmentNumber value={0.473} />
          </p>
        </FigureFrame>
        <Callout title="Caveat" tone="caveat">Parameters are illustrative.</Callout>
        <details className="appendix-panel" open>
          <summary>Stability and the Nash map</summary>
          <p>Appendix content here.</p>
          <button className="copy-button" type="button">Copy</button>
        </details>
      </div>
    </main>
  );
}
