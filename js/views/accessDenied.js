// Vista que se muestra cuando un usuario sin permisos intenta acceder a una ruta restringida.

import { getSession } from "../auth.js";
import { renderNavbar, attachNavbarEvents } from "../navbar.js";
import { initTheme } from "../theme.js";

export function renderAccessDenied() {
    initTheme();
    const app     = document.querySelector("#app");
    const session = getSession();

    app.innerHTML = `
        ${renderNavbar(session)}
        <div class="container">
            <div class="access-denied">
                <span class="access-denied-icon">🚫</span>
                <h2>Acceso denegado</h2>
                <p>No tienes permisos para ver esta sección.</p>
                <a href="#/dashboard" class="btn btn-primary" style="width:auto;margin-top:1rem">
                    Volver al dashboard
                </a>
            </div>
        </div>
    `;

    attachNavbarEvents();
}
