# Wellness Pedicures website

The Wellness Pedicures website, with a **new-client assessment page** (`new-clients.html`) with photo upload, replacing the "text us your photos" step.

- `index.html` – home page (adds links to the assessment in the hero and the "Your first visit" steps)
- `booking.html` – service menu with Square booking (the Callus Therapy note now links to the assessment)
- `images/` – all site photos: the client's own, copied from their old GoDaddy site, plus before/after photos from the 2026 partner flyer
- `privacy.html` – privacy policy, linked from every footer
- `careers.html` – job application page, linked as "Careers" in every footer; the Apply button opens the owner's Google Form
- `sitemap.xml` / `robots.txt` – search engine files for https://wellness-pedicures.com/
- `new-clients.html` – assessment form; uses Netlify Forms (form name `new-client-assessment`). Photos are shrunk in the browser first; Netlify allows one file per field and 8 MB per submission
- Contact form (`index.html`) uses Netlify Forms (form name `contact`). It only delivers on the Netlify site; elsewhere it shows an error with the phone number and email.

- `_redirects` – sends the old GoDaddy page addresses to the matching new sections (Netlify only)
