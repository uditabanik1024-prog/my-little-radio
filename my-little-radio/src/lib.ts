export type Song = { id: string; title: string; artist: string; cover: string };
export type Config = { songs: Song[]; photo: string; color: string; decor: string };
export const empty: Config = { songs: [], photo: '', color: 'pink', decor: 'pearls' };

export const trackId = (s: string) =>
  s.trim().match(/^(?:https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/|spotify:track:)([A-Za-z0-9]{22})(?:[?/].*)?$/)?.[1];

export async function fetchSong(link: string): Promise<Song> {
  const id = trackId(link);
  if (!id) throw new Error('Paste a Spotify song link, like open.spotify.com/track/…');
  const r = await fetch(`https://open.spotify.com/oembed?url=https://open.spotify.com/track/${id}`);
  if (!r.ok) throw new Error('Spotify could not find that song. Check the link.');
  const d = await r.json();
  return { id, title: d.title, artist: '', cover: d.thumbnail_url };
}

/** Validates, centre-crops and shrinks a photo so it is small enough to save. */
export async function readPhoto(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error('Choose a JPG, PNG, WebP or GIF.');
  if (file.size > 10e6) throw new Error('Choose a photo under 10 MB.');
  const img = await createImageBitmap(file);
  const c = document.createElement('canvas');
  c.width = c.height = 480;
  const side = Math.min(img.width, img.height);
  c.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 480, 480);
  return c.toDataURL('image/jpeg', 0.8);
}

const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const headers = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };
const post = async (path: string, body: unknown) => {
  const r = await fetch(`${URL_}/rest/v1/${path}`, { method: 'POST', headers, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('Saving or loading failed. Please try again.');
  return r;
};

export async function share(config: Config): Promise<string> {
  const base = location.origin + location.pathname;
  if (URL_ && KEY) {
    const id = crypto.randomUUID(); // insert without needing read access
    await post('radios', { id, config });
    return `${base}#r=${id}`;
  }
  if (config.photo) throw new Error('Sharing a photo needs Supabase set up (see README). Or use the album cover.');
  return `${base}#d=${encodeURIComponent(JSON.stringify(config))}`;
}

export async function load(hash: string): Promise<Config | null> {
  const [k, v] = [hash.slice(1, 2), hash.slice(3)];
  if (k !== 'r' && k !== 'd') return null;
  const c = k === 'd' ? JSON.parse(decodeURIComponent(v)) : await (await post('rpc/get_radio', { radio_id: v })).json();
  if (!c?.songs?.length) throw new Error('This radio could not be found.');
  return c;
}
