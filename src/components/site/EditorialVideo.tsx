import { useRef, useState } from 'react';
import { Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import film from '@/assets/runway.asset.json';
import poster from '@/assets/runway-poster.asset.json';

export function EditorialVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  return <div className="editorial-film relative overflow-hidden">
    <video ref={ref} src={film.url} poster={poster.url} muted loop playsInline preload="none" className="aspect-video w-full object-cover" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    <Button variant="outline" size="icon" className="absolute bottom-5 right-5 rounded-full" aria-label={playing ? 'Pausar película' : 'Reproducir película'} onClick={() => { if (!ref.current) return; if (playing) ref.current.pause(); else void ref.current.play(); }}>{playing ? <Pause /> : <Play />}</Button>
    <span className="absolute bottom-5 left-5 text-xs text-primary-foreground">PELÍCULA EDITORIAL · IA</span>
  </div>;
}