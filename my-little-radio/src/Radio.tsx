import { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Heart } from 'lucide-react';
import type { Config } from './lib';

export default function Radio({ config }: { config: Config }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const ctl = useRef<any>(null);
  const song = config.songs[i] ?? config.songs[0];
  const id = song?.id;
  const n = config.songs.length;

  useEffect(() => { if (i >= n) setI(0); }, [i, n]);

  // Official Spotify iFrame API: playback state comes from the player itself.
  useEffect(() => {
    if (!id || !host.current) return;
    let dead = false;
    setPlaying(false); setReady(false);
    const el = document.createElement('div');
    host.current.replaceChildren(el);
    const w = window as any;
    w.spotifyApi ??= new Promise(resolve => {
      w.onSpotifyIframeApiReady = resolve;
      const s = document.createElement('script');
      s.src = 'https://open.spotify.com/embed/iframe-api/v1';
      document.body.appendChild(s);
    });
    w.spotifyApi.then((api: any) => {
      if (dead) return;
      api.createController(el, { uri: `spotify:track:${id}`, height: 80 }, (c: any) => {
        if (dead) return c.destroy();
        ctl.current = c;
        c.addListener('ready', () => setReady(true));
        c.addListener('playback_update', (e: any) => setPlaying(!e.data.isPaused && !e.data.isBuffering));
      });
    });
    return () => { dead = true; ctl.current?.destroy(); ctl.current = null; };
  }, [id]);

  const skip = (d: number) => n > 1 ? setI((i + d + n) % n) : ctl.current?.seek(0);
  const toggle = () => ctl.current?.togglePlay();
  const art = config.photo || song?.cover;

  return (
    <div className={`stage ${config.color} ${config.decor}`}>
      <div className="device">
        <div className="screen">
          <div className="bar"><span>{playing ? '▶ playing' : '❚❚ paused'}</span><span>{n ? `${i + 1}/${n}` : '♡'}</span></div>
          <div className="art">{art ? <img src={art} alt="" /> : <Heart size={44} />}</div>
          <b>{song?.title ?? 'no song yet'}</b>
          <small>{song ? song.artist : 'paste a link below'}</small>
          <div className={`eq ${playing ? 'on' : ''}`}>{Array.from({ length: 12 }, (_, k) => <i key={k} style={{ animationDelay: `${(k % 5) * -0.17}s` }} />)}</div>
        </div>
        <div className="wheel">
          <button className="top" onClick={() => { setI(0); ctl.current?.seek(0); }} aria-label="Menu: back to first song">MENU</button>
          <button className="left" disabled={!ready} onClick={() => skip(-1)} aria-label="Previous"><SkipBack size={18} /></button>
          <button className="right" disabled={!ready} onClick={() => skip(1)} aria-label="Next"><SkipForward size={18} /></button>
          <button className="bottom" disabled={!ready} onClick={toggle} aria-label="Play or pause">{playing ? <Pause size={18} /> : <Play size={18} />}</button>
          <button className="mid" disabled={!ready} onClick={toggle} aria-label="Select: play or pause">♡</button>
        </div>
        <span className="sticker s1">✦</span><span className="sticker s2">♡</span>
      </div>
      <div className="beads" aria-hidden>{Array.from({ length: 26 }, (_, k) =>
        <i key={k} style={{ ["--k" as string]: k % 13 }}><em /></i>)}</div>
      <div className="embed" ref={host} />
    </div>
  );
}
