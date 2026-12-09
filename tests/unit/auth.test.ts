import { expect, it } from "vitest";
import { publicAuthConfig } from "../../src/lib/auth-config";
import {
  callbackUrl,
  emailProof,
  passwordIssue,
  validEmail,
} from "../../src/features/auth/flows";

it("exports only valid public configuration", () => {
  expect(publicAuthConfig().url).toBe("");
  expect(
    publicAuthConfig("http://127.0.0.1:54321", "sb_publishable_local").url,
  ).toBe("http://127.0.0.1:54321");
  expect(() =>
    publicAuthConfig("https://example.test", "sb_secret_example"),
  ).toThrow();
  expect(() =>
    publicAuthConfig("http://example.test", "sb_publishable_test"),
  ).toThrow();
  expect(() =>
    publicAuthConfig("https://example.test/private", "sb_publishable_test"),
  ).toThrow();
});
it("checks account inputs and constructs fixed callbacks", () => {
  expect(passwordIssue("abcdefghijk")).toBeTruthy();
  expect(passwordIssue("സ".repeat(25))).toBeTruthy();
  expect(passwordIssue("twelve-characters")).toBe("");
  expect(validEmail("a@example.test")).toBe(true);
  expect(validEmail("a b@example.test")).toBe(false);
  expect(emailProof("#token_hash=wrong")).toBeNull();
  expect(callbackUrl("https://music.example", "callback")).toBe(
    "https://music.example/auth/callback/",
  );
});
