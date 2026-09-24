export function hasUsableBackendEnv(): boolean {
  const url = process.env.NEXT_PUBLIC_NEON_DATA_API_URL;
  return Boolean(
    url && !url.includes("example.invalid") && process.env.DATA_API_PRIVATE_JWK,
  );
}
