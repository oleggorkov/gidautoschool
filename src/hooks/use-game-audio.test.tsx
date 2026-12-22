// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useGameAudio } from "./use-game-audio";

afterEach(() => vi.unstubAllGlobals());

function mockAudio() {
  const start = vi.fn();
  const stop = vi.fn();
  const close = vi.fn().mockResolvedValue(undefined);
  const mediaPlay = vi.fn().mockResolvedValue(undefined);
  const pause = vi.fn();
  class Context {
    state = "running";
    sampleRate = 24000;
    destination = {};
    close = close;
    createBuffer(_channels: number, length: number) { return { getChannelData: () => new Float32Array(length) }; }
    createBufferSource() { return { connect: vi.fn(), disconnect: vi.fn(), start, stop, onended: null, buffer: null }; }
  }
  class Media { play = mediaPlay; pause = pause; currentTime = 0; volume = 1; }
  vi.stubGlobal("AudioContext", Context);
  vi.stubGlobal("Audio", Media);
  return { start, stop, close, mediaPlay, pause };
}

it("starts motor and tire audio together, and mute stops and prevents both", () => {
  const audio = mockAudio();
  const { result, unmount } = renderHook(() => useGameAudio());
  act(() => result.current.launch());
  expect(audio.start).toHaveBeenCalledTimes(1);
  expect(audio.mediaPlay).toHaveBeenCalledTimes(1);
  act(() => result.current.toggle());
  expect(result.current.muted).toBe(true);
  expect(audio.stop).toHaveBeenCalledTimes(1);
  expect(audio.pause).toHaveBeenCalledTimes(1);
  act(() => result.current.launch());
  expect(audio.start).toHaveBeenCalledTimes(1);
  expect(audio.mediaPlay).toHaveBeenCalledTimes(1);
  unmount();
});

it("stops all active sound and closes audio when a game is closed", () => {
  const audio = mockAudio();
  const { result, unmount } = renderHook(() => useGameAudio());
  act(() => result.current.launch());
  unmount();
  expect(audio.stop).toHaveBeenCalledTimes(1);
  expect(audio.pause).toHaveBeenCalledTimes(1);
  expect(audio.close).toHaveBeenCalledTimes(1);
});