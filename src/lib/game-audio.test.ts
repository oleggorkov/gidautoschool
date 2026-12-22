import { describe, expect, it } from "vitest";
import { SOUND_SECONDS, soundSamples, type GameSound } from "./game-audio";

describe("game sound effects", () => {
  it.each<GameSound>(["wash", "place", "wrong", "success", "motor", "tire"])("produces audible, bounded samples for %s", sound => {
    const samples = soundSamples(sound, 24000);
    expect(samples.length).toBe(Math.ceil(SOUND_SECONDS[sound] * 24000));
    const peak = samples.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
    expect(peak).toBeGreaterThan(0.05);
    expect(peak).toBeLessThanOrEqual(1);
    expect(samples.every(Number.isFinite)).toBe(true);
  });
  it("keeps motor audio throughout the 1.8-second car launch", () => {
    expect(SOUND_SECONDS.motor).toBeGreaterThanOrEqual(1.8);
    const samples = soundSamples("motor", 24000);
    expect(samples.slice(24000, 36000).some(value => Math.abs(value) > 0.05)).toBe(true);
  });
});