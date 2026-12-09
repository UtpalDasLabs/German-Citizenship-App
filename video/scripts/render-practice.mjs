#!/usr/bin/env node
/**
 * Renders a long practice test (16:9) from the narration recorded for the
 * question shorts: no new voice is needed for the questions.
 *
 *   node scripts/render-practice.mjs 1-300 --chunk 25          the whole federal test, one file per chapter
 *   node scripts/render-practice.mjs 1-25 --stills             one still per beat of the first questions
 *   node scripts/render-practice.mjs 1-300 --chunk 25 --only 3  only chapter 3
 *   node scripts/render-practice.mjs --join                    join the chapter files (and intro/outro) into one video
 *
 * Narration comes from the private repo next to this one:
 * German-Citizenship-Videos/narration/citizenship-shorts/<id>/ (timing.json +
 * one mp3 per beat). Optional intro and outro narration (one mp3 each) sit in
 * .../narration/practice-test/{intro,outro}.mp3 and are laid over the first
 * chapter's card and the last chapter's outro card.
 *
 * Output: video/out/practice/chapter-NN.mp4, then practice-test.mp4 and
 * practice-test-chapters.txt (YouTube chapters for the description).
 */
import { ffbin } from './ffbin.mjs';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { preinstalledChrome } from './browser.mjs';
import { scriptFor, QUESTIONS } from './beats.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const VIDEO = join(HERE, '..');
const ROOT = join(VIDEO, '..');
const PRIVATE = process.env.PRIVATE_REPO ?? join(ROOT, '..', 'German-Citizenship-Videos');
const NARRATION = join(PRIVATE, 'narration', 'citizenship-shorts');
const EXTRA = join(PRIVATE, 'narration', 'practice-test');
const OUT = join(VIDEO, 'out', 'practice');
const FPS = 30;
const FFMPEG = ffbin('ffmpeg');
const FFPROBE = ffbin('ffprobe');

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const value = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
mkdirSync(OUT, { recursive: true });

/** Silence after each spoken beat (as the shorts), a little longer to read the 16:9 card. */
const AFTER_SPEECH = { question: 1.0, questionEn: 0.8, trap: 0.6, countdown: 2.0, reveal: 1.0, why: 1.0 };
const SKIP = new Set(['hook', 'end']);
const CARD_SECONDS = 4;

const seconds = (file) => Number(execFileSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());

function narration(id) {
  const dir = join(NARRATION, String(id));
  const t = JSON.parse(readFileSync(join(dir, 'timing.json'), 'utf8'));
  return { dir, timing: t.timing, files: t.files ?? {} };
}

function beatSecondsFor(id) {
  const { timing } = narration(id);
  const out = {};
  for (const b of scriptFor(id).beats) {
    if (SKIP.has(b.name)) continue;
    if (b.silent) out[b.name] = b.seconds;
    else {
      if (timing[b.name] == null) throw new Error(`Question ${id}: no narration for beat "${b.name}"`);
      out[b.name] = timing[b.name] + (AFTER_SPEECH[b.timing ?? b.name] ?? 0.6);
    }
  }
  return out;
}

