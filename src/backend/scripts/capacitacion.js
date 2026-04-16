import express from "express";
import connection from "../config/basededatos.js";

const router = express.Router();

// CREAR
router.post("/registro-capacitacion", (req, res) => {
    const { titulo, descripcion, fecha, responsable } = req.body;

    connection.query(
        "INSERT INTO capacitaciones (titulo, descripcion, fecha, responsable) VALUES (?,?,?,?)",
        [titulo, descripcion, fecha, responsable],
        (err) => {
            if (err) return res.status(500).send(err);
            res.json({ mensaje: "OK" });
        }
    );
});

// LISTAR
router.get("/lista-capacitaciones", (req, res) => {
    connection.query(
        "SELECT * FROM capacitaciones ORDER BY fecha DESC",
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.json(result);
        }
    );
});

export default router;