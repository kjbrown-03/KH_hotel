import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || (() => {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET environment variable is required in production");
    }
    console.warn("[Security] Using insecure default JWT secret — set JWT_SECRET env var before deploying");
    return "dev-only-jwt-secret-do-not-use-in-prod";
  })()
);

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
        return null;
    }
}
