import React from 'react';
import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

import { Countdown, Highlighted, type Mark, OptionCard, Overline, PictureTile, type CardState } from '../components';
import { alpha, C, CHANNEL, FONT, GOLD } from '../lib/brand';
import { load } from '../lib/data';
import { NEGATION } from '../lib/script.mjs';

/**
 * A long practice test, 16:9: many catalogue questions in a row, each with the
 * narration recorded for its short (question in German, the English, a guess,
 * the answer, why). Made for watch time: one sitting through the federal
 * questions, with chapters (holiday plan, Dec 2026).
 *
 * The screen is laid out once per question and only tints and fades, like the
 * vertical shorts: question on top, four options in a grid, a panel below
 * whose content follows the beat.
 */

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export type PracticeItem = {
  id: number;
  /** Position in the whole test (1-based), for "Question 37 / 300". */
  n: number;
  /** Seconds on screen per beat, from the measured narration. */
  beatSeconds: Record<string, number>;
};

export type PracticeCard = {
  /** Seconds the card is on screen. */
  seconds: number;
  overline: string;
  title: string;
  lines: string[];
};

export type PracticeTestProps = {
  items: PracticeItem[];
  /** Total questions in the whole test, for the progress bar. */
  of: number;
  /** A card before the questions (chapter start, intro). */
  card?: PracticeCard | null;
  /** A card after the questions (outro). */
  outro?: PracticeCard | null;
};

/** Beats of the short that the long test leaves out: the opener and the follow line. */
const SKIP = new Set(['hook', 'end']);

export function itemBeats(item: PracticeItem, fps: number) {
  const { script } = load(item.id);
  let at = 0;
  return script.beats
    .filter((b) => !SKIP.has(b.name))
    .map((b) => {
      const frames = Math.round((item.beatSeconds[b.name] ?? b.seconds) * fps);
      const timed = { ...b, from: at, frames };
      at += frames;
      return timed;
    });
}

export function itemFrames(item: PracticeItem, fps: number) {
  const beats = itemBeats(item, fps);
  const last = beats[beats.length - 1];
  return last.from + last.frames;
}

export function practiceFrames(props: PracticeTestProps, fps: number) {
  const card = props.card ? Math.round(props.card.seconds * fps) : 0;
  const outro = props.outro ? Math.round(props.outro.seconds * fps) : 0;
  return card + props.items.reduce((s, it) => s + itemFrames(it, fps), 0) + outro;
}

