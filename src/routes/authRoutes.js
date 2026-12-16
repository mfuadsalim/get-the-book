const express = require("express");
const identityAuthorizationService = require("../services/identityAuthorizationService");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

// POST /api/v1/auth/register — Sign Up akun pengguna baru
router.post("/register", async (req, res, next) => {
  try {
    const data = await identityAuthorizationService.register({
      fullName: req.body?.fullName ?? req.body?.name,
      username: req.body?.username,
      email: req.body?.email,
      password: req.body?.password,
    });
    res.status(201).json({
      success: true,
      message: "Registrasi akun berhasil.",
      data,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/auth/login — Sign In pengguna biasa
router.post("/login", async (req, res, next) => {
  try {
    const identifier = req.body?.identifier ?? req.body?.username ?? req.body?.email;
    const password = req.body?.password;
    const data = await identityAuthorizationService.login(identifier, password);
    res.status(200).json({
      success: true,
      message: "Login berhasil.",
      data,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/auth/admin/login — Sign In khusus Admin (/admin)
router.post("/admin/login", async (req, res, next) => {
  try {
    const identifier = req.body?.identifier ?? req.body?.username ?? req.body?.email;
    const password = req.body?.password;
    const data = await identityAuthorizationService.adminLogin(identifier, password);
    res.status(200).json({
      success: true,
      message: "Login Admin berhasil.",
      data,
    });
  } catch (err) {
    next(err);
  }
});

// Endpoint #1: GET /api/v1/auth/session — Verify Session
router.get("/session", requireAuth, (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      authenticated: req.session.authenticated,
      userId: req.session.userId,
      role: req.session.role,
    },
  });
});

module.exports = router;
