document.getElementById("formCapacitacion")?.addEventListener("submit", e => {
    e.preventDefault();

    const formData = new FormData(e.target);

    const data = Object.fromEntries(formData.entries());

    fetch("/registro-capacitacion", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(() => {
        alert("Capacitación guardada");
        e.target.reset();
        cargarCapacitaciones();
    })
    .catch(err => console.error(err));
});

// LISTAR
function cargarCapacitaciones() {
    fetch("/lista-capacitaciones")
    .then(res => res.json())
    .then(data => {

        const tbody = document.getElementById("tabla-capacitaciones");
        tbody.innerHTML = "";

        data.forEach(cap => {
            const fila = `
                <tr>
                    <td>${cap.titulo}</td>
                    <td>${cap.descripcion}</td>
                    <td>${new Date(cap.fecha).toLocaleDateString()}</td>
                    <td>${cap.responsable}</td>
                </tr>
            `;
            tbody.innerHTML += fila;
        });
    });
}

document.addEventListener("DOMContentLoaded", cargarCapacitaciones);