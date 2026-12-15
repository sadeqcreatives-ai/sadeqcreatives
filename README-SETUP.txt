SADEQCREATIVES WEBSITE — SETUP GUIDE
====================================

WHAT IS INCLUDED
- index.html, style.css, script.js: public website, responsive layout and preliminary quote estimator.
- admin.html, admin.js: private administrator sign-in and quotation dashboard.
- netlify/functions: secure server-side submission and admin-decision handlers.
- supabase-schema.sql: database table and administrator-only read policy.
- assets/: your supplied logo, hero image and footer image.

IMPORTANT PRICING NOTES
- Landing-page development starts at the user-approved proposed fee of NGN 50,000.
- Portfolio (NGN 70,000) and business website (NGN 100,000) are provisional estimates, not confirmed final rates. Change them in script.js before public launch if needed.
- E-commerce and custom web applications require manual assessment.
- The calculator does NOT invent a domain or hosting cost. The actual domain registration charge must be checked with the registrar for the chosen extension and added to the final quotation. Hosting is likewise confirmed based on the client's choice.
- Deposit is 50% of the final amount set by the admin. Do not collect payment based only on the preliminary calculator.

STEP 1 — SUPABASE DATABASE
1. Sign in to the Supabase project already used by this website.
2. Open SQL Editor > New query.
3. Copy all of supabase-schema.sql into the editor and run it.
4. In Authentication > URL Configuration, add your live website URL to Site URL and Redirect URLs, including https://YOUR-SITE.netlify.app/admin.html.
5. In Authentication > Providers, make sure Email sign-in is enabled.

STEP 2 — EMAIL PROVIDER
The project uses Resend for transactional emails. Create a Resend account, verify a domain you control, and create an API key. Until the sending domain is verified, messages may not be deliverable to arbitrary client email addresses. Do not use a fake sender address.
Set EMAIL_FROM to a verified sender, for example: SadeqCreatives <quotes@your-verified-domain.com>.

STEP 3 — NETLIFY ENVIRONMENT VARIABLES
In Netlify: Site configuration > Environment variables, add:
SUPABASE_URL = https://ggrixtcvslhmsnfjjiwq.supabase.co
SUPABASE_SERVICE_ROLE_KEY = your Supabase service_role/secret key (SERVER ONLY; never put this in a browser file or GitHub source)
ADMIN_EMAIL = sadeqcreatives@gmail.com
RESEND_API_KEY = your Resend API key
EMAIL_FROM = your verified Resend sender address
Then redeploy the site so the functions receive the variables.

STEP 4 — DEPLOY
Upload the contents of this project folder to your connected GitHub repository, keeping the folder structure. Netlify must deploy the repository root (where netlify.toml and index.html are located). The project uses Netlify Functions; GitHub Pages alone will NOT run the quotation/email backend.

STEP 5 — TEST
1. Submit a test quotation using an email address you can access.
2. Check Supabase Table Editor > quotation_requests for the new row.
3. Check the admin mailbox for the new request notification and the test client inbox for acknowledgement.
4. Open /admin.html and request a sign-in link for sadeqcreatives@gmail.com.
5. Sign in, approve/reject a test request and check the client email.
6. Verify that the final quote and 50% deposit are correct before using the system with real clients.

SECURITY
- The Supabase publishable key in supabase-config.js is designed for browser use. The service-role key is secret and must only be a Netlify environment variable.
- The SQL policies restrict dashboard reads to the administrator email. Server functions check the signed-in admin identity before decisions.
- Add CAPTCHA/rate limiting before wide public promotion to reduce spam submissions.
- Use a strong email account password and enable two-factor authentication on Supabase, Netlify and Resend.

CURRENT LIMITATIONS / ITEMS TO FINISH BEFORE LIVE CLIENT USE
- This is a prepared integration project, not a deployed/verified live website. Database SQL, Netlify environment variables and Resend verification must be completed first.
- Domain and paid-hosting prices are deliberately not hard-coded. Check live registrar/host pricing, renewal rates, taxes and currency before including a cost in a client's final quote.
- Admin approval is an approval in principle; agree the final scope, timeline, deliverables, domain ownership and payment terms in writing before starting work.
