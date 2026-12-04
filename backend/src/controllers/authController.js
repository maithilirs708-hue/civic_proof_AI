const auth = require("../services/authService");
const { parse } = require("../validators/parse");
const { loginSchema, registerSchema } = require("../validators/authValidators");
const { HttpError } = require("../utils/httpError");
const { COOKIE_NAME } = require("../middleware/auth");

function setSessionCookie(res, token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${Math.floor(auth.SESSION_LIFETIME_MS / 1000)}${secure}`
  );
}

function clearSessionCookie(res) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secure}`
  );
}

async function register(req, res) {
  const input = parse(registerSchema, req.body);
  const result = await auth.registerCitizen(input.email, input.password);
  setSessionCookie(res, result.token);
  res.status(201).json({ data: { user: result.user } });
}

async function login(req, res) {
  const input = parse(loginSchema, req.body);
  const result = await auth.login(input.email, input.password);
  setSessionCookie(res, result.token);
  res.json({ data: { user: result.user } });
}

async function logout(req, res) {
  if (req.sessionToken) await auth.revokeSession(req.sessionToken);
  clearSessionCookie(res);
  res.json({ data: { loggedOut: true } });
}

function me(req, res, next) {
  if (!req.auth) {
    if (req.invalidSession) {
      clearSessionCookie(res);
      next(new HttpError(401, "SESSION_EXPIRED", "Your session expired. Please sign in again."));
      return;
    }
    next(new HttpError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue."));
    return;
  }
  res.json({ data: { user: req.auth.user } });
}

module.exports = { login, logout, me, register };
