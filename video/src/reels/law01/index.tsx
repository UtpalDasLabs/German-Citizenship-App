// Law reel 01 "Sounds made up". Narration and claim sheet: private repo
// series/law-reels/01-sounds-made-up.md; 3D clips: longform/law-reels.clips.json. Render (media in a folder of your own):
//   npx remotion render src/reels/law01/index.tsx Law01 out/law01.mp4 --public-dir=<media>
import React from 'react';
import { AbsoluteFill, Audio, Composition, Img, OffthreadVideo, Sequence, interpolate, registerRoot, spring, staticFile, useCurrentFrame } from 'remotion';
import words from './words.json';
import '@fontsource/inter/500.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/900.css';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const INK = '#F4F7FB', GOLD = '#F2C94C', DARK = '#10243A', PAPER = '#FBF8F0', RED = '#E5484D', GREEN = '#2E9E6B';
const END = 40.4;

const Pop = ({ d = 0, style, children }: { d?: number; style?: React.CSSProperties; children?: React.ReactNode }) => {
  const s = spring({ frame: useCurrentFrame() - d, fps: FPS, config: { damping: 13, mass: 0.6 } });
  return <div style={{ opacity: Math.min(1, s * 2), scale: String(0.6 + 0.4 * s), ...style }}>{children}</div>;
};
/** A block centred on a height of the 1920 frame. */
const At = ({ y, children }: { y: number; children: React.ReactNode }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, height: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>{children}</div>
);
const Tag = ({ children, bg = GOLD, color = DARK, d = 0, size = 66, rotate = -3 }: { children: React.ReactNode; bg?: string; color?: string; d?: number; size?: number; rotate?: number }) => (
  <Pop d={d} style={{ background: bg, color, fontSize: size, fontWeight: 900, padding: '18px 40px', borderRadius: 16, rotate: `${rotate}deg`, textAlign: 'center', maxWidth: 960, boxShadow: '0 20px 50px rgba(0,0,0,.45)' }}>{children}</Pop>
);
const Stamp = ({ children, color = RED, d = 0, size = 110 }: { children: React.ReactNode; color?: string; d?: number; size?: number }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame - d, [0, 6], [2.2, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <div style={{ opacity: frame >= d ? 1 : 0, scale: String(t), rotate: '-9deg', border: `12px solid ${color}`, color, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, padding: '8px 40px', borderRadius: 20, background: 'rgba(255,255,255,.94)' }}>{children}</div>;
};
const Full = ({ img, video, from = 0, zoom = 0.0009, pos = '50% 50%', dim = 0.25 }: { img?: string; video?: string; from?: number; zoom?: number; pos?: string; dim?: number }) => {
  const frame = useCurrentFrame();
  const st: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, scale: String(1.04 + frame * zoom) };
  return (
    <AbsoluteFill>
      {img ? <Img src={staticFile(img)} style={st} /> : <OffthreadVideo muted src={staticFile(video!)} startFrom={f(from)} style={st} />}
      <AbsoluteFill style={{ background: `linear-gradient(rgba(5,15,30,${dim + 0.25}) 0%, rgba(5,15,30,${dim}) 35%, rgba(5,15,30,${dim}) 62%, rgba(5,15,30,.82) 100%)` }} />
    </AbsoluteFill>
  );
};

const Apple = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <path d="M 0 -45 C 55 -80 90 -25 68 30 C 52 75 20 70 0 58 C -20 70 -52 75 -68 30 C -90 -25 -55 -80 0 -45 Z" fill="#D9382F" />
    <path d="M 0 -45 Q 4 -80 22 -92" stroke="#6B3F1F" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M 14 -76 Q 48 -108 66 -76 Q 40 -54 14 -76 Z" fill="#4C9A3F" />
    <ellipse cx={-32} cy={-18} rx={13} ry={22} fill="#fff" opacity={0.35} />
  </g>
);

