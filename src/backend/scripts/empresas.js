import express from "express";
import connection from "../config/basededatos.js";

const router = express.Router();


router.post("/registrar-empresas", (req,res)=>{
    try{

    }catch{

    }
})

// 📋 LISTAR EMPRESAS
router.get("/lista-empresas", (req, res) => {
    connection.query(
        "SELECT * FROM empresa",
        (err, resultados) => {
            if (err) {
                console.error(err);
                return res.status(500).send("Error al obtener empresas");
            }

            res.json(resultados);
        }
    );
});

export default router;