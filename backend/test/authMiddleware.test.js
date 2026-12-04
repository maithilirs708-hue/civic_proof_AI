const test = require("node:test");
const assert = require("node:assert/strict");
const {
  requireAuthenticated,
  requireRole,
  requireSameOriginForWrites,
} = require("../src/middleware/auth");

function invoke(middleware, req) {
  let nextError = null;
  middleware(req, {}, (error) => {
    nextError = error || null;
  });
  return nextError;
}

test("production role guard requires an authenticated user with the exact role", () => {
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    const officerGuard = requireRole("Officer");
    const missingUserError = invoke(officerGuard, {});
    assert.equal(missingUserError.status, 401);
    assert.equal(missingUserError.code, "AUTHENTICATION_REQUIRED");

    const citizenError = invoke(officerGuard, { auth: { user: { role: "Citizen" } } });
    assert.equal(citizenError.status, 403);
    assert.equal(citizenError.code, "FORBIDDEN");
    assert.equal(invoke(officerGuard, { auth: { user: { role: "Officer" } } }), null);

    const authenticationError = invoke(requireAuthenticated, {});
    assert.equal(authenticationError.status, 401);
    assert.equal(invoke(requireAuthenticated, { auth: { user: { role: "Citizen" } } }), null);
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
  }
});

test("authenticated production writes require the configured same origin", () => {
  const previousNodeEnv = process.env.NODE_ENV;
  const previousClientOrigin = process.env.CLIENT_ORIGIN;
  process.env.NODE_ENV = "production";
  process.env.CLIENT_ORIGIN = "https://civicproof.example";
  const req = {
    auth: { user: { id: "citizen-id", role: "Citizen" } },
    method: "POST",
    get: (name) => (name === "origin" ? "https://attacker.example" : undefined),
  };
  try {
    const denied = invoke(requireSameOriginForWrites, req);
    assert.equal(denied.status, 403);
    assert.equal(denied.code, "ORIGIN_NOT_ALLOWED");

    req.get = (name) => (name === "origin" ? "https://civicproof.example" : undefined);
    assert.equal(invoke(requireSameOriginForWrites, req), null);
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
    if (previousClientOrigin === undefined) delete process.env.CLIENT_ORIGIN;
    else process.env.CLIENT_ORIGIN = previousClientOrigin;
  }
});
