const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const pool = require("./pool");

async function setupDatabase() {
  const schemaPath = path.join(__dirname, "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");

  console.log("[DB Setup] Menjalankan schema.sql ke PostgreSQL...");
  await pool.query(schemaSql);
  console.log("[DB Setup] Seluruh tabel & sequence berhasil dibuat.");

  // Seed akun awal (idempotent — aman dijalankan berulang kali)
  const userPasswordHash = await bcrypt.hash("password123", 10);
  const adminPasswordHash = await bcrypt.hash("admin123", 10);

  await pool.query(
    `INSERT INTO users (id, full_name, username, email, password_hash, role, membership_status)
     VALUES ($1, $2, $3, $4, $5, 'USER', 'INACTIVE')
     ON CONFLICT (id) DO NOTHING`,
    [
      "USR-001",
      "Regina Dwi Aulia",
      "regina22its",
      "reginadwiaulia22@gmail.com",
      userPasswordHash,
    ]
  );

  await pool.query(
    `INSERT INTO users (id, full_name, username, email, password_hash, role, membership_status, joined_at, expires_at)
     VALUES ($1, $2, $3, $4, $5, 'ADMIN', 'ACTIVE', NOW(), NOW() + INTERVAL '1 year')
     ON CONFLICT (id) DO NOTHING`,
    [
      "ADM-001",
      "Admin Perpustakaan",
      "admin",
      "admin@getthebook.id",
      adminPasswordHash,
    ]
  );

  // Notifikasi awal untuk pengguna jika belum ada
  const notifCount = await pool.query(
    "SELECT COUNT(*)::int AS total FROM notifications WHERE user_id = $1",
    ["USR-001"]
  );

  if (notifCount.rows[0].total === 0) {
    const seqRes = await pool.query("SELECT nextval('notification_seq') AS num");
    const notifId = `NOTIF-${String(seqRes.rows[0].num).padStart(3, "0")}`;
    await pool.query(
      `INSERT INTO notifications (id, user_id, title, message)
       VALUES ($1, $2, $3, $4)`,
      [
        notifId,
        "USR-001",
        "Selamat datang di Get The Book",
        "Ajukan membership melalui menu Profil Saya untuk mulai meminjam buku.",
      ]
    );
  }

  console.log("[DB Setup] Seed selesai:");
  console.log("  - Pengguna : regina22its / password123");
  console.log("  - Admin    : admin / admin123");
}

setupDatabase()
  .then(() => pool.end())
  .catch((err) => {
    console.error("[DB Setup Error]", err.message);
    pool.end().finally(() => process.exit(1));
  });
