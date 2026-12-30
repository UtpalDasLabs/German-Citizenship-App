// Story reel "Dinner for One" (31 Dec 2026). Script, claims and character sheet: private repo
// series/shorts/dinner-for-one-story.md; pictures: series/shorts/dinner-for-one/. Render:
//   npx remotion render src/reels/dinner01/index.tsx Dinner01 out/dinner01.mp4 --public-dir=out/dinner01-media
import React from 'react';
import { AbsoluteFill, Audio, Composition, Img, Sequence, interpolate, registerRoot, spring, staticFile, useCurrentFrame } from 'remotion';
import words from './words.json';
import '@fontsource/inter/700.css';
import '@fontsource/inter/900.css';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const INK = '#FFF8EA', GOLD = '#F2C45A', DARK = '#0E2F36';
const END = 92;

const Pop = ({ d = 0, style, children }: { d?: number; style?: React.CSSProperties; children?: React.ReactNode }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - d, fps: FPS, config: { damping: 13, mass: 0.6 } });
  return <div style={{ opacity: frame >= d ? Math.min(1, s * 2) : 0, scale: String(0.6 + 0.4 * s), ...style }}>{children}</div>;
};
const At = ({ y, x = 540, children }: { y: number; x?: number; children: React.ReactNode }) => (
  <div style={{ position: 'absolute', left: x - 540, width: 1080, top: y, height: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>{children}</div>
);
const Tag = ({ children, d = 0, size = 68, bg = GOLD, color = DARK, rotate = -3 }: { children: React.ReactNode; d?: number; size?: number; bg?: string; color?: string; rotate?: number }) => (
  <Pop d={d} style={{ background: bg, color, fontSize: size, fontWeight: 900, padding: '16px 36px', borderRadius: 18, rotate: `${rotate}deg`, textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.15, boxShadow: '0 20px 50px rgba(0,0,0,.45)' }}>{children}</Pop>
);
const Stamp = ({ children, d = 0, size = 74 }: { children: React.ReactNode; d?: number; size?: number }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame - d, [0, 6], [2.2, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <div style={{ opacity: frame >= d ? 1 : 0, scale: String(t), rotate: '-6deg', border: `10px solid ${GOLD}`, color: GOLD, fontSize: size, fontWeight: 900, padding: '14px 36px', borderRadius: 22, background: 'rgba(14,47,54,.92)', textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.15 }}>{children}</div>;
};
/** A picture with a slow zoom from `from` to `to` around (ox, oy), plus small punches at the `hits` frames. */
const Pic = ({ n, len, from = 1.04, to = 1.14, ox = 50, oy = 45, hits = [], tilt }: { n: string; len: number; from?: number; to?: number; ox?: number; oy?: number; hits?: number[]; tilt?: number }) => {
  const frame = useCurrentFrame();
  const punch = hits.reduce((a, h) => a + (frame >= h ? 0.07 * Math.min(1, (frame - h) / 5) : 0), 0);
  const r = tilt === undefined ? 0 : interpolate(frame - tilt, [0, 5, 16], [0, 4, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <Img src={staticFile(n)} style={{ width: '100%', height: '100%', objectFit: 'cover', transformOrigin: `${ox}% ${oy}%`, scale: String(interpolate(frame, [0, len], [from, to]) + punch + (r ? 0.05 : 0)), rotate: `${r}deg` }} />
      <AbsoluteFill style={{ background: 'linear-gradient(rgba(5,25,30,.45) 0%, rgba(5,25,30,0) 22%, rgba(5,25,30,0) 64%, rgba(5,25,30,.8) 100%)' }} />
    </AbsoluteFill>
  );
};
const Counter = ({ a, b, at, extra }: { a: number; b: number; at: number; extra?: number }) => {
  const frame = useCurrentFrame();
  const n = Math.min(b, a + Math.max(0, Math.floor((frame - at) / 7) + 1));
  return (
    <>
      <At y={480} x={190}>
        <div style={{ background: 'rgba(14,47,54,.92)', border: `8px solid ${GOLD}`, borderRadius: 30, padding: '10px 34px', textAlign: 'center', color: INK }}>
          <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1.05, color: GOLD }}>{frame < at ? a : n}</div>
          <div style={{ fontSize: 34, fontWeight: 700 }}>glasses</div>
        </div>
      </At>
      {extra !== undefined && <At y={670} x={290}><Stamp d={extra} size={76}>+ 1 VASE</Stamp></At>}
    </>
  );
};

type S = { at: number; c: (len: number) => React.ReactNode };
const SCENES: S[] = [
  { at: 0, c: (l) => (<><Pic n="s01.jpg" len={l} from={1.05} to={1.4} ox={78} oy={32} /><At y={330}><Stamp d={f(0.4)} size={120}>TONIGHT</Stamp></At></>) },
  { at: 4.5, c: (l) => (<><Pic n="s02.jpg" len={l} from={1.1} to={1.18} /><At y={300}><Tag d={f(0.3)} size={100}>HIS JOB</Tag></At></>) },
  { at: 6.0, c: (l) => (<><Pic n="s03.jpg" len={l} hits={[f(2.2)]} oy={50} /><At y={250} x={780}><Tag d={f(0.6)}>JAMES</Tag></At><At y={380} x={300}><Tag d={f(2.1)} bg={INK}>MISS SOPHIE</Tag></At><At y={560}><Stamp d={f(3.6)} size={170}>90</Stamp></At></>) },
  { at: 11.35, c: (l) => <Cards len={l} /> },
  { at: 15.4, c: (l) => (<><Pic n="s05.jpg" len={l} from={1.3} to={1.05} oy={48} /><At y={340}><Tag d={f(1.8)} size={76}>4 EMPTY CHAIRS</Tag></At></>) },
  { at: 19.4, c: (l) => (<><Pic n="s06.jpg" len={l} to={1.2} oy={35} /><At y={320}><Tag d={f(1.5)} size={60} bg={INK}>{'SAME PROCEDURE\nAS LAST YEAR?'}</Tag></At></>) },
  { at: 23.35, c: (l) => (<><Pic n="s07.jpg" len={l} from={1.1} to={1.18} /><At y={1180}><Stamp d={f(0.2)}>{'SAME PROCEDURE\nAS EVERY YEAR'}</Stamp></At></>) },
  { at: 26.05, c: (l) => (<><Pic n="s08.jpg" len={l} to={1.08} oy={55} /><At y={230}><Tag d={f(1.7)} size={72}>{'1 BUTLER = 4 GUESTS'}</Tag></At></>) },
  { at: 32.35, c: (l) => (<><Pic n="s09.jpg" len={l} to={1.18} oy={60} /><At y={240}><Tag d={f(0.2)}>SOUP + SHERRY</Tag></At><Counter a={0} b={4} at={f(1.7)} /></>) },
  { at: 37.6, c: (l) => (<><Pic n="s10.jpg" len={l} hits={[f(2.6)]} tilt={f(3.9)} /><At y={240}><Tag d={f(0.2)}>FISH + WHITE WINE</Tag></At><Counter a={4} b={8} at={f(1.7)} /></>) },
  { at: 42.65, c: (l) => (<><Pic n="s11.jpg" len={l} hits={[f(1.9)]} ox={68} oy={50} /><At y={240}><Tag d={f(0.2)} size={60}>CHICKEN + CHAMPAGNE</Tag></At><Counter a={8} b={12} at={f(0.9)} /><At y={1200}><Tag d={f(4.2)} bg={INK} size={80}>SIR TOBY</Tag></At></>) },
  { at: 48.55, c: (l) => (<><Pic n="s12.jpg" len={l} hits={[f(2.6)]} ox={60} oy={35} /><At y={240}><Tag d={f(0.2)}>FRUIT + PORT</Tag></At><Counter a={12} b={15} at={f(0.8)} extra={f(3.4)} /></>) },
  { at: 53.2, c: (l) => (<><Pic n="s13.jpg" len={l} hits={[f(2.3)]} oy={50} /><At y={340}><Stamp d={f(3.3)}>{'SAME PROCEDURE\nAS EVERY YEAR'}</Stamp></At></>) },
  { at: 59.3, c: (l) => (<><Pic n="s14.jpg" len={l} hits={[f(1.7), f(3.4), f(4.7)]} to={1.1} /><At y={260} x={300}><Tag d={f(1.7)}>BRITISH</Tag></At><At y={390} x={780}><Tag d={f(3.3)} rotate={3}>BRITISH</Tag></At><At y={540}><Tag d={f(5.9)} bg={INK}>ENGLISH</Tag></At></>) },
  { at: 66.2, c: (l) => (<><Pic n="s15.jpg" len={l} from={1.12} to={1.22} ox={20} /><At y={330}><Stamp d={f(2.9)} size={100}>HAMBURG 1963</Stamp></At></>) },
  { at: 70.75, c: (l) => (<><Pic n="s16.jpg" len={l} to={1.22} oy={55} /><At y={330}><Tag d={f(0.3)} size={76}>{'EVERY YEAR\nSINCE 1972'}</Tag></At></>) },
  { at: 74.65, c: (l) => (<><Pic n="s17.jpg" len={l} hits={[f(3.4), f(6.1)]} oy={55} /><At y={320}><Tag d={f(4.7)} size={110}>2018</Tag></At><At y={520}><Stamp d={f(6.2)} size={84}>55 YEARS LATE</Stamp></At></>) },
  { at: 82.65, c: (l) => (<><Pic n="s18.jpg" len={l} from={1.04} to={1.3} oy={55} hits={[f(4.1)]} /><Sequence durationInFrames={f(6.05)} layout="none"><At y={340}><Stamp d={f(4.1)}>{'SAME PROCEDURE\nAS EVERY YEAR'}</Stamp></At></Sequence><At y={340}><Tag d={f(6.1)} size={110}>AND YOU?</Tag></At></>) },
];

const Cards = ({ len }: { len: number }) => {
  const x = interpolate(useCurrentFrame(), [12, len - 14], [0, -847], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const names: [string, number][] = [['Sir\nToby', 308], ['Admiral\nvon Schneider', 771], ['Mr\nPomeroy', 1195], ['Mr Winter-\nbottom', 1638]];
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: x, top: 0, width: 1927, height: 1920 }}>
        <Img src={staticFile('s04.jpg')} style={{ width: '100%', height: '100%' }} />
        {names.map(([n, cx], i) => (
          <Pop key={n} d={4 + i * 24} style={{ position: 'absolute', left: cx - 190, width: 380, top: 985, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'pre-line', textAlign: 'center', fontSize: 46, lineHeight: 1.1, fontWeight: 900, color: DARK }}>{n}</Pop>
        ))}
      </div>
      <At y={330}><Tag d={6} size={90}>4 FRIENDS</Tag></At>
    </AbsoluteFill>
  );
};

