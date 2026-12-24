// Voice track for the store promo video. Cached: delete voice.mp3 to redo.
//   ELEVENLABS_API_KEY=... node generate.mjs voice && node generate.mjs tighten
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [cmd, ...args] = process.argv.slice(2);
const { ELEVENLABS_API_KEY } = process.env;
const SCRIPT = {
  voice: 'iP95p4xoKVk53GoZ742B', // Chris
  text: "Reading late? White pages feel harsh in a dark room. Blue Light Filter adds a warm tint to the websites you visit. Choose how strong it looks, from a light warmth to a deep amber. Set a schedule, and it comes on every evening and goes off by morning. No account. No ads. No tracking. Add Blue Light Filter to Chrome. It's free.",
};
async function voice() {
  if (existsSync('voice.mp3') && existsSync('voice-words.json')) return console.log('voice.mp3 cached');
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${SCRIPT.voice}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': ELEVENLABS_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ text: SCRIPT.text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.35, speed: 1.05 } }),
  });
  const j = await r.json();
  if (!j.audio_base64) throw new Error(JSON.stringify(j).slice(0, 400));
  writeFileSync('voice.mp3', Buffer.from(j.audio_base64, 'base64'));
  const a = j.alignment, words = [];
  let cur = '', st = null;
  a.characters.forEach((c, i) => {
    if (c === ' ') { if (cur) { words.push({ w: cur, s: st, e: a.character_end_times_seconds[i - 1] }); cur = ''; st = null; } }
    else { if (st === null) st = a.character_start_times_seconds[i]; cur += c; }
  });
  if (cur) words.push({ w: cur, s: st, e: a.character_end_times_seconds.at(-1) });
  writeFileSync('voice-words.json', JSON.stringify(words, null, 1));
  console.log('voice.mp3', words.at(-1).e.toFixed(2) + 's', words.length, 'words');
}

// Cap every pause between words at MAXGAP seconds. Rewrites voice-tight.mp3
// and voice-words.json so the animation timings follow the tightened track.
async function tighten(maxGap = '0.4') {
  const MAXGAP = +maxGap;
  const words = JSON.parse(readFileSync('voice-words.json', 'utf8'));
  const segs = []; let cut = 0, out = [], shift = 0;
  for (let i = 1; i < words.length; i++) {
    const gap = words[i].s - words[i - 1].e;
    if (gap > MAXGAP) { const a = words[i - 1].e + MAXGAP / 2, b = words[i].s - MAXGAP / 2; segs.push([cut, a]); cut = b; }
  }
  segs.push([cut, words.at(-1).e + 0.15]);
  let t = 0; const filters = segs.map((seg, i) => { const f = `[0:a]atrim=${seg[0].toFixed(3)}:${seg[1].toFixed(3)},asetpts=PTS-STARTPTS[a${i}]`; return f; });
  const concat = segs.map((_, i) => `[a${i}]`).join('') + `concat=n=${segs.length}:v=0:a=1[out]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'voice.mp3', '-filter_complex', filters.join(';') + ';' + concat, '-map', '[out]', 'voice-tight.mp3']);
  // remap words
  const remap = x => { let off = 0, pos = 0; for (const [a, b] of segs) { if (x <= b) return off + Math.max(0, x - a); off += b - a; } return off; };
  const tw = words.map(w => ({ w: w.w, s: +remap(w.s).toFixed(3), e: +remap(w.e).toFixed(3) }));
  writeFileSync('voice-words.json', JSON.stringify(tw, null, 1));
  console.log('voice-tight.mp3', tw.at(-1).e.toFixed(2) + 's, cut', segs.length - 1, 'gaps');
}

await { voice, tighten }[cmd](...args);
