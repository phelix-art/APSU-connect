import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Controller, useForm, type Control } from 'react-hook-form';
import { StyleSheet, Text } from 'react-native';

import { FormScreen } from '@/components/layout/FormScreen';
import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthContext';
import { PasswordFields } from '@/features/auth/PasswordFields';
import { changePasswordSchema, type ChangePasswordForm } from '@/features/auth/schemas';
import { changePassword } from '@/services/authService';
import { colors } from '@/theme';

export default function ChangePasswordScreen() {
  const { session } = useAuth();
  const { control, handleSubmit, reset } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', password: '', confirmPassword: '' },
  });
  const change = useMutation({
    mutationFn: (form: ChangePasswordForm) =>
      changePassword(session?.user.email ?? '', form.currentPassword, form.password),
    onSuccess: () => reset(),
  });
  const submit = handleSubmit((form) => change.mutate(form));

  return (
    <FormScreen
      title="Change password"
      footer={
        <Button title="Save new password" loading={change.isPending} onPress={() => submit()} />
      }>
      <Controller
        control={control}
        name="currentPassword"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            label="Current password"
            password
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoComplete="current-password"
          />
        )}
      />
      {/* PasswordFields only touches the two fields that both kinds of form have. */}
      <PasswordFields control={control as unknown as Control<PasswordPair>} />
      {change.error && <ErrorMessage>{change.error.message}</ErrorMessage>}
      {change.isSuccess && <Text style={styles.done}>Your password is changed.</Text>}
    </FormScreen>
  );
}

type PasswordPair = { password: string; confirmPassword: string };

const styles = StyleSheet.create({
  done: { color: colors.green, fontSize: 14, fontWeight: '600' },
});
