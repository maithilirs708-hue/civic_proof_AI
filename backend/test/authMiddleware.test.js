const test = require("node:test");
const assert = require("node:assert/strict");
const {
  requireAuthenticated,
  requireComplaintAccess,
  requireRole,
  requireSameOriginForWrites,
} = require("../src/middleware/auth");
const Complaint = require("../src/models/Complaint");

function invoke(middleware, req) {
  let nextError = null;
  middleware(req, {}, (error) => {
    nextError = error || null;
  });
  return nextError;
}

test("role guard requires an authenticated user with the exact role in every environment", () => {
  const previousNodeEnv = process.env.NODE_ENV;
  try {
    const officerGuard = requireRole("Officer");
    for (const nodeEnv of ["development", "production"]) {
      process.env.NODE_ENV = nodeEnv;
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
    }
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
  }
});

test("complaint access permits only its citizen owner or an officer", async () => {
  const previousNodeEnv = process.env.NODE_ENV;
  const previousFindById = Complaint.findById;
  process.env.NODE_ENV = "development";
  Complaint.findById = () => ({
    select() {
      return this;
    },
    lean: async () => ({ reporterUserId: "citizen-owner" }),
  });
  const invokeAsync = async (req) => {
    let nextError = null;
    await requireComplaintAccess(req, {}, (error) => {
      nextError = error || null;
    });
    return nextError;
  };
  try {
    const ownerError = await invokeAsync({
      params: { id: "complaint-id" },
      auth: { user: { id: "citizen-owner", role: "Citizen" } },
    });
    assert.equal(ownerError, null);

    const otherCitizenError = await invokeAsync({
      params: { id: "complaint-id" },
      auth: { user: { id: "other-citizen", role: "Citizen" } },
    });
    assert.equal(otherCitizenError.status, 404);
    assert.equal(otherCitizenError.code, "COMPLAINT_NOT_FOUND");

    const officerError = await invokeAsync({
      params: { id: "complaint-id" },
      auth: { user: { id: "officer-id", role: "Officer" } },
    });
    assert.equal(officerError, null);
  } finally {
    Complaint.findById = previousFindById;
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
