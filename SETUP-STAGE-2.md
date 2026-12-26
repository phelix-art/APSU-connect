# APSU Connect setup: stage 2

What this stage adds: the tab bar, home, Discover, member profiles, My Network, your own
profile with photos, skills and mentoring hours, settings, and Forgot password.

Run every command from your project folder. Commit your work first.

## 1. Add the files

```bash
unzip -o ~/Downloads/apsuconnect-stage-2.zip -d .
rm "src/app/(member)/home.tsx"
npx expo install expo-image-picker expo-image-manipulator
```

The `rm` matters: the home screen moved into the tabs, and two files cannot both be `/home`.

## 2. Update the database

```bash
npx supabase db push
```

It should list two new migrations. Answer `Y`.

## 3. Allow the password reset link

In the Supabase dashboard, open **Authentication > URL Configuration** and check that the
Redirect URLs include all three:

- `apsuconnect://**`
- `exp://**`
- `http://localhost:8081/**` (for testing in the browser)

## 4. Add demo members (recommended)

With only your own account, Discover and My Network are empty. Open
`supabase/demo-members.sql`, copy it into the dashboard's **SQL Editor**, change the
password and email at the top, and run it. It adds six people, and two of them ask to
connect with you.

You can log in as any of them to see the other side, for example `ama@demo.example.com`
with the password you chose.

**Delete them before real members join.** The command is at the top of the file.

## 5. Run it

```bash
npx expo start --clear
```

## 6. Connect a real email service

Supabase's own email only reaches your Supabase team, about 2 emails an hour. Until you
change that, nobody else can verify their account or reset a password. Gmail works and
does not need a website address:


1. Turn on 2-Step Verification for the Gmail account that will send the emails.
2. Create an app password at https://myaccount.google.com/apppasswords
3. In the Supabase dashboard, open **Authentication > Emails > SMTP Settings**, turn on
   custom SMTP and enter:
   - Sender email and username: the Gmail address
   - Sender name: `APSU Connect`
   - Host: `smtp.gmail.com`, port: `465`
   - Password: the app password, without spaces

Type the app password only into Supabase. Never put it in the code or in a chat.

## Good to know

- Mentoring hours are in Ghana time. Juniors can book sessions but not offer them.
- If someone declines a request, the person who asked cannot ask again. The one who
  declined still can.
- Photos are private. Only logged-in, active members can open them.
