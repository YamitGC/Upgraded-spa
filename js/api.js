// Capa de acceso a datos. Todo el proyecto pasa por aquí para hablar con json-server.

const BASE_URL = "http://localhost:3000";

// ─── Usuarios ───────────────────────────────────────────────────────────────

export async function getUsers() {
    const res = await fetch(`${BASE_URL}/users`);
    if (!res.ok) throw new Error("Error al obtener usuarios");
    return res.json();
}

// ─── Espacios ────────────────────────────────────────────────────────────────

export async function getSpaces() {
    const res = await fetch(`${BASE_URL}/spaces`);
    if (!res.ok) throw new Error("Error al obtener espacios");
    return res.json();
}

export async function createSpace(space) {
    const res = await fetch(`${BASE_URL}/spaces`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(space)
    });
    if (!res.ok) throw new Error("Error al crear espacio");
    return res.json();
}

export async function updateSpace(id, changes) {
    const res = await fetch(`${BASE_URL}/spaces/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes)
    });
    if (!res.ok) throw new Error("Error al actualizar espacio");
    return res.json();
}

export async function deleteSpace(id) {
    const res = await fetch(`${BASE_URL}/spaces/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Error al eliminar espacio");
}

// ─── Reservas ────────────────────────────────────────────────────────────────

export async function getReservations() {
    const res = await fetch(`${BASE_URL}/reservations`);
    if (!res.ok) throw new Error("Error al obtener reservas");
    return res.json();
}

export async function createReservation(reservation) {
    const res = await fetch(`${BASE_URL}/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reservation)
    });
    if (!res.ok) throw new Error("Error al crear reserva");
    return res.json();
}

export async function updateReservation(id, changes) {
    const res = await fetch(`${BASE_URL}/reservations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes)
    });
    if (!res.ok) throw new Error("Error al actualizar reserva");
    return res.json();
}

export async function deleteReservation(id) {
    const res = await fetch(`${BASE_URL}/reservations/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Error al eliminar reserva");
}
