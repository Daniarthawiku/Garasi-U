import { vehiclesApi } from "@/lib/api";

test("syncs missing accessToken once across parallel requests", async () => {
  localStorage.clear();
  const calls = [];
  global.fetch = jest.fn(async (url, opts = {}) => {
    calls.push({ url, auth: opts.headers?.Authorization });
    if (url === "/api/auth/me") {
      return { ok: true, json: async () => ({ accessToken: "tok-123" }) };
    }
    return { ok: true, status: 200, text: async () => "[]" };
  });

  await Promise.all([vehiclesApi.getAll(), vehiclesApi.getAll()]);

  expect(calls.filter((c) => c.url === "/api/auth/me")).toHaveLength(1);
  expect(
    calls.filter((c) => c.url.endsWith("/vehicles")).every((c) => c.auth === "Bearer tok-123")
  ).toBe(true);
});