/** One wav for a question: each beat's audio padded to its exact length in frames. */
function questionTrack(id, beatSeconds, work) {
  const { dir, files } = narration(id);
  const parts = scriptFor(id).beats.filter((b) => !SKIP.has(b.name)).map((b, i) => {
    const secs = Math.round(beatSeconds[b.name] * FPS) / FPS;
    const wav = join(work, `${id}-${String(i).padStart(2, '0')}.wav`);
    if (b.silent) {
      execFileSync(FFMPEG, ['-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(secs), '-y', wav]);
    } else {
      execFileSync(FFMPEG, ['-v', 'error', '-i', join(dir, files[b.name]), '-af', `apad,atrim=0:${secs}`, '-ar', '44100', '-ac', '1', '-y', wav]);
    }
    return wav;
  });
  return parts;
}

function silence(secs, wav) {
  execFileSync(FFMPEG, ['-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(secs), '-y', wav]);
  return wav;
}

function padTo(src, secs, wav) {
  execFileSync(FFMPEG, ['-v', 'error', '-i', src, '-af', `apad,atrim=0:${secs}`, '-ar', '44100', '-ac', '1', '-y', wav]);
  return wav;
}

function parseRange(s) {
  return s.split(',').flatMap((part) => {
    const [a, b] = part.split('-').map(Number);
    return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a];
  });
}

if (flag('--join')) {
  const files = readdirSync(OUT).filter((f) => /^chapter-\d\d\.mp4$/.test(f)).sort();
  const list = join(OUT, 'join.txt');
  writeFileSync(list, files.map((f) => `file '${join(OUT, f)}'`).join('\n'));
  const final = join(OUT, 'practice-test.mp4');
  execFileSync(FFMPEG, ['-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', '-y', final]);
  // YouTube chapters from the chapter lengths.
  const meta = JSON.parse(readFileSync(join(OUT, 'chapters.json'), 'utf8'));
  let at = 0;
  const lines = [];
  for (const f of files) {
    const n = Number(f.match(/\d\d/)[0]);
    const s = Math.floor(at);
    const stamp = `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    lines.push(`${stamp} ${meta[n]}`);
    at += seconds(join(OUT, f));
  }
  writeFileSync(join(OUT, 'practice-test-chapters.txt'), lines.join('\n') + '\n');
  console.log(`${final} (${(at / 60).toFixed(1)} min)\n${lines.join('\n')}`);
  process.exit(0);
}

const ids = parseRange(args.find((a) => /^\d/.test(a)) ?? '1-300');
const pressPhoto = (id) => {
  const q = QUESTIONS.find((x) => x.id === id);
  return Boolean(q?.imageCredit);
};
const chunk = Number(value('--chunk') ?? ids.length);
const only = value('--only') ? Number(value('--only')) : null;
const of = Number(value('--of') ?? ids.length);

const browserExecutable = preinstalledChrome();
console.log('Bundling…');
const serveUrl = await bundle({ entryPoint: join(VIDEO, 'src/index.ts'), publicDir: join(ROOT, 'assets') });

const chapters = [];
for (let c = 0; c * chunk < ids.length; c++) chapters.push(ids.slice(c * chunk, (c + 1) * chunk));
const titles = {};
const last = chapters.length;

for (const [ci, chIds] of chapters.entries()) {
  const number = ci + 1;
  const first = ci * chunk + 1;
  const lastN = first + chIds.length - 1;
  titles[number] = `Questions ${first}-${lastN}`;
  if (only && only !== number) continue;
  const items = chIds.map((id, i) => ({ id, n: first + i, beatSeconds: beatSecondsFor(id) }));
  const introMp3 = join(EXTRA, 'intro.mp3');
  const outroMp3 = join(EXTRA, 'outro.mp3');
  const introSecs = number === 1 && existsSync(introMp3) ? Math.ceil(seconds(introMp3) + 1) : 0;
  const card = {
    seconds: Math.max(CARD_SECONDS, introSecs),
    overline: number === 1 ? 'German citizenship test · Einbürgerungstest' : `Part ${number} of ${last}`,
    title: number === 1 ? 'All 300 federal questions' : `Questions ${first}-${lastN}`,
    lines:
      number === 1
        ? ['German question, English meaning, 3 seconds to guess, then the answer and why', 'The real test: 33 questions, 17 right to pass']
        : ['Keep score: how many do you get right?'],
  };
  const outroSecs = number === last && existsSync(outroMp3) ? Math.ceil(seconds(outroMp3) + 1) : 0;
  const outro =
    number === last
      ? { seconds: Math.max(6, outroSecs), overline: 'That was all 300', title: 'Practise all 460, free', lines: ['lid.utpaldas.com · no account · in English too', 'Your state has 10 more questions: the app has them all'] }
      : null;
  const inputProps = { items, of, card, outro };
  const composition = await selectComposition({ serveUrl, id: 'PracticeTest', inputProps, browserExecutable });

  if (flag('--stills')) {
    let at = Math.round(card.seconds * FPS);
    await renderStill({ composition, serveUrl, frame: 40, output: join(OUT, `still-card-${number}.png`), inputProps, browserExecutable });
    for (const it of items.slice(0, Number(value('--stills-n') ?? 4))) {
      let b0 = at;
      for (const b of scriptFor(it.id).beats.filter((b) => !SKIP.has(b.name))) {
        const f = Math.round(it.beatSeconds[b.name] * FPS);
        if (['countdown', 'why', 'question'].includes(b.name)) {
          const out = join(OUT, `still-${it.id}-${b.name}.png`);
          await renderStill({ composition, serveUrl, frame: b0 + Math.floor(f * 0.6), output: out, inputProps, browserExecutable });
          console.log(`  ${out}`);
        }
        b0 += f;
      }
      at = b0;
    }
    continue;
  }

  const file = join(OUT, `chapter-${String(number).padStart(2, '0')}.mp4`);
  const silent = join(OUT, `.silent-${number}.mp4`);
  const started = Date.now();
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    crf: 22,
    outputLocation: silent,
    inputProps,
    browserExecutable,
    concurrency: Number(process.env.CONCURRENCY ?? 4),
    onProgress: ({ progress }) => process.stdout.write(`\r  chapter ${number}: ${Math.round(progress * 100)}%`),
  });
  // Voice: card (intro or silence), each question, outro.
  const work = join(OUT, `.work-${number}`);
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  const parts = [];
  const cardFrames = Math.round(card.seconds * FPS);
  parts.push(introSecs ? padTo(introMp3, cardFrames / FPS, join(work, 'card.wav')) : silence(cardFrames / FPS, join(work, 'card.wav')));
  for (const it of items) parts.push(...questionTrack(it.id, it.beatSeconds, work));
  if (outro) {
    const f = Math.round(outro.seconds * FPS) / FPS;
    parts.push(outroSecs ? padTo(outroMp3, f, join(work, 'outro.wav')) : silence(f, join(work, 'outro.wav')));
  }
  const list = join(work, 'track.txt');
  writeFileSync(list, parts.map((f) => `file '${f}'`).join('\n'));
  const track = join(work, 'voice.wav');
  execFileSync(FFMPEG, ['-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-y', track]);
  execFileSync(FFMPEG, ['-v', 'error', '-i', silent, '-i', track, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-shortest', '-y', file]);
  rmSync(work, { recursive: true, force: true });
  rmSync(silent, { force: true });
  console.log(`\r  chapter ${number} → ${file} (${(seconds(file) / 60).toFixed(1)} min, rendered in ${((Date.now() - started) / 60000).toFixed(1)} min)`);
}
writeFileSync(join(OUT, 'chapters.json'), JSON.stringify(titles, null, 2));
if (ids.some(pressPhoto)) console.log(`Note: ${ids.filter(pressPhoto).length} questions show a press photo in the exam; the video describes it instead.`);
