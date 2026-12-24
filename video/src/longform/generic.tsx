/**
 * Scenes configured from the script, not from code: each reads the `> a | b`
 * lines written under its `> SCENE (type)` line. Between them they cover most
 * of a lesson, so a new episode mostly needs writing, not programming.
 */
import React from 'react';
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

import { alpha, APP_NAME, C, FONT } from '../lib/brand';
import { useAccent, useSeries } from './series';
import { KeyLine } from './series-shots';
import { Archive, CrossIn, INK, PAPER, Photo, PhotoCaption, rise, SERIF, SpokenText } from './look';
import { findCue, screenLines, useShot, type ScreenLine } from './plan';

function useLines(): ScreenLine[] {
  const shot = useShot();
  const { fps } = useVideoConfig();
  const lines = screenLines(shot, fps);
  if (lines.length === 0) throw new Error(`Scene "${shot.key}" needs "> …" lines under it: ${shot.scene}`);
  return lines;
}


/**
 * `bg | clip-or-photo-id` as a line under a card scene (list, stat): the
 * footage runs dimmed behind the cards, so the frame keeps moving.
 */
function useBackdrop(topic?: string): { lines: ScreenLine[]; backdrop: React.ReactNode } {
  const all = useLines();
  const bg = all.find((l) => l.fields[0] === 'bg');
  const lines = all.filter((l) => l !== bg);
  const backdrop =
    bg && topic ? (
      <AbsoluteFill>
        <Photo src={`images/${topic}/${bg.fields[1]}.jpg`} color />
        <AbsoluteFill style={{ backgroundColor: alpha(C.bg, 0.72) }} />
      </AbsoluteFill>
    ) : null;
  return { lines, backdrop };
}

/** Slow drift so a still layout never looks frozen. */
function useDrift(): number {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return interpolate(frame, [0, durationInFrames], [1, 1.035]);
}

function Glow({ strength = 0.1 }: { strength?: number }) {
  const GOLD = useAccent();
  return (
    <AbsoluteFill
      style={{ background: `radial-gradient(ellipse at 50% 42%, ${alpha(GOLD, strength)} 0%, ${alpha(GOLD, 0)} 60%)` }}
    />
  );
}

function Overline({ children, o = 1 }: { children: React.ReactNode; o?: number }) {
  const GOLD = useAccent();
  return (
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, letterSpacing: 5, color: GOLD, textTransform: 'uppercase', opacity: o }}>
      {children}
    </div>
  );
}

/** `German | English | reference`: one key term, large. Appears when spoken, if it is. */
export function Term({ topic }: { topic?: string } = {}) {
  const GOLD = useAccent();
  const shot = useShot();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { lines: termLines, backdrop } = useBackdrop(topic);
  const [{ fields }] = termLines;
  const [de, en, ref] = fields;
  const at = findCue(shot, de, fps) ?? 8;
  const o = rise(frame, at, 16);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 30 }}>
      {backdrop}
      <Glow strength={0.05 + 0.07 * o} />
      <div style={{ transform: `scale(${useDrift()})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
        {ref ? <Overline o={rise(frame, 4)}>{ref}</Overline> : null}
        <div
          style={{
            fontFamily: SERIF,
            fontWeight: 600,
            fontSize: de.length > 18 ? 110 : 140,
            color: C.text,
            opacity: o,
            transform: `translateY(${(1 - o) * 24}px)`,
          }}
        >
          {de}
        </div>
        <div style={{ width: 160 * o, height: 4, backgroundColor: GOLD, borderRadius: 2 }} />
        {en ? (
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 48, color: C.textMuted, opacity: rise(frame, at + 10, 16) }}>{en}</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
}

/** One card per line, `big | small`, side by side. */
export function List({ topic }: { topic?: string }) {
  const GOLD = useAccent();
  const frame = useCurrentFrame();
  const { lines, backdrop } = useBackdrop(topic);
  const width = lines.length >= 5 ? 330 : lines.length === 4 ? 410 : 520;
  // Long German compounds must fit on one line of the card: size the type to
  // the longest word (soft hyphens mark where a word may break instead).
  const longestWord = Math.max(...lines.flatMap(({ fields: [big] }) => big.split(/[\s\u00ad]+/).map((w) => w.length)));
  const bigSize = Math.min(60, Math.floor((width - 84) / (longestWord * 0.56)));
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
      {backdrop}
      <Glow strength={0.05} />
      <div style={{ display: 'flex', gap: lines.length >= 5 ? 24 : 40, alignItems: 'stretch', transform: `scale(${useDrift()})` }}>
        {lines.map(({ fields: [big, small], at }, i) => {
          const o = rise(frame, at, 16);
          return (
            <div
              key={i}
              style={{
                width,
                minHeight: 320,
                padding: '44px 40px',
                borderRadius: 28,
                backgroundColor: C.surface,
                border: `2px solid ${C.border}`,
                borderTop: `6px solid ${GOLD}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 22,
                opacity: o,
                transform: `translateY(${(1 - o) * 40}px)`,
              }}
            >
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: C.textFaint }}>{i + 1}</div>
              <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: bigSize, lineHeight: 1.15, color: C.text }}>{big}</div>
              {small ? <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 32, lineHeight: 1.3, color: C.textMuted }}>{small}</div> : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

