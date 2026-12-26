# APSU Connect setup: stage 1

What this stage adds: the welcome, login and three sign-up screens, plus the
Supabase database and the function that checks year group codes.

Run every command from your project folder, in the same bash terminal you used before.

## 1. Add the files

Commit what you have first, so you can see exactly what changes.

```bash
unzip -o ~/Downloads/apsuconnect-stage-1.zip -d .
rm src/app/index.tsx
```

The `rm` matters. The starter page and the new welcome screen both claim the first
screen of the app, so the old one has to go.

The zip replaces three of your files: `app.json`, `tsconfig.json` and
`src/app/_layout.tsx`. Everything else in it is new.

## 2. Install the packages

```bash
npx expo install @supabase/supabase-js expo-sqlite @tanstack/react-query react-hook-form zod @hookform/resolvers @expo-google-fonts/tinos
```

## 3. Set up Supabase

1. Create a project at https://supabase.com/dashboard and keep the database password.
2. Connect this folder to it. `YOUR-PROJECT-REF` is the part of the dashboard address
   after `/project/`.

   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR-PROJECT-REF
   npx supabase db push
   npx supabase functions deploy register-with-code --use-api
   ```

3. In the dashboard, open **Authentication > URL Configuration**:
   - Site URL: `apsuconnect://login`
   - Redirect URLs: add `apsuconnect://**` and `exp://**`
4. In the Email provider settings under **Authentication**, check that **Confirm email** is on.

## 4. Tell the app about your project

```bash
cp .env.example .env.local
```

Fill in the project URL and the **publishable** key from the **Connect** button in the
dashboard. `.env.local` is already ignored by git. Never put the secret key in it.

## 5. Create a year group

Run this in the dashboard's **SQL Editor**, with your own code. It needs at least 8
letters and numbers. Write the code down: it is stored scrambled, so nobody can look
it up later.

```sql
select private.create_year_group('Class of 2018', 2018, 'PUT-YOUR-CODE-HERE');
```

To change a code later:

```sql
select private.rotate_year_group_code('Class of 2018', 'PUT-THE-NEW-CODE-HERE');
```

## 6. Run it

```bash
npx expo start --clear
```

Press `w` for the browser, or scan the QR code with Expo Go. Sign up, open the link in
the email, come back and log in.

**Use the email address of your own Supabase account for this first test.** Supabase's
built-in email only delivers to people on your Supabase team, about 2 emails an hour.
Before real members join, connect an email service under
**Authentication > Emails > SMTP Settings**.

If you open the link on a computer, the browser may show an error page afterwards
because it cannot open the app. Your email is still verified.

## 7. Make yourself the first admin

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

## Good to know

- **Nobody can skip the code.** The database refuses any account that did not come
  through the code check. This also means "Add user" in the dashboard will fail.
- **Guessing is limited.** 10 wrong codes in 15 minutes from one internet address, 5 for
  one email, or 100 in an hour for one year group. The limits are in
  `supabase/migrations/20261225100200_signup_attempts.sql`.
- **Junior, senior and alumni** are set at sign-up: up to 5 years since graduation is
  junior, up to 15 is senior, then alumni. The architecture document does not give
  numbers, so these are placeholders. They are in `role_for_graduation_year`.
- After you have run `db push`, change the database with a new migration file, not by
  editing these ones.
