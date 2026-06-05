// Maneja la navegación entre rutas sin recargar la página.
// También actúa como guard: protege rutas por autenticación y por rol.

import { getSession } from "./auth.js";
import { renderLogin }       from "./views/login.js";
import { renderDashboard }   from "./views/dashboard.js";
import { renderReservations } from "./views/reservations.js";
import { renderSpaces }      from "./views/spaces.js";
import { renderAccessDenied } from "./views/accessDenied.js";

// Rutas que solo puede ver el admin
const ADMIN_ONLY_ROUTES = ["#/spaces"];

function router() {
    const hash    = window.location.hash;
    const session = getSession();

    // Si no hay sesión activa, cualquier ruta va a login
    if (!session && hash !== "#/login") {
        window.location.hash = "#/login";
        return;
    }

    // Si ya está autenticado e intenta ir a login, lo manda al dashboard
    if (session && hash === "#/login") {
        window.location.hash = "#/dashboard";
        return;
    }

    // Guard de rol: si un user intenta entrar a una ruta de admin, muestra acceso denegado
    if (session && session.role !== "admin" && ADMIN_ONLY_ROUTES.includes(hash)) {
        renderAccessDenied();
        return;
    }

    switch (hash) {
        case "#/login":
            renderLogin();
            break;
        case "#/dashboard":
            renderDashboard();
            break;
        case "#/reservations":
            renderReservations();
            break;
        case "#/spaces":
            renderSpaces();
            break;
        default:
            // Hash desconocido: redirige según si hay sesión o no
            window.location.hash = session ? "#/dashboard" : "#/login";
    }
}

window.addEventListener("hashchange", router);
window.addEventListener("load", router);

export { router };
