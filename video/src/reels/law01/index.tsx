// Law reel 01 "Sounds made up". Narration and claim sheet: private repo
// series/law-reels/01-sounds-made-up.md. Render (media in a folder of your own):
//   npx remotion render src/reels/law01/index.tsx Law01 out/law01.mp4 --public-dir=<media>
import React from 'react';
import { AbsoluteFill, Audio, Composition, Img, OffthreadVideo, Sequence, interpolate, registerRoot, spring, staticFile, useCurrentFrame } from 'remotion';
import { Character, type Pose } from '../../kit/Kit';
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

const Person = ({ id, x, pose, flip, name, scale = 1.25 }: { id: string; x: number; pose: Pose; flip?: boolean; name?: string; scale?: number }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} 1340) scale(${scale})`}>
      <Character id={id} pose={pose} frame={frame} flip={flip} />
      {name && <text y={-600} textAnchor="middle" fontSize={46} fontWeight={900} fill={INK} stroke={DARK} strokeWidth={9} paintOrder="stroke">{name}</text>}
    </g>
  );
};

const Yard = ({ children, label = true }: { children: React.ReactNode; label?: boolean }) => (
  <AbsoluteFill style={{ background: 'linear-gradient(#7CC4F0, #CBE9FA 62%, #5DA344 62%, #3F7F30)' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">{children}</svg>
    {label && <div style={{ position: 'absolute', top: 1375, width: '100%', textAlign: 'center', fontSize: 30, fontWeight: 700, color: 'rgba(255,255,255,.85)' }}>made-up neighbours</div>}
  </AbsoluteFill>
);
const Fence = ({ x = 540 }: { x?: number }) => (
  <g transform={`translate(${x} 0)`} fill="#9C6B43" stroke="#6E4628" strokeWidth={4}>
    {[-70, -20, 30].map((k) => <path key={k} d={`M ${k} 1340 V 1020 l 20 -28 l 20 28 V 1340 Z`} />)}
    <rect x={-90} y={1090} width={180} height={28} /><rect x={-90} y={1230} width={180} height={28} />
  </g>
);
const Tree = () => (
  <g>
    <rect x={840} y={760} width={70} height={580} fill="#7A4A2E" />
    <path d="M 860 850 Q 700 800 560 760" stroke="#7A4A2E" strokeWidth={30} fill="none" strokeLinecap="round" />
    {[[870, 650, 210], [720, 700, 140], [1000, 740, 150], [590, 735, 90]].map(([x, y, r]) => <circle key={`${x}`} cx={x} cy={y} r={r} fill="#3E8A3A" />)}
    {[[760, 640], [940, 620], [1010, 760], [860, 750]].map(([x, y]) => <g key={`${x}`} transform={`translate(${x} ${y})`}><Apple s={0.42} /></g>)}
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
const Fall = () => {
  const frame = useCurrentFrame();
  // leaves Oma's branch on "fell", lands on Noah's side of the fence
  const x = interpolate(frame, [f(0.2), f(1.5)], [640, 370], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const y = interpolate(frame, [f(0.2), f(0.7), f(1.5)], [790, 720, 1300], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <Yard>
      <Tree /><Fence />
      <Person id="noah" x={180} pose={frame > f(1.7) ? 'cheer' : 'stand'} name="NOAH" />
      <Person id="oma" x={780} pose={frame > f(1.7) ? 'shrug' : 'stand'} flip name="OMA" />
      <g transform={`translate(${x} ${y}) rotate(${frame * 5})`}><Apple s={0.75} /></g>
      <g transform="translate(540 430)"><text textAnchor="middle" fontSize={64} fontWeight={900} fill={DARK}>{frame < f(1.6) ? "OMA'S TREE" : "NOAH'S GARDEN"}</text></g>
    </Yard>
  );
};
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
    <At y={1260}><Tag d={f(1.6)} bg={INK} size={64}>and you pick it up</Tag></At>
  </Card>
);
const Whose = () => (<Yard label={false}><Person id="noah" x={540} pose="shrug" scale={1.5} /><text x={540} y={450} textAnchor="middle" fontSize={300} fontWeight={900} fill={DARK}>?</text></Yard>);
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
const Yours = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(1000px 1000px at 50% 45%, #FFE9A8, #E2A92E 80%)' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
    <Person id="noah" x={540} pose="cheer" scale={1.5} />
    <g transform="translate(540 420) rotate(-6)"><rect x={-260} y={-90} width={520} height={180} rx={22} fill="#fff" stroke={GREEN} strokeWidth={14} /><text y={38} textAnchor="middle" fontSize={108} fontWeight={900} fill={GREEN}>YOURS ✓</text></g>
    </svg>
  </AbsoluteFill>
);
const Swarm = () => (<AbsoluteFill><Full video="swarm.mp4" from={1} dim={0.05} /><At y={430}><Tag size={96}>YOUR BEES FLY OFF?</Tag></At></AbsoluteFill>);
const Run = () => {
  const frame = useCurrentFrame();
  return (
    <Yard label={false}>
      <g transform={`translate(${frame * 14} 0)`}><Person id="noah" x={240} pose="scared" scale={1.3} /></g>
      {Array.from({ length: 26 }).map((_, i) => <ellipse key={i} cx={620 + frame * 9 + ((i * 97) % 340) - 100 + Math.sin(frame / 3 + i) * 24} cy={620 + ((i * 53) % 300) + Math.cos(frame / 2 + i) * 24} rx={17} ry={12} fill="#F2B90F" stroke="#222" strokeWidth={5} />)}
      <g transform="translate(540 380) rotate(-6)"><text textAnchor="middle" fontSize={220} fontWeight={900} fill={RED} stroke="#fff" strokeWidth={20} paintOrder="stroke">RUN!</text></g>
    </Yard>
  );
};
const Law961 = () => {
  return (
    <Card>
      <At y={800}><Law n="961" title="Losing ownership of a swarm" lines="A swarm that flies off has no owner any more if the owner does not follow it without delay, or gives up following it." mark="or gives up following it" /></At>
      <At y={1300}><Stamp d={f(1.25)} size={90}>NOBODY'S BEES</Stamp></At>
    </Card>
  );
};
const Gardens = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Full img="garden.jpg" dim={0.05} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}><g transform={`translate(${interpolate(frame, [0, f(2)], [-80, 620], { extrapolateRight: 'clamp' })} 0)`}><Person id="noah" x={0} pose="point" /></g></svg>
      <At y={430}><Tag size={76}>other people's gardens</Tag></At>
    </AbsoluteFill>
  );
};
const Law962 = () => (
  <Card>
    <At y={830}><Law n="962" title="The owner's right to follow" d={0} lines="While following it, the owner of the swarm may enter other people's land. They must make good the damage this causes." mark="may enter other people's land" /></At>
  </Card>
);
const Damage = () => (
  <Yard label={false}>
    <g transform="translate(330 1340)"><path d="M -110 -170 L -10 -170 L -40 -90 L 10 0 L -80 0 Z" fill="#C2683F" /><path d="M 30 -150 L 130 -160 L 100 0 L 40 0 L 60 -70 Z" fill="#C2683F" /><ellipse cx={0} cy={0} rx={190} ry={30} fill="#5B3A22" /><circle cx={160} cy={-30} r={34} fill="#E5484D" /></g>
    <Person id="oma" x={780} pose="shrug" flip />
    <g transform="translate(540 430) rotate(-5)"><rect x={-330} y={-100} width={660} height={200} rx={24} fill={DARK} /><text y={36} textAnchor="middle" fontSize={96} fontWeight={900} fill={GOLD}>YOU PAY €</text></g>
  </Yard>
);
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

const SCENES: [number, React.FC, string][] = [
  [0, Hook, 'thud'], [1.36, Fall, 'whoosh'], [4.3, Law911, 'whoosh'], [7.7, Fallen, 'pop'], [9.4, Picking, 'whoosh'],
  [12.4, Found, 'pop'], [13.9, Report, 'thud'], [15.05, Ten, 'pop'], [17.9, Whose, 'whoosh'], [19.1, Law965, 'whoosh'],
  [21.15, Months, 'pop'], [22.35, Law973, 'whoosh'], [23.2, Yours, 'ding'], [24.35, Swarm, 'whoosh'], [26.2, Run, 'thud'],
  [27.0, Law961, 'whoosh'], [29.9, Gardens, 'whoosh'], [31.5, Law962, 'whoosh'], [33.2, Damage, 'thud'], [35.1, Again, 'pop'], [36.65, Choice, 'ding'],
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
    <Audio src={staticFile('voice.mp3')} />
    <Audio src={staticFile('music.wav')} volume={0.1} loop />
    {SCENES.map(([start, Scene, sfx], i) => (
      <Sequence key={i} from={f(start)} durationInFrames={f(i + 1 < SCENES.length ? SCENES[i + 1][0] : END) - f(start)}>
        <Scene />
        <Audio src={staticFile(`${sfx}.wav`)} volume={0.22} />
      </Sequence>
    ))}
    <div style={{ position: 'absolute', top: 110, left: 60, background: DARK, borderLeft: `12px solid ${GOLD}`, padding: '10px 24px', fontSize: 38, fontWeight: 900, letterSpacing: 3 }}>SOUNDS MADE UP</div>
    <Captions />
  </AbsoluteFill>
);

registerRoot(() => <Composition id="Law01" component={Reel} durationInFrames={f(END)} fps={FPS} width={1080} height={1920} />);
