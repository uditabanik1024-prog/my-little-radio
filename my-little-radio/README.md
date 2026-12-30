# My Little Radio ♡

## Run
    npm install
    npm run dev      # http://localhost:5173
    npm run build    # type-check and build

## Sharing setup (free Supabase, needed for photos)
1. Create a project at supabase.com.
2. SQL Editor: run `supabase.sql`.
3. Copy `.env.example` to `.env` and fill in the project URL and anon (public) key. Never use the service_role key.
Without this, album-cover radios still share (the settings are stored in the link).

Note: anyone can create rows with the public key, and free projects may pause when idle.

## Deploy free (Vercel)
Push to GitHub, import at vercel.com (Vite is detected), add the two VITE_ variables, deploy.
Open a shared link in a private window on your phone to confirm it works.

## Spotify limits
Visitors may hear only a preview unless logged in to Spotify. Artist names are typed by you,
because Spotify's public oEmbed does not return them.
