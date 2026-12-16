const HttpError = require("../utils/httpError");

function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json(
      Object.assign(
        {
          success: false,
          message: err.message,
        },
        err.extra || {}
      )
    );
  }

  console.error("[Unhandled Server Error]", err);
  return res.status(500).json({
    success: false,
    message: "Terjadi kegagalan internal server atau database.",
  });
}

module.exports = errorHandler;
