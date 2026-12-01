# Claude browser handover

Technical state of the `handover/claude-browser` working branch. Last refreshed at `388d7e7` (Nov 25, 2026).

## Project context

The repository serves a static marketing site. Ministry pages in `sites/ministry/` use the shared design system under `shared/ds/` and shared assets under `shared/assets/`. Keep existing routes, navigation, forms, `/api/lead`, accessibility and working interactions intact when making scoped changes. This branch is released as the live site at https://purewaterautomations.com (see Hosts and redirects, and Release and rollback). The Nonprofit site is retired.

## Branch roles

- `handover/claude-browser`: the working branch. Commit locally, push only when a task says so.
- `redesign/pwa-websites`: the Cloudflare Pages production branch, fast-forwarded manually from the working branch.
- `release/launch`: the commit approved for the first live release.
- Live deployment runs through `deploy.sh` (see Release and rollback).

## Current state

- HEAD at the last refresh: `388d7e7` VA team: HR names and titles, five new members, Eduardo removed.
- Commits since `d3f721d` (newest first):
  - `388d7e7` VA team: HR names and titles, five new members, Eduardo removed
  - `6c2254a` Navy showcase bands for Websites past work and Services work
  - `8d392d1` VA Team member update (adds five team photos)
  - `e3ee0e5` Homepage work showcase on navy band; services work panels and spacing
  - `cbbe7ad` Services: free-standing work media with captions below
  - `4fa6ed1` Homepage work carousel: free-standing 16:9 media, captions below, hidden-slide focus fix
  - `f43f303` Websites: shorter centred fit cards, 16:9 past work; hover lift on link cards
  - `dd4531c` Websites page: row packages, square past work, fit cards; nav active state; hero accent contrast
  - `4ffad1c` Add website snapshots for Websites page (adds three fit-card photos)
  - `426fb10` Sitewide: Websites nav and footer links, footer grid, tighter mobile menu
  - `2c573a9` Websites page: packages, past work, process and FAQ
  - `2826ea3` Add files via upload (adds three website snapshots)
  - `5c275df` Footer: tone-on-tone waves and watermark with one-sided fade
  - `980078f` Footer: blurred wave lines and logo watermark
  - `bc9e0a1` Style pass 2: hero ripples on plain heroes, footer waves and detail
  - `7001ee7` Review fixes: testimony date, Former title, header icon, FAQ hours

## Pages and routes

Pages live in `sites/ministry/` as plain HTML sharing one `styles.css`. Clean URLs map to the `.html` files (`/pricing` serves `pricing.html`); `server.js` and the Cloudflare Pages build both do this, and neither keeps an explicit page list.

| Route | File |
|---|---|
| `/` | `index.html` |
| `/services` | `services.html` |
| `/pricing` | `pricing.html` |
| `/church-bookkeeping` | `church-bookkeeping.html` |
| `/websites` | `websites.html` |
| `/specialized-services` | `specialized-services.html` |
| `/ministry-systems` | `ministry-systems.html` |
| `/ministry-media` | `ministry-media.html` |
| `/our-heart` | `our-heart.html` |
| `/va-team` | `va-team.html` (not in the main nav; linked from `our-heart.html`) |
| `/blog` | `blog.html` |
| `/blog/church-virtual-assistant-cost` | `blog/church-virtual-assistant-cost.html` |
| `/contact` | `contact.html` |
| unknown paths | `404.html`, served with status 404 |

- `sitemap.xml` lists the 13 public pages above (not `404`) on `https://purewaterautomations.com`; `robots.txt` points to that sitemap. Canonical, og:url, og:image, twitter:image and JSON-LD URLs all use the apex.
- Booking route: every booking button uses `/go/discover`, a redirect defined in the `GO` table in `server.js` (and mirrored by the Cloudflare preview build). Never hardcode the target URL in a page.
- `/go/quiz` redirects to an external form, so the package quiz is not part of the page HTML or `shared/js/site.js`.
- `/api/lead` receives the contact form; the `interest` field is free text capped at 200 characters, with no allowed-values list.
- Main nav order: Home, How We Serve, Packages, Specialized Services (label links to the hub; a chevron opens Websites, Bookkeeping, Ministry Systems, Ministry Media; script in `nav-dropdown.js`), Our Heart, Blog, Contact, plus the "Book a Free Assessment" button. The footer Explore column is a 2 x 5 grid.

