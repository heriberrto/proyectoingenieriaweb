console.log("SCRIPT CARGADO");

document.addEventListener("DOMContentLoaded", () => {

    if (document.getElementById("grafica")) {
        cargarDashboard();
        cargarResumen();
    }

    if (document.getElementById("tabla-controles")) {
        cargarControles();
    }

    if (document.getElementById("tabla-empresas")) {
    cargarEmpresas();
}
});


function crearReporte(){
    window.open("/api/reportes", "_blank");
    alert("Generando reporte...");
}



function irARegistro() {
    window.location.href = "/registro-controles";
}

document.getElementById("formReporte")?.addEventListener("submit", function(e) {
    e.preventDefault();

    const formData = new FormData(this);

    const tipo = formData.get("tipo");
    const empresa = formData.get("empresa");
    const descripcion = formData.get("descripcion");
    const responsable = formData.get("responsable");
    const observaciones = formData.get("observaciones");

    // construir URL con parámetros
    let url = `/api/reportes?tipo=${tipo}`;

    if (empresa) {
        url += `&empresa=${empresa}`;
    }

    if (descripcion) {
        url += `&descripcion=${encodeURIComponent(descripcion)}`;
    }
    if (responsable) url += `&responsable=${encodeURIComponent(responsable)}`;
    if (observaciones) url += `&observaciones=${encodeURIComponent(observaciones)}`;

    // abrir descarga
    window.open(url, "_blank");
});


function cargarDashboard() {

    const ctx = document.getElementById('grafica');

    let grafica = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Implementados', 'En proceso', 'No implementados'],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: ['#2ecc71', '#f1c40f', '#e74c3c']
            }]
        }
    });

    fetch("/api/evaluaciones")
    .then(res => res.json())
    .then(data => {

        //const tbody = document.querySelector("tbody");
        const tbody = document.getElementById("tabla-controles");
        tbody.innerHTML = "";

        let implementados = 0;
        let enProceso = 0;
        let noImplementados = 0;

        data.forEach(control => {

            // 👉 Color dinámico
            let color = "#e74c3c"; // rojo
            if (control.porcentaje > 70) color = "#2ecc71"; // verde
            else if (control.porcentaje > 30) color = "#f1c40f"; // amarillo

            // 👉 TABLA
            const fila = `
            <tr>
                <td>${control.codigo_control}</td>
                <td>${control.nombre_control}</td>
                <td>${control.descripcion}</td>

                <td>
                    <div class="progress-bar">
                        <div class="progress" style="width:${control.porcentaje}%; background:${color};">
                            ${control.porcentaje}%
                        </div>
                    </div>
                </td>

                <td>
                    <input 
                        type="number" 
                        id="prog-${control.id_control}" 
                        min="0" 
                        max="100" 
                        placeholder="%" 
                        style="width:60px;"
                    >
                    <button onclick="actualizarProgreso(${control.id_control})">
                        Guardar
                    </button>
                </td>
            </tr>
            `;
            tbody.innerHTML += fila;

            // 👉 GRÁFICA
            if (control.porcentaje === 100) implementados++;
            else if (control.porcentaje > 0) enProceso++;
            else noImplementados++;
        });

        // 👉 actualizar gráfica
        grafica.data.datasets[0].data = [
            implementados,
            enProceso,
            noImplementados
        ];

        grafica.update();
    })
    .catch(err => console.error("Error:", err));
}


function cargarControles() {
    fetch("/api/evaluaciones")
    .then(res => res.json())
    .then(data => {

        //const tbody = document.querySelector("tbody");
        const tbody = document.getElementById("tabla-controles");
        tbody.innerHTML = "";

        let implementados = 0;
        let enProceso = 0;
        let noImplementados = 0;

        data.forEach(control => {

            // 👉 Color dinámico
            let color = "#e74c3c"; // rojo
            if (control.porcentaje > 70) color = "#2ecc71"; // verde
            else if (control.porcentaje > 30) color = "#f1c40f"; // amarillo

            // 👉 TABLA
            const fila = `
            <tr>
                <td>${control.codigo_control}</td>
                <td>${control.nombre_control}</td>
                <td>${control.descripcion}</td>

                <td>
                    <div class="progress-bar">
                        <div class="progress" style="width:${control.porcentaje}%; background:${color};">
                            ${control.porcentaje}%
                        </div>
                    </div>
                </td>

                <td>
                    <input 
                        type="number" 
                        id="prog-${control.id_control}" 
                        min="0" 
                        max="100" 
                        placeholder="%" 
                        style="width:60px;"
                    >
                    <button onclick="actualizarProgreso(${control.id_control})">
                        Guardar
                    </button>
                </td>
            </tr>
            `;
            tbody.innerHTML += fila;

            // 👉 GRÁFICA
            if (control.porcentaje === 100) implementados++;
            else if (control.porcentaje > 0) enProceso++;
            else noImplementados++;
        });

        // 👉 actualizar gráfica
        grafica.data.datasets[0].data = [
            implementados,
            enProceso,
            noImplementados
        ];

        grafica.update();

       
       
    })
    .catch(err => console.error("Error:", err));
}

function cargarEmpresas() {
    fetch("/lista-empresas")
        .then(res => res.json())
        .then(data => {

            const tbody = document.getElementById("tabla-empresas");
            if (!tbody) return;

            tbody.innerHTML = "";

            data.forEach(emp => {
                const fila = `
                    <tr>
                        <td>${emp.id_empresa}</td>
                        <td>${emp.nombre_empresa}</td>
                        <td>${emp.descripcion}</td>
                        <td class="actions">
                            <button class="btn-view">Ver</button>
                            <button class="btn-edit">Editar</button>
                        </td>
                    </tr>
                `;
                tbody.innerHTML += fila;
            });
        })
        .catch(err => console.error("Error:", err));
}

function actualizarProgreso(id) {

    const input = document.getElementById(`prog-${id}`);
    const porcentaje = parseInt(input.value);

    fetch(`/actualizar-progreso/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ porcentaje })
    })
    .then(res => res.json())
    .then(data => {
        alert("Progreso actualizado");
        location.reload(); // recarga para ver cambios
    })
    .catch(err => {
        console.error(err);
        alert("Error al actualizar");
    });
};

function cargarResumen() {
    fetch("/api/resumen")
    .then(res => res.json())
    .then(data => {
        console.log("RESUMEN:", data);
        const total = document.getElementById("totalControles");
        const impl = document.getElementById("implementados");
        const proceso = document.getElementById("enProceso");
        const noImpl = document.getElementById("noImplementados");

        // 👇 VALIDACIÓN CLAVE
        if (!total || !impl || !proceso || !noImpl) return;

        total.textContent = data.total || 0;
        impl.textContent = data.implementados || 0;
        proceso.textContent = data.en_proceso || 0;
        noImpl.textContent = data.no_implementados || 0;

    })
    .catch(err => console.error("Error resumen:", err));
};

// GUARDAR USUARIO
document.getElementById("formUsuario")?.addEventListener("submit", e => {
    e.preventDefault();
    alert("Datos de usuario guardados");
});

// EMPRESA
document.getElementById("formEmpresa")?.addEventListener("submit", e => {
    e.preventDefault();
    alert("Datos de empresa guardados");
});

// PASSWORD
document.getElementById("formPassword")?.addEventListener("submit", e => {
    e.preventDefault();

    const nueva = e.target.nueva.value;
    const confirmar = e.target.confirmar.value;

    if (nueva !== confirmar) {
        alert("Las contraseñas no coinciden");
        return;
    }

    alert("Contraseña actualizada");
});