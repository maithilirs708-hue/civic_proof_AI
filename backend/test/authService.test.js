const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("../src/models/User");
const { hashPassword } = require("../src/services/authService");
const { parse } = require("../src/validators/parse");
const { registerSchema } = require("../src/validators/authValidators");

test("citizen registration normalizes email and requires a strong password", () => {
  const parsed = parse(registerSchema, {
    email: "  Citizen@Example.test ",
    password: "a-long-synthetic-password",
  });
  assert.equal(parsed.email, "citizen@example.test");
  assert.throws(() =>
    parse(registerSchema, {
      email: "citizen@example.test",
      password: "short",
    })
  );
});

test("account password hashing stores only a salt and derived hash", async () => {
  const password = "another-long-synthetic-password";
  const credentials = await hashPassword(password);
  assert.match(credentials.salt, /^[a-f0-9]{32}$/);
  assert.match(credentials.hash, /^[a-f0-9]{128}$/);
  assert.notEqual(credentials.hash, password);
  assert.equal(User.schema.path("password"), undefined);
  assert.ok(User.schema.path("passwordHash"));
});
