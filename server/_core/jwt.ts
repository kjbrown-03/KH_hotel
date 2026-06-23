import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-jwt-key-change-this"
); // TODO: Move to env

export async function signJwe(payload: Record<string, unknown>) {
  const alg = "HS256";
  return new SignJWT(payload)
    .setProtectedHeader({ alg })
    .setIssuedAt()
    .setExpirationTime("7d") // Session duration
    .sign(JWT_SECRET);
}

export async function verifyJwe(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch (error) {
    console.warn(
      "[JWT] Verification failed:",
      error instanceof Error ? error.message : error
    );
    return null;
  }
}
