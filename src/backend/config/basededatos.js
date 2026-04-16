import mysql from "mysql2";

const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "12345",
  database: "ingweb"
});

connection.connect((err) => {
  if (err) {
    console.error("Error conectando:", err);
    return;
  }
  console.log("Conectado a la BD");
});

export default connection;