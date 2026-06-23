import { describe, expect, it } from "vitest";
import { signJwe, verifyJwe } from "./jwt";

describe("jwt", () => {
  it("signJwe returns a non-empty string token", async () => {
    const token = await signJwe({ sub: "user-1", role: "admin" });
    expect(typeof token).toBe("string");
    expect(token.length).toBeGreaterThan(0);
  });

  it("verifyJwe returns the payload for a valid token", async () => {
    const payload = { sub: "user-42", email: "test@example.com" };
    const token = await signJwe(payload);
    const decoded = await verifyJwe(token);

    expect(decoded).not.toBeNull();
    expect(decoded!.sub).toBe("user-42");
    expect(decoded!.email).toBe("test@example.com");
  });

  it("verifyJwe includes iat and exp claims", async () => {
    const token = await signJwe({ sub: "user-1" });
    const decoded = await verifyJwe(token);

    expect(decoded).not.toBeNull();
    expect(decoded!.iat).toBeDefined();
    expect(decoded!.exp).toBeDefined();
    expect(typeof decoded!.iat).toBe("number");
    expect(typeof decoded!.exp).toBe("number");
    // exp should be ~7 days after iat
    const diff = (decoded!.exp as number) - (decoded!.iat as number);
    expect(diff).toBe(7 * 24 * 60 * 60);
  });

  it("verifyJwe returns null for an invalid token", async () => {
    const result = await verifyJwe("invalid.token.string");
    expect(result).toBeNull();
  });

  it("verifyJwe returns null for a tampered token", async () => {
    const token = await signJwe({ sub: "user-1" });
    // Tamper with the signature portion
    const tampered = token.slice(0, -5) + "XXXXX";
    const result = await verifyJwe(tampered);
    expect(result).toBeNull();
  });
});
