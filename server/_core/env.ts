const isProduction = process.env.NODE_ENV === "production";

function requireEnvInProd(name: string, value: string | undefined): string {
  if (isProduction && !value) {
    throw new Error(`${name} environment variable is required in production`);
  }
  return value ?? "";
}

export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: requireEnvInProd("JWT_SECRET", process.env.JWT_SECRET),
  databaseUrl: requireEnvInProd("DATABASE_URL", process.env.DATABASE_URL),
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction,
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
};
