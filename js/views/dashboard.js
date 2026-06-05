// Vista del dashboard. Muestra estadísticas distintas según el rol del usuario.

import { getSession }      from "../auth.js";
import { getReservations } from "../api.js";
import { renderNavbar, attachNavbarEvents } from "../navbar.js";
import { initTheme }       from "../theme.js";

export async function renderDashboard() {
    initTheme();
    const app     = document.querySelector("#app");
    const session = getSession();

    try {
        const all = await getReservations();

        let statsHTML = "";

        if (session.role === "admin") {
            // El admin ve estadísticas globales de todas las reservas
            const pending  = all.filter(r => r.status === "Pendiente").length;
            const approved = all.filter(r => r.status === "Aprobada").length;
            const rejected = all.filter(r => r.status === "Rechazada").length;
            const canceled = all.filter(r => r.status === "Cancelada").length;

            statsHTML = `
                <div class="stats-grid">
                    <div class="stat-card">
                        <h3>Total reservas</h3>
                        <p class="stat-number">${all.length}</p>
                    </div>
                    <div class="stat-card pending">
                        <h3>Pendientes</h3>
                        <p class="stat-number">${pending}</p>
                    </div>
                    <div class="stat-card active">
                        <h3>Aprobadas</h3>
                        <p class="stat-number">${approved}</p>
                    </div>
                    <div class="stat-card finished">
                        <h3>Rechazadas</h3>
                        <p class="stat-number">${rejected}</p>
                    </div>
                    <div class="stat-card canceled">
                        <h3>Canceladas</h3>
                        <p class="stat-number">${canceled}</p>
                    </div>
                </div>
            `;
        } else {
            // El user solo ve un resumen de sus propias reservas
            const mine     = all.filter(r => r.userId === session.id);
            const pending  = mine.filter(r => r.status === "Pendiente").length;
            const approved = mine.filter(r => r.status === "Aprobada").length;

            statsHTML = `
                <div class="stats-grid">
                    <div class="stat-card">
                        <h3>Mis reservas</h3>
                        <p class="stat-number">${mine.length}</p>
                    </div>
                    <div class="stat-card pending">
                        <h3>Pendientes</h3>
                        <p class="stat-number">${pending}</p>
                    </div>
                    <div class="stat-card active">
                        <h3>Aprobadas</h3>
                        <p class="stat-number">${approved}</p>
                    </div>
                </div>
            `;
        }

        app.innerHTML = `
            ${renderNavbar(session)}
            <div class="container">
                <h1>Bienvenido, ${session.name} 👋</h1>
                <p style="color:var(--text-muted);margin-bottom:1.5rem">
                    ${session.role === "admin" ? "Vista general del sistema" : "Resumen de tus reservas"}
                </p>
                ${statsHTML}
            </div>
        `;

    } catch {
        app.innerHTML = `
            ${renderNavbar(session)}
            <div class="container">
                <p class="alert alert-error">Error al cargar estadísticas. Verifica que json-server esté corriendo.</p>
            </div>
        `;
    }

    attachNavbarEvents();
}
