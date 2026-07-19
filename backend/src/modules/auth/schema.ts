import { z } from 'zod';

export const signupSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'username must be at least 3 characters')
    .max(30, 'username must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'username may only contain letters, numbers, and underscores'),
  email: z.string().trim().toLowerCase().email('invalid email address'),
  password: z.string().min(8, 'password must be at least 8 characters').max(72),
});

// Deliberately not .email()-validated like signup — a malformed or unregistered email
// should fail with login()'s own "Invalid email or password" (never revealing which part
// was wrong, or that a syntactically-invalid address was even checked against the DB),
// not a separate VALIDATION_ERROR with a different message at the schema layer.
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, 'email is required'),
  password: z.string().min(1, 'password is required'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'refreshToken is required'),
});

export const logoutSchema = z.object({
  refreshToken: z.string().min(1, 'refreshToken is required'),
});

export const pushTokenSchema = z.object({
  fcmToken: z.string().min(1, 'fcmToken is required'),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type LogoutInput = z.infer<typeof logoutSchema>;
export type PushTokenInput = z.infer<typeof pushTokenSchema>;