type W = [string, number, number];
const chunks: W[][] = [];
{
  let c: W[] = [];
  for (const w of words as W[]) {
    c.push(w);
    if (c.length === 3 || /[.?!:,]"?$/.test(w[0])) { chunks.push(c); c = []; }
  }
  if (c.length) chunks.push(c);
}
const Captions = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0;
  while (i + 1 < chunks.length && chunks[i + 1][0][1] <= t) i++;
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 1390, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 18px' }}>
      {chunks[i].map(([w, s], k) => (
        <span key={i + '-' + k} style={{ fontSize: 74, fontWeight: 900, color: t >= s && (k + 1 >= chunks[i].length || t < chunks[i][k + 1][1]) ? GOLD : INK, textShadow: '0 0 14px rgba(0,0,0,.95), 0 6px 18px rgba(0,0,0,.9)' }}>{w}</span>
      ))}
    </div>
  );
};

const Reel = () => (
  <AbsoluteFill style={{ background: DARK, fontFamily: 'Inter', color: INK }}>
    <Audio src={staticFile('voice.mp3')} />
    <Audio src={staticFile('bed.wav')} volume={0.35} />
    {SCENES.map((s, i) => {
      const from = f(s.at), len = f(i + 1 < SCENES.length ? SCENES[i + 1].at : END) - from;
      return <Sequence key={i} from={from} durationInFrames={len}>{s.c(len)}</Sequence>;
    })}
    <Captions />
  </AbsoluteFill>
);

registerRoot(() => <Composition id="Dinner01" component={Reel} durationInFrames={f(END)} fps={FPS} width={1080} height={1920} />);
