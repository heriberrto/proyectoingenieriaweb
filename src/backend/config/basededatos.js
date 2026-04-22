import mysql from "mysql2";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "db",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "12345",
  database: process.env.DB_NAME || "ingweb",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Verificar conexión (sin romper la app)
pool.getConnection((err, connection) => {
  if (err) {
    console.error("Error conectando a la BD:", err.message);
    return;
  }
  console.log("Conectado a MySQL 🚀");
  connection.release();
});

export default pool;