import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { calculate } from "../src/calculate.js";
import { memoryRepos } from "./memory-repo.js";

const server = createApp({ ...memoryRepos(), jwtSecret: "test-secret-that-is-long-enough-123456" }).listen(0);
after(() => server.close());

async function call(method, path, body, token) {
  const res = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
    method, body: body && JSON.stringify(body),
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) }
  });
  return { status: res.status, body: await res.json() };
}
const register = email => call("POST", "/auth/register", { name: "Test", email, password: "password123" });

test("storage type changes the price", () => {
  const cost = storageType => calculate({ storage: 100, storageType }).breakdown.storage;
  assert.deepEqual([cost("ssd"), cost("balanced"), cost("hdd")], [8, 6.5, 4.5]);
});

test("bad input falls back to safe values", () => {
  const result = calculate({ provider: "__proto__", instance: "constructor", hours: "abc" });
  assert.equal(result.provider, "aws");
  assert.equal(result.hours, 730);
});

test("estimates need a signed-in user", async () => {
  assert.equal((await call("GET", "/estimates")).status, 401);
  assert.equal((await call("GET", "/summary", null, "forged")).status, 401);
});

test("users only see and delete their own estimates", async () => {
  const a = (await register("a@example.com")).body.token;
  const b = (await register("b@example.com")).body.token;
  const saved = (await call("POST", "/estimates", { name: "Mine", provider: "aws" }, a)).body;
  assert.equal((await call("GET", "/estimates", null, b)).body.length, 0);
  assert.equal((await call("DELETE", `/estimates/${saved.id}`, null, b)).status, 404);
  assert.equal((await call("DELETE", "/estimates", null, b)).body.deleted, 0);
  assert.equal((await call("GET", "/summary", null, a)).body.count, 1);
  assert.equal((await call("DELETE", `/estimates/${saved.id}`, null, a)).status, 200);
});

test("login checks the password and duplicate emails are refused", async () => {
  await register("c@example.com");
  assert.equal((await register("c@example.com")).status, 409);
  assert.equal((await call("POST", "/auth/login", { email: "c@example.com", password: "wrong-password" })).status, 401);
  assert.equal((await call("POST", "/auth/login", { email: "C@example.com", password: "password123" })).status, 200);
});
