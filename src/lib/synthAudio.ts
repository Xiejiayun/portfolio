interface SynthNote {
  freq: number;
  slideTo: number;
  dur: number;
  gap: number;
  type: OscillatorType;
}

const patterns = {
  chirp: [
    { freq: 680, slideTo: 1180, dur: 0.085, gap: 0.03, type: "sine" },
    { freq: 1320, slideTo: 920, dur: 0.075, gap: 0.025, type: "triangle" },
    { freq: 1040, slideTo: 1640, dur: 0.11, gap: 0, type: "sine" },
  ],
  happy: [
    { freq: 780, slideTo: 1040, dur: 0.07, gap: 0.02, type: "sine" },
    { freq: 1040, slideTo: 1560, dur: 0.08, gap: 0.02, type: "sine" },
    { freq: 1420, slideTo: 1180, dur: 0.06, gap: 0.02, type: "triangle" },
    { freq: 1280, slideTo: 1920, dur: 0.11, gap: 0, type: "sine" },
  ],
} satisfies Record<string, SynthNote[]>;

// Each mounted companion owns its output. Only a user gesture opens the audio device.
export function createCompanionSynth() {
  let context: AudioContext | undefined;
  let output: GainNode | undefined;
  let sequence = 0;

  function stop() {
    sequence++;
    output?.disconnect();
    output = undefined;
    if (context && context.state !== "closed") void context.close().catch(() => {});
    context = undefined;
  }

  async function play(pattern: keyof typeof patterns) {
    const current = ++sequence;
    try {
      const Context = window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return;

      context ??= new Context();
      const ctx = context;
      if (ctx.state !== "running") await ctx.resume();
      if (current !== sequence) return;

      // Replace overlapping chirps so a flurry of taps stays at the same volume.
      output?.disconnect();
      output = ctx.createGain();
      output.gain.value = 0.065;
      output.connect(ctx.destination);

      let start = ctx.currentTime + 0.01;
      for (const note of patterns[pattern]) {
        const osc = ctx.createOscillator();
        const envelope = ctx.createGain();
        osc.type = note.type;
        osc.frequency.setValueAtTime(note.freq, start);
        osc.frequency.exponentialRampToValueAtTime(note.slideTo, start + note.dur);
        envelope.gain.setValueAtTime(0.001, start);
        envelope.gain.linearRampToValueAtTime(1, start + 0.015);
        envelope.gain.exponentialRampToValueAtTime(0.001, start + note.dur);
        osc.connect(envelope);
        envelope.connect(output);
        osc.onended = () => {
          osc.disconnect();
          envelope.disconnect();
        };
        osc.start(start);
        osc.stop(start + note.dur + 0.01);
        start += note.dur + note.gap;
      }
    } catch {
      // Browsers may deny audio even after a gesture. A later interaction can retry.
      if (current === sequence) stop();
    }
  }

  return { play, stop };
}
