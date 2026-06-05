// Vista principal de reservas. Maneja CRUD completo con reglas de negocio y permisos por rol.

import { getSession } from "../auth.js";
import { getReservations, createReservation, updateReservation, deleteReservation, getSpaces } from "../api.js";
import { renderNavbar, attachNavbarEvents } from "../navbar.js";
import { showToast } from "../toast.js";
import { initTheme } from "../theme.js";

export async function renderReservations() {
    initTheme();
    const app     = document.querySelector("#app");
    const session = getSession();

    try {
        const allReservations = await getReservations();

        // El user solo ve sus propias reservas; el admin las ve todas
        const reservations = session.role === "admin"
            ? allReservations
            : allReservations.filter(r => r.userId === session.id);

        const cards = reservations.length > 0
            ? reservations.map(r => buildCard(r, session)).join("")
            : `<div class="empty-state"><p>No hay reservas para mostrar.</p></div>`;

        app.innerHTML = `
            ${renderNavbar(session)}
            <div class="container">
                <div class="section-header">
                    <h2>Reservas</h2>
                    <button class="btn btn-primary btn-sm" id="btn-new" style="width:auto">+ Nueva reserva</button>
                </div>
                <div class="reservations-grid">${cards}</div>
            </div>
        `;

        attachNavbarEvents();
        attachCardEvents(allReservations, session);

        document.querySelector("#btn-new").addEventListener("click", () => {
            renderForm(null, session);
        });

    } catch {
        app.innerHTML = `
            ${renderNavbar(session)}
            <div class="container">
                <p class="alert alert-error">Error al cargar reservas. Verifica que json-server esté corriendo.</p>
            </div>
        `;
        attachNavbarEvents();
    }
}

// Construye el HTML de una tarjeta de reserva según los permisos del usuario
function buildCard(r, session) {
    const isOwner = r.userId === session.id;
    const isAdmin = session.role === "admin";

    // Qué acciones puede hacer sobre esta reserva
    const canEdit   = isAdmin || (isOwner && r.status === "Pendiente");
    const canCancel = isOwner && (r.status === "Pendiente" || r.status === "Aprobada");
    const canDelete = isAdmin;
    const canApprove = isAdmin && r.status === "Pendiente";
    const canReject  = isAdmin && r.status === "Pendiente";

    const actions = `
        ${canEdit   ? `<button class="btn btn-sm btn-outline btn-edit" data-id="${r.id}">Editar</button>` : ""}
        ${canApprove ? `<button class="btn btn-sm btn-success btn-approve" data-id="${r.id}">Aprobar</button>` : ""}
        ${canReject  ? `<button class="btn btn-sm btn-warning btn-reject"  data-id="${r.id}">Rechazar</button>` : ""}
        ${canCancel  ? `<button class="btn btn-sm btn-secondary btn-cancel" data-id="${r.id}">Cancelar</button>` : ""}
        ${canDelete  ? `<button class="btn btn-sm btn-danger btn-delete"   data-id="${r.id}">Eliminar</button>` : ""}
    `;

    return `
    <div class="project-card">
        <div class="card-meta">
            <span class="badge-status ${r.status.toLowerCase()}">${r.status}</span>
            ${session.role === "admin" ? `<span class="card-user">👤 ${r.userName}</span>` : ""}
        </div>
        <h3>${r.spaceName}</h3>
        <p>${r.reason}</p>
        <div class="card-details">
            <span>📅 ${r.date}</span>
            <span>🕐 ${r.startTime} – ${r.endTime}</span>
        </div>
        <div class="project-card-footer">
            <div class="project-card-actions">${actions}</div>
        </div>
    </div>
    `;
}

// Adjunta los eventos de los botones de las tarjetas
function attachCardEvents(allReservations, session) {

    // Eliminar (solo admin)
    document.querySelectorAll(".btn-delete").forEach(btn => {
        btn.addEventListener("click", async () => {
            if (!confirm("¿Eliminar esta reserva?")) return;
            try {
                await deleteReservation(btn.dataset.id);
                showToast("Reserva eliminada", "success");
                renderReservations();
            } catch {
                showToast("Error al eliminar la reserva", "error");
            }
        });
    });

    // Aprobar (solo admin)
    document.querySelectorAll(".btn-approve").forEach(btn => {
        btn.addEventListener("click", async () => {
            try {
                await updateReservation(btn.dataset.id, { status: "Aprobada" });
                showToast("Reserva aprobada", "success");
                renderReservations();
            } catch {
                showToast("Error al aprobar la reserva", "error");
            }
        });
    });

    // Rechazar (solo admin)
    document.querySelectorAll(".btn-reject").forEach(btn => {
        btn.addEventListener("click", async () => {
            try {
                await updateReservation(btn.dataset.id, { status: "Rechazada" });
                showToast("Reserva rechazada", "info");
                renderReservations();
            } catch {
                showToast("Error al rechazar la reserva", "error");
            }
        });
    });

    // Cancelar (dueño de la reserva, si está Pendiente o Aprobada)
    document.querySelectorAll(".btn-cancel").forEach(btn => {
        btn.addEventListener("click", async () => {
            try {
                await updateReservation(btn.dataset.id, { status: "Cancelada" });
                showToast("Reserva cancelada", "info");
                renderReservations();
            } catch {
                showToast("Error al cancelar la reserva", "error");
            }
        });
    });

    // Editar — carga el formulario con los datos actuales
    document.querySelectorAll(".btn-edit").forEach(btn => {
        btn.addEventListener("click", () => {
            const reservation = allReservations.find(r => r.id === btn.dataset.id);
            renderForm(reservation, session);
        });
    });
}

