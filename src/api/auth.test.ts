import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  session: null as { user: { id: string } } | null,
  signInCalls: 0,
  signInResult: { data: { user: { id: "anon-1" } }, error: null } as { data: { user: { id: string } | null }; error: unknown },
}));
vi.mock("./supabase", () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: mocks.session } }),
      signInAnonymously: async () => {
        mocks.signInCalls++;
        return mocks.signInResult;
      },
    },
  },
}));

describe("ensureUser", () => {
  beforeEach(() => {
    vi.resetModules(); // the module remembers the sign-in: start each test fresh
    mocks.session = null;
    mocks.signInCalls = 0;
    mocks.signInResult = { data: { user: { id: "anon-1" } }, error: null };
  });

  it("signs in anonymously when there is no session", async () => {
    const { ensureUser } = await import("./auth");
    expect(await ensureUser()).toBe("anon-1");
    expect(mocks.signInCalls).toBe(1);
  });

  it("uses the session the browser already has, without signing in again", async () => {
    mocks.session = { user: { id: "returning-user" } };
    const { ensureUser } = await import("./auth");
    expect(await ensureUser()).toBe("returning-user");
    expect(mocks.signInCalls).toBe(0);
  });

  it("many callers at once cause ONE sign-in", async () => {
    const { ensureUser } = await import("./auth");
    await Promise.all([ensureUser(), ensureUser(), ensureUser()]);
    expect(mocks.signInCalls).toBe(1);
  });

  it("a failed sign-in is tried again next time", async () => {
    const { ensureUser } = await import("./auth");
    mocks.signInResult = { data: { user: null }, error: new Error("anonymous sign-ins are disabled") };
    await expect(ensureUser()).rejects.toThrow("disabled");

    mocks.signInResult = { data: { user: { id: "anon-2" } }, error: null };
    expect(await ensureUser()).toBe("anon-2");
  });
});
