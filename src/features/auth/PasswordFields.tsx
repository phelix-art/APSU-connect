import { Controller, type Control } from 'react-hook-form';

import { TextField } from '@/components/ui/TextField';

type Fields = { password: string; confirmPassword: string };

/** "New password" and "Confirm new password", for any form that has both. */
export function PasswordFields({ control }: { control: Control<Fields> }) {
  return (
    <>
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            label="New password"
            password
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoComplete="new-password"
          />
        )}
      />
      <Controller
        control={control}
        name="confirmPassword"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            label="Confirm new password"
            password
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoComplete="new-password"
          />
        )}
      />
    </>
  );
}
