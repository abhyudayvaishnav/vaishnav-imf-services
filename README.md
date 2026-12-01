# Vaishnav IMF Services — launch-ready starter

A responsive multi-page informational website with separate Home, About Us, Plans (educational topics), How It Works, FAQs and Contact pages, plus Supabase-ready account registration/login, email verification, password reset, a protected member landing page, and a general-enquiry form.

## Current status
- Website UI and pages: built.
- Supabase authentication: integration implemented, but inactive until project URL + public anon key are added.
- Enquiry storage: SQL schema and insert-only RLS policy provided; inactive until Supabase is configured.
- Public deployment: not deployed.
- Domain: not connected.
- Regulatory status: planning stage; not registered as an Insurance Marketing Firm. No insurance solicitation, advice, product purchase, policy issuance, servicing or transactions are enabled.

## Website pages
- `index.html` — Home
- `about.html` — About Us
- `plans.html` — general educational insurance topics (not purchasable plans)
- `how-it-works.html` — informational approach
- `faq.html` — frequently asked questions
- `contact.html` — general enquiry form
- `login.html`, `signup.html`, `dashboard.html`, `reset-password.html` — account screens

Navigation links open separate pages; the header and footer are consistent throughout.

## Configure Supabase
1. Create a Supabase project at https://supabase.com/dashboard.
2. In Project Settings → API, copy the Project URL and the `anon` / publishable public key.
3. Paste those two public values into `config.js`.
4. In Authentication → URL Configuration, set the Site URL to your final website URL and add these Redirect URLs:
   - `https://YOUR-DOMAIN/reset-password.html`
   - `http://localhost:8000/reset-password.html` (local testing)
5. In SQL Editor, run `supabase-schema.sql`.
6. In Authentication → Providers, enable Email and require email confirmation.
7. Test sign-up, email confirmation, sign-in, password reset, sign-out and enquiry submission before launch.

Never put a Supabase `service_role` key, database password, or other secret in `config.js` or any browser file. The public anon key is designed for browser use only when Row Level Security is correctly configured.

## Local preview
Run a local server from this folder:
`python3 -m http.server 8000`
Then open `http://localhost:8000`.

## Deploy
This is a static site and can be hosted on Vercel, Netlify or Cloudflare Pages. Publish the contents of this folder as the site root. Configure the Supabase redirect URLs to match the deployed domain. Deployment still requires access to a hosting account and an owned domain (if using a custom domain).

## Before accepting real users
- Replace the draft Privacy Notice and Terms with reviewed, accurate legal documents and add a business email/contact and grievance process.
- Configure spam protection/rate limiting for the public enquiry endpoint.
- Confirm hosting region, data retention, access controls, backups and incident-response process.
- Complete applicable business registrations and obtain required IRDAI registrations/authorizations before offering regulated insurance activity.
- Do not add insurer logos, partnerships, product recommendations or purchase flows without authorization and substantiation.


## Calculators page
The multi-page site includes `calculators.html` with interactive SIP, loan EMI, compound growth, goal savings, emergency fund, and retirement goal estimates. These are educational estimates only, not financial, investment, tax, or insurance advice.


## Preview the complete multi-page website on Mac
1. Extract the ZIP file.
2. Open the extracted `vaishnav-imf-services` folder.
3. Double-click `START-PREVIEW.command`. If macOS blocks it, right-click it and choose Open.
4. Your browser will open `http://localhost:8000/index.html`. Keep the Terminal window open while testing.
5. Use the navigation menu; each item opens its own HTML page.

You can also open Terminal in this folder and run `python3 -m http.server 8000`, then visit `http://localhost:8000`. Opening individual HTML files directly from a ZIP or isolated file preview can cause relative page links and shared assets not to load.
