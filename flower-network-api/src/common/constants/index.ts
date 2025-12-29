export const BCRYPT_SALT_ROUNDS = 10;

export const ERROR_MESSAGES = {
  USER_NOT_FOUND: 'User not found',
  CLIENT_CARD_NOT_FOUND: 'Client card not found',
  INVALID_CREDENTIALS: 'Invalid credentials',
  EMAIL_IN_USE: 'Email already in use',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Forbidden resource',
} as const;
