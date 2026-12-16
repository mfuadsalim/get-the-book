const identityAuthorizationService = require("../services/identityAuthorizationService");

function extractBearerToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  if (req.query && typeof req.query.token === "string" && req.query.token.trim()) {
    return req.query.token.trim();
  }
  return "";
}

async function requireAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    const session = await identityAuthorizationService.verifySession(token);
    req.session = session;
    next();
  } catch (err) {
    next(err);
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    try {
      identityAuthorizationService.authorizeRole(req.session, roles);
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = {
  requireAuth,
  requireRole,
};