/** `number | label` per line, side by side. Whole numbers count up. */
export function Stat({ topic }: { topic?: string }) {
  const GOLD = useAccent();
  const frame = useCurrentFrame();
  const { lines, backdrop } = useBackdrop(topic);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
      {backdrop}
      <Glow />
      <div style={{ display: 'flex', gap: 180, transform: `scale(${useDrift()})` }}>
        {lines.map(({ fields: [value, label], at }, i) => {
          const o = rise(frame, at, 14);
          const n = Number(value);
          // Small counts tick up; years and other big numbers just appear.
          const shown = Number.isInteger(n) && n < 1000 ? Math.round(n * rise(frame, at, 24)) : value;
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: o }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 260, lineHeight: 1, color: i === lines.length - 1 ? GOLD : C.text }}>
                {shown}
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 44, color: C.textMuted, maxWidth: 520, textAlign: 'center' }}>{label}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

/** `DATE | German | English`: a dated fact, full screen. */
export function Fact() {
  const GOLD = useAccent();
  const frame = useCurrentFrame();
  const [{ fields }] = useLines();
  const [date, de, en] = fields;
  return (
    <AbsoluteFill style={{ backgroundColor: INK, alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          width: 1300,
          padding: '70px 90px',
          borderLeft: `8px solid ${GOLD}`,
          backgroundColor: alpha(C.surface, 0.6),
          display: 'flex',
          flexDirection: 'column',
          gap: 26,
          transform: `scale(${useDrift()})`,
        }}
      >
        <Overline o={rise(frame, 4)}>{date}</Overline>
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 84, color: PAPER, opacity: rise(frame, 10, 16) }}>{de}</div>
        {en ? (
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 42, lineHeight: 1.35, color: '#C9C3B6', opacity: rise(frame, 22, 16) }}>{en}</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
}

/** `German | English | source`: typed in time with the voice when it is spoken. */
export function Quote() {
  const GOLD = useAccent();
  const shot = useShot();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [{ fields }] = useLines();
  const [de, en, source] = fields;
  let typed: React.ReactNode = null;
  let done = 10;
  for (const p of shot.paras) {
    const span = p.de.find((d) => d.text === de);
    if (span) {
      typed = <SpokenText p={p} start={span.start} end={span.end} style={{}} />;
      done = p.from + Math.round(p.starts[Math.min(span.end - 1, p.starts.length - 1)] * fps) + 8;
      break;
    }
  }
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Glow strength={0.08} />
      <div style={{ position: 'absolute', left: 70, top: 40, fontFamily: SERIF, fontSize: 420, lineHeight: 1, color: alpha(GOLD, 0.1) }}>„</div>
      <div style={{ width: 1400, display: 'flex', flexDirection: 'column', gap: 34, transform: `scale(${useDrift()})` }}>
        {source ? <Overline o={rise(frame, 4)}>{source}</Overline> : null}
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 96, lineHeight: 1.12, color: C.text }}>
          {typed ?? <span style={{ opacity: rise(frame, 8, 16) }}>{de}</span>}
        </div>
        {en ? <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 46, color: C.textMuted, opacity: rise(frame, done, 16) }}>{en}</div> : null}
      </div>
    </AbsoluteFill>
  );
}

