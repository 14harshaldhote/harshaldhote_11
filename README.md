# harshaldhote_11

Personal portfolio of Harshal Dhote, Software Engineer. Live at https://harshaldhote-11.vercel.app.

Built with React, Vite and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run lint
```

## Updating content

Everything the site says lives in [`src/data/profile.js`](src/data/profile.js): the intro and profile card, selected work, other projects, the About text, toolkit and education.

- **Résumé:** replace `public/Harshal_Dhote_Resume.pdf` (keep the file name, or update `profile.resume`).
- **Photo:** replace `src/assets/harshal.jpg` (a square crop around 400×400 works best).
- **Diagrams:** each experience or project entry can set `diagram` to one of the keys in [`src/components/diagrams/index.js`](src/components/diagrams/index.js). Leave it out to show text only.

## Blog

Posts are listed in [`src/data/posts.js`](src/data/posts.js) and shown in the Blog section of the home page. Each post opens as its own page at `/blog/<slug>/`. To add one:

1. Write the post as a component in `src/blog/posts/`, wrapped in `PostLayout` and using the blocks in `src/blog/Prose.jsx`.
2. Add `src/blog/entry-<slug>.jsx` and `blog/<slug>/index.html` (copy an existing pair and change the names, title and description).
3. Add the page to `build.rollupOptions.input` in [`vite.config.js`](vite.config.js) and the post's details to `posts.js`.

## Theme

Colours are CSS variables in [`src/index.css`](src/index.css) (`:root` for light, `[data-theme='dark']` for dark), exposed to Tailwind as `paper`, `surface`, `ink`, `muted`, `rule` and `accent`.

## View counter

The footer shows how many times the site has been viewed (one count per browser session). The count
is served by the Vercel function in [`api/views.js`](api/views.js) and stored in whichever database is
connected to the Vercel project under **Storage**: a **Neon Postgres** database (it uses `DATABASE_URL`
and creates a one-row `site_views` table on first use) or an **Upstash Redis** one (`KV_REST_API_URL`
and `KV_REST_API_TOKEN`). After connecting one, redeploy. Until then, and in `npm run dev`, the counter
stays hidden.

Only visits to the live site (`harshaldhote-11.vercel.app`) count, once per visitor session; local and
preview links never do. To stop your own visits counting, open the site once with `?me` on the end
(for example `https://harshaldhote-11.vercel.app/?me`) on each browser or phone you use. That browser
still sees the total. `?me=off` undoes it.