const Law = ({ n, title, lines, mark, d = 4 }: { n: string; title: string; lines: string; mark: string; d?: number }) => {
  const frame = useCurrentFrame();
  const sweep = interpolate(frame, [d + 6, d + 24], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const [a, b] = lines.split(mark);
  return (
    <Pop style={{ width: 960, background: PAPER, color: DARK, borderRadius: 20, padding: '46px 54px', rotate: '-1.5deg', boxShadow: '0 40px 90px rgba(0,0,0,.55)' }}>
      <div style={{ fontSize: 70, fontWeight: 900 }}>§ {n} BGB</div>
      <div style={{ fontSize: 36, fontWeight: 700, color: '#6B7A8C', marginBottom: 26 }}>{title}</div>
      <div style={{ fontSize: 56, fontWeight: 500, lineHeight: 1.45 }}>
        {a}
        <span style={{ fontWeight: 900, background: `linear-gradient(90deg, ${GOLD} ${sweep}%, transparent ${sweep}%)`, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '2px 6px' }}>{mark}</span>
        {b}
      </div>
      <div style={{ fontSize: 28, color: '#6B7A8C', marginTop: 28 }}>German Civil Code, short version in English. Checked 28 Dec 2026.</div>
    </Pop>
  );
};
const Card = ({ children }: { children: React.ReactNode }) => (
  <AbsoluteFill style={{ background: 'radial-gradient(1200px 1100px at 50% 30%, #234E7C, #0A1A2B 72%)' }}>{children}</AbsoluteFill>
);
const Note = ({ rotate = -8, w = 720 }: { rotate?: number; w?: number }) => (
  <Pop style={{ width: w, height: w * 0.54, borderRadius: 18, background: 'linear-gradient(135deg,#9FC6E8,#5B8FC4)', border: '10px solid #E8F2FB', rotate: `${rotate}deg`, boxShadow: '0 40px 80px rgba(0,0,0,.5)', color: '#0F2D4F', position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 40, top: 20, fontSize: w * 0.22, fontWeight: 900 }}>20</div>
    <div style={{ position: 'absolute', right: 40, bottom: 26, fontSize: w * 0.1, fontWeight: 900, letterSpacing: 8 }}>EURO</div>
    <div style={{ position: 'absolute', right: 70, top: 40, width: w * 0.26, height: w * 0.26, borderRadius: '50%', border: '8px dotted #F2C94C' }} />
  </Pop>
);

// ---- scenes, timed on the narration
const Hook = () => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, 14], [380, 900], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <Full img="fence.jpg" zoom={0.002} dim={0.1} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}><g transform={`translate(540 ${y}) rotate(${frame < 14 ? frame * 9 : 126 - 126})`}><Apple s={2.6} /></g></svg>
      <At y={420}><Tag size={96}>KEEP THAT APPLE</Tag></At>
      <At y={1210}><Stamp d={f(0.55)} color={GREEN} size={130}>YOURS?</Stamp></At>
    </AbsoluteFill>
  );
};
const Clip = ({ file, from, children }: { file: string; from: number; children?: React.ReactNode }) => (
  <AbsoluteFill>
    <OffthreadVideo muted src={staticFile(file)} startFrom={f(from)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(rgba(5,15,30,.25) 0%, transparent 25%, transparent 66%, rgba(5,15,30,.6) 100%)' }} />
    {children}
  </AbsoluteFill>
);
const Fall = () => (
  <Clip file="apple-fall.mp4" from={1}>
    <At y={330}><Tag size={66}>Oma's tree, Noah's garden</Tag></At>
    <At y={1390}><div style={{ fontSize: 30, fontWeight: 700 }}>made-up neighbours</div></At>
  </Clip>
);
const Law911 = () => (
  <Card>
    <At y={800}><Law n="911" title="Fruit that falls over" lines="Fruit that falls from a tree or bush onto a neighbouring plot counts as fruit of that plot. Not if the plot is in public use." mark="counts as fruit of that plot" /></At>
    
  </Card>
);
const Fallen = () => (<AbsoluteFill><Full img="fallen.jpg" /><At y={700}><Tag size={96}>IT HAS TO FALL</Tag></At><At y={1150}><Stamp d={f(0.6)} color={GREEN}>FALLEN ✓</Stamp></At></AbsoluteFill>);
const Picking = () => (<AbsoluteFill><Full video="tree.mp4" from={3} /><At y={700}><Tag size={80}>picked off the branch?</Tag></At><At y={1090}><Stamp d={f(1.4)} size={150}>✗ NOPE</Stamp></At></AbsoluteFill>);
const Found = () => (<AbsoluteFill style={{ background: 'repeating-linear-gradient(90deg,#77797F 0 268px,#5E6066 268px 272px), #6E7076' }}><At y={480}><Tag size={90}>FOUND €20?</Tag></At><At y={950}><Note /></At></AbsoluteFill>);
const Report = () => (<AbsoluteFill><Full img="money.jpg" /><At y={950}><Stamp size={130}>REPORT IT</Stamp></At></AbsoluteFill>);
const Ten = () => (
  <Card>
    <At y={560}><Tag size={60}>worth more than</Tag></At>
    <At y={880}><Pop style={{ fontSize: 520, fontWeight: 900, color: GOLD }}>€10</Pop></At>
    <At y={1260}><Tag d={f(1.6)} bg={INK} size={64}>and you take it</Tag></At>
  </Card>
);
const Whose = () => (<Clip file="found-money.mp4" from={2} />);
const Law965 = () => (
  <Card>
    <At y={830}><Law n="965" title="A finder's duty to report" lines="If the finder does not know who is entitled to the thing, they must report the find to the competent authority without delay. No report is needed if it is worth no more than ten euros." mark="report the find to the competent authority" /></At>
  </Card>
);
const Months = () => {
  const n = Math.min(6, 1 + Math.floor(useCurrentFrame() / 3));
  return (
    <Card>
      <At y={880}>
        <Pop style={{ width: 640, background: PAPER, borderRadius: 30, overflow: 'hidden', textAlign: 'center', boxShadow: '0 40px 90px rgba(0,0,0,.55)' }}>
          <div style={{ background: RED, color: '#fff', fontSize: 80, fontWeight: 900, padding: 26 }}>MONTH</div>
          <div style={{ color: DARK, fontSize: 360, fontWeight: 900, lineHeight: 1.15 }}>{n}</div>
        </Pop>
      </At>
      <At y={1290}><Tag d={f(0.3)} bg={INK}>nobody claims it</Tag></At>
    </Card>
  );
};
const Law973 = () => (
  <Card>
    <At y={830}><Law n="973" title="When the finder becomes the owner" d={0} lines="Six months after the find is reported, the finder becomes the owner, unless someone entitled to it has turned up or registered a claim." mark="the finder becomes the owner" /></At>
  </Card>
);
const Yours = () => (<Clip file="found-money.mp4" from={6}><At y={1290}><Stamp color={GREEN} size={130}>YOURS ✓</Stamp></At></Clip>);
const Swarm = () => (<AbsoluteFill><Full video="swarm.mp4" from={1} dim={0.05} /><At y={430}><Tag size={96}>YOUR BEES FLY OFF?</Tag></At></AbsoluteFill>);
const Run = () => (<Clip file="bee-chase.mp4" from={0.8}><At y={380}><Stamp size={180}>RUN!</Stamp></At></Clip>);
const Law961 = () => {
  return (
    <Card>
      <At y={800}><Law n="961" title="Losing ownership of a swarm" lines="A swarm that flies off has no owner any more if the owner does not follow it without delay, or gives up following it." mark="or gives up following it" /></At>
      <At y={1300}><Stamp d={f(1.25)} size={90}>NOBODY'S BEES</Stamp></At>
    </Card>
  );
};
const Gardens = () => (<Clip file="bee-chase.mp4" from={1.9}><At y={330}><Tag size={76}>other people's gardens</Tag></At></Clip>);
const Law962 = () => (
  <Card>
    <At y={830}><Law n="962" title="The owner's right to follow" d={0} lines="While following it, the owner of the swarm may enter other people's land. They must make good the damage this causes." mark="may enter other people's land" /></At>
  </Card>
);
const Damage = () => (<Clip file="bee-chase.mp4" from={5}><At y={360}><Tag bg={DARK} color={GOLD} size={100}>YOU PAY €</Tag></At></Clip>);
const Again = () => (<AbsoluteFill><AbsoluteFill style={{ background: 'radial-gradient(900px 900px at 50% 46%, #6FA35A, #1E4023 75%)' }} /><svg width={1080} height={1920} style={{ position: 'absolute' }}><g transform="translate(540 880)"><Apple s={3.4} /></g></svg><At y={430}><Tag size={84}>SO, THAT APPLE</Tag></At></AbsoluteFill>);
const Choice = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(160deg, #7B4FA8, #2A1440)' }}>
      <At y={450}><Tag size={84}>YOUR CALL</Tag></At>
      <At y={800}><Pop style={{ width: 820, background: GREEN, borderRadius: 30, padding: '60px 0', textAlign: 'center', color: INK, fontSize: 110, fontWeight: 900 }}>KEEP IT</Pop></At>
      <At y={1180}><Pop d={f(0.7)} style={{ width: 820, background: PAPER, borderRadius: 30, padding: '48px 0', textAlign: 'center', color: DARK, fontSize: 90, fontWeight: 900, scale: frame > f(0.9) ? String(1 + 0.03 * Math.sin(frame / 3)) : undefined }}>RING OMA'S BELL</Pop></At>
    </AbsoluteFill>
  );
};

const SCENES: [number, React.FC][] = [
  [0, Hook], [1.36, Fall], [4.3, Law911], [7.7, Fallen], [9.4, Picking],
  [12.4, Found], [13.9, Report], [15.05, Ten], [17.9, Whose], [19.1, Law965],
  [21.15, Months], [22.35, Law973], [23.2, Yours], [24.35, Swarm], [26.2, Run],
  [27.0, Law961], [29.9, Gardens], [31.5, Law962], [33.2, Damage], [35.1, Again], [36.65, Choice],
];

/** One to three words at a time, the spoken one in gold. */
const CHUNKS = (words as [string, number, number][]).reduce<[string, number, number][][]>((out, w) => {
  const last = out[out.length - 1];
  if (!last || last.length >= 3 || /[.?!,:]$/.test(last[last.length - 1][0])) out.push([w]);
  else last.push(w);
  return out;
}, []);
const Captions = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0;
  while (i + 1 < CHUNKS.length && CHUNKS[i + 1][0][1] <= t + 0.03) i++;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1460, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px 20px' }}>
      {CHUNKS[i].map(([w, s], k) => (
        <span key={`${i}-${k}`} style={{ fontSize: 82, fontWeight: 900, color: t >= s - 0.03 && (k + 1 >= CHUNKS[i].length || t < CHUNKS[i][k + 1][1] - 0.03) ? GOLD : INK, WebkitTextStroke: `10px ${DARK}`, paintOrder: 'stroke fill' }}>{w}</span>
      ))}
    </div>
  );
};

const Reel = () => (
  <AbsoluteFill style={{ fontFamily: 'Inter', color: INK, background: DARK }}>
    <Audio src={staticFile('voice.m4a')} />
    {SCENES.map(([start, Scene], i) => (
      <Sequence key={i} from={f(start)} durationInFrames={f(i + 1 < SCENES.length ? SCENES[i + 1][0] : END) - f(start)}>
        <Scene />
      </Sequence>
    ))}
    <div style={{ position: 'absolute', top: 110, left: 60, background: DARK, borderLeft: `12px solid ${GOLD}`, padding: '10px 24px', fontSize: 38, fontWeight: 900, letterSpacing: 3 }}>SOUNDS MADE UP</div>
    <Captions />
  </AbsoluteFill>
);

registerRoot(() => <Composition id="Law01" component={Reel} durationInFrames={f(END)} fps={FPS} width={1080} height={1920} />);
