import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

export function GameSoundToggle({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  const label = muted ? "Включить звук" : "Выключить звук";
  return <Button variant="ghost" size="icon" className="self-end" title={label} aria-label={label} aria-pressed={!muted} onClick={onToggle}>{muted ? <VolumeX /> : <Volume2 />}</Button>;
}