/** Mỗi chữ đúng là một nốt, mỗi từ là một hợp âm trong vòng hòa âm của Pachelbel. */
const CHORDS = [
  [50, 57, 62, 66, 69, 74],
  [45, 57, 61, 64, 69, 73],
  [47, 59, 62, 66, 71, 74],
  [42, 54, 57, 61, 66, 69],
  [43, 55, 59, 62, 67, 71],
  [38, 50, 57, 62, 66, 69],
  [43, 55, 59, 62, 67, 71],
  [45, 57, 61, 64, 69, 73],
];

let ctx: AudioContext | null = null;

function tone(freq: number, gain: number, length: number, type: OscillatorType) {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length);
}

export function playNote(word: number, letter: number) {
  const chord = CHORDS[word % CHORDS.length];
  const up = letter % (chord.length * 2 - 2);
  const f = 440 * 2 ** ((chord[up < chord.length ? up : chord.length * 2 - 2 - up] - 69) / 12);
  tone(f, 0.12, 1.1, 'triangle');
  tone(f * 2, 0.03, 0.5, 'sine');
}

export const playMiss = () => tone(82, 0.1, 0.16, 'sine');
