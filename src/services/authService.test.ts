import { describe, it, expect, vi } from "vitest";

vi.mock("./firebase", () => ({ auth: {} }));
vi.mock("firebase/auth", () => ({
  createUserWithEmailAndPassword: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
}));

import { getAuthErrorMessage } from "./authService";

describe("getAuthErrorMessage", () => {
  it.each([
    ["auth/email-already-in-use", /ya está registrado/i],
    ["auth/invalid-email", /no es válido/i],
    ["auth/weak-password", /al menos 6/i],
    ["auth/user-not-found", /no existe una cuenta/i],
    ["auth/wrong-password", /incorrectos/i],
    ["auth/invalid-credential", /incorrectos/i],
  ])("traduce %s", (code, expected) => {
    expect(getAuthErrorMessage({ code })).toMatch(expected);
  });

  it("usa un mensaje genérico para errores desconocidos", () => {
    expect(getAuthErrorMessage({ code: "auth/otra-cosa" })).toMatch(/ocurrió un error/i);
  });
});
