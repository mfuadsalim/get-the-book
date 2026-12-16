require("dotenv").config();

module.exports = {
  port: Number(process.env.PORT || 3000),
  databaseUrl:
    process.env.DATABASE_URL ||
    "postgresql://postgres:postgres@localhost:5432/get_the_book",
  dbSsl: process.env.DB_SSL === "true",
  jwtSecret: process.env.JWT_SECRET || "get-the-book-soa-secret-key-2026",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",
  maxFileSizeBytes: 5 * 1024 * 1024, // 5 MB
};
