# CreatorDesk (Vercel + Supabase)
1. Supabase: new project, run `schema.sql` in SQL Editor, copy Project URL and secret key.
2. Upload these files to a private GitHub repo.
3. Vercel: import the repo, add `APP_PASSWORD` (long), `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, deploy.
4. Log in as `creator`. Settings shows the Claude connector URL; add it as a custom connector.

Optional real email: add `RESEND_API_KEY`, `MAIL_FROM`, redeploy. For scheduled sending, enable the
pg_cron and pg_net extensions in Supabase, then run (same token as in your connector URL):

    select cron.schedule('creatordesk-email','* * * * *',
      $$select net.http_get('https://YOUR-APP.vercel.app/cron/YOUR_TOKEN')$$);

Test: `npm ci && node test.mjs`
