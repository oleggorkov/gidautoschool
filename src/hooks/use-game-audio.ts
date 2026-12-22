import { useCallback, useEffect, useRef, useState } from "react";
import squeal from "@/assets/tire-squeal.mp3.asset.json";
import { soundSamples, type GameSound } from "@/lib/game-audio";

export function useGameAudio() {
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const context = useRef<AudioContext | null>(null);
  const sources = useRef(new Set<AudioBufferSourceNode>());
  const buffers = useRef(new Map<GameSound, AudioBuffer>());
  const tire = useRef<HTMLAudioElement | null>(null);
  const lastWash = useRef(-Infinity);

  const unlock = useCallback(() => {
    if (mutedRef.current || typeof window.AudioContext !== "function") return;
    context.current ??= new AudioContext();
    if (context.current.state === "suspended") void context.current.resume().catch(() => {});
  }, []);

  const play = useCallback((sound: GameSound) => {
    if (mutedRef.current) return;
    unlock();
    const ctx = context.current;
    if (!ctx || ctx.state === "closed") return;
    if (sound === "wash") {
      const now = performance.now();
      if (now - lastWash.current < 160) return;
      lastWash.current = now;
    }
    let buffer = buffers.current.get(sound);
    if (!buffer) {
      const samples = soundSamples(sound, ctx.sampleRate);
      buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
      buffer.getChannelData(0).set(samples);
      buffers.current.set(sound, buffer);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    sources.current.add(source);
    source.onended = () => { sources.current.delete(source); source.disconnect(); };
    source.start();
  }, [unlock]);

  function launch() {
    play("motor");
    if (mutedRef.current) return;
    tire.current ??= new Audio(squeal.url);
    tire.current.currentTime = 0;
    tire.current.volume = 0.35;
    void tire.current.play().catch(() => play("tire"));
  }

  function stop() {
    for (const source of sources.current) source.stop();
    sources.current.clear();
    tire.current?.pause();
  }

  function toggle() {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
    if (mutedRef.current) stop();
    else unlock();
  }

  useEffect(() => () => {
    for (const source of sources.current) source.stop();
    sources.current.clear();
    tire.current?.pause();
    const ctx = context.current;
    if (ctx && ctx.state !== "closed") void ctx.close().catch(() => {});
    context.current = null;
    buffers.current.clear();
  }, []);

  return { muted, toggle, unlock, play, launch };
}