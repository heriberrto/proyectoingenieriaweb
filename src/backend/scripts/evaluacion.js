import express from "express";
import connection from "../config/basededatos.js";

const router = express.Router();

console.log("ARCHIVO evaluacion.js CARGADO");

router.post("/registro-evaluacion", (req,res)=>{
    try{
        const{
        id_empresa,
        id_control,
        estado,
        responsable,
        fecha_revision,
        observaciones
    } = req.body;

    if (!id_empresa || !id_control || !estado || !responsable || !fecha_revision) {
            return res.status(400).send("Todos los campos son obligatorios");
        }
    const obs = observaciones || "";
    const estadoLimpio = estado.trim();
    connection.query(
        "INSERT INTO evaluacion_control (id_empresa, id_control, estado, responsable, fecha_revision, observaciones) VALUES (?,?,?,?,?,?)",
        [id_empresa,id_control,estado,responsable,fecha_revision,obs],
        (err,result)=>{
            if(err){
                console.error(err);
                return res.status(500).json({
                    error: "Error al registrar la evaluación del control"
                });
            }
            return res.status(201).json({
            mensaje:"Evaluacion correctamente registrada",
            idEvaluacion: result.insertId
            })  
        }
        
    )
    }catch(error){
        console.error(error);
        return res.status(500).json({
            error: "Error interno del servidor"
        });
    }
})

router.get("/api/evaluaciones", (req, res) => {
    connection.query(
        `SELECT
            c.id_control, 
            c.codigo_control,
            c.nombre_control,
            c.descripcion,
            IFNULL(MAX(e.porcentaje), 0) AS porcentaje
        FROM controles_iso c
        LEFT JOIN evaluacion_control e 
            ON c.id_control = e.id_control
        GROUP BY c.id_control`,
        (err, resultados) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    error: "Error al obtener las evaluaciones"
                });
            }

            res.json(resultados);
        }
    );
});

router.get("/api/resumen", (req, res) => {
    connection.query(`
        SELECT 
            COUNT(*) AS total,
            SUM(CASE WHEN porcentaje = 100 THEN 1 ELSE 0 END) AS implementados,
            SUM(CASE WHEN porcentaje > 0 AND porcentaje < 100 THEN 1 ELSE 0 END) AS en_proceso,
            SUM(CASE WHEN porcentaje = 0 OR porcentaje IS NULL THEN 1 ELSE 0 END) AS no_implementados
        FROM (
            SELECT 
                c.id_control,
                IFNULL(MAX(e.porcentaje), 0) AS porcentaje
            FROM controles_iso c
            LEFT JOIN evaluacion_control e 
                ON c.id_control = e.id_control
            GROUP BY c.id_control
        ) AS resumen;
    `, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Error al obtener resumen" });
        }

        res.json(result[0]);
    });
});

export default router

