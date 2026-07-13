# The Neurotic Nerve

A dark-mode, neuron-themed personal blog for mini posts about psychology, the brain, and
medical facts you learn along the way. Plain HTML/CSS/JS — no build step, so it's a straight
drop-in for GitHub Pages.

## What's in here

```
index.html                 → homepage (hero + recent posts)
about.html                 → about me + reach out
blog/index.html            → "Read" — full list of posts
blog/posts/*.html          → individual posts
blog/posts/_template.html  → duplicate this to start a new post
css/style.css              → the whole design system (colors, type, layout)
js/main.js                 → ambient neuron background + email copy + contact form
```

Every nav link is a plain `<a href="...">` to a real `.html` file, so each section always
opens a fresh page — nothing is a single-page app or client-side tab.

## 1. Preview it locally

Any static file server works. From this folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in a browser.

## 2. Put it on GitHub Pages

1. Create a new repository on GitHub (e.g. `the-neurotic-nerve`).
2. Push the contents of this folder to the repo root:
   ```bash
   git init
   git add .
   git commit -m "First version of The Neurotic Nerve"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   then pick branch `main`, folder `/ (root)`, and save.
4. Your site goes live at `https://<your-username>.github.io/<repo-name>/` after a minute or two.

If you'd rather have it at the root of `https://<your-username>.github.io/`, name the repo
exactly `<your-username>.github.io`.

## 3. Make it yours

- **Title / name**: "The Neurotic Nerve" appears in the nav brand, the homepage `<h1>`, and
  every `<title>` tag. Find-and-replace it across the files if you land on a different name.
- **Bio**: edit the bracketed placeholder text in `about.html`. There's an HTML comment there
  (`<!-- Note to self -->`) reminding you what to swap out — delete that box once you're done.
- **Email**: replace `hello@yourdomain.com` in `about.html` (it appears three times: the
  pill, the copy button, and the form's `data-to` attribute).
- **Colors**: everything lives at the top of `css/style.css` under `:root`. `--pink` and
  `--blue` drive the neuron theme throughout, including the animated underline on the homepage.

## 4. Write a new post

1. Copy `blog/posts/_template.html` to a new file, named like your slug, e.g.
   `blog/posts/why-we-yawn.html`.
2. Fill in the `<title>`, the meta description, the date/tag/read-time line, the `<h1>`, and
   the body copy inside `.post-body`.
3. Add a matching card to `blog/index.html` (copy an existing `<article class="post-card">`
   block, update the title/excerpt/link) — and optionally to the "Recent firings" section on
   `index.html` if it's one of your newest posts.
4. Commit and push — GitHub Pages rebuilds automatically.

There's no CMS or database here on purpose: adding a post is "copy a file, write, link it."

## Notes

- The ambient neuron background is a plain `<canvas>` animation in `js/main.js` — it respects
  `prefers-reduced-motion` and pauses for anyone with that setting on.
- The contact form doesn't send anything itself (GitHub Pages can't run a backend) — it opens
  the visitor's email client with a pre-filled message via a `mailto:` link. If you'd rather
  collect messages server-side, swap the `<form>` in `about.html` for a service like Formspree
  or Getform and point its `action` at your form endpoint.
