import { test, expect, vi, beforeEach, describe } from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

vi.mock("jose", () => ({
  SignJWT: vi.fn(),
  jwtVerify: vi.fn(),
}));

import { getSession } from "@/lib/auth";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";

const mockCookies = vi.mocked(cookies);
const mockJwtVerify = vi.mocked(jwtVerify);

function makeCookieStore(token?: string) {
  return {
    get: vi.fn((name: string) => (name === "auth-token" && token ? { value: token } : undefined)),
    set: vi.fn(),
    delete: vi.fn(),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getSession", () => {
  test("returns null when no auth-token cookie is present", async () => {
    mockCookies.mockResolvedValue(makeCookieStore() as never);

    const session = await getSession();

    expect(session).toBeNull();
    expect(mockJwtVerify).not.toHaveBeenCalled();
  });

  test("returns session payload when token is valid", async () => {
    const payload = {
      userId: "user_123",
      email: "test@example.com",
      expiresAt: new Date("2030-01-01"),
    };

    mockCookies.mockResolvedValue(makeCookieStore("valid.jwt.token") as never);
    mockJwtVerify.mockResolvedValue({ payload } as never);

    const session = await getSession();

    expect(mockJwtVerify).toHaveBeenCalledWith("valid.jwt.token", expect.anything());
    expect(session).toEqual(payload);
  });

  test("returns null when token is expired or invalid", async () => {
    mockCookies.mockResolvedValue(makeCookieStore("bad.jwt.token") as never);
    mockJwtVerify.mockRejectedValue(new Error("JWTExpired"));

    const session = await getSession();

    expect(session).toBeNull();
  });

  test("returns null when jwtVerify throws an unexpected error", async () => {
    mockCookies.mockResolvedValue(makeCookieStore("malformed") as never);
    mockJwtVerify.mockRejectedValue(new Error("Invalid signature"));

    const session = await getSession();

    expect(session).toBeNull();
  });

  test("calls jwtVerify with the token from the cookie", async () => {
    const token = "my.specific.token";
    mockCookies.mockResolvedValue(makeCookieStore(token) as never);
    mockJwtVerify.mockResolvedValue({ payload: { userId: "u1", email: "a@b.com" } } as never);

    await getSession();

    expect(mockJwtVerify).toHaveBeenCalledWith(token, expect.anything());
  });
});
