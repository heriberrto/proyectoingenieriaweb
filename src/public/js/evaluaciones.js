document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("formEvaluacion");

    if (!form) return;

    form.addEventListener("submit", function(e) {
        e.preventDefault();

        const formData = new FormData(this);

        const data = {
            id_empresa: formData.get("id_empresa"),
            id_control: formData.get("id_control"),
            estado: formData.get("estado"),
            responsable: formData.get("responsable"),
            fecha_revision: formData.get("fecha_revision"),
            observaciones: formData.get("observaciones")
        };

        fetch("/registro-evaluacion", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        })
        .then(async res => {
            const text = await res.text();

            try {
                const json = JSON.parse(text);

                if (!res.ok) {
                    throw new Error(json.error || "Error del servidor");
                }

                return json;

            } catch (e) {
                throw new Error("Respuesta no válida del servidor: " + text);
            }
        })
        .then(response => {
            alert("Evaluación registrada correctamente");
            window.location.href = "/dashboard";
        })
        .catch(err => {
            console.error("ERROR:", err.message);
            alert(err.message);
        });
    });

});