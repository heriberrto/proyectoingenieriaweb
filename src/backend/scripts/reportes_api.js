import express from "express";
import connection from "../config/basededatos.js";
import Exceljs from "exceljs";

const router = express.Router();

router.get("/api/reportes", (req, res) => {

    const { tipo, empresa, descripcion, responsable, observaciones } = req.query;

    let query = `
        SELECT 
            c.codigo_control,
            c.nombre_control,
            c.descripcion,
            IFNULL(MAX(e.porcentaje), 0) AS porcentaje
        FROM controles_iso c
        LEFT JOIN evaluacion_control e 
            ON c.id_control = e.id_control
        WHERE 1=1
    `;

    let params = [];

    // FILTROS
    if (tipo === "implementados") {
        query += " AND e.porcentaje = 100";
    } else if (tipo === "proceso") {
        query += " AND e.porcentaje > 0 AND e.porcentaje < 100";
    } else if (tipo === "no") {
        query += " AND (e.porcentaje = 0 OR e.porcentaje IS NULL)";
    }

    if (empresa) {
        query += " AND e.id_empresa = ?";
        params.push(empresa);
    }

    if (descripcion) {
        query += " AND c.descripcion LIKE ?";
        params.push(`%${descripcion}%`);
    }

    // ✅ GROUP BY al final
    query += " GROUP BY c.id_control";

    connection.query(query, params, async (err, resultados) => {

        if (err) {
            console.error(err);
            return res.status(500).send("Error");
        }

        // ✅ CREAR workbook primero
        const ExcelJS = (await import("exceljs")).default;
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Reporte");

        // ✅ ENCABEZADO DEL REPORTE (FORMULARIO)
        worksheet.addRow(["REPORTE DE CONTROLES ISO 27001"]);
        worksheet.addRow([]);

        worksheet.addRow(["Tipo:", tipo || "Todos"]);
        worksheet.addRow(["Empresa:", empresa || "Todas"]);
        worksheet.addRow(["Descripción:", descripcion || "N/A"]);
        worksheet.addRow(["Responsable:", responsable || "N/A"]);
        worksheet.addRow(["Observaciones:", observaciones || "N/A"]);

        const fecha = new Date().toISOString().slice(0,10); // ✅ SOLO ESTE
        worksheet.addRow(["Fecha:", fecha]);

        worksheet.addRow([]);

        // ✅ TABLA
        worksheet.columns = [
            { header: "Código", key: "codigo_control", width: 15 },
            { header: "Nombre", key: "nombre_control", width: 30 },
            { header: "Descripción", key: "descripcion", width: 40 },
            { header: "Porcentaje", key: "porcentaje", width: 15 }
        ];

        resultados.forEach(row => worksheet.addRow(row));

        // ✅ HEADERS
        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename=reporte_${tipo || "todos"}_${fecha}.xlsx`
        );

        await workbook.xlsx.write(res);
        res.end();
    });
});

export default router;