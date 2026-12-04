const test = require("node:test");
const assert = require("node:assert/strict");
const { app } = require("../src/app");

test("health endpoint reports database availability without claiming persistence", async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/health`);
  const body = await response.json();
  assert.ok([200, 503].includes(response.status));
  assert.equal(body.data.database, response.status === 200 ? "connected" : "disconnected");
  assert.ok(body.data.timestamp);
});

test("unauthenticated complaint creation is rejected before request validation", async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/complaints`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "missing fields" }),
  });
  const body = await response.json();
  assert.equal(response.status, 401);
  assert.equal(body.error.code, "AUTHENTICATION_REQUIRED");
  assert.equal(body.requestId, response.headers.get("x-request-id"));
});

test("unauthenticated direct upload requests are rejected", async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(`${baseUrl}/api/uploads`, { method: "POST" });
  const body = await response.json();
  assert.equal(response.status, 401);
  assert.equal(body.error.code, "AUTHENTICATION_REQUIRED");
});

test("unauthenticated reverse-geocode requests are rejected", async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(`${baseUrl}/api/location/reverse-geocode?lat=13.0686&lng=74.9936`);
  const body = await response.json();
  assert.equal(response.status, 401);
  assert.equal(body.error.code, "AUTHENTICATION_REQUIRED");
});
