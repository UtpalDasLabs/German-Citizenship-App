#!/usr/bin/env node
/**
 * YouTube thumbnails (1280×720 PNG) for the series videos: one of the
 * episode's own photos, three or four big words, and the series name in its
 * colour. Needs `npm run images -- <topic>` first.
 *
 *   npm run thumbnails:series          writes out/thumbnails/series-<topic>.png
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VIDEO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(VIDEO, 'out', 'thumbnails');
const FONTS = path.join(VIDEO, 'node_modules', '@fontsource');
const SERIES = JSON.parse(fs.readFileSync(path.join(VIDEO, 'longform', 'series.json'), 'utf8'));
const LOCAL_SHELL = path.join(
  VIDEO,
  'node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell',
);
const CHROME =
  process.env.REMOTION_BROWSER ??
  (fs.existsSync(LOCAL_SHELL) ? LOCAL_SHELL : '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell');

/** What each thumbnail says: the photo, the big words (one line each), the accent word. */
const THUMBS = [
  { topic: 'hidden-martinstag', series: 'hidden', photo: 'lantern', side: true, lines: ['Why the', 'lanterns?'], accent: 'lanterns?', tag: '11 November · Martinstag' },
  { topic: 'logic-optimal-stopping', series: 'logic', doors: true, lines: ['The 37%', 'rule'], accent: '37%', tag: 'When to stop looking' },
  { topic: 'hidden-advent', series: 'hidden', photo: 'thumb-wheel', side: true, lines: ['It was a', 'wagon wheel'], accent: 'wheel', tag: 'The Advent wreath, explained' },
  { topic: 'logic-predicting', series: 'logic', photo: 'thumb-platform', side: true, lines: ['How long', 'will it last?'], accent: 'last?', tag: 'Predicting with almost no data' },
  { topic: 'logic-backoff', series: 'logic', photo: 'thumb-sam', side: true, pos: '78%', narrow: true, lines: ['Try again,', 'wait longer'], accent: 'longer', tag: '1 · 2 · 4 · 8: the smart way to retry' },
  { topic: 'logic-explore', series: 'logic', photo: 'thumb-lena', side: true, pos: '22%', narrow: true, lines: ['New, or your', 'favourite?'], accent: 'favourite?', tag: 'The maths of explore vs exploit' },
  { topic: 'logic-sorting', series: 'logic', photo: 'thumb-win', side: true, pos: '40%', narrow: true, lines: ['Your messy', 'desk is smart'], accent: 'smart', tag: 'When tidying up is a waste of time' },
  { topic: 'logic-caching', series: 'logic', photo: 'thumb-maya', side: true, pos: '22%', narrow: true, lines: ['Why friendships', 'fade without', 'a fight'], accent: 'fade', tag: 'What computers know about keeping things close' },
  { topic: 'logic-scheduling', series: 'logic', photo: 'thumb-ana', side: true, pos: '42%', narrow: true, lines: ['The talk you', 'keep postponing'], accent: 'postponing', tag: 'Which task first? The rule that fixes it' },
  { topic: 'logic-sunkcost', series: 'logic', photo: 'thumb-lena', side: true, pos: '55%', narrow: true, lines: ['Four years.', 'Stay?'], accent: 'Stay?', tag: 'The logic of money and time already spent' },
  // Logic #9 hook test (YouTube "Test & compare", creator 9 Dec 2026): A life, B Lotto.
  { topic: 'logic-baserate', series: 'logic', photo: 'thumb-phone', side: true, pos: '45%', narrow: true, lines: ['A sure', 'sign?'], accent: 'sign?', tag: 'How a sign can fool you' },
  { topic: 'logic-kindness', series: 'logic', photo: 'thumb-chat', side: true, pos: '40%', narrow: true, lines: ['47 messages.', 'No plan.'], accent: 'plan.', tag: 'The kindest way to ask' },
  { topic: 'logic-regret', series: 'logic', photo: 'thumb-window', side: true, pos: '45%', narrow: true, lines: ['Stay', 'or go?'], accent: 'go?', tag: 'A test for big choices' },
  { topic: 'logic-expected', series: 'logic', photo: 'thumb-jonas', side: true, pos: '70%', narrow: true, lines: ['What if she', 'says no?'], accent: 'no?', tag: 'The logic of a small risk for something big' },
  { topic: 'logic-expected', name: 'logic-expected-b-lotto', series: 'logic', photo: 'thumb-coins', side: true, pos: '40%', narrow: true, lines: ['Rich with', 'Lotto?'], accent: 'Lotto?', tag: '1 in 139,838,160: what one number says' },
  // Martinstag A/B test (YouTube "Test & compare", from 3 Nov 2026): B and C against the lantern thumbnail.
  { topic: 'hidden-silvester', series: 'hidden', photo: 'thumb-shelf', side: true, pos: '30%', narrow: true, lines: ['27 Dec.', 'Empty shelf?'], accent: 'Empty shelf?', tag: 'Your first Silvester in Germany' },
  { topic: 'hidden-martinstag', name: 'hidden-martinstag-b-cloak', series: 'hidden', photo: 'thumb-cloak', side: true, pos: '75%', narrow: true, lines: ['He cut his', 'coat in half'], accent: 'half', tag: 'Why Germany walks with lanterns on 11 Nov' },
  { topic: 'hidden-martinstag', name: 'hidden-martinstag-c-geese', series: 'hidden', photo: 'thumb-geese', side: true, pos: '72%', narrow: true, lines: ['Betrayed by', 'geese'], accent: 'geese', tag: 'Martinstag: lanterns, geese, a cloak' },
  { topic: 'hidden-nikolaus', series: 'hidden', photo: 'thumb-boot', side: true, pos: '70%', narrow: true, lines: ['Why clean', 'boots out?'], accent: 'boots out?', tag: '5 December · Nikolaus, explained' },
  { topic: 'food-pretzel-v4', series: 'hidden', photo: 'thumb-pretzel', side: true, pos: '40%', narrow: true, lines: ['Dipped in', 'drain cleaner?'], accent: 'drain cleaner?', tag: 'Why it is fine, and what is not' },
  { topic: 'food-sour', series: 'hidden', photo: 'thumb-ship', side: true, pos: '60%', narrow: true, lines: ['Did sauerkraut', 'save Cook?'], accent: 'save Cook?', tag: 'And why rye bread needs sour' },
  { topic: 'food-gluehwein', series: 'hidden', photo: 'thumb-glu', side: true, pos: '50%', narrow: true, lines: ['No water in', 'Glühwein?'], accent: 'Glühwein?', tag: 'What European law says is in the cup' },
  { topic: 'food-beer', series: 'hidden', photo: 'thumb-beer', side: true, pos: '50%', narrow: true, lines: ['The beer law', 'never said yeast'], accent: 'yeast', tag: 'What 1516 really said' },
  { topic: 'food-fastfood', series: 'hidden', photo: 'thumb-doener', side: true, pos: '45%', narrow: true, lines: ['Döner vs', 'Currywurst'], accent: 'Currywurst', tag: 'What the paperwork says' },
  { topic: 'blackfriday', series: 'hidden', photo: 'thumb-neon', side: true, pos: '40%', narrow: true, lines: ['Minus 40%?', 'Real or fake?'], accent: '40%?', tag: 'What Black Friday deals really save' },
  { topic: 'parents-first-steps', series: 'parents', photo: 'thumb-test', side: true, pos: '45%', narrow: true, lines: ['Pregnant in', 'Germany?'], accent: 'Germany?', tag: 'Your first 10 steps, the official list' },
  { topic: 'parents-hebamme', series: 'parents', photo: 'thumb-phone', side: true, pos: '50%', narrow: true, lines: ['Call eleven.', 'Still no', 'midwife?'], accent: 'midwife?', tag: 'How to find a Hebamme in Germany' },
  { topic: 'parents-checkups', series: 'parents', photo: 'thumb-scan', side: true, pos: '50%', narrow: true, lines: ['Pay 20 €', 'for this test?'], accent: '20 €', tag: 'Prenatal checkups: what is free' },
  { topic: 'parents-mutterschutz', series: 'parents', photo: 'thumb-lab', side: true, pos: '50%', narrow: true, lines: ['Pregnant on', 'the late shift?'], accent: 'late shift?', tag: 'Mutterschutz: your rights at work' },
  { topic: 'parents-birthplace', series: 'parents', photo: 'thumb-choice', side: true, pos: '50%', narrow: true, lines: ['Hospital,', 'birth centre', 'or home?'], accent: 'home?', tag: 'Where to give birth in Germany' },
  { topic: 'hidden-halloween', series: 'hidden', photo: 'thumb-jack', side: true, lines: ['Halloween in', 'Germany?'], accent: 'Germany?', tag: 'Turnips, quiet holidays, giant pumpkins' },
  // Money in Germany (Tuesdays 10:00 from 2 Feb 2027): Omni storybook stills.
  { topic: 'money-payslip', series: 'money', photo: 'thumb-ana', side: true, pos: '60%', narrow: true, lines: ['4,000 €.', '1,400', 'gone?'], accent: '1,400', tag: 'Your first German payslip, line by line' },
  { topic: 'money-taxclass', series: 'money', photo: 'thumb-couple', side: true, pos: '50%', narrow: true, lines: ['Same pay.', '170 € more?'], accent: '170 €', tag: 'Steuerklassen I to VI, explained' },
  { topic: 'money-mustfile', series: 'money', photo: 'thumb-kofi', side: true, pos: '60%', narrow: true, lines: ['Must you', 'file a tax', 'return?'], accent: 'file', tag: 'Who must, and who gets money back' },
  { topic: 'money-elster', series: 'money', photo: 'thumb-sina', side: true, pos: '45%', narrow: true, lines: ['ELSTER', 'in English'], accent: 'English', tag: 'Your first German tax return, step by step' },
];

