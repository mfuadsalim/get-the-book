const express = require("express");
const profileService = require("../services/profileService");
const membershipApplicationService = require("../services/membershipApplicationService");
const notificationService = require("../services/notificationService");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

// Endpoint #2: GET /api/v1/me/profile — ProfileService
router.get("/profile", requireAuth, async (req, res, next) => {
  try {
    const data = await profileService.getProfile(req.session.userId);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// Endpoint #3: GET /api/v1/me/membership/status — ProfileService
router.get("/membership/status", requireAuth, async (req, res, next) => {
  try {
    const data = await profileService.getMembershipStatus(req.session.userId);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// Endpoint #9: GET /api/v1/me/membership/applications/latest — MembershipApplicationService
router.get("/membership/applications/latest", requireAuth, async (req, res, next) => {
  try {
    const data = await membershipApplicationService.getLatestApplication(req.session.userId);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/me/membership — Batalkan verifikasi PENDING / Hapus membership ACTIVE (UI Tugas 9)
router.delete("/membership", requireAuth, async (req, res, next) => {
  try {
    const data = await membershipApplicationService.cancelOrDeleteMembership(req.session.userId);
    res.status(200).json({
      success: true,
      message: "Status membership berhasil diperbarui menjadi tidak aktif.",
      data,
    });
  } catch (err) {
    next(err);
  }
});

// Endpoint #13: GET /api/v1/me/notifications — NotificationService
router.get("/notifications", requireAuth, async (req, res, next) => {
  try {
    const data = await notificationService.getUserNotifications(req.session.userId);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
