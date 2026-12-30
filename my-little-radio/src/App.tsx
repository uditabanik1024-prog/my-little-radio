
import { useEffect, useState } from 'react';
import { Copy, ImagePlus, X } from 'lucide-react';
import Radio from './Radio';
import { Config, empty, fetchSong, load, readPhoto, share, trackId } from './lib';

export default function App() {
  const [hash, setHash] = useState(location.hash);
  const [config, setConfig] = useState<Config>(empty);
  const [shared, setShared] = useState<Config | null>(null);
  const [link, setLink] = useState('');
  const [url, setUrl] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const f = () => setHash(location.hash);
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);

  useEffect(() => {
    setShared(null);
    setMsg('');
    load(hash).then(setShared).catch(() => setMsg('This radio could not be opened. Check the link.'));
  }, [hash]);

  const set = (p: Partial<Config>) => {
    setConfig(c => ({ ...c, ...p }));
    setUrl('');
  };

  const run = async (f: () => Promise<void>) => {
    setBusy(true);
    setMsg('');
    try {
      await f();
    } catch (e) {
      setMsg((e as Error).message);
    }
    setBusy(false);
  };

  const add = () => run(async () => {
    if (config.songs.length >= 5) throw new Error('Your radio holds up to 5 songs.');
    if (config.songs.some(s => s.id === trackId(link))) throw new Error('That song is already on your radio.');
    const song = await fetchSong(link);
    setConfig(c => ({ ...c, songs: [...c.songs, song] }));
    setUrl('');
    setLink('');
  });

  const viewing = hash.startsWith('#r=') || hash.startsWith('#d=');

  return (
    <main>
      <h1>MY LITTLE RADIO ♡</h1>
      <p className="sub">A little piece of music, made yours.</p>

      <Radio config={viewing ? shared ?? empty : config} />

      {viewing ? (
        <a href="#" className="btn">Make your own ♡</a>
      ) : (
        <section>
          <label>Spotify song link
            <span className="row">
              <input
                value={link}
                onChange={e => setLink(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && add()}
                placeholder="https://open.spotify.com/track/…"
              />
              <button onClick={add} disabled={busy || !link}>Add</button>
            </span>
          </label>

          {config.songs.map((s, k) => (
            <div className="row" key={s.id}>
              <span className="name">{s.title}</span>
              <input
                aria-label={`Artist for ${s.title}`}
                placeholder="Artist name"
                value={s.artist}
                maxLength={60}
                onChange={e => set({
                  songs: config.songs.map((x, j) =>
                    j === k ? { ...x, artist: e.target.value } : x
                  )
                })}
              />
              <button
                aria-label="Remove song"
                onClick={() => set({
                  songs: config.songs.filter((_, j) => j !== k)
                })}
              >
                <X size={16} />
              </button>
            </div>
          ))}

          <div className="row">
            <label className="btn">
              <ImagePlus size={16} /> Choose photo
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={e => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) run(async () => set({ photo: await readPhoto(f) }));
                }}
              />
            </label>
            <button
              disabled={!config.photo}
              onClick={() => set({ photo: '' })}
            >
              Use album cover
            </button>
          </div>

          <div className="row">
            {['pink', 'rose', 'pearl', 'lavender'].map(c =>
              <button
                key={c}
                className={`swatch ${c}`}
                aria-label={c}
                aria-pressed={config.color === c}
                onClick={() => set({ color: c })}
              />
            )}
          </div>

          <div className="row">
            {['pearls', 'jellies', 'plain'].map(d =>
              <button
                key={d}
                aria-pressed={config.decor === d}
                onClick={() => set({ decor: d })}
              >
                {d}
              </button>
            )}
          </div>

          <button
            className="create"
            disabled={busy || !config.songs.length}
            onClick={() => run(async () => setUrl(await share(config)))}
          >
            CREATE MY RADIO ♡
          </button>

          {url && <>
            <div className="row">
              <input readOnly value={url} aria-label="Sharing link" />
              <button
                onClick={() => run(async () => {
                  await navigator.clipboard.writeText(url);
                  setMsg('Link copied ♡');
                })}
              >
                <Copy size={16} /> Copy link
              </button>
            </div>
            {location.hostname === 'localhost' &&
              <p>This link only works on your computer until you deploy the app.</p>
            }
          </>}
        </section>
      )}

      <p role="status">{msg}</p>

      <footer style={{
        textAlign: 'center',
        fontSize: '11px',
        color: '#b99aab',
        opacity: 0.8,
        letterSpacing: '0.8px',
        marginTop: '18px',
        paddingBottom: '12px'
      }}>
        Made with ♡ by Udita
      </footer>
    </main>
  );
}

      <p role="status">{msg}</p>
    </main>
  );
}
