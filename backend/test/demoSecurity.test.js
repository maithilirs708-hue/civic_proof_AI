const test = require("node:test");
const assert = require("node:assert/strict");
const { app } = require("../src/app");
const {
  disableUnauthenticatedDemoRouteInProduction,
} = require("../src/middleware/demoSecurity");

test("unauthenticated demo operations are disabled in production", async (t) => {
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";

  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  t.after(async () => {
    if (previousNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = previousNodeEnv;
    }
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  const address = server.address();
  const origin = `http://127.0.0.1:${address.port}`;
  const protectedRequests = [
    fetch(`${origin}/api/complaints`),
    fetch(`${origin}/api/complaints/demo-id`),
    fetch(`${origin}/api/complaints/demo-id/resolution`),
    fetch(`${origin}/api/complaints/demo-id/review`, { method: "PATCH" }),
    fetch(`${origin}/api/complaints/demo-id/status`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "Resolved" }),
    }),
    fetch(`${origin}/api/complaints/demo-id/verify`, { method: "POST" }),
    fetch(`${origin}/api/analyses/demo-analysis/review`, { method: "PATCH" }),
    fetch(`${origin}/api/uploads`, { method: "POST" }),
    fetch(`${origin}/api/notifications`),
    fetch(`${origin}/uploads/private.jpg`),
  ];

  for (const response of await Promise.all(protectedRequests)) {
    assert.equal(response.status, 503);
    const body = await response.json();
    assert.equal(body.error.code, "AUTHENTICATION_NOT_CONFIGURED");
    assert.ok(body.requestId);
  }
});

test("unauthenticated demo operations remain available outside production", () => {
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "development";
  let nextCalled = false;
  let statusCode = null;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json() {
      return this;
    },
  };

  try {
    disableUnauthenticatedDemoRouteInProduction(
      { requestId: "test-request" },
      response,
      () => {
        nextCalled = true;
      }
    );
    assert.equal(nextCalled, true);
    assert.equal(statusCode, null);
  } finally {
    if (previousNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = previousNodeEnv;
    }
  }
});
