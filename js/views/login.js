// Vista del formulario de inicio de sesión.

import { login } from "../auth.js";
import { initTheme } from "../theme.js";

export function renderLogin() {
    // Aplicamos el tema guardado incluso en la pantalla de login
    initTheme();

    const app = document.querySelector("#app");

    app.innerHTML = `
    <div class="login-wrapper">
        <div class="login-card">
            <h2>Iniciar sesión</h2>
            <p>Ingresa tus credenciales para continuar</p>

            <div id="login-error" class="alert alert-error" style="display:none"></div>

            <form id="login-form">
                <div class="form-group">
                    <label>Correo electrónico</label>
                    <input type="email" id="login-email" placeholder="correo@ejemplo.com" required />
                </div>
                <div class="form-group">
                    <label>Contraseña</label>
                    <input type="password" id="login-password" placeholder="••••••••" required />
                </div>
                <button type="submit" class="btn btn-primary">Entrar</button>
            </form>
        </div>
    </div>
    `;

    document.querySelector("#login-form").addEventListener("submit", async (e) => {
        e.preventDefault();

        const email    = document.querySelector("#login-email").value;
        const password = document.querySelector("#login-password").value;

        try {
            const user = await login(email, password);

            if (!user) {
                const errorDiv = document.querySelector("#login-error");
                errorDiv.textContent = "Correo o contraseña incorrectos";
                errorDiv.style.display = "block";
                return;
            }

            window.location.hash = "#/dashboard";
        } catch {
            const errorDiv = document.querySelector("#login-error");
            errorDiv.textContent = "Error de conexión. ¿Está corriendo json-server?";
            errorDiv.style.display = "block";
        }
    });
}