// ─── Formulario de crear / editar reserva ────────────────────────────────────

async function renderForm(reservation, session) {
    const app    = document.querySelector("#app");
    const isEdit = reservation !== null;

    let spaces = [];
    try {
        spaces = await getSpaces();
    } catch {
        showToast("No se pudieron cargar los espacios", "error");
    }

    // Solo mostramos los espacios disponibles (o el actual si estamos editando)
    const availableSpaces = spaces.filter(s =>
        s.status === "Disponible" || (isEdit && s.id === reservation.spaceId)
    );

    const spaceOptions = availableSpaces.map(s =>
        `<option value="${s.id}" data-name="${s.name}"
            ${isEdit && reservation.spaceId === s.id ? "selected" : ""}>
            ${s.name} (${s.type})
        </option>`
    ).join("");

    app.innerHTML = `
        ${renderNavbar(session)}
        <div class="container">
            <div class="form-panel">
                <h3>${isEdit ? "Editar reserva" : "Nueva reserva"}</h3>

                <div id="form-error" class="alert alert-error" style="display:none"></div>

                <div class="form-grid">
                    <div class="form-group">
                        <label>Espacio</label>
                        <select id="form-space">${spaceOptions}</select>
                    </div>
                    <div class="form-group">
                        <label>Fecha</label>
                        <input type="date" id="form-date" value="${isEdit ? reservation.date : ""}" required />
                    </div>
                    <div class="form-group">
                        <label>Hora de inicio</label>
                        <input type="time" id="form-start" value="${isEdit ? reservation.startTime : ""}" required />
                    </div>
                    <div class="form-group">
                        <label>Hora de finalización</label>
                        <input type="time" id="form-end" value="${isEdit ? reservation.endTime : ""}" required />
                    </div>
                    <div class="form-group" style="grid-column: 1 / -1">
                        <label>Motivo</label>
                        <textarea id="form-reason">${isEdit ? reservation.reason : ""}</textarea>
                    </div>
                </div>

                <div class="form-actions">
                    <button class="btn btn-primary" style="width:auto" id="btn-save">Guardar</button>
                    <button class="btn btn-secondary" id="btn-cancel-form">Cancelar</button>
                </div>
            </div>
        </div>
    `;

    attachNavbarEvents();

    document.querySelector("#btn-cancel-form").addEventListener("click", () => renderReservations());

    document.querySelector("#btn-save").addEventListener("click", async () => {
        const spaceSelect = document.querySelector("#form-space");
        const spaceId     = spaceSelect.value;
        const spaceName   = spaceSelect.options[spaceSelect.selectedIndex].dataset.name;
        const date        = document.querySelector("#form-date").value;
        const startTime   = document.querySelector("#form-start").value;
        const endTime     = document.querySelector("#form-end").value;
        const reason      = document.querySelector("#form-reason").value;
        const errorDiv    = document.querySelector("#form-error");

        // Validación básica de campos
        if (!date || !startTime || !endTime || !reason.trim()) {
            errorDiv.textContent = "Completa todos los campos obligatorios.";
            errorDiv.style.display = "block";
            return;
        }

        // La hora de fin debe ser posterior a la de inicio
        if (endTime <= startTime) {
            errorDiv.textContent = "La hora de finalización debe ser posterior a la de inicio.";
            errorDiv.style.display = "block";
            return;
        }

        // Validación de conflicto de horario: el mismo espacio no puede tener dos reservas superpuestas
        try {
            const all = await getReservations();
            const conflict = all.find(r => {
                // Ignoramos la reserva actual si estamos editando
                if (isEdit && r.id === reservation.id) return false;
                // Solo comparamos reservas activas del mismo espacio y fecha
                if (r.spaceId !== spaceId || r.date !== date) return false;
                if (r.status === "Cancelada" || r.status === "Rechazada") return false;

                // Hay conflicto si los rangos de tiempo se solapan
                return startTime < r.endTime && endTime > r.startTime;
            });

            if (conflict) {
                errorDiv.textContent = `Ese espacio ya tiene una reserva de ${conflict.startTime} a ${conflict.endTime} ese día.`;
                errorDiv.style.display = "block";
                return;
            }

            const data = { spaceId, spaceName, date, startTime, endTime, reason };

            if (isEdit) {
                await updateReservation(reservation.id, data);
                showToast("Reserva actualizada", "success");
            } else {
                // Al crear, agregamos los datos del usuario y el estado inicial
                await createReservation({
                    ...data,
                    userId: session.id,
                    userName: session.name,
                    status: "Pendiente"
                });
                showToast("Reserva creada. Pendiente de aprobación.", "success");
            }

            renderReservations();

        } catch {
            errorDiv.textContent = "Error al guardar. Verifica la conexión con json-server.";
            errorDiv.style.display = "block";
        }
    });
}