## Design rules

- Hero: ripple heroes (`.pwa-hero-ripple`) are used only on plain top heroes: 404, contact, pricing, services, va-team, blog, the blog article and websites. `index`, `church-bookkeeping` and `our-heart` keep their own heroes.
- Footer: navy gradient and soft glow with a faint logo watermark fading left. The watermark (`.footer::after`, low opacity, fading toward its upper left) sits behind content, ignores pointer events and uses no blur, and has its own commented block in `styles.css` so it can be removed in one deletion. There are no wave lines. Footer headings use a dot and trailing hairline; the tagline and contact column sit in translucent glass boxes. Footer text contrast is at least 4.5:1.
- Navy treatment (`.pwa-navy-glow`): footer, closing CTA bands (`.cta-band`), navy cards, and the showcase sections (homepage "What we've worked on", Websites "Websites we've built", Services "Examples of our work"). Showcase sections use light text: sky-200 eyebrow on a translucent chip, white headings, white 0.8 body, and glass panels (faint white fill, thin translucent border) for cards. No waves, rings or ripples on navy bands.
- Content sections are plain, with soft shadows only (`--shadow-md`, stronger on hover). Layouts are symmetric: rows of three cards stack to one centred column on phones, and an incomplete last row is never left-aligned.
- Text contrast is at least 4.5:1 against the lightest background under the text. Measure after any colour, overlay or size change; the ripple-hero H1 accent uses a slightly darker sky shade for this reason.
- Prose has no em dashes.

## Shared patterns and where they live

- `.pwa-hero-ripple`: ripple hero (gradient, two decorative ring SVGs with `aria-hidden`, bottom hairline, eyebrow dot). Markup is copied from `blog.html`; CSS in the "Style pass 1" block of `styles.css`.
- `.pwa-navy-glow`: gradient plus soft glow, hides `.cta-glow` and `.statement-glow`. Showcase sections add `.work-showcase` (homepage) or `.web-showcase` (Websites past work, Services work) for the light-text and glass variants.
- Hover lift: uses the CSS `scale` property (not `transform`, which the `.reveal` animation controls). `scale: 1.03` with a stronger shadow, 200 ms ease. Under `prefers-reduced-motion` only the shadow changes. Applied to the Websites fit cards and past-work images, the blog listing card, the Services work media, and the homepage centre-slide media. Cards that only contain a button (package cards) do not lift.
- Nav active state: `aria-current="page"` on the page's own nav link, styled by `.nav-menu > a[aria-current="page"]`. `va-team` and `404` have no nav item and no active link.
- (Carousel currently removed; see Client work and testimonials.) Homepage "What we've worked on" carousel: every card whose work matches a specialized service page carries a link to that page, styled like "See website packages" (`.web-link .web-card-link`). Current mapping: program planner and executive dashboard link to `/ministry-systems`; the websites card links to `/websites`.
- `sites/ministry/work-carousel.js`: homepage carousel (4 s hold, click to pause with a "Paused" badge, side-card navigation, Shift+wheel, swipe, double-click zoom, reduced-motion handling). Links and buttons inside `aria-hidden` side slides get `tabindex="-1"` (original value kept in `data-work-tab`) and are restored when the slide becomes the centre.
- `sites/ministry/svc-work.js`: zoom view for `.svc-zoom-trigger` buttons (Services work media and Websites past work) and the Services "What we handle" detail panels.
- `.web-` prefix: CSS for the Websites page (package rows, past-work frames, fit cards, steps, costs). Package cards have the ids `package-basic`, `package-standard` and `package-complex`, and the fit cards link to them.
- Other prefixes in `styles.css`: `.work-` (homepage carousel and tiles), `.svc-` (Services), `.pricing-`, `.blog-card`, `.contact-`, `.footer-`, `.team-` (team cards).

## Image conventions

