import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import session from "express-session"
import authRoutes from "./src/backend/routes/authroutes.js";
import reportes from "./src/backend/scripts/reportes_api.js";
import evidenciasRoutes from "./src/backend/scripts/evidencias.js";
import empresasRoutes from "./src/backend/scripts/empresas.js";
import registroControles from "./src/backend/scripts/gestion-controles.js";
import evaluacionRoutes from "./src/backend/scripts/evaluacion.js";
import progresoControles from "./src/backend/scripts/progreso-control.js";
import capacitacionRoutes from "./src/backend/scripts/capacitacion.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: "secreto_super_seguro",
  resave: false,
  saveUninitialized: false
}));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, "src/public")));

app.use(express.static(path.join(__dirname, "src/views")));

app.use("/",authRoutes)
app.use("/", reportes);
app.use("/", evidenciasRoutes);
app.use("/", empresasRoutes);
app.use("/",registroControles);
app.use("/", progresoControles);
app.use("/",evaluacionRoutes);
app.use("/", capacitacionRoutes);

function verificarRol(...rolesPermitidos) {
    return (req, res, next) => {

        if (!req.session.usuario) {
            return res.redirect("/login");
        }

        const rol = req.session.usuario.rol;

        if (!rolesPermitidos.includes(rol)) {
            return res.status(403).send("⛔ Acceso denegado");
        }

        next();
    };
}

// Ruta principal
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "src/views/login.html"));
});

app.get("/dashboard", verificarRol("usuario","admin", "auditor", "implementador", "capacitador"), (req, res) => {
  if (!req.session.usuario) {
    return res.redirect("/login");
  }
  res.sendFile(path.join(__dirname, "src/views/dashboard.html"));
});

app.get("/empresas", verificarRol("usuario","admin", "auditor", "implementador", "capacitador"), (req, res) => {
  if (!req.session.usuario) {
    return res.redirect("/login");
  }
  res.sendFile(path.join(__dirname, "src/views/empresas.html"));
});

app.get("/controles", verificarRol("usuario","admin", "auditor", "implementador", "capacitador"), (req, res) => {
  if (!req.session.usuario) {
    return res.redirect("/login");
  }
  res.sendFile(path.join(__dirname, "src/views/controles.html"));
});

app.get("/registro", verificarRol("usuario","admin", "auditor", "implementador", "capacitador"), (req,res) =>{
  res.sendFile(path.join(__dirname,"src/views/registro.html"))
});

app.get("/registro-controles", verificarRol("usuario","admin", "auditor", "implementador", "capacitador"),(req,res) =>{
  res.sendFile(path.join(__dirname,"src/views/creacioncontroles.html"))
});

app.get("/evaluacion-controles", verificarRol("usuario","admin", "auditor", "implementador", "capacitador"),(req, res) => {
  if (!req.session.usuario) {
    return res.redirect("/login");
  }
  res.sendFile(path.join(__dirname, "src/views/evaluacion-controles.html"));
});

app.get("/evidencias", verificarRol("usuario","admin", "auditor", "implementador", "capacitador"), (req, res) => {
  if (!req.session.usuario) {
    return res.redirect("/login");
  }
  res.sendFile(path.join(__dirname, "src/views/evidencias.html"));
});

app.get("/reportes", verificarRol("usuario","admin", "auditor", "implementador", "capacitador"), (req, res) => {
  if (!req.session.usuario) {
    return res.redirect("/login");
  }
  res.sendFile(path.join(__dirname, "src/views/reportes.html"));
});

app.get("/capacitacion", verificarRol("usuario","admin", "auditor", "implementador", "capacitador"), (req,res)=>{
  if(!req.session.usuario){
    return res.redirect("/login");
  }
  res.sendFile(path.join(__dirname, "src/views/capacitacion.html"));
})

app.get("/configuracion", verificarRol("usuario","admin", "auditor", "implementador", "capacitador"), (req,res)=>{
  if (!req.session.usuario) {
    return res.redirect("/login");
  }
  res.sendFile(path.join(__dirname, "src/views/configuracion.html"));
})


app.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000");
});