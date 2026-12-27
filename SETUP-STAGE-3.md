# APSU Connect setup: stage 3

What this stage adds: messages between connections, a group chat for every year group,
online status, events with RSVP, the admin screens for posting events, and mentoring
sessions with booking and feedback.

Run every command from your project folder. Commit your work first.

## 1. Add the files

```bash
unzip -o ~/Downloads/apsuconnect-stage-3.zip -d .
```

There is nothing to delete and nothing new to install.

## 2. Update the database

```bash
npx supabase db push
```

It should list three new migrations. Answer `Y`.

## 3. Check that you are an admin

Only admins can post events. If you skipped this in stage 1, run it in the dashboard's
**SQL Editor** with your own email:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

## 4. Run it

```bash
npx expo start --clear
```

Your editor may underline some links in red until Expo has started once. It then learns
the new screens and the lines go away.

## 5. Try it with two people

Log in as yourself on your phone, and as a demo member in the browser (press `w` in the
Expo window). The demo members are the ones from stage 2, for example
`ama@demo.example.com`.

1. **Chat:** connect the two, then tap **Message** on the profile. Messages should appear
   on the other screen within a second or two, and a green dot shows who is online.
2. **Events:** on Home, tap **All events**, then **Manage events**, and post one. The
   other person can RSVP.
3. **Sessions:** open a connection who mentors and tap **Book a session**. The mentor
   accepts it under **Profile > My sessions**.

A session counts as completed one hour after it starts, and then the student can leave
feedback. To see that without waiting, move your test sessions four weeks back:

```sql
update public.sessions
set scheduled_at = scheduled_at - interval '28 days'
where status = 'confirmed';
```

This moves every confirmed session, so only use it before real members join.

## Good to know

- You can only message people you are connected with. If the connection is removed, both
  can still read the old messages but not send new ones.
- Everyone is in the group chat of their own year group automatically.
- Event and session times are in Ghana time. Chat times follow the phone.
- Sessions last one hour, and members can book up to three weeks ahead.
- There are no notifications yet. The Messages and Network tabs show a count while the
  app is open. Notifications come in stage 4.