- Team photos: 400 x 400 WebP, lowercase hyphenated names (for example `shyla-blessy.webp`). Cards render them as 148 px circles. Keep existing filenames when a displayed name changes.
- Website snapshots (`website-<name>.webp`): 1440 x 810 (16:9). Past-work frames are 16:9 with `object-fit: cover`; the zoom view shows the full image.
- Fit-card photos (`website-fit-<package>.webp`): 1200 x 800 (3:2), used as card backgrounds under a navy overlay.
- Homepage and Services work media are near-square (about 1.0 to 1.17); five of the six homepage slides use `object-fit: contain` on a neutral or white frame because a 16:9 crop would cut content.

## Architecture notes

- `server.js` is the zero-dependency Node server used live (behind Caddy) and locally. It serves `.mp4` with single byte-range support and returns the styled `404.html` with status 404.
- `shared/` is not edited: `shared/js/site.js` and `shared/ds/` stay as they are. Shared assets are in `shared/assets/`.
- Site Review Kit: server code in `functions/api/`, client in `vendor/site-review-kit/`. `scripts/build-cloudflare-preview.js` injects the review script into preview HTML only; release pages carry none of it.
- `node scripts/build-cloudflare-preview.js` writes `dist/` and audits local references (links, anchors, forms, the review script on every page, and the CTA redirects).

## Working rules

- Run `git fetch origin` and confirm HEAD is level with `origin/handover/claude-browser` before starting.
- Fast-forward only; never force-push.
- Delete `dist/` after every preview build. Never edit `dist/`.
- Author commits as `Khalid <khalid.purewaterautomations@gmail.com>`.
- Never edit `shared/js/site.js` or anything in `shared/ds/`.
- No em dashes in website prose.
- Check overflow at 393, 1025 and 1440 px on any edited page.

## Client work and testimonials (removed pending approval)

FFWPU America HQ has not approved featuring any FFWPU client's work, so all client work and testimonials were removed before launch in commit `d17c865` ("Remove FFWPU client work and testimonials pending HQ approval"). The tag `portfolio-backup` (annotated, on origin) points at `e8a8577`, the last commit that still has them.

Removed:
- Homepage: the testimonial card under the hero (Naokimi), the Testimonials section (Naokimi and Pastor Hebangja) and the "What we've worked on" carousel. The navy "How We Serve" band keeps its heading, intro and "See Everything We Handle" button. `work-carousel.js` is no longer included (file kept). The FAQ band is now grey and the contact form band white, so bands still alternate.
- Services: the Ask True Parents featured project and the "Examples of our work" section; the hero's "See our work" button (its target was removed), so "What we handle" is the hero button. `svc-work.js` is no longer included (file kept); `svc-dialog.js` and the detail pop-ups stay.
- Websites: the "Websites we've built" section. og:image and twitter:image now use `/shared/assets/og-card.png` with the `summary` card. The first two bands swapped colours to keep alternation.
- Ministry Systems: the "Work We Have Done" card about attendance tracking across 18 Northeast communities; the remaining three cards are one row of three.
- Blog article: the section "What do pastors and ministry leaders say about working with Pure Water Automations?" (two client quotes and a paragraph) and its contents entry. Sections are now 01 to 10.
- CSS used only by those components (testimonial card and section, featured project, article quotes). Shared carousel and showcase CSS was left in place.
- No image, video or script file was deleted.

To restore (once approved):
- Whole set: `git revert d17c865` (then re-check anything changed since).
- Selected files: `git checkout portfolio-backup -- sites/ministry/<file>` (and `sites/ministry/styles.css` for the removed CSS), then review the diff, since later commits may have changed the same files.
- After restoring, re-add the carousel link rule below, rerun the preview build and the overflow checks.

## Hosts and redirects

`server.js` routes by Host header (Caddy terminates TLS and proxies all four hosts to the same Node process on 127.0.0.1:8811):

| Host | Behaviour |
|---|---|
| `purewaterautomations.com` | Serves `sites/ministry` (the live site). |
| `www.purewaterautomations.com` | 301 to the same path and query on the apex. |
| `ministry.purewaterautomations.com` | 301 to the same path and query on the apex. |
| `nonprofits.purewaterautomations.com` | 301 to `https://purewaterautomations.com/` for every path (site retired). |

