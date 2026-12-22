export type GameSound = "wash" | "place" | "wrong" | "success" | "motor" | "tire";

export const SOUND_SECONDS: Record<GameSound, number> = {
  wash: 0.22, place: 0.12, wrong: 0.18, success: 0.7, motor: 2, tire: 0.65,
};

// PCM synthesis is browser-safe; the motor combines combustion pulses,
// exhaust harmonics and road noise instead of a single electronic tone.
export function soundSamples(sound: GameSound, rate: number): Float32Array {
  const duration = SOUND_SECONDS[sound];
  const samples = new Float32Array(Math.ceil(duration * rate));
  let phase = 0;
  let noise = 0;
  let seed = 123456;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const progress = t / duration;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const random = seed / 2147483648 - 1;
    noise = noise * 0.82 + random * 0.18;
    const envelope = Math.min(1, t / 0.015) * Math.min(1, (duration - t) / 0.06);
    let value = 0;
    if (sound === "motor") {
      // Rising RPM with a short gear change, then fading into the distance.
      const frequency = 48 + 115 * Math.min(1, progress * 1.4) - (progress > 0.52 ? 30 : 0);
      phase += 2 * Math.PI * frequency / rate;
      value = (Math.sin(phase) * 0.22 + Math.sin(phase * 2) * 0.13 + Math.sin(phase * 3) * 0.07 + noise * 0.3) * (1 - progress * 0.8);
    } else if (sound === "wash") {
      value = (random * 0.08 + noise * 0.26) * Math.sin(Math.PI * progress);
    } else if (sound === "tire") {
      phase += 2 * Math.PI * (1200 + 170 * Math.sin(t * 37)) / rate;
      value = (Math.sin(phase) * 0.12 + random * 0.08) * (1 - progress);
    } else {
      const frequency = sound === "wrong" ? 150 : sound === "place" ? 760 : [523, 659, 784][Math.min(2, Math.floor(progress * 3))] ?? 784;
      phase += 2 * Math.PI * frequency / rate;
      value = Math.sin(phase) * 0.16 * (1 - progress);
    }
    samples[i] = value * envelope;
  }
  return samples;
}