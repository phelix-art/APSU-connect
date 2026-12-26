import { z } from 'zod';

const email = z.email('Enter a valid email address').max(254, 'That email is too long');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const yearGroupCodeSchema = z.object({
  yearGroupId: z.string().min(1, 'Choose your year group'),
  code: z.string().trim().min(1, 'Enter your access code').max(64, 'That code is too long'),
});
export type YearGroupCodeForm = z.infer<typeof yearGroupCodeSchema>;

export const accountSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name').max(100, 'That name is too long'),
    email,
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .max(72, 'Use 72 characters or fewer'),
    confirmPassword: z.string().min(1, 'Type your password again'),
  })
  .refine((form) => form.password === form.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The two passwords do not match',
  });
export type AccountForm = z.infer<typeof accountSchema>;
