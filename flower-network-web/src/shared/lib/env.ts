export const getApiBaseUrl = (): string => {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) {
    // Default value for development
    return 'http://localhost:3001';
  }
  return baseUrl;
};

