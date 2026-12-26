-- Six demo members, so you can test and present the app before real people join.
-- Paste this into the SQL Editor, change the two values below, and run it.
-- To delete them all later:  delete from auth.users where email like '%@demo.example.com';

do $$
declare
  demo_password text := 'CHANGE-THIS-PASSWORD';  -- lets you log in as any demo member
  my_email text := 'you@example.com';            -- your own account in the app
  me uuid := (select id from auth.users where email = lower(my_email));
  person record;
  group_id uuid;
  ticket uuid;
  person_id uuid;
begin
  if demo_password = 'CHANGE-THIS-PASSWORD' or length(demo_password) < 8 then
    raise exception 'Set demo_password to your own password of at least 8 characters';
  end if;
  if me is null then
    raise exception 'No account uses the email %. Check my_email.', my_email;
  end if;

  for person in
    select * from (values
      ('ama',  'Ama Boateng',  2012, 'Engineering', 'Working', 'Civil engineer in Accra. Happy to guide recent graduates on internships and early careers.', array['AutoCAD', 'Career coaching', 'Mentoring', 'Project management']),
      ('kofi', 'Kofi Asante',  2009, 'Law',         'Working', 'Commercial lawyer. Ask me about contracts and law school.', array['Contracts', 'CV review', 'Debate']),
      ('efua', 'Efua Quaye',   2015, 'Business',    'Running a business', 'I run a small marketing agency in Cape Coast.', array['Marketing', 'Startups']),
      ('yaw',  'Yaw Owusu',    2005, 'Medicine',    'Working', 'Doctor at Korle Bu. I help students applying to medical school.', array['Health', 'Mentoring', 'Scholarships']),
      ('nana', 'Nana Adjei',   2018, 'Computing',   'Working', 'Software developer. Building apps for local businesses.', array['Software development', 'UI/UX design']),
      ('esi',  'Esi Ansah',    2025, 'Computing',   'University student', 'First year student looking for a mentor.', array['Data analysis', 'Writing'])
    ) as demo (key, full_name, year, department, level, bio, skills)
  loop
    -- Uses your year group when it exists. Otherwise makes one that nobody can sign up to.
    select id into group_id from public.year_groups where graduation_year = person.year limit 1;
    if group_id is null then
      insert into public.year_groups (name, graduation_year, code_hash, is_active)
      values ('Class of ' || person.year, person.year, private.hash_code(gen_random_uuid()::text), false)
      returning id into group_id;
    end if;

    insert into private.signup_tickets (email, year_group_id)
    values (person.key || '@demo.example.com', group_id)
    returning token into ticket;

    person_id := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change, email_change_token_new
    ) values (
      '00000000-0000-0000-0000-000000000000', person_id, 'authenticated', 'authenticated',
      person.key || '@demo.example.com',
      extensions.crypt(demo_password, extensions.gen_salt('bf', 10)), now(),
      '{"provider": "email", "providers": ["email"]}',
      jsonb_build_object('full_name', person.full_name, 'signup_ticket', ticket),
      now(), now(), '', '', '', ''
    );
    insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (person_id::text, person_id,
      jsonb_build_object('sub', person_id, 'email', person.key || '@demo.example.com', 'email_verified', true),
      'email', now(), now(), now());

    update public.profiles
    set department = person.department, level = person.level, bio = person.bio
    where id = person_id;
    insert into public.profile_skills (profile_id, skill_id)
    select person_id, id from public.skills where name = any (person.skills);

    if person.key in ('ama', 'yaw') then
      insert into public.availability (profile_id, day, start_time, end_time)
      values (person_id, 4, '17:00', '20:00'), (person_id, 6, '09:00', '12:00');
    end if;
    -- Kofi and Nana ask to connect with you.
    if person.key in ('kofi', 'nana') then
      insert into public.connections (requester_id, receiver_id, message)
      values (person_id, me, 'Hello! Good to see you on APSU Connect.');
    end if;
  end loop;
end;
$$;
