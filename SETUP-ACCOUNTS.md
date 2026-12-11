# Switching on accounts (Supabase)

Status (Dec 11, 2026): steps 1, 2 and 4 are done. Project `full-of-life` (Europe) is set up, the Site URL is https://mjana5122-create.github.io/full-of-life/, and the keys are in `supabase-config.js`. Until step 5 is done, the sign-in email has a link instead of a code: open the link on the device you want to sign in on.

## 1. Make a free Supabase project (about 5 minutes)

1. Go to https://supabase.com and choose **Start your project**. Sign up with GitHub or email. No card is needed.
2. Choose **New project**. Name it `full-of-life`, make up a database password (save it somewhere, you will rarely need it), and pick the region closest to you (for Egypt: **Central EU (Frankfurt)**). Choose **Create new project** and wait about a minute.

## 2. Create the table and photo storage

1. In the left menu open **SQL Editor**, then **New query**.
2. Paste everything from `supabase-setup.sql` (in this repository) and choose **Run**. It should say "Success. No rows returned".

## 3. Make the sign-in email show a code

Supabase only lets you edit the emails after custom SMTP is set up (step 5), so do step 5 first.

1. Open **Authentication > Emails** (sometimes called **Email Templates**).
2. Open the **Magic Link** template. Replace the body with:

   ```html
   <h2>Your Full of Life code</h2>
   <p>Type this code in the app to sign in:</p>
   <p style="font-size:28px;letter-spacing:4px"><strong>{{ .Token }}</strong></p>
   <p>If you did not ask for it, you can ignore this email.</p>
   ```
3. Do the same for the **Confirm signup** template (new people get that one the first time).
4. Save both.

## 4. Send the two keys to Claude

Open **Project Settings > API** (or **Data API**) and copy:

- **Project URL** (looks like `https://abcd1234.supabase.co`)
- **Publishable key** (starts with `sb_publishable_`), or the **anon public** key if that is what you see

Both are meant to be public, so it is fine to paste them in the chat. Do not send the **secret** or **service_role** key.

Claude puts them in `supabase-config.js`, and accounts switch on.

## 5. Before sharing the link widely: free email sender (Brevo)

Supabase's own email only sends a few codes an hour for everyone together. That is fine while it is just you.

1. Sign up free at https://www.brevo.com.
2. In Brevo, add your email as a sender (**Senders, Domains & Dedicated IPs > Senders**) and confirm it from your inbox.
3. Open **SMTP & API > SMTP** and create an SMTP key.
4. In Supabase, open **Authentication > Emails > SMTP Settings**, switch on **Custom SMTP** and fill in:
   - Sender email: the email you confirmed in Brevo
   - Sender name: Full of Life
   - Host: `smtp-relay.brevo.com`
   - Port: `587`
   - Username: your Brevo SMTP login (shown on the SMTP page)
   - Password: the SMTP key
5. Save. Then in **Authentication > Rate Limits**, set emails per hour to about 100.

## Good to know

- The free project goes to sleep after 7 days with nobody using it. Open the Supabase dashboard and choose **Restore project**; nothing is lost.
- Free space: 500 MB for entries and 1 GB for photos. Photos are made smaller (about 1600 pixels wide) before they are uploaded.
