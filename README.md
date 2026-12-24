# The Royal Tourism website

React, Vite and Three.js on the front, a small Node server behind it, and PostgreSQL for data. Every page is sent as finished HTML, so Google can read it without running JavaScript.

## Run it

You need Node 22.13 or newer.

    npm install
    npm run password      # prints ADMIN_PASSWORD_HASH for the owner
    npm run build
    ADMIN_PASSWORD_HASH=... npm start

Open http://localhost:3000, and http://localhost:3000/admin for the admin.

## Put it online

Use three services, so a new deploy never wipes anything:

| What | Why | Setting |
|---|---|---|
| A host that runs Node 22.13 or newer | Runs the website | |
| Managed PostgreSQL (Neon, Supabase, Render) | Pages, prices, enquiries, staff | `DATABASE_URL` |
| Cloudinary | Photos uploaded in the admin | `CLOUDINARY_URL` |

Without those two settings the app falls back to files in `DATA_DIR`. That is fine on your computer and wrong on most hosts.

1. Deploy to a test address. Leave `ALLOW_INDEXING` empty so Google stays away.
2. Set the values in `.env.example` in the host's settings.
3. Sign in at `/admin` with the email `owner` and your password. Add staff under Staff.
4. Before touching the domain, write down every DNS record at GoDaddy, above all MX, SPF, DKIM and DMARC. Those run the company's email.
5. Change only the website records (A and CNAME). Leave the nameservers and email records alone.
6. Set `ALLOW_INDEXING=1`, restart, and submit `https://theroyaltourism.in/sitemap.xml` in Google Search Console.

Run one copy of the app. Turn on daily database backups with your provider.

## Admin

| Role | Can change |
|---|---|
| Super Admin | Every page, destinations, packages, blog, gallery, enquiries, bulk upload, staff |
| Content Editor | Packages, blog and gallery |

Each page keeps the version before the last save, so one mistake can be undone. A visa country page stays hidden from Google until its current rule and documents are filled in. Enquiries that are not marked Booked are deleted after 12 months, as the privacy policy says.

## Old data

Admin, then Bulk upload. Export packages, destinations or blogs from the old MySQL database as CSV (phpMyAdmin has an Export button). Common column names are matched for you, rows with problems are listed, and an update never blanks a field your file left out.

## Where things are

| Folder | What is in it |
|---|---|
| `content/seed.json` | Starting content. Read once, when the database is first created. |
| `src/lib/site.ts` | Starting text for every fixed page, and the shape the admin editor follows |
| `src/components/crest3d.ts` | The 3D shield. Slow or low-memory devices, data saver and reduced motion get the light SVG version instead. |
| `src/lib/seo.ts` | Titles, descriptions and structured data for every page |
| `src/lib/bulk.ts` | CSV reading, column matching and checks |
| `server/` | Pages, API, admin sign-in, sitemap, redirects |

Old web addresses are unchanged. The encrypted `/category/...` links from the old sitemap now answer "410 Gone".

## Background videos

Files are in `public/video` (a 1280 px copy and a `-s` copy for phones). The first frame of each is in `public/img/video`.
Source: Mixkit, clips 4204 (sky), 48485 (winter), 2883 (summer), 16132 (monsoon), 31005 (festive) and 48681 (couple), trimmed, looped and recoloured. Free for commercial use under the Mixkit License: https://mixkit.co/license/
To change one, upload an MP4 to Cloudinary and paste its link in Admin, Pages, Homepage or Seasons. Keep each under about 2 MB.
Partner and cruise logos in `public/img/partners` come from the current website. Confirm the client may still show each one.
