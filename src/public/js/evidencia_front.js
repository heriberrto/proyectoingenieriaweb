console.log("EVIDENCIAS FRONTEND CARGADO");

// 📤 SUBIR EVIDENCIA
document.getElementById("formEvidencia")?.addEventListener("submit", function(e) {
    e.preventDefault();

    const formData = new FormData(this);

    fetch("/registro-evidencia", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        alert("Evidencia subida correctamente");
        this.reset();
        cargarEvidencias(); // recargar tabla
    })
    .catch(err => {
        console.error(err);
        alert("Error al subir evidencia");
    });
});


// 📋 CARGAR TABLA
function cargarEvidencias() {
    fetch("/lista-evidencias")
    .then(res => res.json())
    .then(data => {

        const tbody = document.getElementById("tabla-evidencias");
        if (!tbody) return;

        tbody.innerHTML = "";

        data.forEach(ev => {
            const fila = `
                <tr>
                    <td>${ev.id_evidencia}</td>
                    <td>${ev.id_evaluacion}</td>
                    <td>${ev.nombre_archivo}</td>
                    <td>
                        <a href="${ev.ruta_archivo}" target="_blank">
                            Ver archivo
                        </a>
                    </td>
                    <td>${new Date(ev.fecha_subida).toLocaleDateString()}</td>
                </tr>
            `;
            tbody.innerHTML += fila;
        });
    })
    .catch(err => console.error(err));
}

// 🚀 cargar al iniciar
document.addEventListener("DOMContentLoaded", cargarEvidencias);