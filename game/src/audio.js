// Synthesized sound only — no audio files, no network. A click, a chime, a
// flutter of wings and a little rising arpeggio for the ending, all from one
// WebAudio oscillator at a time. Created lazily on the first user gesture.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(frequency, seconds, type, volume, when = 0, slideTo = null) {
    if (!(frequency > 0) || !(seconds > 0)) return;
    const ctx = ensure();
    if (!ctx || muted) return;
    const start = ctx.currentTime + when;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo !== null) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  }

  return {
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    play(name) {
      if (name === 'click') tone(660, 0.07, 'triangle', 0.12);
      else if (name === 'unlock') {
        tone(392, 0.09, 'square', 0.08);
        tone(523, 0.14, 'square', 0.08, 0.09);
      } else if (name === 'chime') {
        tone(880, 0.5, 'sine', 0.14);
        tone(1318, 0.7, 'sine', 0.08, 0.08);
      } else if (name === 'flutter') {
        for (let i = 0; i < 5; i += 1) tone(500 + i * 90, 0.09, 'sine', 0.07, i * 0.07, 700 + i * 90);
      } else if (name === 'success') {
        [523, 659, 784, 1046].forEach((frequency, i) => tone(frequency, 0.6, 'sine', 0.12, i * 0.12));
      }
    },
  };
}
