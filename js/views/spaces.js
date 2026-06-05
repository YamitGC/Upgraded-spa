// Vista de gestión de espacios. Solo accesible para el admin (el router lo garantiza).

import { getSession } from "../auth.js";
import { getSpaces, createSpace, updateSpace, deleteSpace } from "../api.js";
import { renderNavbar, attachNavbarEvents } from "../navbar.js";
import { showToast } from "../toast.js";
import { initTheme } from "../theme.js";

export async function renderSpaces() {
    initTheme();
    const app     = document.querySelector("#app");
    const session = getSession();

    try {
        const spaces = await getSpaces();

        const rows = spaces.map(s => `
            <tr>
                <td>${s.name}</td>
                <td>${s.type}</td>
                <td>${s.capacity}</td>
                <td>${s.location}</td>
                <td><span class="badge-status ${s.status === "Disponible" ? "aprobada" : "rechazada"}">${s.status}</span></td>
                <td>
                    <div class="project-card-actions">
                        <button class="btn btn-sm btn-outline btn-edit-space" data-id="${s.id}">Editar</button>
                        <button class="btn btn-sm btn-danger btn-delete-space" data-id="${s.id}">Eliminar</button>
                    </div>
                </td>
            </tr>
        `).join("");

        app.innerHTML = `
            ${renderNavbar(session)}
            <div class="container">
                <div class="section-header">
                    <h2>Espacios</h2>
                    <button class="btn btn-primary btn-sm" id="btn-new-space" style="width:auto">+ Nuevo espacio</button>
                </div>
                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Tipo</th>
                                <th>Capacidad</th>
                                <th>Ubicación</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>${rows.length > 0 ? rows : `<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">Sin espacios registrados</td></tr>`}</tbody>
                    </table>
                </div>
            </div>
        `;

        attachNavbarEvents();

        document.querySelector("#btn-new-space").addEventListener("click", () => renderSpaceForm(null, session));

        document.querySelectorAll(".btn-edit-space").forEach(btn => {
            btn.addEventListener("click", async () => {
                const space = spaces.find(s => s.id === btn.dataset.id);
                renderSpaceForm(space, session);
            });
        });

        document.querySelectorAll(".btn-delete-space").forEach(btn => {
            btn.addEventListener("click", async () => {
                if (!confirm("¿Eliminar este espacio?")) return;
                try {
                    await deleteSpace(btn.dataset.id);
                    showToast("Espacio eliminado", "success");
                    renderSpaces();
                } catch {
                    showToast("Error al eliminar el espacio", "error");
                }
            });
        });

    } catch {
        app.innerHTML = `
            ${renderNavbar(session)}
            <div class="container">
                <p class="alert alert-error">Error al cargar espacios.</p>
            </div>
        `;
        attachNavbarEvents();
    }
}

// Formulario reutilizable para crear y editar espacios
function renderSpaceForm(space, session) {
    const app    = document.querySelector("#app");
    const isEdit = space !== null;

    app.innerHTML = `
        ${renderNavbar(session)}
        <div class="container">
            <div class="form-panel">
                <h3>${isEdit ? "Editar espacio" : "Nuevo espacio"}</h3>
                <div class="form-grid">
                    <div class="form-group">
                        <label>Nombre</label>
                        <input type="text" id="sp-name" value="${isEdit ? space.name : ""}" required />
                    </div>
                    <div class="form-group">
                        <label>Tipo</label>
                        <select id="sp-type">
                            ${["Oficina privada","Sala de reuniones","Espacio de coworking","Auditorio"].map(t =>
                                `<option ${isEdit && space.type === t ? "selected" : ""}>${t}</option>`
                            ).join("")}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Capacidad</label>
                        <input type="number" id="sp-capacity" min="1" value="${isEdit ? space.capacity : ""}" required />
                    </div>
                    <div class="form-group">
                        <label>Ubicación</label>
                        <input type="text" id="sp-location" value="${isEdit ? space.location : ""}" required />
                    </div>
                    <div class="form-group">
                        <label>Estado</label>
                        <select id="sp-status">
                            <option ${isEdit && space.status === "Disponible" ? "selected" : ""}>Disponible</option>
                            <option ${isEdit && space.status === "No disponible" ? "selected" : ""}>No disponible</option>
                        </select>
                    </div>
                </div>
                <div class="form-actions">
                    <button class="btn btn-primary" style="width:auto" id="btn-save-space">Guardar</button>
                    <button class="btn btn-secondary" id="btn-cancel-space">Cancelar</button>
                </div>
            </div>
        </div>
    `;

    attachNavbarEvents();

    document.querySelector("#btn-cancel-space").addEventListener("click", () => renderSpaces());

    document.querySelector("#btn-save-space").addEventListener("click", async () => {
        const data = {
            name:     document.querySelector("#sp-name").value.trim(),
            type:     document.querySelector("#sp-type").value,
            capacity: Number(document.querySelector("#sp-capacity").value),
            location: document.querySelector("#sp-location").value.trim(),
            status:   document.querySelector("#sp-status").value
        };

        if (!data.name || !data.location || !data.capacity) {
            showToast("Completa todos los campos", "error");
            return;
        }

        try {
            if (isEdit) {
                await updateSpace(space.id, data);
                showToast("Espacio actualizado", "success");
            } else {
                await createSpace(data);
                showToast("Espacio creado", "success");
            }
            renderSpaces();
        } catch {
            showToast("Error al guardar el espacio", "error");
        }
    });
}
