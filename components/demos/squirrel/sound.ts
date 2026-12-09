// 8-bit sound engine for the squirrel game. Everything is synthesised live with Web Audio:
// pulse voices (PeriodicWave duty cycles), triangle bass and plucks, and a soft noise kit.
// The music is an original, unhurried 16-bar loop in C major with seventh chords: a warm
// pad, a music-box arpeggio and a sparse melody, all through a gentle low-pass. Layers
// fade in as the tree climbs; the tempo barely moves.

export type Sfx =
  | "start" | "catch" | "perfect" | "gold" | "diamond" | "miss" | "combo"
  | "item" | "crow" | "steal" | "layer" | "granny" | "safe" | "caught" | "win"
  | "hurt" | "boss" | "shoot" | "bosshit" | "glide"
  | "biome" | "gust" | "zap" | "thunder" | "meteor" | "throw" | "creak";

type Wave = PeriodicWave | "triangle"; // the only built-in shape we use
type Ch = "lead" | "harmony" | "arp" | "bass" | "pad" | "danger";
type Drum = "kick" | "snare" | "hat" | "crash" | "tick";
type Ev = [step: number, midi: number, len: number]; // len in 16ths
interface VoiceOpts { to?: number; vib?: number; rasp?: number; decay?: number; attack?: number; release?: number }
interface Rig {
  ctx: AudioContext; master: GainNode; music: GainNode; sfx: GainNode;
  p12: PeriodicWave; p25: PeriodicWave; p50: PeriodicWave; noise: AudioBuffer;
}

const MASTER = 0.22;
const LOOKAHEAD = 0.12; // seconds scheduled ahead of the audio clock
const TIERS = [0.25, 0.45, 0.65, 0.85]; // level -> tier 0..4 (picked at bar starts only)
const TEMPO = [[0, 80], [1, 88]]; // level -> bpm
const COMBO_STEPS = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19]; // combo 1..12 climbs the major scale

const mod = (a: number, n: number) => ((a % n) + n) % n;
const clamp01 = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const noop = () => {};

// --- Song data --------------------------------------------------------------------------
// One chord per bar; QUALITY spells each kind as semitones above the root.
const QUALITY: Record<string, number[]> = {
  "": [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], "7": [0, 4, 7, 10],
  m6: [0, 3, 7, 9], "6": [0, 4, 7, 9], "7sus": [0, 5, 7, 10],
};
const CHORDS = "Cmaj7 Am7 Dm7 G7 Cmaj7 Em7 Fmaj7 Fm6 Em7 A7 Dm7 G7sus Cmaj7 Am7 Fmaj7 G6".split(" ").map(chord);
// Lead in 8th-note slots: note, "-" holds the previous note, "." rests.
const LEAD = melody(`
  E5 - - - G5 - - - | A5 - - - - - . . | F5 - - E5 D5 - - - | D5 - - - - - . . |
  E5 - - - G5 - - - | B5 - - - A5 - G5 - | A5 - - - - - . . | . . . . . . . . |
  G5 - - - E5 - - - | G5 - - - A5 - - - | F5 - - - E5 - D5 - | D5 - - - - - . . |
  E5 - - - G5 - C6 - | B5 - - - A5 - - - | A5 - - - G5 - - - | G5 - - - - - . .`);
// Per-tier 16th-step patterns. Bass: R root, F fifth, O octave.
const BASS = ["R...............", "R.......F.......", "R.......F.....O.", "R.....F.R.....O.", "R.....F.R...F.O."];
const BASS_IV: Record<string, number> = { R: 0, O: 12, F: 7 };
// Music box: chord-tone index per 16th (4+ = an octave up).
const ARP = ["0.......2.......", "0...2...1...3...", "0...2...1...3...", "0.2.1.3.4.3.2.1.", "0.2.1.3.4.3.2.1."];
const KICK = ["", "", "x.......x.......", "x.......x.......", "x.....x.x......."];
const RIM = ["", "", "", "....x.......x...", "....x.......x..."];
const SHAKER = ["", "", "..x...x...x...x.", "..x...x...x...x.", ".xx..xx..xx..xx."];

