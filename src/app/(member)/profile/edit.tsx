import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';

import { FormScreen } from '@/components/layout/FormScreen';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { QueryState } from '@/components/ui/QueryState';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import { useMyProfile } from '@/features/members/queries';
import { DEPARTMENTS, LEVELS, toOptions } from '@/features/profile/options';
import { useProfileUpdate } from '@/features/profile/useProfileUpdate';
import { errorMessage } from '@/services/errors';
import type { Member } from '@/services/memberService';
import { listSkills, saveMySkills, updateProfile, type Skill } from '@/services/profileService';
import { colors } from '@/theme';

const MAX_SKILLS = 10;

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(100, 'That name is too long'),
  department: z.string(),
  level: z.string(),
  bio: z.string().trim().max(500, 'Keep it under 500 characters'),
  skillIds: z.array(z.string()).max(MAX_SKILLS, `Choose up to ${MAX_SKILLS}`),
});
type ProfileForm = z.infer<typeof profileSchema>;

export default function EditProfileScreen() {
  const profile = useMyProfile();
  const skills = useQuery({ queryKey: ['skills'], queryFn: listSkills });

  if (profile.data && skills.data) {
    return <EditProfileForm profile={profile.data} skills={skills.data} />;
  }
  return (
    <FormScreen title="Edit profile">
      <QueryState query={profile.data ? skills : profile} />
    </FormScreen>
  );
}

function EditProfileForm({ profile, skills }: { profile: Member; skills: Skill[] }) {
  const router = useRouter();
  const { control, handleSubmit } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: profile.full_name,
      department: profile.department ?? '',
      level: profile.level ?? '',
      bio: profile.bio ?? '',
      skillIds: skills.filter(({ name }) => profile.skills.includes(name)).map(({ id }) => id),
    },
  });

  const save = useProfileUpdate(
    async (form: ProfileForm) => {
      await updateProfile(profile.id, {
        full_name: form.fullName,
        department: form.department || null,
        level: form.level || null,
        bio: form.bio || null,
      });
      await saveMySkills(form.skillIds);
    },
    () => router.back(),
  );
  const submit = handleSubmit((form) => save.mutate(form));

  return (
    <FormScreen
      title="Edit profile"
      footer={
        <>
          {save.error && <ErrorMessage>{errorMessage(save.error)}</ErrorMessage>}
          <Button title="Save" loading={save.isPending} onPress={() => submit()} />
        </>
      }>
      <Controller
        control={control}
        name="fullName"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            label="Full name"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoCapitalize="words"
            autoComplete="name"
          />
        )}
      />
      <Controller
        control={control}
        name="department"
        render={({ field }) => (
          <SelectField
            label="Department or field"
            placeholder="Choose one"
            options={toOptions(DEPARTMENTS)}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="level"
        render={({ field }) => (
          <SelectField
            label="What you do now"
            placeholder="Choose one"
            options={toOptions(LEVELS)}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="bio"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            label="About you"
            placeholder="Your work, your studies, and what you can help with"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            maxLength={500}
            multiline
          />
        )}
      />
      <Controller
        control={control}
        name="skillIds"
        render={({ field }) => (
          <View style={styles.skills}>
            <Text style={styles.label}>
              Skills and interests ({field.value.length} of {MAX_SKILLS})
            </Text>
            <View style={styles.chips}>
              {skills.map((skill) => {
                const selected = field.value.includes(skill.id);
                return (
                  <Chip
                    key={skill.id}
                    label={skill.name}
                    selected={selected}
                    onPress={() => {
                      if (selected) field.onChange(field.value.filter((id) => id !== skill.id));
                      else if (field.value.length < MAX_SKILLS)
                        field.onChange([...field.value, skill.id]);
                    }}
                  />
                );
              })}
            </View>
          </View>
        )}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  skills: { gap: 10 },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
