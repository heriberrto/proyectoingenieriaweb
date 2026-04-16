import express from "express";
import connection from "../config/basededatos.js";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

router.put("/actualizar-progreso/:id", (req, res) => {
    const { id } = req.params;
    const { porcentaje } = req.body;

    let estado = "No implementado";

    if (porcentaje == 100) estado = "Implementado";
    else if (porcentaje > 0) estado = "En proceso";

    // Validación
    if (porcentaje === undefined) {
        return res.status(400).send("El porcentaje es obligatorio");
    }

    if (porcentaje < 0 || porcentaje > 100) {
        return res.status(400).send("Porcentaje inválido (0 - 100)");
    }

    connection.query(
        "UPDATE evaluacion_control SET porcentaje = ?, estado = ? WHERE id_control = ?",
        [porcentaje, estado, id],
        (err, resultado) => {
            if (err) {
                console.error(err);
                return res.status(500).send("Error al actualizar el progreso");
            }

            // Si no encontró el id
            if (resultado.affectedRows === 0) {
                return res.status(404).send("Evaluación no encontrada");
            }

            return res.json({
                mensaje: "Progreso actualizado correctamente",
                idEvaluacion: id,
                nuevoPorcentaje: porcentaje
            });
        }
    );
});

export default router