function midi(n: string): number {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(n);
  if (!m) throw new Error(`bad note ${n}`);
  return 12 * (Number(m[3]) + 1) + [9, 11, 0, 2, 4, 5, 7]["ABCDEFG".indexOf(m[1])] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}
function chord(name: string): [root: number, tones: number[]] {
  const m = /^([A-G][#b]?)(.*)$/.exec(name);
  const tones = m && QUALITY[m[2]];
  if (!tones) throw new Error(`bad chord ${name}`);
  return [mod(midi(m[1] + "4"), 12), tones];
}
function melody(src: string): Ev[][] {
  return src.trim().split("|").map((bar) => {
    const evs: Ev[] = [];
    bar.trim().split(/\s+/).forEach((tok, i) => {
      const last = evs[evs.length - 1];
      if (tok === "-") { if (last && last[0] + last[2] === i * 2) last[2] += 2; }
      else if (tok !== ".") evs.push([i * 2, midi(tok), 2]);
    });
    return evs;
  });
}
const tierOf = (level: number) => TIERS.filter((x) => level >= x).length;
function bpmOf(level: number): number {
  for (let i = 1; i < TEMPO.length; i++) {
    const [l0, b0] = TEMPO[i - 1], [l1, b1] = TEMPO[i];
    if (level <= l1) return b0 + ((b1 - b0) * (level - l0)) / (l1 - l0);
  }
  return TEMPO[TEMPO.length - 1][1];
}
const bassRoot = (pc: number) => 40 + mod(pc - 4, 12); // E2..D#3
/** Highest chord tone at least a minor third below the lead note. */
function below(m: number, root: number, tones: number[]): number {
  for (let n = m - 3; n > m - 12; n--) if (tones.some((t) => mod(root + t - n, 12) === 0)) return n;
  return m - 12;
}
function pulseWave(c: BaseAudioContext, duty: number): PeriodicWave {
  const re = new Float32Array(64), im = new Float32Array(64);
  for (let k = 1; k < 64; k++) {
    re[k] = Math.sin(2 * Math.PI * k * duty) / (Math.PI * k);
    im[k] = (1 - Math.cos(2 * Math.PI * k * duty)) / (Math.PI * k);
  }
  return c.createPeriodicWave(re, im);
}

export class Sound {
  private a: Rig | null = null;
  private run: GainNode | null = null; // per-start music bus, faded out on stop/restart
  private dangerBus: GainNode | null = null;
  private timer: number | null = null;
  private playing = false;
  private muted = false;
  private level = 0;
  private danger = 0;
  private bpm = 112;
  private next = 0; // audio-clock time of the next 16th step
  private step = 0;
  private bar = 0;
  private tier = 0;
  private key = 0; // semitones above C

  start(): void {
    try {
      if (!this.a && !this.init()) return;
      const a = this.a as Rig, c = a.ctx, now = c.currentTime;
      if (c.state !== "running") void c.resume().catch(noop);
      this.run?.gain.setTargetAtTime(0, now, 0.02);
      this.run = c.createGain();
      this.run.connect(a.music);
      this.dangerBus = c.createGain();
      this.dangerBus.gain.setValueAtTime(0, now);
      this.dangerBus.gain.setTargetAtTime(this.danger, now, 0.15);
      this.dangerBus.connect(this.run);
      this.bar = this.step = 0;
      this.level = this.danger = 0; // every run starts at the bottom, out of danger
      this.bpm = bpmOf(this.level);
      this.next = now + 0.05;
      this.playing = true;
      this.timer ??= window.setInterval(() => this.tick(), 25);
    } catch {
      this.playing = false;
    }
  }

  stopMusic(): void {
    this.playing = false;
    try { this.run?.gain.setTargetAtTime(0, this.a?.ctx.currentTime ?? 0, 0.03); } catch { /* ignore */ }
    this.run = this.dangerBus = null;
  }

  pause(): void {
    try { void this.a?.ctx.suspend().catch(noop); } catch { /* ignore */ }
  }

  resume(): void {
    try { void this.a?.ctx.resume().catch(noop); } catch { /* ignore */ }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    try { this.a?.master.gain.setTargetAtTime(muted ? 0 : MASTER, this.a.ctx.currentTime, 0.03); } catch { /* ignore */ }
  }

  setLevel(level: number): void {
    this.level = clamp01(level);
  }

  setDanger(danger: number): void {
    this.danger = clamp01(danger);
    try { this.dangerBus?.gain.setTargetAtTime(this.danger, this.a?.ctx.currentTime ?? 0, 0.15); } catch { /* ignore */ }
  }

  sfx(name: Sfx, opts?: { combo?: number }): void {
    const a = this.a;
    if (!a) return;
    try {
      const t = a.ctx.currentTime + 0.01, out = a.sfx;
      const s = COMBO_STEPS[Math.min(12, Math.max(1, Math.floor(opts?.combo ?? 1) || 1)) - 1];
      const J = (dt: number, notes: string, step: number, wave: Wave, vol: number, shift = 0, o?: VoiceOpts) =>
        this.jingle(t + dt, notes, step, wave, vol, shift, o);
      switch (name) {
        case "start":
          J(0, "C5 E5 G5 C6:4", 0.06, a.p50, 0.22);
          J(0, "C3:7", 0.06, "triangle", 0.35);
          break;
        case "catch":
          J(0, "G4 C5 E5:2", 0.035, a.p25, 0.22, s);
          break;
        case "perfect":
          J(0, "G4 C5 E5 G5:3", 0.035, a.p25, 0.22, s);
          J(0.2, "G6 C7 E7 G7", 0.035, a.p12, 0.06);
          break;
        case "gold": // a second, slightly detuned voice trailing the arpeggio makes it shimmer
          J(0, "C5 E5 G5 C6 E6 G6 C7:4", 0.045, a.p12, 0.2);
          J(0.03, "C5 E5 G5 C6 E6 G6 C7:4", 0.045, a.p25, 0.08, 0.12);
          break;
        case "diamond":
          J(0, "C5 E5 G5 C6 D6:2 E6:10", 0.07, a.p25, 0.22, 0, { vib: 0.012 });
          J(0.28, "B5:2 C6:10", 0.07, a.p50, 0.12);
          J(0, "C3:4 G2:2 C3:10", 0.07, "triangle", 0.4);
          this.drum("snare", t + 0.28, 0.2, out);
          this.drum("kick", t + 0.42, 0.5, out);
          this.drum("crash", t + 0.42, 0.14, out);
          break;
        case "miss":
          this.voice(out, t, 520, 0.28, a.p50, 0.2, { to: 130 });
          this.voice(out, t, 260, 0.28, "triangle", 0.3, { to: 65 });
          break;
        case "combo": {
          const f = hz(72 + s + this.key);
          this.voice(out, t, f, 0.07, a.p12, 0.16, { to: f * 1.5 });
          break;
        }
        case "item":
          J(0, "C5 E5 G5 D5 F5 A5 E5 G5 B5 C6:5", 0.045, a.p25, 0.2);
          J(0, "C3:3 D3:3 E3:3 C3:5", 0.045, "triangle", 0.35);
          break;
        case "crow":
          for (const [dt, f0, f1] of [[0, 900, 620], [0.22, 860, 520]]) {
            this.voice(out, t + dt, f0, 0.16, a.p12, 0.16, { to: f1, rasp: 70 });
            this.noise(out, t + dt, 0.14, 0.12, "bandpass", 1500, 2);
          }
          break;
        case "steal":
          J(0, "C6 B5 A#5 A5 . F5:4", 0.07, a.p12, 0.2);
          break;
        case "layer":
          J(0, "G5 C6 E6 G6:6", 0.06, a.p25, 0.2, 0, { vib: 0.01 });
          J(0.18, "E6:6", 0.06, a.p50, 0.1);
          J(0, "C3:3 C4:6", 0.06, "triangle", 0.35);
          for (const dt of [0, 0.06, 0.12]) this.drum("snare", t + dt, 0.1, out);
          break;
        case "granny":
          this.voice(out, t, 220, 0.14, a.p25, 0.25, { to: 150, rasp: 38 });
          this.voice(out, t + 0.18, 200, 0.3, a.p25, 0.25, { to: 110, rasp: 32 });
          this.noise(out, t, 0.12, 0.08, "lowpass", 700);
          break;
        case "safe":
          J(0, "G5 E5:2 . C5 E5 G5 C6:4", 0.07, a.p50, 0.2);
          break;
        case "caught":
          J(0, "G4:2 F#4:2 F4:2 E4:8", 0.1, a.p50, 0.22, 0, { vib: 0.015 });
          J(0, "C3:2 B2:2 A#2:2 A2:8", 0.1, "triangle", 0.4);
          break;
        case "hurt": // a squawk-thump: knocked off balance
          this.voice(out, t, 760, 0.16, a.p12, 0.18, { to: 210, rasp: 60 });
          this.noise(out, t, 0.1, 0.14, "highpass", 2200);
          this.drum("kick", t, 0.35, out);
          break;
        case "boss": // the cosmic nut wakes: a low rumble rising into a diminished stab
          this.voice(out, t, 95, 0.7, a.p25, 0.3, { to: 55, rasp: 40 });
          this.noise(out, t, 0.7, 0.16, "lowpass", 380);
          J(0.5, "C4 Eb4 Gb4 A4:8", 0.07, a.p50, 0.2, 0, { vib: 0.015 });
          J(0.5, "C3:11", 0.07, "triangle", 0.4);
          this.drum("crash", t + 0.5, 0.14, out);
          break;
        case "shoot":
          this.voice(out, t, 320, 0.1, a.p50, 0.07, { to: 900 });
          break;
        case "bosshit":
          J(0, "E6 C6 G6:3", 0.04, a.p25, 0.22);
          this.drum("kick", t, 0.5, out);
          this.drum("snare", t, 0.22, out);
          this.noise(out, t, 0.22, 0.12, "bandpass", 900, 1.5);
          break;
        case "biome": // a soft chime: somewhere new
          J(0, "E5 B5 E6:6", 0.09, a.p50, 0.09, 0, { vib: 0.01 });
          J(0.05, "G5:8", 0.09, "triangle", 0.18);
          break;
        case "gust": // wind rising
          this.noise(out, t, 1.4, 0.07, "bandpass", 500, 0.6);
          this.noise(out, t + 0.5, 1.1, 0.06, "bandpass", 900, 0.8);
          break;
        case "zap": // static crackle: a strike is coming
          for (let i = 0; i < 6; i++) this.noise(out, t + i * 0.13 + Math.random() * 0.05, 0.03, 0.08, "highpass", 5000);
          this.voice(out, t, 1200, 0.9, a.p12, 0.025, { to: 2400 });
          break;
        case "thunder": // crack, then a low roll
          this.noise(out, t, 0.12, 0.3, "highpass", 2000);
          this.noise(out, t + 0.02, 1.4, 0.3, "lowpass", 260);
          this.voice(out, t, 70, 0.8, "triangle", 0.35, { to: 38 });
          break;
        case "meteor": // a falling whistle
          this.voice(out, t, 1800, 0.9, "triangle", 0.06, { to: 300 });
          this.noise(out, t + 0.6, 0.5, 0.06, "bandpass", 700, 1);
          break;
        case "throw": // a slipper spinning through the air
          this.noise(out, t, 0.25, 0.08, "bandpass", 1400, 2);
          this.voice(out, t, 300, 0.12, a.p25, 0.06, { to: 500 });
          break;
        case "creak": // dry wood complaining
          this.voice(out, t, 180 + Math.random() * 40, 0.16, a.p12, 0.07, { to: 120, rasp: 25 });
          break;
        case "glide": // whoosh off the treetop
          this.noise(out, t, 0.8, 0.14, "bandpass", 650, 0.8);
          J(0.05, "G4 C5 E5 G5 C6:6", 0.05, a.p25, 0.18, 0, { vib: 0.01 });
          break;
        case "win": {
          const st = 0.085;
          J(0, "C6:2 G5 C6 E6:4 D6:2 B5 D6 G6:4 F6 E6 D6 C6:12", st, a.p25, 0.2, 0, { vib: 0.012 });
          J(0, "E5:4 G5:4 B5:4 D6:4 A5 G5 F5 E5:12", st, a.p50, 0.11);
          J(0, "C3:4 E3:4 G2:4 B2:4 F2:2 G2 C3:12", st, "triangle", 0.4);
          for (const i of [0, 4, 8, 12, 16]) this.drum("kick", t + i * st, 0.45, out);
          for (const i of [2, 6, 10, 14, 17, 18]) this.drum("snare", t + i * st, 0.2, out);
          this.drum("crash", t + 19 * st, 0.12, out);
          break;
        }
      }
    } catch { /* never throw into the game */ }
  }

  dispose(): void {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    this.playing = false;
    this.run = this.dangerBus = null;
    const a = this.a;
    this.a = null;
    try { void a?.ctx.close().catch(noop); } catch { /* ignore */ }
  }

  private init(): boolean {
    if (typeof window === "undefined") return false;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    const c = new AC();
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 8;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.2;
    comp.connect(c.destination);
    const bus = (v: number, to: AudioNode) => {
      const g = c.createGain();
      g.gain.value = v;
      g.connect(to);
      return g;
    };
    const master = bus(this.muted ? 0 : MASTER, comp);
    const noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    // The music goes through a gentle low-pass: rounder, calmer pulse tones.
    const soft = c.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 2200;
    soft.Q.value = 0.4;
    soft.connect(master);
    this.a = {
      ctx: c, master, music: bus(0.8, soft), sfx: bus(0.9, master), noise,
      p12: pulseWave(c, 0.125), p25: pulseWave(c, 0.25), p50: pulseWave(c, 0.5),
    };
    return true;
  }

  private tick(): void {
    const a = this.a;
    if (!a || !this.playing) return;
    try {
      const now = a.ctx.currentTime;
      if (this.next < now - 0.25) this.next = now + 0.02; // throttled timer (background tab): resync, don't burst
      while (this.next < now + LOOKAHEAD) {
        this.scheduleStep(this.next);
        this.bpm += (bpmOf(this.level) - this.bpm) * 0.08; // glide toward the level's tempo
        this.next += 15 / this.bpm;
        if (++this.step === 16) {
          this.step = 0;
          this.bar = (this.bar + 1) % 16;
        }
      }
    } catch {
      this.playing = false;
    }
  }

  private scheduleStep(t: number): void {
    const a = this.a as Rig, { step, bar } = this;
    if (step === 0) this.tier = tierOf(this.level);
    const tier = this.tier, d16 = 15 / this.bpm;
    const [root, tones] = CHORDS[bar];

    // Pad: the whole chord, swelling in and out over the bar.
    if (step === 0) {
      for (const tone of tones) {
        const pc = mod(root + tone, 12); // voiced between E3 and G4
        this.note("pad", t, 60 + pc - (pc > 7 ? 12 : 0), 16 * d16, a.p50, 0.03, { attack: 0.6, release: 0.5 });
      }
    }

    if (tier >= 1) {
      for (const [s, m, len] of LEAD[bar]) {
        if (s !== step) continue;
        this.note("lead", t, m, len * 0.95 * d16, "triangle", 0.2, { vib: 0.008, attack: 0.03, release: 0.12 });
        if (tier >= 3) this.note("harmony", t, below(m, root, tones), len * 0.9 * d16, a.p50, 0.035, { attack: 0.05, release: 0.15 });
      }
    }

    const pat = BASS[tier], b = pat[step];
    if (b !== ".") {
      let n = step + 1;
      while (n < 16 && pat[n] === ".") n++;
      this.note("bass", t, bassRoot(root) + BASS_IV[b], (n - step) * d16 * 0.9, "triangle", 0.3, { attack: 0.02, release: 0.1 });
    }

    const i = Number(ARP[tier][step]);
    if (!Number.isNaN(i)) {
      const n = tones.length;
      this.note("arp", t, 72 + root + tones[i % n] + 12 * Math.floor(i / n), d16 * 3, "triangle", 0.07, { decay: 0.12 });
    }

    const run = this.run as GainNode;
    if (KICK[tier]?.[step] === "x") this.drum("kick", t, 0.22, run);
    if (RIM[tier]?.[step] === "x") this.drum("tick", t, 0.05, run);
    if (SHAKER[tier]?.[step] === "x") this.drum("hat", t, 0.018, run);

    // Something's coming (granny, the boss): a low heartbeat under the music, faded by the danger bus.
    if (this.danger > 0.001 && this.dangerBus) {
      if (step % 4 === 0) this.note("danger", t, bassRoot(root) + 12, d16 * 1.5, a.p25, step % 8 ? 0.05 : 0.09);
      if (step % 2 === 0) this.drum("tick", t, step % 4 ? 0.015 : 0.03, this.dangerBus);
    }
  }

  private note(ch: Ch, t: number, m: number, dur: number, wave: Wave, vol: number, o?: VoiceOpts): void {
    const dest = ch === "danger" ? this.dangerBus : this.run;
    if (dest) this.voice(dest, t, hz(m), dur, wave, vol, o);
  }

  /** Plays space-separated notes in sequence; "C6:4" lasts 4 steps, "." rests. Returns the end time. */
  private jingle(t: number, notes: string, step: number, wave: Wave, vol: number, shift: number, o?: VoiceOpts): number {
    for (const tok of notes.split(" ")) {
      const [n, k] = tok.split(":"), len = step * Number(k ?? 1);
      if (n !== ".") this.voice((this.a as Rig).sfx, t, hz(midi(n) + shift + this.key), len * 0.9, wave, vol, o);
      t += len;
    }
    return t;
  }

  private voice(dest: AudioNode, t: number, freq: number, dur: number, wave: Wave, vol: number, o: VoiceOpts = {}): void {
    const c = (this.a as Rig).ctx, osc = c.createOscillator(), g = c.createGain(), end = t + dur;
    if (wave === "triangle") osc.type = "triangle";
    else osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(freq, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, end);
    if (o.rasp || (o.vib && dur > 0.3)) { // rasp: fast square FM for grumbles/caws; vib: delayed NES-style vibrato
      const lfo = c.createOscillator(), depth = c.createGain(), amount = freq * (o.rasp ? 0.25 : (o.vib as number));
      if (o.rasp) lfo.type = "square";
      lfo.frequency.value = o.rasp ?? 5.5;
      depth.gain.setValueAtTime(o.rasp ? amount : 0, t);
      depth.gain.linearRampToValueAtTime(amount, t + (o.rasp ? 0.01 : dur * 0.6));
      lfo.connect(depth).connect(osc.frequency);
      lfo.start(t);
      lfo.stop(end + 0.12);
    }
    const atk = o.attack ?? 0.005;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + atk);
    g.gain.setTargetAtTime(o.decay ? 0 : vol * 0.7, t + atk, o.decay ?? 0.08);
    g.gain.setTargetAtTime(0, end, o.release ? o.release / 3 : 0.015);
    osc.connect(g).connect(dest);
    osc.start(t);
    osc.stop(end + 0.12 + (o.release ?? 0));
  }

  private noise(dest: AudioNode, t: number, dur: number, vol: number, type: BiquadFilterType, freq: number, q = 0.7): void {
    const a = this.a as Rig, c = a.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = a.noise;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.002);
    g.gain.setTargetAtTime(0, t + 0.002, dur / 4);
    src.connect(f).connect(g).connect(dest);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  }

  private drum(kind: Drum, t: number, vol: number, dest: AudioNode): void {
    if (kind === "kick") this.voice(dest, t, 150, 0.12, "triangle", vol, { to: 40, decay: 0.04 });
    else if (kind === "snare") {
      this.noise(dest, t, 0.12, vol, "bandpass", 1800);
      this.voice(dest, t, 190, 0.05, "triangle", vol * 0.6, { to: 120, decay: 0.03 });
    } else if (kind === "hat") this.noise(dest, t, 0.03, vol, "highpass", 7000);
    else if (kind === "crash") this.noise(dest, t, 0.7, vol, "highpass", 4000);
    else this.noise(dest, t, 0.015, vol, "bandpass", 9000, 3);
  }
}
