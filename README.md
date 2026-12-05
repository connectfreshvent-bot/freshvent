# Freshvent website (v2)

The marketing site for [freshvent.in](https://freshvent.in): commercial kitchen exhaust and ventilation, Greater Noida, serving all of India.

It is a fully static [Astro](https://astro.build) site. There is no backend, database or API key: every page is pre-built to HTML, and enquiries go out through WhatsApp or the visitor's own email app. It deploys to Vercel straight from GitHub.

## Run it locally

Needs Node 22 (see `.nvmrc`).

```sh
npm install
npm run dev       # http://localhost:4321, reloads as you edit
npm run build     # builds the site into dist/
npm run preview   # serves dist/ to check the production build
npm run check     # type-checks every page and component
```

## What's on the site

| Page | Path | Notes |
| --- | --- | --- |
| Home | `/` | Hero, services explorer, how we work, selected work, hood planner, blog, FAQ |
| About | `/about` | Story, principles, process, where we work |
| Services | `/services` | All five services, with a sticky section nav; each "Discuss" button pre-fills the contact form |
| Projects | `/projects` | Filterable photo gallery with a full-screen viewer, and case studies |
| Hood planner | `/hood-planner` | Interactive canopy sizing tool (see below) |
| Blog | `/blog`, `/blog/<slug>` | Articles with contents list, share buttons and reading progress |
| Contact | `/contact` | Contact methods and the project brief form |

Built in, with no extra services needed:

- **Project brief form**: validates input, saves a draft in the browser if the visitor leaves, then opens WhatsApp (or email) with a neatly formatted brief to `+91 93157 61382` / `connectfreshvent@gmail.com`. Nothing is stored on the website.
- **Hood planner**: visitors enter cooking-line length, depth, wall or island layout, and cooking type; it draws a plan view and sends the estimate to the contact form or WhatsApp.
- **Exhaust self-check**: a seven-sign checklist inside the maintenance article.
- **SEO**: per-page titles and descriptions, Open Graph images, sitemap, robots.txt, and structured data (business, breadcrumbs, FAQ, services, articles).
- **Old links keep working**: the v1 blog URLs (`/blog-….html`) redirect permanently to their new addresses (configured in `vercel.json`).

### Check the hood planner's island overhang

The planner uses these rules of thumb (in `src/scripts/hood-planner.ts`):

- Wall canopy: 150 mm overhang on the front and each open end.
- **Island canopy: 300 mm on all sides. This figure is a placeholder we chose, not one taken from your site, so please confirm it or give us the number you use.** It is set on one line: `const overhang = s.layout === 'wall' ? 150 : 300;`
- Baffle filters in roughly 500 mm modules: one bank for a wall canopy, two back-to-back for an island.

The page states clearly that results are a starting point, and that a site survey sets the final size.

## Editing content

Most text lives in two data files, so you rarely need to touch the page layouts.

| To change | Edit |
| --- | --- |
| Phone, email, WhatsApp number, base city, tagline | `src/data/contact.ts` |
| Services, process steps, case studies, principles, FAQs, photo captions | `src/data/site.ts` |
| Blog articles | `src/content/blog/*.md` |
| Photos | `src/assets/photos/` (then reference them in `site.ts`) |
| Colours, fonts, spacing | Design tokens at the top of `src/styles/global.css` |
| Logo and favicons | `public/brand/`, `public/favicon*.{svg,png}` |

### Adding a blog post

Create a Markdown file in `src/content/blog/`. The file name becomes the URL (`my-post.md` → `/blog/my-post`).

```md
---
title: How Often Should Kitchen Ducts Be Cleaned?
description: One or two sentences shown on the blog page and in search results.
date: 2026-12-20
readingTime: 4
cover: ../../assets/photos/commercial-kitchen-hood-ductwork.jpg
coverAlt: Describe what the photo shows, for screen readers and search engines
---

Your article, in plain Markdown. Use `## Headings` for sections: they become the contents list.
```

Put the cover photo in `src/assets/photos/` first. Images are resized and converted to AVIF and WebP automatically at build time, so upload the original, uncompressed photo.

To add a highlighted checklist box inside an article:

```html
<aside class="callout">
<span class="callout-title">Before you sign off</span>
<ul>
<li>First item</li>
<li>Second item</li>
</ul>
</aside>
```

## Deploying to Vercel

1. Push this folder to a GitHub repository under **connectfreshvent-bot** (see the next section).
2. In Vercel, choose **Add New → Project**, import the repository and keep the detected settings (framework *Astro*, build command `npm run build`, output `dist`). Vercel reads the Node version (22.x) from `package.json`, so there is nothing to set.
3. Under **Settings → Domains**, add `freshvent.in` and `www.freshvent.in`, then update the DNS records where the domain is registered, as Vercel instructs. Switch DNS only once the Vercel preview looks right, because that is the moment traffic leaves Netlify.

After that, every push to `main` redeploys the site, and pull requests get preview links.

`vercel.json` already sets clean URLs (no `.html`), redirects for the old v1 links, long-term caching for built assets, and basic security headers.

## Pushing to GitHub as connectfreshvent-bot only

This repository's git identity is fixed to the bot account, so commits are authored as `connectfreshvent-bot <connectfreshvent@gmail.com>` whoever's computer they are made on:

```sh
git config --local user.name      # connectfreshvent-bot
git config --local user.email     # connectfreshvent@gmail.com
```

This computer also has a personal GitHub sign-in saved, so pushing needs care. To push as the bot and nobody else:

1. Sign in to github.com as **connectfreshvent-bot** and create an empty repository named `freshvent`, with no README or .gitignore.
2. Add the remote **with the bot's username in the URL**. This makes Git ask for, and remember, the bot's credentials instead of reusing the personal account:

   ```sh
   git remote add origin https://connectfreshvent-bot@github.com/connectfreshvent-bot/freshvent.git
   git push -u origin main
   ```

3. When the sign-in window opens, sign in as **connectfreshvent-bot**. If it never asks and the push fails with "permission denied", the personal account was used: remove the saved `github.com` entry in *Windows Credential Manager → Windows Credentials* and push again.

## Project structure

```
src/
  pages/          one file per URL
  layouts/        Base.astro: <head>, SEO tags, structured data, header and footer
  components/     UI building blocks (Header, HoodPlanner, Gallery, ContactForm, …)
  content/blog/   blog articles in Markdown
  data/           site text and settings (contact details, services, FAQs …)
  scripts/        client-side logic (hood planner maths, scroll reveals)
  styles/         global.css: design tokens, type scale, shared styles
  assets/photos/  source photos, optimised at build time
public/           files served as-is (favicons, logo, og.jpg, robots.txt)
vercel.json       redirects, headers, clean URLs
```

## Maintenance notes

- Astro is pinned to **7.3.x** because newer 7.x releases need Node 22.23.4 or later. Once your local Node is updated, run `npm install astro@latest @astrojs/sitemap@latest`, then `npm run build` and `npm run check`. The newer release also clears the two moderate `npm audit` notices; neither affects a static site like this one.
- The site ships about 16 KB of JavaScript in total (gzipped), most of it the motion layer. With JavaScript turned off, every page's content stays readable; the phone menu, the form and the interactive tools need it.
- **Motion** lives in `src/scripts/motion.ts` and `src/styles/motion.css`: smooth scrolling, the first-visit intro, word-by-word headlines, photo wipes and parallax, the pinned "How we work" scene, the kinetic type band, magnetic buttons, the cursor and page transitions. All of it switches off for visitors whose device is set to reduce motion, and every element has a readable resting state without JavaScript.
