import express from "express";
import connection from "../config/basededatos.js";
import multer from "multer";

const router = express.Router();


// ===============================
// 📦 CONFIGURAR MULTER
// ===============================
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "src/public/uploads");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });


// ===============================
// 🚀 REGISTRAR EVIDENCIA (SUBIR ARCHIVO)
// ===============================
router.post("/registro-evidencia", upload.single("archivo"), (req, res) => {
    try {
        const { id_evaluacion } = req.body;

        // ✅ VALIDACIÓN
        if (!id_evaluacion || !req.file) {
            return res.status(400).send("Todos los campos son obligatorios");
        }

        // 📁 DATOS DEL ARCHIVO
        const nombre_archivo = req.file.originalname;
        const ruta_archivo = "/uploads/" + req.file.filename;

        // 💾 GUARDAR EN BD
        connection.query(
            "INSERT INTO evidencias (id_evaluacion, nombre_archivo, ruta_archivo, fecha_subida) VALUES (?,?,?,NOW())",
            [id_evaluacion, nombre_archivo, ruta_archivo],
            (err, resultado) => {

                if (err) {
                    console.error(err);

                    // ⚠️ FK error (evaluación no existe)
                    if (err.code === "ER_NO_REFERENCED_ROW_2") {
                        return res.status(400).send("La evaluación no existe");
                    }

                    return res.status(500).send("Error al guardar evidencia");
                }

                return res.status(201).json({
                    mensaje: "Evidencia subida correctamente",
                    idEvidencia: resultado.insertId
                });
            }
        );

    } catch (error) {
        console.error(error);
        return res.status(500).send("Error en el servidor");
    }
});


// ===============================
// 📋 LISTAR EVIDENCIAS
// ===============================
router.get("/lista-evidencias", (req, res) => {
    connection.query(
        "SELECT * FROM evidencias ORDER BY fecha_subida DESC",
        (err, resultados) => {

            if (err) {
                console.error(err);
                return res.status(500).send("Error al obtener evidencias");
            }

            res.json(resultados);
        }
    );
});


export default router;