/** Look, then leap, as ten doors: four only looked at, the leap glowing. */
const doorsHtml = (color) =>
  `<div class=doors>${[0.5, 0.75, 0.4, 0.6, 0.55, 0.45, 0.95, 0.3, 0.3, 0.3]
    .map((h, i) => {
      const leap = i === 6;
      const look = i < 4;
      return `<div class=door style="border-color:${leap ? color : '#3A4459'};box-shadow:${leap ? `0 0 40px ${color}` : 'none'};opacity:${i > 6 ? 0.35 : 1}"><div style="height:${h * 100}%;background:${leap ? color : look ? '#6B7488' : '#8A93A6'}"></div></div>`;
    })
    .join('')}</div>`;

// `pos`: which part of a side photo shows (CSS background-position x); `narrow`: smaller words, photo from 48 %.
function page({ topic, series, photo, side, pos = 'center', narrow, doors, lines, accent, tag }) {
  const color = SERIES[series].accent;
  const img = photo ? path.join(VIDEO, 'out', 'images', topic, `${photo}.jpg`) : '';
  const words = lines
    .map((l) => `<div>${l.split(accent).join(`<span style="color:${color}">${accent}</span>`)}</div>`)
    .join('');
  return `<!doctype html><html><head><meta charset=utf-8><style>
@font-face{font-family:Inter;font-weight:700;src:url('file://${encodeURI(FONTS)}/inter/files/inter-latin-700-normal.woff2')}
@font-face{font-family:Inter;font-weight:800;src:url('file://${encodeURI(FONTS)}/inter/files/inter-latin-800-normal.woff2')}
html,body{margin:0;width:1280px;height:720px;overflow:hidden;background:#0B0E14;font-family:Inter,sans-serif;color:#fff}
.photo{position:absolute;top:0;bottom:0;right:0;left:${side ? (narrow ? '48%' : '42%') : '0'};background:url('file://${encodeURI(img)}') ${pos} center/cover;filter:saturate(1.1) contrast(1.05)}
.doors{position:absolute;right:60px;top:200px;display:flex;gap:14px;align-items:flex-end}
.door{width:44px;height:300px;border:3px solid;border-radius:8px;display:flex;align-items:flex-end;padding:6px;box-sizing:border-box;background:#1A2130}
.door div{width:100%;border-radius:4px}
.glow{position:absolute;inset:0;background:radial-gradient(ellipse 520px 420px at 1000px 360px,${color}2A,transparent 70%)}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,10,16,.92) 0%,rgba(8,10,16,.75) 38%,rgba(8,10,16,0) 70%)}
.words{position:absolute;left:64px;top:150px;font-weight:800;font-size:${narrow ? 108 : 128}px;line-height:1.02;letter-spacing:-2px;text-shadow:0 6px 30px rgba(0,0,0,.5)}
.tag{position:absolute;left:68px;bottom:150px;font-weight:700;font-size:38px;color:#E9EDF5}
.series{position:absolute;left:68px;bottom:70px;display:flex;align-items:center;gap:14px;font-weight:700;font-size:28px;letter-spacing:4px;text-transform:uppercase;color:${color}}
.dot{width:16px;height:16px;border-radius:8px;background:${color}}
</style></head><body>${photo ? '<div class=photo></div><div class=shade></div>' : '<div class=glow></div>'}${doors ? doorsHtml(color) : ''}
<div class=words>${words}</div><div class=tag>${tag}</div>
<div class=series><div class=dot></div>${SERIES[series].name}</div></body></html>`;
}

fs.mkdirSync(OUT, { recursive: true });
for (const t of THUMBS.filter((x) => !process.argv[2] || x.topic === process.argv[2])) {
  const html = path.join(OUT, `series-${t.name ?? t.topic}.html`);
  const png = path.join(OUT, `series-${t.name ?? t.topic}.png`);
  fs.writeFileSync(html, page(t));
  execFileSync(
    CHROME,
    ['--no-sandbox', '--allow-file-access-from-files', '--hide-scrollbars', '--virtual-time-budget=2000', `--screenshot=${png}`, '--window-size=1280,720', `file://${html}`],
    { stdio: 'ignore' },
  );
  fs.rmSync(html);
  console.log(`  ${png}`);
}