- On the three redirecting hosts, `POST /api/lead` and `/healthz` are still answered in place, so a cached old page can still submit its form (a 301 would turn the POST into a GET).
- Leads and CTA clicks keep `audience = 'ministry'`; older rows with `audience = 'nonprofit'` stay in `leads.db` untouched.
- Local dev: `node server.js`, then http://localhost:8811/ministry/ (path-prefix mode for unknown hosts).
- Caddy vhosts are in `deploy/caddy-vhosts.snippet`. `deploy.sh` does not install them: apply the snippet by hand in `/etc/caddy/Caddyfile`, then `caddy validate` and `systemctl reload caddy`. Every host needs a DNS record pointing at the server before Caddy can issue its certificate.

## Release and rollback

`deploy.sh` (run from a machine with SSH access to the server):

1. Backs up the live tree `/opt/pwa-sites/current` to `/opt/pwa-sites/backups/YYYYMMDD-HHMMSS` and keeps the newest 5 backups. The data directory `/opt/pwa-sites/data` (`leads.db`) is never copied, backed up or deleted. The first backup keeps the old Nonprofit-era files.
2. Rsyncs only the runtime files (an include-list): `server.js`, `sites/`, `shared/` and `deploy/pwa-sites.service`. Everything else is excluded and removed from the live tree if an earlier deploy left it there (`--delete-excluded`): `functions/` and `vendor/` (Site Review Kit), `scripts/`, `docs/`, `reviews/`, `design-src/`, `.claude/`, `skills`, root `*.md` files, `deploy.sh`, `deploy/rollback.sh`, `deploy/caddy-vhosts.snippet`, `.deploy-env.json`, `package.json`, `.git` and any local `data/`.
3. Copies `deploy/pwa-sites.service` into systemd, restarts the service, waits for `/healthz`, then checks `/healthz` and the home page (Host `purewaterautomations.com`) with curl on the server against 127.0.0.1:8811. The script stops with an error if either check fails.

Note: each deploy overwrites `/etc/systemd/system/pwa-sites.service` from the repo copy. Keep server-only settings (for example the optional Email Core variables) in a systemd drop-in (`systemctl edit pwa-sites`), not in that file.

Rollback with `deploy/rollback.sh`:

- `deploy/rollback.sh --list` lists backups; `deploy/rollback.sh` restores the newest; `deploy/rollback.sh YYYYMMDD-HHMMSS` restores a named one.
- It restores the backup into `/opt/pwa-sites/current` (data directory untouched), reinstalls that backup's service file if it has one, restarts, and runs the same health check.
- Rolling back to a pre-launch backup restores the old host routing; the Caddy snippet must then be reverted by hand as well.

## Launch-day steps

1. In `blog/church-virtual-assistant-cost.html`, set `datePublished` in the JSON-LD and the visible "Published" date (`<time datetime>` and its text) to the launch day. Run `node scripts/build-cloudflare-preview.js`, delete `dist/`, commit and push.
2. Confirm DNS for the apex and `www` points at the server, and apply `deploy/caddy-vhosts.snippet` to the Caddyfile (validate, reload).
3. Run `./deploy.sh` and confirm it reports a backup, `active`, `healthz: 200` and `home (apex host): 200`.
4. Live checks: every route returns 200 on https://purewaterautomations.com; `.html` and trailing-slash URLs 301 to the clean URL; unknown paths show the styled 404 with status 404; `www.`, `ministry.` and `nonprofits.` redirect as above; `/go/discover` and `/go/quiz` redirect; one real form submission reaches `leads.db` (and the notification, if configured); `.mp4` plays; `/review/`, `/vendor/` and `/functions/` return 404.
5. Submit `https://purewaterautomations.com/sitemap.xml` in Google Search Console for the apex property.
6. If anything fails, run `deploy/rollback.sh` and revert the Caddy snippet.

Known follow-up: the footer links to `https://purewaterautomations.com/privacy-policy/` and `/terms-and-condition/` point at pages on the old main site. Once the apex serves this site those paths return the 404 page until the pages are added or the links change.
