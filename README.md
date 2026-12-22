# OTAPEXE

English corporate website built with Next.js App Router, TypeScript, Tailwind CSS, Inter via next/font, Lucide icons and Framer Motion. Includes six public pages, accessible responsive navigation, a validated contact form, email delivery through Resend, privacy preferences, optional consent-gated Google Maps, Organization JSON-LD, sitemap and robots routes.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and configure `RESEND_API_KEY` and `CONTACT_FROM_EMAIL`.
3. In Resend, verify the otapexe.com sending domain and complete its DNS requirements. Use a sender on that verified domain. All contact messages go to info@otapexe.com; replies go to the visitor's email.
4. Optionally set `NEXT_PUBLIC_MAP_EMBED_URL` to a Google Maps HTTPS embed URL. If unset, no map embed is rendered. The decorative coverage graphic remains visible, with no address.
5. Use `npm run typecheck`, `npm run lint`, and `npm run build` to verify changes.

The supplied logo is used from `public/image.png` without altering the original. `public/logo.svg` is also supplied as a text placeholder. To switch logos, update the Logo component in `components/site.tsx` and adjust its crop styling. Architecture photo is referenced directly from Pexels; no image download is needed.

## OVH CI/CD deployment (GitHub Actions)

The workflow in `.github/workflows/deploy-ovh.yml` runs on pushes to `main` or `master`, and can also be started from **Actions → Deploy to OVH Host → Run workflow**. Create a GitHub repository and upload this project first if it is not already connected to one.

**Hosting requirement:** use an OVH VPS or dedicated Linux server with SSH and a running Node.js service. The FTP example for `dist` is for a static Vite website; this Next.js application has a live `/api/contact` route and image optimization. Uploading static files to OVH shared FTP hosting will not preserve these features. This workflow intentionally uses SSH/SCP, not unencrypted FTP, and does not run `mirror --delete` against the hosting directory.

### GitHub configuration

Create a GitHub environment named `production` in **Settings → Environments**. Configure environment secrets (repository secrets also work):

| Secret | Value |
| --- | --- |
| `OVH_HOST` | VPS hostname or IPv4 address |
| `OVH_USER` | SSH deployment user, recommended `otapexe` |
| `OVH_SSH_KEY` | Dedicated SSH private key for that user, without a passphrase |
| `OVH_KNOWN_HOSTS` | Verified SSH known-hosts entry for the server; with a nonstandard port use `[host]:port` format |
| `OVH_PORT` | SSH port; defaults to `22` |
| `OVH_REMOTE_DIR` | Absolute deploy directory; defaults to `/srv/otapexe` |

Verify the SSH host-key fingerprint through the OVH server console or another trusted administrator channel before saving the known-hosts entry. Never disable host verification. The old `OVH_PASSWORD` secret is not used. Use a dedicated deployment key rather than your personal key.

Optionally set the `production` environment variable `NEXT_PUBLIC_MAP_EMBED_URL` in GitHub. The website does not use Vite variables; no Supabase secrets are needed for this deployment. Email credentials remain on the server, never in the uploaded release.

### One-time VPS setup (server administrator)

Use Ubuntu/Debian with systemd, Node.js 22 available at `/usr/bin/node`, Nginx, curl, and tar. The runner also uses Node.js 22. Configure DNS for otapexe.com (and www if used) to point to this VPS. These are administrator setup tasks, not commands required for normal releases.

1. Create an `otapexe` system user with a home directory, allow SSH public-key access for the dedicated deployment key, and create `/srv/otapexe/incoming` and `/srv/otapexe/releases` owned by this user.
2. Install `deployment/otapexe.service` as `/etc/systemd/system/otapexe.service`. If you change `OVH_USER`, `OVH_REMOTE_DIR`, or the Node binary location, update the service's `User`, `Group`, `WorkingDirectory`, `ReadWritePaths`, or `ExecStart` accordingly.
3. Create `/etc/otapexe.env`, owned by root with mode `600`, containing `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` from `.env.example`. Verify the sender domain in Resend. The systemd manager reads this file; do not copy it into the repository or build archive.
4. Add a narrowly scoped sudoers rule using `visudo`, permitting only the required service actions:

   ```text
   otapexe ALL=(root) NOPASSWD: /usr/bin/systemctl restart otapexe.service, /usr/bin/systemctl stop otapexe.service
   ```

5. Run `systemctl daemon-reload` and `systemctl enable otapexe.service` as administrator. Do not start the service until the first deployment creates the `current` link.
6. Install `deployment/nginx.conf` in Nginx's `sites-available`, enable it through `sites-enabled`, and remove the default site's conflicting configuration. The example belongs in Nginx's `http` context and includes IP-based contact-form rate limiting. Validate with `nginx -t`, then reload Nginx.
7. Issue a trusted HTTPS certificate for your configured domains (for example using Certbot's Nginx integration), enable HTTPS redirects, and open only HTTPS/HTTP and your chosen SSH port in the firewall. Port 3000 stays bound to localhost. Do not launch publicly with the HTTP-only bootstrap configuration.

### Release behavior and rollback

The workflow installs from the lockfile, runs type and lint checks, builds a standalone Next.js server, packages its static assets and public files, and strips any environment files from the archive. The server extracts into a unique release directory and atomically switches `/srv/otapexe/current` to it. It restarts only `otapexe.service` and checks the homepage locally. A failed restart or health check restores the previous release when one exists; the first failed release stops the service instead.

Older releases are intentionally retained so deployment cannot delete unrelated server files. Your administrator should periodically prune old release directories, preserving `current` and at least one known-good version. The workflow serializes production deployments and never cancels a deployment mid-release. Enable environment approval rules if you want a manual approval gate before production deployment.

The CI/CD files have been checked locally, but actual SSH access, systemd permissions, DNS, HTTPS, and email delivery must be verified with the first GitHub Actions run. Review its logs before considering OVH deployment live.

## Vercel deployment

Import the project into Vercel and select its Next.js preset. Add the contact email variables in the project's Environment Variables settings for the desired deployment environments. Add otapexe.com and, optionally, www.otapexe.com under Domains and follow Vercel's DNS instructions. Redeploy after changing environment variables. Public map configuration is evaluated during build.

## Contact form

Validation is shared by browser and server. The route checks request origin and content type, limits payload size, includes a honeypot, uses plain-text email to avoid HTML injection, and provides visible failure feedback. Without configured email delivery, it returns an error rather than showing false success. No enquiry database or accounts are used; submissions are delivered directly to the business inbox.

Before a public launch, configure Vercel Firewall rate limiting for POST /api/contact to mitigate automated email abuse (for example 5 requests per IP per minute). The honeypot is not a substitute for host-enforced rate limiting. Verify successful delivery from a deployed preview and test invalid form submissions and provider failure responses.

## Privacy and legal launch review

No analytics or advertising trackers are installed. Browser storage remembers only the cookie-notice preference. Optional maps require a separate explicit load action. Review the legal copy with your legal adviser, confirm the operating legal entity and any legally required company disclosures, set an internal enquiry retention schedule, and verify processor agreements and international-transfer safeguards with your hosting and email providers before launch. These pages are general website policies, not jurisdiction-specific legal advice.

## SEO

Metadata and Open Graph information are provided for every public page. Canonical URLs use https://otapexe.com. The sitemap and robots file are generated by the App Router. Organization structured data contains no invented address, phone number, statistics, or testimonials.
