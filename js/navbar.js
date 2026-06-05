// Componente de navegación compartido por todas las vistas autenticadas.
// Recibe la sesión activa para mostrar nombre, rol y los links correctos.

import { logout } from "./auth.js";
import { toggleTheme, isDarkMode } from "./theme.js";

export function renderNavbar(session) {
    // El admin ve el enlace a Espacios, el user no
    const adminLinks = session.role === "admin"
        ? `<a href="#/spaces" class="btn btn-outline btn-sm">Espacios</a>`
        : "";

    return `
    <nav class="navbar">
        <span class="navbar-brand">ReservaSpace</span>
        <div class="navbar-user">
            <span>${session.name}</span>
            <span class="badge-role ${session.role}">${session.role}</span>
            <a href="#/dashboard" class="btn btn-outline btn-sm">Dashboard</a>
            <a href="#/reservations" class="btn btn-outline btn-sm">Reservas</a>
            ${adminLinks}
            <button class="btn btn-outline btn-sm" id="btn-theme">🌙</button>
            <button class="btn btn-logout" id="btn-logout">Cerrar sesión</button>
        </div>
    </nav>
    `;
}

// Adjunta los eventos del navbar después de que el HTML fue inyectado en el DOM
export function attachNavbarEvents() {
    document.querySelector("#btn-logout").addEventListener("click", () => {
        logout();
        window.location.hash = "#/login";
    });

    document.querySelector("#btn-theme").addEventListener("click", () => {
        toggleTheme();
        // Actualiza el ícono sin re-renderizar toda la vista
        document.querySelector("#btn-theme").textContent = isDarkMode() ? "☀️" : "🌙";
    });

    // Si ya estamos en dark, el ícono debe ser sol desde el principio
    if (isDarkMode()) {
        document.querySelector("#btn-theme").textContent = "☀️";
    }
}
