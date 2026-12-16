const express = require("express");
const membershipValidationService = require("../services/membershipValidationService");
const membershipDocumentService = require("../services/membershipDocumentService");
const membershipApplicationService = require("../services/membershipApplicationService");
const { requireAuth } = require("../middleware/authMiddleware");
const { uploadKtp, uploadSelfieKtp } = require("../middleware/uploadMiddleware");

const router = express.Router();

// Endpoint #4: POST /api/v1/membership/validation/identity — MembershipValidationService
router.post("/validation/identity", requireAuth, (req, res, next) => {
  try {
    const result = membershipValidationService.validateIdentityData(req.body);
    res.status(200).json({
      success: true,
      message: "Data identitas valid.",
      data: result,
    });
  } catch (err) {
    next(err);
  }
});

// Endpoint #5: POST /api/v1/membership/documents/ktp — MembershipDocumentService
router.post("/documents/ktp", requireAuth, uploadKtp, async (req, res, next) => {
  try {
    const data = await membershipDocumentService.saveDocumentMetadata(
      req.session.userId,
      "KTP",
      req.file
    );
    res.status(201).json({
      success: true,
      message: "Foto KTP berhasil diunggah.",
      data,
    });
  } catch (err) {
    next(err);
  }
});

// Endpoint #6: POST /api/v1/membership/documents/selfie-ktp — MembershipDocumentService
router.post("/documents/selfie-ktp", requireAuth, uploadSelfieKtp, async (req, res, next) => {
  try {
    const data = await membershipDocumentService.saveDocumentMetadata(
      req.session.userId,
      "SELFIE_KTP",
      req.file
    );
    res.status(201).json({
      success: true,
      message: "Foto verifikasi berhasil diunggah.",
      data,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/membership/documents/:documentId/file — akses file gambar aman untuk pratinjau
router.get("/documents/:documentId/file", requireAuth, async (req, res, next) => {
  try {
    const fileInfo = await membershipDocumentService.getAuthorizedDocumentFile(
      req.params.documentId,
      req.session
    );
    res.type(fileInfo.mimeType);
    res.sendFile(fileInfo.absolutePath);
  } catch (err) {
    next(err);
  }
});

// Endpoint #7: POST /api/v1/membership/validation/submission — MembershipValidationService
router.post("/validation/submission", requireAuth, async (req, res, next) => {
  try {
    const result = await membershipValidationService.validateSubmission(
      req.session.userId,
      req.body
    );
    res.status(200).json({
      success: true,
      message: "Seluruh persyaratan pengajuan terpenuhi.",
      data: { valid: result.valid },
    });
  } catch (err) {
    next(err);
  }
});

// Endpoint #8: POST /api/v1/membership/applications — MembershipApplicationService (Orchestrator)
router.post("/applications", requireAuth, async (req, res, next) => {
  try {
    const data = await membershipApplicationService.createApplication(
      req.session.userId,
      req.body
    );
    res.status(201).json({
      success: true,
      message: "Pengajuan membership berhasil dikirim.",
      data,
    });
  } catch (err) {
    next(err);
  }
});

// Endpoint #10: GET /api/v1/membership/applications/:applicationId — MembershipApplicationService
router.get("/applications/:applicationId", requireAuth, async (req, res, next) => {
  try {
    const data = await membershipApplicationService.getApplicationDetail(
      req.params.applicationId,
      req.session
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
