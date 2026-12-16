const express = require("express");
const membershipVerificationService = require("../services/membershipVerificationService");
const { requireAuth, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

// Endpoint #11: GET /api/v1/admin/membership/applications?status=PENDING
router.get(
  "/membership/applications",
  requireAuth,
  requireRole("ADMIN"),
  async (req, res, next) => {
    try {
      const data = await membershipVerificationService.getApplications({
        status: req.query.status,
        page: req.query.page,
        limit: req.query.limit,
      });
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

// Endpoint #12: PATCH /api/v1/admin/membership/applications/:applicationId/verification
router.patch(
  "/membership/applications/:applicationId/verification",
  requireAuth,
  requireRole("ADMIN"),
  async (req, res, next) => {
    try {
      const data = await membershipVerificationService.verifyApplication(
        req.params.applicationId,
        req.session.userId,
        req.body?.decision,
        req.body?.note
      );
      res.status(200).json({
        success: true,
        message: "Hasil verifikasi berhasil disimpan.",
        data,
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