export function PracticeTest(props: PracticeTestProps) {
  const { fps } = useVideoConfig();
  const card = props.card ? Math.round(props.card.seconds * fps) : 0;
  let at = card;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, fontFamily: FONT }}>
      {props.card ? (
        <Sequence from={0} durationInFrames={card} name="card">
          <Card card={props.card} />
        </Sequence>
      ) : null}
      {props.items.map((item) => {
        const frames = itemFrames(item, fps);
        const from = at;
        at += frames;
        return (
          <Sequence key={item.id} from={from} durationInFrames={frames} name={`Q${item.id}`}>
            <PracticeQuestion item={item} of={props.of} />
          </Sequence>
        );
      })}
      {props.outro ? (
        <Sequence from={at} durationInFrames={Math.round(props.outro.seconds * fps)} name="outro">
          <Card card={props.outro} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
}

function Card({ card }: { card: PracticeCard }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = (d: number) => spring({ frame: frame - d, fps, config: { damping: 200 }, durationInFrames: 16 });
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(1400px 800px at 50% 0%, ${alpha(GOLD, 0.16)}, transparent 65%), ${C.bg}`,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
        padding: '0 160px',
        textAlign: 'center',
      }}
    >
      <div style={{ opacity: enter(0) }}>
        <Overline color={GOLD}>{card.overline}</Overline>
      </div>
      <div style={{ fontWeight: 900, fontSize: 96, lineHeight: 1.05, color: C.text, opacity: enter(4), transform: `translateY(${(1 - enter(4)) * 30}px)` }}>
        {card.title}
      </div>
      {card.lines.map((l, i) => (
        <div key={i} style={{ fontWeight: 600, fontSize: 40, lineHeight: 1.35, color: C.textMuted, opacity: enter(10 + i * 5) }}>
          {l}
        </div>
      ))}
    </AbsoluteFill>
  );
}

function PracticeQuestion({ item, of }: { item: PracticeItem; of: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { q, script } = load(item.id);
  const beats = itemBeats(item, fps);
  const start = (name: string) => beats.find((b) => b.name === name)?.from ?? Infinity;
  const current = beats.find((b) => frame >= b.from && frame < b.from + b.frames) ?? beats[beats.length - 1];
  const FROM_START = /^(question|questionEn|option[A-D]|optionsPicture)$/;
  const enter = (name: string, delay = 0) =>
    FROM_START.test(name) ? 1 : spring({ frame: frame - start(name) - delay, fps, config: { damping: 200 }, durationInFrames: 14 });
  const revealed = frame >= start('reveal');
  const termsOn = enter('reveal', Math.round(fps * 0.6));
  const questionMarks: Mark[] = [
    ...script.ask.map((term) => ({ term, color: C.info, strength: termsOn })),
    ...(script.trap ? [{ term: q.de.text.match(NEGATION)?.[0] ?? '', color: C.danger, strength: enter('trap') }] : []),
  ];
  const answerMarks: Mark[] = script.answer.map((term) => ({ term, color: C.success, strength: termsOn }));
  const stateOf = (i: number): CardState => (!revealed ? 'idle' : i === script.answerIndex ? 'correct' : 'dim');

  // Fade between questions: in over the first frames, out over the last.
  const total = beats[beats.length - 1].from + beats[beats.length - 1].frames;
  const fade = Math.min(
    interpolate(frame, [0, 8], [0, 1], { extrapolateRight: 'clamp' }),
    interpolate(frame, [total - 8, total], [1, 0], { extrapolateLeft: 'clamp' }),
  );

  const picture = q.imageMode === 'single';
  const longest = Math.max(...LETTERS.map((l) => q.de.options[l.toLowerCase() as 'a'].length));
  const qSize = q.de.text.length > 150 ? 44 : q.de.text.length > 90 ? 50 : 58;
  const optSize = longest > 50 ? 30 : longest > 28 ? 34 : 40;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(1600px 700px at 30% -10%, ${alpha(GOLD, 0.1)}, transparent 65%), ${C.bg}`,
        opacity: fade,
      }}
    >
      <TopBar n={item.n} of={of} label={q.kind === 'general' ? `Frage ${script.ref.label}` : script.ref.label} />
      <div style={{ position: 'absolute', top: 120, left: 110, right: 110, bottom: 50, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontWeight: 800, fontSize: qSize, lineHeight: 1.16, color: C.text }}>
              <Highlighted text={q.de.text} marks={questionMarks} />
            </div>
            <div style={{ fontWeight: 600, fontSize: 32, lineHeight: 1.3, color: C.textMuted, opacity: enter('questionEn') }}>{q.en.text}</div>
          </div>
          {picture ? <ExamPicture imageKey={q.images[0]} credit={q.imageCredit} /> : null}
        </div>

        {q.imageMode === 'options' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 22 }}>
            {LETTERS.map((l, i) => (
              <PictureTile key={l} letter={l} imageKey={q.images[i]} state={stateOf(i)} enter={enter('optionsPicture', i * 4)} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            {LETTERS.map((l, i) => {
              const key = l.toLowerCase() as 'a' | 'b' | 'c' | 'd';
              return (
                <OptionCard
                  key={l}
                  letter={l}
                  de={q.de.options[key].replace(/\//g, '/​')}
                  en={q.en.options?.[key] ?? null}
                  enShown={1}
                  state={stateOf(i)}
                  enter={1}
                  fontSize={optSize}
                  compact={picture && longest > 25}
                  marks={i === script.answerIndex ? answerMarks : []}
                />
              );
            })}
          </div>
        )}

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
          <Panel beat={current.name} frame={frame - current.from} frames={current.frames} fps={fps} script={script} negation={q.de.text.match(NEGATION)?.[0] ?? null} enter={enter} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

function TopBar({ n, of, label }: { n: number; of: number; label: string }) {
  return (
    <>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 8, backgroundColor: C.track }}>
        <div style={{ width: `${(100 * n) / of}%`, height: '100%', backgroundColor: GOLD }} />
      </div>
      <div style={{ position: 'absolute', top: 36, left: 110, right: 110, display: 'flex', alignItems: 'center', gap: 18 }}>
        <Img src={staticFile('icon.png')} style={{ width: 52, height: 52, borderRadius: 12 }} />
        <div style={{ fontWeight: 700, fontSize: 28, color: C.textMuted }}>{CHANNEL} · Einbürgerungstest practice</div>
        <div style={{ flex: 1 }} />
        <div style={{ fontWeight: 700, fontSize: 28, color: C.textMuted }}>{label}</div>
        <div style={{ padding: '8px 22px', borderRadius: 999, backgroundColor: alpha(GOLD, 0.16), color: GOLD, fontWeight: 800, fontSize: 28 }}>
          {n} / {of}
        </div>
      </div>
    </>
  );
}

/** The picture the question shows in the exam; a press photo is described, not shown. */
function ExamPicture({ imageKey, credit }: { imageKey: string; credit: string | null }) {
  if (credit) {
    return (
      <div style={{ width: 420, padding: '18px 24px', borderRadius: 16, border: `2px dashed ${C.borderStrong}`, fontWeight: 600, fontSize: 26, color: C.textMuted }}>
        In the exam, this question shows a photo ({credit}).
      </div>
    );
  }
  return <Img src={staticFile(`questions/${imageKey}.webp`)} style={{ height: 250, borderRadius: 16, backgroundColor: '#fff', padding: 10 }} />;
}

function Panel({
  beat,
  frame,
  frames,
  fps,
  script,
  negation,
  enter,
}: {
  beat: string;
  frame: number;
  frames: number;
  fps: number;
  script: ReturnType<typeof load>['script'];
  negation: string | null;
  enter: (name: string, delay?: number) => number;
}) {
  if (beat === 'trap') {
    return (
      <div style={{ opacity: enter('trap'), padding: '20px 34px', borderRadius: 22, backgroundColor: C.dangerBg, border: `3px solid ${C.danger}`, color: C.danger, fontWeight: 700, fontSize: 36 }}>
        ⚠ <b>{negation}</b> = not · find the one that does <b>NOT</b> fit
      </div>
    );
  }
  if (beat === 'countdown') {
    const left = Math.max(1, Math.ceil((frames - frame) / fps));
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 34, transform: 'scale(0.8)' }}>
        <Countdown progress={Math.min(1, frame / frames)} secondsLeft={Math.min(3, left)} />
        <div style={{ padding: '18px 34px', borderRadius: 999, backgroundColor: GOLD, color: '#111', fontWeight: 900, fontSize: 46, opacity: enter('countdown') }}>
          Your answer? A, B, C or D
        </div>
      </div>
    );
  }
  if (beat === 'reveal') {
    return (
      <div style={{ opacity: enter('reveal'), padding: '16px 40px', borderRadius: 999, backgroundColor: C.success, color: C.onAccent, fontWeight: 800, fontSize: 42 }}>
        ✓ Answer {LETTERS[script.answerIndex]}
      </div>
    );
  }
  if (beat === 'why') {
    const b = script.beats.find((x) => x.name === 'why');
    return (
      <div style={{ opacity: enter('why'), display: 'flex', flexDirection: 'column', gap: 10, alignSelf: 'stretch', justifyContent: 'center' }}>
        <Overline color={C.info}>Why</Overline>
        <div style={{ fontWeight: 600, fontSize: 34, lineHeight: 1.35, color: C.text }}>
          {b?.say.map((s, i) =>
            s.lang === 'de' ? (
              <span key={i} style={{ color: GOLD, fontWeight: 800 }}>
                {s.text}
              </span>
            ) : (
              <React.Fragment key={i}>{s.text}</React.Fragment>
            ),
          )}
        </div>
      </div>
    );
  }
  return null;
}
