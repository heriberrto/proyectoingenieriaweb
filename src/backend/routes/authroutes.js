import express from "express";
import bcrypt from "bcrypt";
import path from "path";
import { fileURLToPath } from "url";
import connection from "../config/basededatos.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


router.get("/login", (req, res) =>{
    res.sendFile(path.join(__dirname,"../../views/login.html"));
});

router.get("/registro",(req,res) =>{
    res.sendFile(path.join(__dirname,"../../views/registro.html"));
});


router.post("/registro",async(req,res)=>{
    try{
        const{empresa, descripcion, nombre, apellido, email, password, role} = req.body;

        if(!empresa||!descripcion||!nombre||!apellido||!email||!password||!role){
            return res.send("todos los campos son obligatorios")
        }

        connection.query(
            "SELECT * FROM usuarios WHERE correo = ?",
            [email],
            async(err,results) =>{
                if(err){
                    console.error(err);
                    return res.status(500).send("Error al consultar el usuario")
                }
                if(results.length > 0){
                    return res.send("el correo ya esta registrado");
                }

                const passwordHash = await bcrypt.hash(password,10);

                connection.query(
                    "INSERT INTO usuarios (nombre,apellido,correo,password,rol) VALUES(?,?,?,?,?)",
                    [nombre,apellido,email,passwordHash,role],
                    (err, resultUsuario)=>{
                        if(err){
                            console.error(err)
                            return res.status(500).send("Error al registrar el usuario")
                        }

                        const idUsuario = resultUsuario.insertId;

                        connection.query(
                            "INSERT INTO empresa (nombre_empresa, descripcion) VALUES(?,?)",
                            [empresa,descripcion],
                            (err,resultEmpresa)=>{
                                if(err){
                                    console.err(err)
                                    return res.status(500).send("Error al registrar empresa")
                                }

                                const idEmpresa = resultEmpresa.insertId;

                                connection.query(
                                    "INSERT INTO usuario_empresa (id_usuario, id_empresa) VALUES (?,?)",
                                    [idUsuario,idEmpresa],
                                    (err)=>{
                                        if(err){
                                            console.error(err);
                                            return res.send(500).send("Error al relacionar usuario y empresa")
                                        }
                                        res.redirect("/login")
                                    }
                                )
                            }
                        )
                    }
                )
            }
        )
    }catch(error){
        console.error(error);
        res.status(500).send("Error al realizar el registro");
    }
});

router.post("/login", async(req,res)=>{
    const{email,password} = req.body;

    if(!email||!password){
        return res.send("Correo y contraseña son obligatorios");
    }

    connection.query(
        "SELECT * FROM usuarios WHERE correo = ?",
        [email],
        async(err,results)=>{
            if(err){
                console.error(err);
                return res.status(500).send("Error al iniciar sesion");
            }

            if(results.length === 0){
                return res.send("Usuario no encontrado");
            }

            const usuario = results[0];
            const coincide = await bcrypt.compare(password, usuario.password);

            if(!coincide){
                return res.send("Contraseña incorrecta");
            }

            req.session.usuario = {
                id:usuario.id_usuario,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
            };

            res.redirect("/dashboard");
        }
    )
});

router.get("/logout", (req,res)=>{
    req.session.destroy(()=>{
        res.redirect("/login");
    })
});

export default router