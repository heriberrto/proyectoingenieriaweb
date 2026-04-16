import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import connection from "../config/basededatos.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

router.get("/registro-controles",(req,res) =>{
    res.sendFile(path.join(__dirname,"../../views/creacioncontroles.html"));
});

router.post("/registro-controles",(req,res)=>{
    try{
        const{codigo_control,nombre_control,descripcion_control} = req.body;

        if(!codigo_control||!nombre_control||!descripcion_control){
            return res.send("todos los campos son obligatorios");
        }

        connection.query(
            "INSERT INTO controles_iso (codigo_control,nombre_control,descripcion) VALUES (?,?,?)",
            [codigo_control,nombre_control,descripcion_control],
            (err, resultRegistroControl)=>{
                if(err){
                    console.error(err)
                    return res.status(500).send("Error al registrar el control")
                }

                return res.status(201).json({
                    mensaje: "control registrado correctamente",
                    idControl: resultRegistroControl.insertId
                })

                
            }
        )
    }catch(error){
        console.error(error);
        res.status(500).send("Error al realizar el registrar el control");
    }
});

router.get("/lista-controles", (req, res) => {
    connection.query(
        "SELECT * FROM controles_iso",
        (err, resultados) => {
            if (err) {
                console.error(err);
                return res.status(500).send("Error al obtener controles");
            }

            res.json(resultados);
        }
    );
});

export default router