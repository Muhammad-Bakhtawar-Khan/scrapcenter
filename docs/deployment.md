# Deploy Scrap Center

There are two supported outputs. The **full Next.js/Payload site** retains the
CMS, native admin, rates, live search, quotation form and private photo uploads.
The **static snapshot** is an independent copy of public pages for Netlify Drop,
GitHub Pages or a plain file host. It does not accept submissions.

## Full site: Vercel, Netlify or another Node.js host

1. Link the actual source repository in the hosting dashboard. Use the repository
   root, Node.js 24, the checked-in pnpm lockfile, and `pnpm build`. The Vercel
   configuration selects Next.js. Netlify's Git-based deployment uses `.next`
   with its Next.js runtime. Do not upload `.next` to Netlify Drop.
2. Provision PostgreSQL and a **private** S3-compatible bucket. Configure the
   variables below for the full-stack host. Vercel and Netlify select standalone
   Payload automatically; other hosts and local runs set
   `SCRAPCENTER_CMS=standalone`. Figma Make continues to use its existing managed
   backend and editor login.
3. Initialize the new database through Payload's Postgres migration workflow.
   For a fresh, dedicated database, generate the initial migration with
   `pnpm exec payload migrate:create --input '{"migrationName":"initial"}'` and apply it with
   `pnpm exec payload migrate` using the standalone environment. Review and
   version the generated migrations in the deployment repository. Do not run
   migrations against the Figma-managed data service.
4. Restore the existing content, business details, gallery, approved reviews,
   rates, knowledge entries, and media objects to the new database and bucket
   before the production build. Preserve UUIDs and relationships or remap them
   consistently. Make's database and file storage are not included in a Git
   checkout. Do not copy staff sessions or put private enquiry records, uploads,
   or credentials in Git or the static archive. Use a separately authorized
   transfer if historical private enquiries need to move.
5. Set up the first native Payload admin in a protected deployment before making
   it public; managed SSO sessions are not portable. Confirm the published page
   inventory and media, the private quote workflow, and the single business record.
6. Assign the canonical domain to the production deployment. Set `SITE_URL` to
   that exact HTTPS origin, enable `SITE_INDEXING=true` after review, and rebuild.
   Leave preview deployments `noindex`. Open `/sitemap.xml` on the assigned
   domain before submitting it in the matching Google Search Console property.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. Enable TLS as required by the provider. |
| `PAYLOAD_SECRET` | Unique secret of at least 32 characters. Store only in the host's secret manager. |
| `S3_BUCKET`, `S3_REGION` | Private bucket and region. Keep public access disabled for all objects. |
| `S3_ENDPOINT` | Optional S3-compatible HTTPS endpoint. |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Optional paired credentials when the host cannot provide an AWS credential chain. Scope access to the configured bucket. |
| `SITE_URL` | Canonical origin, for example `https://scrapcenter.vercel.app` once that domain has been assigned to this project. |
| `SITE_INDEXING` | Set to `true` only for a public launch. The sitemap lists the launch pages and any additional CMS records explicitly approved for indexing. |

The site keeps public and private uploads in separate collections. Private
files stay behind Payload access checks; do not enable public bucket access or
configure a CDN to cache private responses. The quotation form compresses large
selections before submitting to fit serverless request limits. It retains the
existing server-side image validation and WhatsApp remains available if a
browser cannot prepare a photo.

## Netlify Drag & Drop, GitHub Pages and plain static hosts

To make a new snapshot, build the full site once with access to its existing
CMS. The export only needs the successful production build and a URL that serves
its public Payload media. Do not point it at a different or empty database.

```sh
pnpm build
STATIC_SITE_URL=https://your-static-domain.example \
STATIC_MEDIA_ORIGIN=https://your-working-full-site.example \
pnpm export:static
```

`STATIC_MEDIA_ORIGIN` can also be the existing local Make preview origin if
that preview serves the same media. It is used at export time only; the
downloaded files are bundled. Move the previous `dist/scrapcenter-static`
directory out of the way before exporting again.

- **Netlify Drop:** drag `dist/scrapcenter-static` into Netlify Drop. If you
  received a ZIP, unzip it first and drag the folder containing `index.html`.
  Every public page has a directory `index.html`, so direct visits and refreshes
  do not depend on a single-page-app rewrite.
- **GitHub Pages:** publish the exported files, including `.nojekyll`, not the
  Next.js source. For a project Pages URL, include the repository path in
  `STATIC_SITE_URL`, e.g. `https://example.github.io/scrapcenter`.
- **Other file hosts:** serve the export directory with directory-index support.
  Use the final domain in `STATIC_SITE_URL` so assets and canonical URLs are
  correct.

Static mirrors default to `noindex` to avoid competing with the live site.
If the snapshot is the primary public site, build with `SITE_INDEXING=true`
and export with `STATIC_INDEX=true` and its final HTTPS `STATIC_SITE_URL`.
Browseable pages, public photos, names, contact links and rates from build time
remain. CMS logins, quote submissions, uploads, live search/pagination and
editing require the full runtime; the static quote section directs visitors to
WhatsApp. To publish later content or rates in a snapshot, rebuild and upload
the new folder.

## Launch checks

- Confirm the hosting dashboard is connected to the intended GitHub repository
  and branch; neither JSON nor TOML config creates that authorization.
- Check `/`, `/about`, `/services`, `/scrap-rates`, `/contact`, `/developer`,
  `/sitemap.xml` and `/robots.txt` on the assigned domain.
- Inspect the provider deployment log and exercise a controlled, authorized test
  enquiry before publishing. Verify that submitted photographs cannot be fetched
  anonymously. Verify preview deployments and static mirrors do not compete for
  indexing.
