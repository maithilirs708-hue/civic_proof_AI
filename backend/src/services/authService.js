const {
  createHash,
  randomBytes,
  scrypt: scryptCallback,
  timingSafeEqual,
} = require("node:crypto");
const { promisify } = require("node:util");
const User = require("../models/User");
const Session = require("../models/Session");
const { HttpError } = require("../utils/httpError");

const scrypt = promisify(scryptCallback);
const SESSION_LIFETIME_MS = 8 * 60 * 60 * 1000;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function publicUser(user) {
  return {
    id: String(user._id),
    email: user.email,
    role: user.role,
  };
}

async function hashPassword(password, salt = randomBytes(16)) {
  const derived = await scrypt(password, salt, 64, SCRYPT_OPTIONS);
  return { salt: salt.toString("hex"), hash: derived.toString("hex") };
}

async function verifyPassword(password, user) {
  const salt = Buffer.from(user.passwordSalt, "hex");
  const expected = Buffer.from(user.passwordHash, "hex");
  const actual = await scrypt(password, salt, expected.length, SCRYPT_OPTIONS);
  return timingSafeEqual(actual, expected);
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

async function createSession(userId) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
  await Session.create({
    tokenHash: hashToken(token),
    userId,
    expiresAt,
  });
  return { token, expiresAt };
}

async function registerCitizen(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const { salt, hash } = await hashPassword(password);
  try {
    const user = await User.create({
      email: normalizedEmail,
      passwordSalt: salt,
      passwordHash: hash,
      role: "Citizen",
    });
    const session = await createSession(user._id);
    return { user: publicUser(user), ...session };
  } catch (error) {
    if (error.code === 11000) {
      throw new HttpError(409, "ACCOUNT_EXISTS", "An account with this email already exists.");
    }
    throw error;
  }
}

async function login(email, password) {
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await verifyPassword(password, user))) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
  }
  const session = await createSession(user._id);
  return { user: publicUser(user), ...session };
}

async function findSession(token) {
  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  }).lean();
  if (!session) return null;
  const user = await User.findById(session.userId).lean();
  if (!user) return null;
  return { user: publicUser(user), sessionId: String(session._id) };
}

async function revokeSession(token) {
  await Session.deleteOne({ tokenHash: hashToken(token) });
}

module.exports = {
  SESSION_LIFETIME_MS,
  createSession,
  findSession,
  hashPassword,
  login,
  publicUser,
  registerCitizen,
  revokeSession,
};
