/**
 * Hidden Deutschland #4 (Silvester): three explaining animations, each driven
 * by its `> text @ cue` lines so every step lands on the spoken word.
 *   firecal  the days around New Year: 27 Dec "not yet", 29-31 Dec on sale, the Sunday rule
 *   blob     spoon over a candle, a drop into water, a shape to read
 *   rutsch   two signposts for "Guten Rutsch": Rosh (beginning) or Rutsch (a trip)
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

import { alpha, C, FONT } from '../lib/brand';
import { rise, SERIF } from './look';
import { screenLines, useShot } from './plan';
import { useAccent } from './series';

function useLines() {
  const shot = useShot();
  const { fps } = useVideoConfig();
  const lines = screenLines(shot, fps);
  if (lines.length < 3) throw new Error(`Scene "${shot.key}" needs three "> … @ cue" lines: ${shot.scene}`);
  return lines;
}

const DAYS = [
  { d: 26, w: 'Sat' }, { d: 27, w: 'Sun' }, { d: 28, w: 'Mon' }, { d: 29, w: 'Tue' },
  { d: 30, w: 'Wed' }, { d: 31, w: 'Thu' }, { d: 1, w: 'Fri' },
];

export function FireCalendar() {
  const frame = useCurrentFrame();
  const accent = useAccent();
  const [notYet, sale, sunday] = useLines();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <div style={{ position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 60, color: C.text }}>
        December 2026
      </div>
      {DAYS.map((x, i) => {
        const inSale = x.d >= 29 && x.d <= 31;
        const lit = inSale ? rise(frame, sale.at + i * 6, 14) : 0;
        const crossed = x.d === 27 ? rise(frame, notYet.at, 12) : 0;
        const pop = 1 + 0.08 * lit * Math.max(0, 1 - Math.abs(frame - (sale.at + i * 6 + 10)) / 12);
        return (
          <div key={x.d} style={{ position: 'absolute', left: 150 + i * 240, top: 260, width: 210, height: 280, borderRadius: 24, transform: `scale(${pop})`,
            border: `4px solid ${inSale ? alpha(accent, 0.3 + 0.7 * lit) : 'rgba(255,255,255,0.18)'}`,
            background: inSale ? alpha(accent, 0.08 + 0.3 * lit) : 'rgba(255,255,255,0.05)',
            opacity: rise(frame, i * 4, 12), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: '#C9D3E0' }}>{x.w}</div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 110, color: C.text }}>{x.d}</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#C9D3E0' }}>{x.d === 1 ? 'Jan' : 'Dec'}</div>
            {x.d === 27 && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: crossed }}>
                <div style={{ width: 240, height: 10, background: '#E5484D', transform: 'rotate(-35deg)', borderRadius: 5 }} />
              </div>
            )}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 150 + 240, top: 570, width: 210, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#E5484D', opacity: rise(frame, notYet.at, 12) }}>
        {notYet.fields[0]}
      </div>
      <div style={{ position: 'absolute', left: 150 + 3 * 240, top: 570, width: 3 * 240 - 30, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: accent, opacity: rise(frame, sale.at, 14) }}>
        {sale.fields[0]}
      </div>
      <div style={{ position: 'absolute', bottom: 120, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 48, color: '#C9D3E0', opacity: rise(frame, sunday.at, 14) }}>
        {sunday.fields[0]}
      </div>
    </AbsoluteFill>
  );
}

export function Blob() {
  const frame = useCurrentFrame();
  const accent = useAccent();
  const [melt, pour, read] = useLines();
  const tilt = interpolate(frame, [pour.at, pour.at + 14], [0, -28], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const dropY = interpolate(frame, [pour.at + 8, pour.at + 30], [430, 700], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const dropOn = frame > pour.at + 8 && frame < pour.at + 32 ? 1 : 0;
  const splash = rise(frame, pour.at + 30, 10);
  const glow = 0.5 + 0.5 * Math.sin(frame / 4);
  const meltOn = rise(frame, melt.at, 14);
  const shape = rise(frame, read.at, 16);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <div style={{ position: 'absolute', inset: 0, transform: 'translate(-60px, 60px) scale(1.3)', transformOrigin: '50% 50%' }}>
      {/* candle */}
      <div style={{ position: 'absolute', left: 560, top: 560, width: 70, height: 200, borderRadius: 10, background: '#F3E9D2' }} />
      <div style={{ position: 'absolute', left: 575, top: 470 + 6 * glow, width: 40, height: 80, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: `radial-gradient(circle at 50% 70%, #FFF3B0, ${accent})`, opacity: 0.9 }} />
      {/* spoon */}
      <div style={{ position: 'absolute', left: 430, top: 390, transformOrigin: '240px 30px', transform: `rotate(${tilt}deg)` }}>
        <div style={{ position: 'absolute', left: 230, top: 0, width: 130, height: 70, borderRadius: '50%', background: '#B8C0CC', border: '4px solid #8A94A6' }} />
        <div style={{ position: 'absolute', left: 0, top: 26, width: 250, height: 18, borderRadius: 9, background: '#8A94A6' }} />
        <div style={{ position: 'absolute', left: 255, top: 12, width: 80, height: 40, borderRadius: '50%', background: `radial-gradient(circle, #FFFFFF, #C9D3E0)`, opacity: meltOn }} />
      </div>
      {/* drop */}
      <div style={{ position: 'absolute', left: 1020, top: dropY, width: 36, height: 48, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#DDE3EA', opacity: dropOn }} />
      {/* bowl of water */}
      <div style={{ position: 'absolute', left: 860, top: 700, width: 360, height: 160, borderRadius: '0 0 180px 180px', background: 'rgba(120,170,220,0.35)', border: '4px solid rgba(200,220,240,0.6)' }} />
      <div style={{ position: 'absolute', left: 1000 - 60 * splash, top: 690, width: 80 + 120 * splash, height: 20, borderRadius: '50%', border: '3px solid rgba(220,235,250,0.8)', opacity: splash * (1 - shape) }} />
      {/* the shape */}
      <svg style={{ position: 'absolute', left: 1330, top: 330, opacity: shape, transform: `scale(${0.6 + 0.4 * shape})` }} width="420" height="360" viewBox="0 0 420 360">
        <path d="M60 220 C 40 140, 120 80, 180 120 C 210 40, 320 50, 330 130 C 400 150, 390 260, 300 260 C 260 320, 150 320, 130 270 C 70 300, 30 260, 60 220 Z" fill="#C9D3E0" stroke="#8A94A6" strokeWidth="6" />
      </svg>
      <div style={{ position: 'absolute', left: 1300, top: 720, width: 500, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 50, color: accent, opacity: shape }}>a ship? a dragon?</div>
      </div>
      {[melt, pour, read].map((l, i) => (
        <div key={i} style={{ position: 'absolute', top: 150, left: 160 + i * 560, width: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 56, color: i === 2 ? accent : C.text, opacity: rise(frame, l.at, 12) }}>
          {i + 1}. {l.fields[0]}
        </div>
      ))}
    </AbsoluteFill>
  );
}