/**
 * `image-id | caption | options` per line; several lines cut from one photo to
 * the next. Options: `color` (modern photo), `paper` (a document), `key` (the
 * caption is the series' big key line, not a small label), and
 * `from x y scale` / `to x y scale` for the camera move.
 */
export function PhotoScene({ topic }: { topic: string }) {
  const lines = useLines();
  const shot = useShot();
  return (
    <AbsoluteFill>
      {lines.map(({ fields: [id, caption, options = ''], at }, i) => {
        const start = i === 0 ? 0 : at;
        const end = i + 1 < lines.length ? lines[i + 1].at + 12 : shot.frames + 12;
        const color = /\b(color|paper)\b/.test(options);
        const framing = (word: string, fallback: { x: number; y: number; scale: number }) => {
          const m = options.match(new RegExp(`${word} ([\\d.]+) ([\\d.]+) ([\\d.]+)`));
          return m ? { x: Number(m[1]), y: Number(m[2]), scale: Number(m[3]) } : fallback;
        };
        return (
          <Sequence key={i} from={start} durationInFrames={end - start}>
            <CrossIn frames={i === 0 ? 1 : 12}>
              <Archive>
                <Photo
                  src={`images/${topic}/${id}.jpg`}
                  color={color}
                  from={framing('from', { x: 0.5, y: 0.5, scale: 1.0 })}
                  to={framing('to', { x: 0.5, y: 0.5, scale: 1.12 })}
                />
                {caption ? /\bkey\b/.test(options) ? <KeyLine text={caption} /> : <PhotoCaption text={caption} /> : null}
              </Archive>
            </CrossIn>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
}

/** Comma-separated words in a grid; each lands when the voice says it. */
export function Words() {
  const GOLD = useAccent();
  const shot = useShot();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [{ fields }] = useLines();
  const words = fields.join(', ').split(/,\s*/);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Glow strength={0.06} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 380px)', gap: 30, transform: `scale(${useDrift()})` }}>
        {words.map((w, i) => {
          const at = findCue(shot, w, fps) ?? 8 + i * 10;
          const o = rise(frame, at - 3, 10);
          return (
            <div
              key={w}
              style={{
                height: 150,
                borderRadius: 22,
                backgroundColor: C.surface,
                border: `2px solid ${o > 0.5 && frame < at + 25 ? GOLD : C.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: SERIF,
                fontWeight: 600,
                fontSize: w.length > 15 ? 40 : 48,
                color: C.text,
                opacity: o,
                transform: `scale(${0.9 + 0.1 * o})`,
              }}
            >
              {w}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

/**
 * The lesson's key line once more, then the app. `> German | English | overline`
 * under the scene; without it, Article 1.
 */
export function Outro() {
  const GOLD = useAccent();
  const shot = useShot();
  const [de, en, over] = shot.screen[0]?.split(' | ').map((f) => f.trim()) ?? [
    'Die Würde des Menschen ist unantastbar.',
    'Human dignity is inviolable.',
    'Grundgesetz · Artikel 1',
  ];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const app = findCue(shot, 'the app', fps) ?? Math.round(shot.frames * 0.55);
  const quoteOut = 1 - rise(frame, app - 14, 14);
  return (
    <AbsoluteFill style={{ backgroundColor: INK, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: quoteOut * rise(frame, 6, 20) }}>
        {over ? <Overline>{over}</Overline> : null}
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 78, color: PAPER }}>{de}</div>
        {en ? <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 42, color: '#B9B2A3' }}>{en}</div> : null}
      </div>
      <div
        style={{
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          gap: 60,
          opacity: rise(frame, app, 16),
          transform: `translateY(${(1 - rise(frame, app, 16)) * 30}px)`,
        }}
      >
        <Img src={staticFile('icon.png')} style={{ width: 220, height: 220, borderRadius: 50 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 96, color: C.text }}>{APP_NAME}</div>
          <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 44, color: C.textMuted }}>All 460 questions · free · no account</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: GOLD }}>Link in the description</div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

/** Closing card, with the AI-voice disclosure on screen. */
export function End() {
  const frame = useCurrentFrame();
  const series = useSeries();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 40 }}>
      <Glow strength={0.06} />
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 100, color: C.text, opacity: rise(frame, 6, 18) }}>Bis bald.</div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 44, color: C.textMuted, opacity: rise(frame, 14, 18) }}>See you in the next one.</div>
      <div style={{ position: 'absolute', bottom: 70, fontFamily: FONT, fontWeight: 500, fontSize: 28, color: C.textFaint, opacity: rise(frame, 4, 18) }}>
        {series
          ? `${series.name} · Narrated by Utpal · Sources in the description.`
          : "Narrated with an AI version of the creator's voice. Facts checked against the official question catalogue."}
      </div>
    </AbsoluteFill>
  );
}

/**
 * A crowd of dots that fills as the voice counts: the first line is
 * `total | headline`, every further line `count | label @ cue` colours that many
 * of them; `=count` starts the colouring again from the first dot. Numbers are drawn, not just heard (series/STYLE.md, 8).
 */
export function Crowd() {
  const GOLD = useAccent();
  const frame = useCurrentFrame();
  // In a vertical short the scene is shown full size, so it fits the middle 1080 px.
  const { width, height } = useVideoConfig();
  const tall = height > width;
  const [head, ...all] = useLines();
  // A `=count` group wipes the earlier ones once the voice reaches it.
  const from = all.reduce((start, g, i) => (g.fields[0].startsWith('=') && frame >= g.at ? i : start), 0);
  const until = all.findIndex((g, i) => i > from && g.fields[0].startsWith('='));
  const groups = all.slice(from, until < 0 ? all.length : until);
  const count = (n: string) => Number(n.replace('=', ''));
  const total = Number(head.fields[0]);
  const cols = total > 200 ? 50 : 20;
  const gap = total > 200 ? (tall ? 5 : 8) : tall ? 12 : 22;
  const size = total > 200 ? (tall ? 14 : 24) : tall ? 36 : 54;
  const colors = [GOLD, '#E8A552', '#C9C3B6'];
  // Which group each dot belongs to, in order.
  const owner: number[] = [];
  groups.forEach((g, i) => {
    for (let n = 0; n < count(g.fields[0]); n++) owner.push(i);
  });
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Glow />
      <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 52, color: C.text, maxWidth: tall ? 940 : 1600, textAlign: 'center' }}>
        {head.fields[1]}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap }}>
        {Array.from({ length: total }, (_, i) => {
          const g = owner[i];
          const on = g === undefined ? 0 : rise(frame, groups[g].at + Math.min(24, i / 3), 8);
          return (
            <div key={i} style={{ width: size, height: size, borderRadius: size, backgroundColor: C.surface, opacity: rise(frame, Math.min(20, i / 10), 8) }}>
              <div style={{ width: size, height: size, borderRadius: size, backgroundColor: g === undefined ? 'transparent' : colors[g % colors.length], opacity: on }} />
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: tall ? 36 : 70, minHeight: 130 }}>
        {groups.map(({ fields: [n, label], at }, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: rise(frame, at, 12) }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 84, lineHeight: 1, color: colors[i % colors.length] }}>{count(n)}</div>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: tall ? 36 : 32, color: C.textMuted, maxWidth: tall ? 300 : 460, textAlign: 'center' }}>{label}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}
