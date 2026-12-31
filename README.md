# Wellness Pedicures website

The Wellness Pedicures website, with a **new-client assessment page** (`new-clients.html`) sent to the owner by email.

## How the site is put together

- `content/*.json` – the wording, photos, services, prices and hours. **The owner edits these at `/admin`, so change text here, not in `pages/`.**
- `pages/*.html` – the layout. `{{file.field}}` pulls text from `content/`; `{{{block.name}}}` is a repeating part made in `build.mjs`
- `static/` – files copied as they are (photos, logo, redirects, sitemap, `/admin`)
- `npm install && npm run build` – makes the finished site in `dist/`. Netlify runs this on every deploy (`netlify.toml`). If content is broken the build fails and the live site stays as it was
- `static/admin/config.yml` – which fields the owner sees. A new field goes here, in `content/`, and in `pages/` or `build.mjs`

### Owner login (Netlify)

Needs Identity on, **registration set to Invite only**, and Git Gateway on. Save = a draft pull request; Publish = a merge to `main` and one production deploy. Netlify labels Git Gateway deprecated (existing sites keep working). If it goes away, only the `backend` part of `config.yml` changes.

Not editable by the owner: phone, email, address, privacy policy, assessment form.

## Pages

- `index.html` – home page (adds links to the assessment in the hero and the "Your first visit" steps)
- `booking.html` – service menu with Square booking (the Callus Therapy note now links to the assessment)
- `static/images/` – all site photos: the client's own, copied from their old GoDaddy site, plus before/after photos from the 2026 partner flyer
- `privacy.html` – privacy policy, linked from every footer
- `careers.html` – job application page, linked as "Careers" in every footer; the Apply button opens the owner's Google Form
- `sitemap.xml` / `robots.txt` – search engine files for https://wellness-pedicures.com/
- `new-clients.html` – assessment form; uses Netlify Forms (form name `new-client-assessment`). No photo upload: Netlify file links open without a login
- Contact form (`index.html`) uses Netlify Forms (form name `contact`). It only delivers on the Netlify site; elsewhere it shows an error with the phone number and email.

- `_redirects` – sends the old GoDaddy page addresses to the matching new sections (Netlify only)