export function Rutsch() {
  const frame = useCurrentFrame();
  const accent = useAccent();
  const [rosh, trip, likely] = useLines();
  const win = rise(frame, likely.at, 16);
  const sign = (x: number, l: typeof rosh, dir: number, good: boolean) => {
    const [word, meaning] = l.fields;
    const on = rise(frame, l.at, 14);
    const lit = good ? win : 0;
    const dim = good ? 1 : 1 - 0.55 * win;
    return (
      <div style={{ position: 'absolute', left: x, top: 330, width: 680, height: 230, opacity: on * dim, transform: `translateY(${(1 - on) * 30}px)`,
        clipPath: dir > 0 ? 'polygon(0 0, 88% 0, 100% 50%, 88% 100%, 0 100%)' : 'polygon(12% 0, 100% 0, 100% 100%, 12% 100%, 0 50%)',
        background: lit ? alpha(accent, 0.25 + 0.55 * lit) : 'rgba(255,255,255,0.10)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 80, color: C.text }}>{word}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: '#C9D3E0' }}>{meaning}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <div style={{ position: 'absolute', top: 90, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 72, color: C.text }}>
        „Guten Rutsch“
      </div>
      <div style={{ position: 'absolute', left: 950, top: 300, width: 20, height: 700, background: '#6B5A45', borderRadius: 8 }} />
      {sign(250, rosh, -1, false)}
      {sign(980, trip, 1, true)}
      <div style={{ position: 'absolute', bottom: 120, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 52, color: accent, opacity: win }}>
        {likely.fields[0]}
      </div>
    </AbsoluteFill>
  );
}
