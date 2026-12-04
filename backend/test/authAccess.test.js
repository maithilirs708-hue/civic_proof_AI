const test = require("node:test");
const assert = require("node:assert/strict");
const { app } = require("../src/app");

test("private complaint, upload, and officer APIs reject anonymous requests in every environment", async (t) => {
  const previousNodeEnv = process.env.NODE_ENV;
  t.after(() => {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
  });

  for (const nodeEnv of ["development", "production"]) {
    process.env.NODE_ENV = nodeEnv;
    const server = app.listen(0, "127.0.0.1");
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });

    try {
      const origin = `http://127.0.0.1:${server.address().port}`;
      const requests = [
        fetch(`${origin}/api/complaints`),
        fetch(`${origin}/api/complaints`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ title: "Anonymous submission" }),
        }),
        fetch(`${origin}/api/analytics/summary`),
        fetch(`${origin}/api/uploads`, { method: "POST" }),
        fetch(`${origin}/uploads/private.jpg`),
      ];

      for (const response of await Promise.all(requests)) {
        assert.equal(response.status, 401, `${nodeEnv} must reject anonymous requests`);
        const body = await response.json();
        assert.equal(body.error.code, "AUTHENTICATION_REQUIRED");
        assert.ok(body.requestId);
      }

      const expiredSessionResponse = await fetch(`${origin}/api/auth/me`, {
        headers: { cookie: "civicproof_session=invalid-token" },
      });
      assert.equal(expiredSessionResponse.status, 401);
      assert.equal((await expiredSessionResponse.json()).error.code, "SESSION_EXPIRED");
      assert.match(expiredSessionResponse.headers.get("set-cookie"), /Max-Age=0/);
    } finally {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
  }
});
